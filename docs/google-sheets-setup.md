# Google Sheets Intake Setup Guide (Daily IST Tabs + Master `All Leads` Tab)

Minus forwards validated form submissions from `POST /api/submit` (Next.js) and `server/server.js` (Express) to a bound Google Apps Script Web App via `GOOGLE_SHEETS_WEBHOOK_URL`.

Each submission is automatically appended to:
1. **Today's daily tab** named in `Asia/Kolkata` (`yyyy-MM-dd`, e.g. `2026-12-11`) — created automatically with headers if it does not exist yet.
2. **Master `All Leads` tab** — includes `Submitted Date (IST)` and `Status` (initialized to `"New"`) for team follow-up tracking.

---

## 1. Create the Google Sheet & Open Apps Script

1. Create a new Google Sheet (for example, **Minus Leads**).
2. In the top menu, click **Extensions → Apps Script**.
3. Replace any starter code in `Code.gs` with the script below and save (`Ctrl+S`).

---

## 2. Google Apps Script (`Code.gs`)

```javascript
const IST_TIMEZONE = 'Asia/Kolkata';
const ALL_LEADS_TAB = 'All Leads';

const DAILY_HEADERS = [
  'Submitted At (IST)',
  'Submission ID',
  'Name',
  'Phone',
  'Email',
  'Occupation',
  'Monthly Income (INR)',
  'CIBIL Score',
  'Obligations Count',
  'Obligations Detail',
  'FD Details',
  'RD Details',
  'Idle Savings (INR)',
  'Physical Assets',
  'Loans Count',
  'Loans Detail',
  'Credit Cards Count',
  'Credit Cards Detail',
  'BNPL Count',
  'BNPL Detail',
  'Raw JSON',
];

const ALL_LEADS_HEADERS = [
  'Submitted Date (IST)',
  'Submitted At (IST)',
  'Submission ID',
  'Status',
  'Name',
  'Phone',
  'Email',
  'Occupation',
  'Monthly Income (INR)',
  'CIBIL Score',
  'Obligations Count',
  'Obligations Detail',
  'FD Details',
  'RD Details',
  'Idle Savings (INR)',
  'Physical Assets',
  'Loans Count',
  'Loans Detail',
  'Credit Cards Count',
  'Credit Cards Detail',
  'BNPL Count',
  'BNPL Detail',
  'Raw JSON',
];

function jsonOutput(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet(spreadsheet, tabName, headers) {
  let sheet = spreadsheet.getSheetByName(tabName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(tabName);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function formatObligations(obligations) {
  if (!obligations || !Array.isArray(obligations.items) || obligations.items.length === 0) {
    return 'None';
  }
  return obligations.items
    .map(function (item, idx) {
      return '#' + (idx + 1) + ': INR ' + (item.amount || 0) + '/mo for ' + (item.tenure || 0) + 'm';
    })
    .join(' | ');
}

function formatLoans(loans) {
  if (!Array.isArray(loans) || loans.length === 0) return 'None';
  return loans
    .map(function (loan, idx) {
      return (
        '#' + (idx + 1) + ' ' +
        (loan.type || 'Loan') +
        (loan.bank ? ' (' + loan.bank + ')' : '') +
        ': INR ' + (loan.outstanding || 0) +
        ' @ ' + (loan.rate || 0) + '%' +
        ', EMI INR ' + (loan.emi || 0) +
        ', ' + (loan.tenure || 0) + 'm'
      );
    })
    .join(' | ');
}

function formatCreditCards(cards) {
  if (!Array.isArray(cards) || cards.length === 0) return 'None';
  return cards
    .map(function (card, idx) {
      return (
        '#' + (idx + 1) +
        ': Outstanding INR ' + (card.outstanding || 0) +
        ' / Limit INR ' + (card.limit || 0) +
        ' (' + (card.paymentType || 'N/A') +
        ', Bill ' + (card.billDate || '-') +
        ', Due ' + (card.dueDate || '-') + ')'
      );
    })
    .join(' | ');
}

function formatBnpl(bnpl) {
  if (!Array.isArray(bnpl) || bnpl.length === 0) return 'None';
  return bnpl
    .map(function (item, idx) {
      return (
        '#' + (idx + 1) + ' ' +
        (item.provider || 'BNPL') +
        ': Outstanding INR ' + (item.outstanding || 0) +
        ', EMI INR ' + (item.emi || 0) +
        ', ' + (item.tenure || 0) + 'm'
      );
    })
    .join(' | ');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonOutput({ ok: false, error: 'Missing request body.' });
    }

    const data = JSON.parse(e.postData.contents);
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!spreadsheet) {
      return jsonOutput({ ok: false, error: 'No active spreadsheet bound to script.' });
    }

    const now = new Date();
    const todayTabName = Utilities.formatDate(now, IST_TIMEZONE, 'yyyy-MM-dd');
    const timestampIst = data.submittedAtIst || Utilities.formatDate(now, IST_TIMEZONE, 'yyyy-MM-dd HH:mm:ss') + ' IST';
    const submittedDateIst = data.submittedDateIst || todayTabName;

    const obligations = data.obligations || {};
    const assets = data.assets || {};
    const loans = Array.isArray(data.loans) ? data.loans : [];
    const creditCards = Array.isArray(data.creditCards) ? data.creditCards : [];
    const bnpl = Array.isArray(data.bnpl) ? data.bnpl : [];

    const fdSummary =
      assets.hasFD === 'Yes'
        ? 'INR ' + (assets.fdAmount || 0) + ' @ ' + (assets.fdInterest || 0) + '% (' + (assets.fdBank || 'Bank') + ', ' + (assets.fdTenure || 0) + 'y)'
        : 'No';
    const rdSummary =
      assets.hasRD === 'Yes'
        ? 'INR ' + (assets.rdAmount || 0) + '/mo (' + (assets.rdBank || 'Bank') + ', ' + (assets.rdTenure || 0) + 'm)'
        : 'No';
    const savingsAmount = assets.hasSavings === 'Yes' ? (assets.savingsAmount || 0) : 0;

    const commonFields = [
      data.submissionId || '',
      data.name || '',
      data.phone || '',
      data.email || '',
      data.occupation || '',
      data.monthlyIncome || 0,
      data.cibil || '',
      obligations.count || 0,
      formatObligations(obligations),
      fdSummary,
      rdSummary,
      savingsAmount,
      assets.physicalAssets || '',
      loans.length,
      formatLoans(loans),
      creditCards.length,
      formatCreditCards(creditCards),
      bnpl.length,
      formatBnpl(bnpl),
      JSON.stringify(data),
    ];

    // 1. Append to today's IST daily tab (yyyy-MM-dd)
    const dailySheet = getOrCreateSheet(spreadsheet, todayTabName, DAILY_HEADERS);
    dailySheet.appendRow([timestampIst].concat(commonFields));

    // 2. Append to master All Leads tab
    const allLeadsSheet = getOrCreateSheet(spreadsheet, ALL_LEADS_TAB, ALL_LEADS_HEADERS);
    allLeadsSheet.appendRow(
      [submittedDateIst, timestampIst, data.submissionId || '', 'New'].concat(commonFields.slice(1))
    );

    return jsonOutput({
      ok: true,
      submissionId: data.submissionId || '',
      dailyTab: todayTabName,
    });
  } catch (err) {
    return jsonOutput({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  } finally {
    lock.releaseLock();
  }
}
```

