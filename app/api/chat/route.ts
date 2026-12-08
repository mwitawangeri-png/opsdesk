import { google } from '@ai-sdk/google';
import {
  convertToModelMessages,
  isStepCount,
  streamText,
  type UIMessage,
} from 'ai';
import { getOpsDeskConfig } from '@/lib/config/opsdesk';
import { searchSopsTool } from '@/lib/ai/tools/search-sops';
import { escalateIssueTool } from '@/lib/ai/tools/escalate-issue';
import {
  applySessionCookie,
  DEMO_LIMITS,
  ensureTesterSessionRow,
  estimateTokensFromText,
  getOrCreateSessionId,
  isBypassAuthorized,
} from '@/lib/security/demo-guardrails';
import { getPgPool } from '@/lib/db/pool';

export const maxDuration = 30;

function extractLatestUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    if (msg.role === 'user') {
      const parts = Array.isArray(msg.parts) ? msg.parts : [];
      const text = parts
        .filter((p): p is { type: 'text'; text: string } => p.type === 'text' && typeof p.text === 'string')
        .map((p) => p.text)
        .join('\n')
        .trim();
      if (text) return text;
    }
  }
  return '';
}

function jsonWithSession(
  body: Record<string, unknown>,
  status: number,
  sessionId?: string
): Response {
  const res = new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
  return sessionId ? applySessionCookie(res, sessionId) : res;
}

export async function POST(req: Request) {
  const config = getOpsDeskConfig();

  let messages: UIMessage[];
  try {
    const body = (await req.json()) as { messages?: unknown };
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      return jsonWithSession(
        { error: 'Invalid request: messages array is required.' },
        400
      );
    }
    messages = body.messages as UIMessage[];
  } catch {
    return jsonWithSession({ error: 'Invalid JSON request body.' }, 400);
  }

  const latestUserText = extractLatestUserText(messages);
  if (latestUserText.length > DEMO_LIMITS.maxInputChars) {
    return jsonWithSession(
      {
        error: `Message exceeds the ${DEMO_LIMITS.maxInputChars}-character demo limit.`,
      },
      400
    );
  }

  const bypassRateLimits = isBypassAuthorized(req);
  const { sessionId } = await getOrCreateSessionId();
  const estimatedTurnTokens = estimateTokensFromText(latestUserText) + 1_200;

  if (!bypassRateLimits) {
    await ensureTesterSessionRow(sessionId);

    const pool = getPgPool();
    const sessionRes = await pool.query<{
      message_count: number;
      estimated_tokens: number;
      escalation_count: number;
      window_started_at: string;
      window_requests: number;
    }>(
      `
      SELECT
        message_count,
        estimated_tokens,
        escalation_count,
        window_started_at,
        window_requests
      FROM tester_sessions
      WHERE session_id = $1
      `,
      [sessionId]
    );

    const sessionRow = sessionRes.rows[0];
    if (sessionRow) {
      const now = Date.now();
      const windowStart = new Date(sessionRow.window_started_at).getTime();
      const withinMinuteWindow = now - windowStart < 60_000;
      const nextWindowRequests = withinMinuteWindow ? sessionRow.window_requests + 1 : 1;
      const nextWindowStart = withinMinuteWindow ? sessionRow.window_started_at : new Date(now).toISOString();

      if (nextWindowRequests > DEMO_LIMITS.maxRequestsPerMinute) {
        return jsonWithSession(
          { error: 'Too many requests. Please wait a moment and try again.' },
          429,
          sessionId
        );
      }

      if (
        sessionRow.message_count + 1 > DEMO_LIMITS.maxMessagesPerSession ||
        sessionRow.estimated_tokens + estimatedTurnTokens > DEMO_LIMITS.maxEstimatedTokensPerSession
      ) {
        return jsonWithSession(
          {
            error:
              'You have reached the live demo session limit. Please reach out if you would like a full walkthrough.',
          },
          429,
          sessionId
        );
      }

      const dailyRes = await pool.query<{
        request_count: number;
        estimated_tokens: number;
      }>(
        `
        INSERT INTO daily_demo_usage (usage_date, request_count, estimated_tokens)
        VALUES (CURRENT_DATE, 1, $1)
        ON CONFLICT (usage_date) DO UPDATE
        SET
          request_count = daily_demo_usage.request_count + 1,
          estimated_tokens = daily_demo_usage.estimated_tokens + $1,
          updated_at = NOW()
        RETURNING request_count, estimated_tokens
        `,
        [estimatedTurnTokens]
      );

      const dailyRow = dailyRes.rows[0];
      if (
        dailyRow &&
        (dailyRow.request_count > DEMO_LIMITS.maxDailyRequests ||
          dailyRow.estimated_tokens > DEMO_LIMITS.maxDailyEstimatedTokens)
      ) {
        return jsonWithSession(
          {
            error:
              'Daily public demo capacity has been reached for today. Please try again tomorrow.',
          },
          429,
          sessionId
        );
      }

      await pool.query(
        `
        UPDATE tester_sessions
        SET
          message_count = message_count + 1,
          estimated_tokens = estimated_tokens + $2,
          window_started_at = $3::timestamptz,
          window_requests = $4,
          last_seen_at = NOW()
        WHERE session_id = $1
        `,
        [sessionId, estimatedTurnTokens, nextWindowStart, nextWindowRequests]
      );
    }
  }

  const result = streamText({
    model: google('gemini-3.5-flash-lite'),
    instructions: [
      `You are ${config.brandName}, an operations and SOP triage assistant.`,
      'Always call searchSops before answering questions about company policies, refunds, SLAs, or escalation rules.',
      'Cite the SOP title and ID (for example, [sop-refund-01]) in your answer. If no matching SOP covers the policy, state that clearly rather than guessing.',
      'Call escalateIssue when a situation requires human escalation, policy override, urgent SLA/security handling, or operational action—and pass the relevant sopId when an SOP applies.',
      'Do not call escalateIssue twice for the exact same issue in a single turn; once escalated, report the outcome clearly to the user.',
    ].join(' '),
    messages: await convertToModelMessages(messages),
    tools: {
      searchSops: searchSopsTool,
      escalateIssue: escalateIssueTool,
    },
    stopWhen: isStepCount(config.maxSteps),
    onError({ error }) {
      console.error(error);
    },
  });

  const response = result.toUIMessageStreamResponse();
  return applySessionCookie(response, sessionId);
}