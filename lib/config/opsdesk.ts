export interface OpsDeskConfig {
  brandName: string;
  escalationWebhookUrl: string | undefined;
  escalationWebhookSecret: string | undefined;
  escalationTimeoutMs: number;
  maxSteps: number;
}

export function getOpsDeskConfig(): OpsDeskConfig {
  return {
    brandName: process.env.OPSDESK_BRAND_NAME?.trim() || 'OpsDesk',
    escalationWebhookUrl: process.env.N8N_ESCALATION_WEBHOOK_URL?.trim(),
    escalationWebhookSecret: process.env.N8N_WEBHOOK_SECRET?.trim(),
    escalationTimeoutMs: 10_000,
    maxSteps: 5,
  };
}