---

## 3. Deploy as a Web App

1. In Apps Script, click **Deploy → New deployment**.
2. Click the gear icon next to *Select type* and choose **Web app**.
3. Configure:
   - **Description:** `Minus Intake Webhook v1`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. Click **Deploy** and authorize permissions when prompted.
5. Copy the **Web app URL** (it ends in `/exec`).

> **Important:** Whenever you edit `Code.gs` later, deploy a **new version** (**Deploy → Manage deployments → Edit → Version: New version → Deploy**) so live requests use your updated code.

---

## 4. Configure `GOOGLE_SHEETS_WEBHOOK_URL`

### Local Development
1. Add your Web App URL to `.env` (or `server/.env` if running the standalone Express backend):
   ```env
   GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```
2. Restart `npm run dev` so Next.js picks up the updated `.env`.

> If `GOOGLE_SHEETS_WEBHOOK_URL` is left empty in local dev, `/api/submit` logs a warning and still returns the confirmation receipt. If `GOOGLE_SHEETS_WEBHOOK_URL` is set and Google Sheets fails, times out (10s), or returns an error, `/api/submit` returns HTTP `502` so leads are never silently dropped.

### Production (Vercel / Docker / Node)
Set `GOOGLE_SHEETS_WEBHOOK_URL` in your hosting provider's environment variables or container runtime environment.

---

## 5. Quick Verification Test

With `npm run dev` running and `GOOGLE_SHEETS_WEBHOOK_URL` set in `.env`:

```bash
curl -X POST http://localhost:3000/api/submit \
  -H "Content-Type: application/json" \
  -d '{
    "formData": {
      "name": "Test User",
      "phone": "+919876543210",
      "email": "test@example.com",
      "occupation": "Salaried employee",
      "income": 75000,
      "cibilScore": 760,
      "hasMonthlyNeeds": "No",
      "hasFD": "No",
      "hasRD": "No",
      "hasSavings": "Yes",
      "savingsAmount": 50000,
      "hasLoans": "No",
      "hasCreditCards": "No",
      "hasBNPL": "No"
    }
  }'
```

Confirm that:
- The API returns `200` with `{ "status": "received", "submissionId": "...", ... }`.
- Your Google Sheet now has today's `yyyy-MM-dd` (IST) tab and an `All Leads` tab containing the new row with `Status = New`.
