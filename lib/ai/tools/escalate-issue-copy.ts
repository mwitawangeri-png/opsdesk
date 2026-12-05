import { tool } from 'ai';
import { z } from 'zod';

export const escalateIssueTool = tool({
  description:
    'Escalate an issue or exception that requires human review, policy override, or urgent operational handling via the n8n escalation workflow.',
  inputSchema: z.object({
    severity: z.enum(['normal', 'high', 'critical']).default('high'),
    category: z.enum(['refunds', 'sla', 'escalation', 'general']).default('general'),
    sopId: z.string().min(1).optional().describe('Related SOP ID if one was retrieved, e.g. sop-refund-01'),
    summary: z
      .string()
      .min(5)
      .describe('Concise operational summary of the issue and why escalation is needed'),
    customer: z
      .object({
        name: z.string().optional(),
        email: z.string().optional(),
        accountId: z.string().optional(),
      })
      .optional(),
  }),
  execute: async ({ severity, category, sopId, summary, customer }) => {
    const webhookUrl = process.env.N8N_ESCALATION_WEBHOOK_URL;
    const webhookSecret = process.env.N8N_WEBHOOK_SECRET;

    if (!webhookUrl || !webhookSecret) {
      return {
        ok: false,
        error: 'Escalation webhook environment variables are not configured on the server.',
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
      });

      const rawText = await response.text();
      let parsedBody: unknown = null;
      try {
        parsedBody = rawText ? JSON.parse(rawText) : null;
      } catch {
        parsedBody = rawText;
      }

      if (!response.ok) {
        return {
          ok: false,
          status: response.status,
          error: `n8n webhook returned HTTP ${response.status}`,
          details: parsedBody,
        };
      }

      return {
        ok: true,
        escalation: parsedBody,
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to reach n8n escalation webhook.',
      };
    }
  },
});