import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseTypeformResponse } from './utils.js';
import {
  buildSheetsWebhookPayload,
  forwardToGoogleSheets,
} from '../shared/googleSheetsWebhook.mjs';

// --- CONFIGURATION ---
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3000;
const hasWebhookConfigured = Boolean((process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim());

app.use(cors());
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

const createSubmissionId = () =>
  `MIN-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase()}`;

const createSubmissionReceipt = ({ submissionId, submittedAt, userData, summary }) => ({
  status: 'received',
  submissionId,
  submittedAt,
  message:
    'Submission received. The Minus team will review this profile manually and follow up via the provided contact details.',
  summary,
  user: userData,
});

// --- ROUTES ---

// 1. Health Check
app.get('/', (req, res) => {
  res.send(
    `Minus Protocol Express Backend. Status: Online | Mode: Manual Review Queue | Google Sheets Webhook: ${hasWebhookConfigured ? 'Configured' : 'Unset'}`
  );
});

// 2. Manual Intake Submission Endpoint
app.post('/api/submit', async (req, res) => {
  const payload = req.body?.formData ?? req.body;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || Object.keys(payload).length === 0) {
    return res.status(400).json({ error: 'Invalid or empty submission payload.' });
  }

  const submissionId = createSubmissionId();
  const submittedAt = new Date().toISOString();

  const webhookPayload = buildSheetsWebhookPayload({
    submissionId,
    submittedAt,
    formData: payload,
  });

  const forwardResult = await forwardToGoogleSheets(webhookPayload);
  if (!forwardResult.ok) {
    console.error(`[Express Intake] Google Sheets forwarding failed for ${submissionId}: ${forwardResult.error}`);
    return res.status(502).json({
      error: 'Failed to forward submission to Google Sheets.',
      details: forwardResult.error,
    });
  }

  const receipt = createSubmissionReceipt({
    submissionId,
    submittedAt,
    userData: payload,
    summary: {
      name: webhookPayload.name,
      phone: webhookPayload.phone,
      email: webhookPayload.email,
      occupation: webhookPayload.occupation,
      income: webhookPayload.monthlyIncome,
      activeLoansCount: webhookPayload.loans.length,
      activeCreditCardsCount: webhookPayload.creditCards.length,
      activeBNPLCount: webhookPayload.bnpl.length,
      monthlyNeedsCount: webhookPayload.obligations.count,
    },
  });

  console.log(
    `[Express Intake] Queued submission ${receipt.submissionId} (sheetsForwarded=${forwardResult.forwarded}).`
  );
  return res.status(200).json(receipt);
});

// 3. Typeform Webhook Endpoint
app.post('/webhook/typeform', async (req, res) => {
  if (req.body?.event_type === 'ping') {
    return res.status(200).send('Pong!');
  }

  const userData = parseTypeformResponse(req.body);
  if (!userData) {
    return res.status(400).json({ error: 'Invalid Typeform webhook payload.' });
  }

  const submissionId = createSubmissionId();
  const submittedAt = new Date().toISOString();

  const webhookPayload = buildSheetsWebhookPayload({
    submissionId,
    submittedAt,
    formData: userData,
  });

  const forwardResult = await forwardToGoogleSheets(webhookPayload);
  if (!forwardResult.ok) {
    console.error(`[Typeform Intake] Google Sheets forwarding failed for ${submissionId}: ${forwardResult.error}`);
    return res.status(502).json({
      error: 'Failed to forward Typeform submission to Google Sheets.',
      details: forwardResult.error,
    });
  }

  const receipt = createSubmissionReceipt({
    submissionId,
    submittedAt,
    userData,
    summary: {
      name: webhookPayload.name,
      phone: webhookPayload.phone,
      email: webhookPayload.email,
      occupation: webhookPayload.occupation,
      income: webhookPayload.monthlyIncome,
      activeLoansCount: webhookPayload.loans.length,
      activeCreditCardsCount: webhookPayload.creditCards.length,
      activeBNPLCount: webhookPayload.bnpl.length,
      monthlyNeedsCount: webhookPayload.obligations.count,
    },
  });

  console.log(
    `[Typeform Intake] Queued submission ${receipt.submissionId} (sheetsForwarded=${forwardResult.forwarded}).`
  );
  return res.status(200).json(receipt);
});

// Structured JSON error handler (e.g., malformed JSON body)
app.use((err, req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  console.error('Unhandled Express Error:', err);
  return res.status(err?.statusCode || 500).json({
    error: 'Internal Server Error',
    details: err?.message || 'Unexpected error.',
  });
});

// --- STARTUP ---
app.listen(PORT, () => {
  console.log(`
  ==========================================
  MINUS INTAKE BACKEND STARTED
  ------------------------------------------
  URL: http://localhost:${PORT}
  MODE: Manual Review Queue
  GOOGLE_SHEETS_WEBHOOK_URL: ${hasWebhookConfigured ? 'SET' : 'UNSET'}
  ==========================================
  `);
});
