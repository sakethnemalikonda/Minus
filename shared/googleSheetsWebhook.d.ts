export interface WebhookForwardResult {
  ok: boolean;
  forwarded: boolean;
  error?: string;
}

export function formatIstTimestamp(date?: Date): {
  submittedDateIst: string;
  submittedAtIst: string;
};

export function buildSheetsWebhookPayload(params: {
  submissionId: string;
  submittedAt: string;
  formData: Record<string, unknown>;
}): Record<string, unknown>;

export function forwardToGoogleSheets(
  payload: Record<string, unknown>,
  timeoutMs?: number
): Promise<WebhookForwardResult>;
