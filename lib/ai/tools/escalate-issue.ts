import { tool } from 'ai';
import { z } from 'zod';
import { getOpsDeskConfig } from '@/lib/config/opsdesk';
import { recordEscalationAudit } from '@/lib/db/escalation-audit';
import {
  DEMO_LIMITS,
  tryConsumeSessionEscalation,
} from '@/lib/security/demo-guardrails';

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

interface EscalateToolContext {
  sessionId: string;
  bypassRateLimits: boolean;
}

export function createEscalateIssueTool({
  sessionId,
  bypassRateLimits,
}: EscalateToolContext) {
  return tool({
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
      const normalizedSopId = sopId ?? null;
      const normalizedCustomerEmail = customer?.email ?? null;
      const config = getOpsDeskConfig();

      if (!bypassRateLimits) {
        const quota = await tryConsumeSessionEscalation(sessionId);
        if (!quota.allowed) {
          const errorMessage = `Live demo limit reached: maximum ${DEMO_LIMITS.maxEscalationsPerSession} escalations allowed per session.`;

          await recordEscalationAudit({
            sopId: normalizedSopId,
            severity,
            category,
            summary,
            customerEmail: normalizedCustomerEmail,
            status: 'failed',
            errorMessage,
          });

          return {
            ok: false,
            blockedByDemoLimit: true,
            error: `${errorMessage} Do not retry this tool; inform the user clearly.`,
          };
        }
      }

      const webhookUrl =
        config.escalationWebhookUrl?.trim() ||
        process.env.N8N_ESCALATION_WEBHOOK_URL?.trim();
      const webhookSecret =
        config.escalationWebhookSecret?.trim() ||
        process.env.N8N_WEBHOOK_SECRET?.trim();
      const timeoutMs = config.escalationTimeoutMs || 10_000;

      if (!webhookUrl || !webhookSecret) {
        const errorMessage =
          'Escalation webhook environment variables are not configured on the server.';

        await recordEscalationAudit({
          sopId: normalizedSopId,
          severity,
          category,
          summary,
          customerEmail: normalizedCustomerEmail,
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
            brand: config.brandName,
            severity,
            category,
            sopId: normalizedSopId,
            summary,
            customer,
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });

        const rawText = await response.text();
        let parsedBody: unknown = null;
        try {
          parsedBody = rawText ? JSON.parse(rawText) : null;
        } catch {
          parsedBody = rawText;
        }

        const ticketId = extractTicketId(parsedBody);

        if (!response.ok) {
          const errorMessage = `n8n webhook returned HTTP ${response.status}`;

          await recordEscalationAudit({
            ticketId,
            sopId: normalizedSopId,
            severity,
            category,
            summary,
            customerEmail: normalizedCustomerEmail,
            status: 'failed',
            errorMessage,
          });

          return {
            ok: false,
            status: response.status,
            ticketId,
            error: errorMessage,
            details: parsedBody,
          };
        }

        await recordEscalationAudit({
          ticketId,
          sopId: normalizedSopId,
          severity,
          category,
          summary,
          customerEmail: normalizedCustomerEmail,
          status: 'succeeded',
          errorMessage: null,
        });

        return {
          ok: true,
          ticketId,
          escalation: parsedBody,
        };
      } catch (err) {
        const isTimeout =
          err instanceof Error &&
          (err.name === 'TimeoutError' || err.name === 'AbortError');
        const errorMessage = isTimeout
          ? `n8n escalation webhook timed out after ${Math.round(timeoutMs / 1000)} seconds.`
          : err instanceof Error
            ? err.message
            : 'Failed to reach n8n escalation webhook.';

        await recordEscalationAudit({
          sopId: normalizedSopId,
          severity,
          category,
          summary,
          customerEmail: normalizedCustomerEmail,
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
}