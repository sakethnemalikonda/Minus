// Shared Google Sheets webhook formatter and forwarder
// Used by Next.js app/api/submit/route.ts and Express server/server.js

const IST_TIMEZONE = 'Asia/Kolkata';
const WEBHOOK_TIMEOUT_MS = 10_000;

export function formatIstTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type) => parts.find((part) => part.type === type)?.value || '00';
  const submittedDateIst = `${get('year')}-${get('month')}-${get('day')}`;
  const submittedAtIst = `${submittedDateIst} ${get('hour')}:${get('minute')}:${get('second')} IST`;

  return { submittedDateIst, submittedAtIst };
}

function parseNumeric(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const cleaned = value.replace(/,/g, '').trim();
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : 0;
  }
  return 0;
}

export function buildSheetsWebhookPayload({ submissionId, submittedAt, formData }) {
  const { submittedDateIst, submittedAtIst } = formatIstTimestamp(new Date(submittedAt));
  const data = formData && typeof formData === 'object' && !Array.isArray(formData) ? formData : {};

  const monthlyIncome = parseNumeric(data.income ?? data.monthlyIncome);
  const cibil = parseNumeric(data.cibilScore ?? data.cibil);

  const monthlyRequirements = Array.isArray(data.monthlyRequirements)
    ? data.monthlyRequirements
    : [];
  const loans = Array.isArray(data.loans) ? data.loans : [];
  const creditCards = Array.isArray(data.creditCards) ? data.creditCards : [];
  const bnplPlans = Array.isArray(data.bnplPlans)
    ? data.bnplPlans
    : Array.isArray(data.bnpl)
      ? data.bnpl
      : [];

  return {
    submissionId,
    submittedAt,
    submittedAtIst,
    submittedDateIst,
    ...data,
    name: typeof data.name === 'string' ? data.name.trim() : String(data.name ?? ''),
    phone: typeof data.phone === 'string' ? data.phone.trim() : String(data.phone ?? ''),
    email: typeof data.email === 'string' ? data.email.trim() : String(data.email ?? ''),
    occupation:
      typeof data.occupation === 'string' ? data.occupation.trim() : String(data.occupation ?? ''),
    monthlyIncome,
    cibil,
    obligations: {
      hasMonthlyNeeds: data.hasMonthlyNeeds ?? (monthlyRequirements.length > 0 ? 'Yes' : 'No'),
      count: parseNumeric(data.monthlyNeedsCount ?? monthlyRequirements.length),
      items: monthlyRequirements,
    },
    assets: {
      hasFD: data.hasFD ?? 'No',
      fdBank: data.fdBank ?? '',
      fdAmount: parseNumeric(data.fdAmount),
      fdInterest: parseNumeric(data.fdInterest),
      fdTenure: parseNumeric(data.fdTenure),
      hasRD: data.hasRD ?? 'No',
      rdBank: data.rdBank ?? '',
      rdAmount: parseNumeric(data.rdAmount),
      rdTenure: parseNumeric(data.rdTenure),
      hasSavings: data.hasSavings ?? 'No',
      savingsAmount: parseNumeric(data.savingsAmount),
      physicalAssets: data.physicalAssets ?? '',
    },
    loans,
    creditCards,
    bnpl: bnplPlans,
  };
}

export async function forwardToGoogleSheets(payload, timeoutMs = WEBHOOK_TIMEOUT_MS) {
  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();

  if (!webhookUrl) {
    console.warn(
      `[Google Sheets] GOOGLE_SHEETS_WEBHOOK_URL is not configured; skipping sheet forwarding for ${payload.submissionId}.`
    );
    return { ok: true, forwarded: false };
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(webhookUrl);
  } catch {
    return {
      ok: false,
      forwarded: false,
      error: 'GOOGLE_SHEETS_WEBHOOK_URL is not a valid URL.',
    };
  }

  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    return {
      ok: false,
      forwarded: false,
      error: 'GOOGLE_SHEETS_WEBHOOK_URL must use http or https.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal,
    });

    const responseText = await response.text().catch(() => '');
    const contentType = (response.headers.get('content-type') || '').toLowerCase();

    let finalHost = '';
    try {
      finalHost = new URL(response.url || webhookUrl).host.toLowerCase();
    } catch {
      finalHost = '';
    }

    if (finalHost.includes('accounts.google.com')) {
      return {
        ok: false,
        forwarded: false,
        error:
          'Google Apps Script redirected to Google Sign-In. Set Web App "Who has access" to "Anyone" and redeploy.',
      };
    }

    if (!response.ok) {
      return {
        ok: false,
        forwarded: false,
        error: `Google Sheets webhook returned HTTP ${response.status}${responseText ? `: ${responseText.slice(0, 200)}` : ''}`,
      };
    }

    if (!responseText) {
      return {
        ok: false,
        forwarded: false,
        error: 'Google Sheets webhook returned an empty response instead of { ok: true }.',
      };
    }

    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      const strippedHtml = responseText
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 200);
      return {
        ok: false,
        forwarded: false,
        error: `Google Sheets webhook returned non-JSON (${contentType || 'unknown'}): ${strippedHtml || 'Unexpected HTML/text response.'}`,
      };
    }

    if (!parsed || parsed.ok !== true) {
      return {
        ok: false,
        forwarded: false,
        error: parsed?.error || 'Google Sheets Apps Script did not return { ok: true }.',
      };
    }

    return { ok: true, forwarded: true };
  } catch (error) {
    const isTimeout = error && typeof error === 'object' && error.name === 'AbortError';
    return {
      ok: false,
      forwarded: false,
      error: isTimeout
        ? `Google Sheets webhook timed out after ${timeoutMs / 1000}s.`
        : error instanceof Error
          ? error.message
          : 'Failed to reach Google Sheets webhook.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
