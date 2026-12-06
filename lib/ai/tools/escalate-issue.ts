import { tool } from 'ai';
import { z } from 'zod';
import { recordEscalationAudit } from '@/lib/db/escalation-audit';

function extractTicketId(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const record = payload as Record<string, unknown>;
  if (typeof record.ticketId === 'string' && record.ticketId.trim().length > 0) {
    return record.ticketId.trim();
  }

  if (record.escalation && typeof record.escalation === 'object') {
    const nested = record.escalation as Record<string, unknown>;
    if (typeof nested.ticketId === 'string' && nested.ticketId.trim().length > 0) {
      return nested.ticketId.trim();
    }
  }

  return null;
}

export const escalateIssueTool = tool({
  description:
    'Escalate an issue or exception that requires human review, policy override, or urgent operational handling via the n8n escalation workflow.',
  inputSchema: z.object({
    severity: z.enum(['normal', 'high', 'critical']).default('high'),
    category: z.enum(['refunds', 'sla', 'escalation', 'general']).default('general'),
    sopId: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional()
      .describe('Related SOP ID if one was retrieved, e.g. sop-refund-01'),
    summary: z
      .string()
      .trim()
      .min(5)
      .max(1500)
      .describe('Concise operational summary of the issue and why escalation is needed'),
    customer: z
      .object({
        name: z.string().trim().max(120).optional(),
        email: z.string().trim().email().optional(),
        accountId: z.string().trim().max(120).optional(),
      })
      .optional(),
  }),
  execute: async ({ severity, category, sopId, summary, customer }) => {
    const webhookUrl = process.env.N8N_ESCALATION_WEBHOOK_URL?.trim();
    const webhookSecret = process.env.N8N_WEBHOOK_SECRET?.trim();

    if (!webhookUrl || !webhookSecret) {
      const errorMessage =
        'Escalation webhook environment variables are not configured on the server.';

      await recordEscalationAudit({
        sopId,
        severity,
        category,
        summary,
        customerEmail: customer?.email,
        status: 'failed',
        errorMessage,
      });

      return {
        ok: false,
        error: errorMessage,
      };
    }

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-opsdesk-secret': webhookSecret,
        },
        body: JSON.stringify({
          severity,
          category,
          sopId,
          summary,
          customer,
        }),
        signal: AbortSignal.timeout(10_000),
      });

      const rawText = await response.text();
      let parsedBody: unknown = null;
      try {
        parsedBody = rawText ? JSON.parse(rawText) : null;
      } catch {
        parsedBody = rawText;
      }

      if (!response.ok) {
        const errorMessage = `n8n webhook returned HTTP ${response.status}`;

        await recordEscalationAudit({
          ticketId: extractTicketId(parsedBody),
          sopId,
          severity,
          category,
          summary,
          customerEmail: customer?.email,
          status: 'failed',
          httpStatus: response.status,
          errorMessage,
          webhookResponse: parsedBody,
        });

        return {
          ok: false,
          status: response.status,
          error: errorMessage,
          details: parsedBody,
        };
      }

      await recordEscalationAudit({
        ticketId: extractTicketId(parsedBody),
        sopId,
        severity,
        category,
        summary,
        customerEmail: customer?.email,
        status: 'succeeded',
        httpStatus: response.status,
        webhookResponse: parsedBody,
      });

      return {
        ok: true,
        escalation: parsedBody,
      };
    } catch (err) {
      const isTimeout =
        err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
      const errorMessage = isTimeout
        ? 'n8n escalation webhook timed out after 10 seconds.'
        : err instanceof Error
          ? err.message
          : 'Failed to reach n8n escalation webhook.';

      await recordEscalationAudit({
        sopId,
        severity,
        category,
        summary,
        customerEmail: customer?.email,
        status: 'failed',
        errorMessage,
      });

      return {
        ok: false,
        error: errorMessage,
      };
    }
  },
});