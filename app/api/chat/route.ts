import { google } from '@ai-sdk/google';
import {
  convertToModelMessages,
  isStepCount,
  streamText,
  type UIMessage,
} from 'ai';
import { getOpsDeskConfig } from '@/lib/config/opsdesk';
import { searchSopsTool } from '@/lib/ai/tools/search-sops';
import { createEscalateIssueTool } from '@/lib/ai/tools/escalate-issue';
import {
  DEMO_LIMITS,
  applySessionCookie,
  ensureTesterSessionRow,
  estimateTokensFromText,
  getRequestGeo,
  getOrCreateSessionId,
  isBypassAuthorized,
} from '@/lib/security/demo-guardrails';
import { getPgPool } from '@/lib/db/pool';

export const maxDuration = 30;

function extractLatestUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role === 'user') {
      const partsText = Array.isArray(msg.parts)
        ? msg.parts
            .filter(
              (p): p is { type: 'text'; text: string } =>
                typeof p === 'object' &&
                p !== null &&
                p.type === 'text' &&
                typeof (p as { text?: unknown }).text === 'string'
            )
            .map((p) => p.text)
            .join('\n')
        : '';
      if (partsText.trim().length > 0) {
        return partsText;
      }
    }
  }
  return '';
}

function jsonLimitResponse(
  sessionId: string,
  error: string,
  status = 429
): Response {
  const res = new Response(JSON.stringify({ error }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
  return applySessionCookie(res, sessionId);
}

export async function POST(req: Request) {
  let sessionId: string | null = null;

  try {
    const config = getOpsDeskConfig();
    const geo = getRequestGeo(req);

    let messages: UIMessage[];
    try {
      const body = (await req.json()) as { messages?: unknown };
      if (!Array.isArray(body?.messages)) {
        return new Response(
          JSON.stringify({ error: 'Invalid request: messages array is required.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      messages = body.messages as UIMessage[];
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const bypassRateLimits = isBypassAuthorized(req);
    const session = await getOrCreateSessionId();
    sessionId = session.sessionId;

    if (!bypassRateLimits) {
      const latestUserText = extractLatestUserText(messages);
      if (latestUserText.length > DEMO_LIMITS.maxInputChars) {
        return jsonLimitResponse(
          sessionId,
          `Input exceeds the ${DEMO_LIMITS.maxInputChars}-character demo limit.`,
          400
        );
      }

      const estimatedTurnTokens = estimateTokensFromText(latestUserText);
      await ensureTesterSessionRow(sessionId, geo);

      const pool = getPgPool();
      const today = new Date().toISOString().slice(0, 10);

      await pool.query(
        `
        INSERT INTO daily_demo_usage (usage_date, request_count, estimated_tokens)
        VALUES ($1::date, 0, 0)
        ON CONFLICT (usage_date) DO NOTHING
        `,
        [today]
      );

      const sessionResult = await pool.query<{
        message_count: number;
        estimated_tokens: number;
        escalation_count: number;
        window_started_at: string | Date;
        window_requests: number;
        last_seen_at: string | Date | null;
      }>(
        `
        SELECT
          message_count,
          estimated_tokens,
          escalation_count,
          window_started_at,
          window_requests,
          last_seen_at
        FROM tester_sessions
        WHERE session_id = $1
        `,
        [sessionId]
      );
      const sessionRow = sessionResult.rows[0];
      if (sessionRow) {
        if (sessionRow.message_count >= DEMO_LIMITS.maxMessagesPerSession) {
          return jsonLimitResponse(
            sessionId,
            `Live demo limit reached: maximum ${DEMO_LIMITS.maxMessagesPerSession} messages per session.`
          );
        }
        if (
          sessionRow.estimated_tokens + estimatedTurnTokens >
          DEMO_LIMITS.maxEstimatedTokensPerSession
        ) {
          return jsonLimitResponse(
            sessionId,
            `Live demo token cap reached for this session (${DEMO_LIMITS.maxEstimatedTokensPerSession.toLocaleString()} estimated tokens).`
          );
        }
      }

      const dailyResult = await pool.query<{
        request_count: number;
        estimated_tokens: number;
      }>(
        `
        SELECT request_count, estimated_tokens
        FROM daily_demo_usage
        WHERE usage_date = $1::date
        `,
        [today]
      );

      const dailyRow = dailyResult.rows[0];
      if (dailyRow) {
        if (dailyRow.request_count >= DEMO_LIMITS.maxDailyRequests) {
          return jsonLimitResponse(
            sessionId,
            'Daily live demo request limit reached. Please try again tomorrow.'
          );
        }
        if (
          dailyRow.estimated_tokens + estimatedTurnTokens >
          DEMO_LIMITS.maxDailyEstimatedTokens
        ) {
          return jsonLimitResponse(
            sessionId,
            'Daily live demo token budget reached. Please try again tomorrow.'
          );
        }
      }

      await pool.query(
        `
        UPDATE tester_sessions
        SET
          message_count = message_count + 1,
          estimated_tokens = estimated_tokens + $2,
          last_seen_at = NOW()
        WHERE session_id = $1
        `,
        [sessionId, estimatedTurnTokens]
      );

      await pool.query(
        `
        INSERT INTO daily_demo_usage (usage_date, request_count, estimated_tokens)
        VALUES ($1::date, 1, $2)
        ON CONFLICT (usage_date)
        DO UPDATE SET
          request_count = daily_demo_usage.request_count + 1,
          estimated_tokens = daily_demo_usage.estimated_tokens + EXCLUDED.estimated_tokens,
          updated_at = NOW()
        `,
        [today, estimatedTurnTokens]
      );

      await pool.query(
        `
        INSERT INTO daily_demo_geo_usage (usage_date, country_code, request_count, estimated_tokens)
        VALUES ($1::date, $2, 1, $3)
        ON CONFLICT (usage_date, country_code)
        DO UPDATE SET
          request_count = daily_demo_geo_usage.request_count + 1,
          estimated_tokens = daily_demo_geo_usage.estimated_tokens + EXCLUDED.estimated_tokens,
          updated_at = NOW()
        `,
        [today, geo.countryCode, estimatedTurnTokens]
      );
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
        escalateIssue: createEscalateIssueTool({ sessionId, bypassRateLimits }),
      },
      stopWhen: isStepCount(config.maxSteps),
      onError({ error }) {
        console.error(error);
      },
    });

    const response = result.toUIMessageStreamResponse();
    return applySessionCookie(response, sessionId);
  } catch (err) {
    console.error('Error in POST /api/chat:', err);
    const res = new Response(
      JSON.stringify({ error: 'Internal server error while processing chat request.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
    return sessionId ? applySessionCookie(res, sessionId) : res;
  }
}