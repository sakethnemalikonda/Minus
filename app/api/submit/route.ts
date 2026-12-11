import {
  buildSheetsWebhookPayload,
  forwardToGoogleSheets,
} from '../../../shared/googleSheetsWebhook.mjs';

const jsonResponse = (payload: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const formData =
    body && typeof body === 'object' && !Array.isArray(body)
      ? (body as Record<string, unknown>).formData
      : undefined;

  if (!formData || typeof formData !== 'object' || Array.isArray(formData)) {
    return jsonResponse({ error: "Missing or invalid 'formData' payload." }, 400);
  }

  const record = formData as Record<string, unknown>;
  const name = typeof record.name === 'string' ? record.name.trim() : '';
  const phone = typeof record.phone === 'string' ? record.phone.trim() : '';
  const email = typeof record.email === 'string' ? record.email.trim() : '';
  const occupation = typeof record.occupation === 'string' ? record.occupation.trim() : '';
  const income = typeof record.income === 'number' ? record.income : Number(record.income || 0);

  if (!name) {
    return jsonResponse({ error: 'Name is required.' }, 400);
  }

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) {
    return jsonResponse({ error: 'Please provide a valid phone number.' }, 400);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email)) {
    return jsonResponse({ error: 'Please provide a valid email address.' }, 400);
  }

  if (!occupation) {
    return jsonResponse({ error: 'Occupation profile is required.' }, 400);
  }

  if (!Number.isFinite(income) || income <= 0) {
    return jsonResponse({ error: 'Monthly income must be greater than zero.' }, 400);
  }

  const submissionId = `MIN-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase()}`;
  const submittedAt = new Date().toISOString();

  const webhookPayload = buildSheetsWebhookPayload({
    submissionId,
    submittedAt,
    formData: record,
  });

  const forwardResult = await forwardToGoogleSheets(webhookPayload);
  if (!forwardResult.ok) {
    console.error(`[Minus Intake] Google Sheets forwarding failed for ${submissionId}: ${forwardResult.error}`);
    return jsonResponse(
      {
        error: 'Unable to record your submission right now. Please try again shortly.',
        details: forwardResult.error,
      },
      502
    );
  }

  console.log(
    `[Minus Intake] Received submission ${submissionId} at ${submittedAt} (sheetsForwarded=${forwardResult.forwarded})`
  );

  return jsonResponse({
    status: 'received',
    submissionId,
    submittedAt,
    message:
      'Your details have been submitted. The Minus team will review your profile manually and reach out with a tailored solution via your provided contact details.',
    summary: {
      name,
      phone,
      email,
      occupation,
      income,
      activeLoansCount: Number(record.activeLoansCount || 0),
      activeCreditCardsCount: Number(record.activeCreditCardsCount || 0),
      activeBNPLCount: Number(record.activeBNPLCount || 0),
      monthlyNeedsCount: Number(record.monthlyNeedsCount || 0),
    },
  });
}
