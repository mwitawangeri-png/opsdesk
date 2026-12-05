import { getPgPool } from './pool';

export interface CreateEscalationAuditInput {
  ticketId?: string | null;
  sopId?: string | null;
  severity: string;
  category: string;
  summary: string;
  customerEmail?: string | null;
  status: 'succeeded' | 'failed';
  httpStatus?: number | null;
  errorMessage?: string | null;
  webhookResponse?: unknown;
}

export async function recordEscalationAudit(
  input: CreateEscalationAuditInput
): Promise<number | null> {
  try {
    const pool = getPgPool();
    const { rows } = await pool.query<{ id: number }>(
      `
      INSERT INTO escalation_audits (
        ticket_id,
        sop_id,
        severity,
        category,
        summary,
        customer_email,
        status,
        http_status,
        error_message,
        webhook_response
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
      RETURNING id
      `,
      [
        input.ticketId ?? null,
        input.sopId ?? null,
        input.severity,
        input.category,
        input.summary,
        input.customerEmail ?? null,
        input.status,
        input.httpStatus ?? null,
        input.errorMessage ?? null,
        input.webhookResponse !== undefined
          ? JSON.stringify(input.webhookResponse)
          : null,
      ]
    );

    return rows[0]?.id ?? null;
  } catch (err) {
    console.error('Failed to write escalation audit record:', err);
    return null;
  }
}