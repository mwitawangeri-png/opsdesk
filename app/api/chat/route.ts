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

export const maxDuration = 30;

export async function POST(req: Request) {
  const config = getOpsDeskConfig();

  let messages: UIMessage[];
  try {
    const body = (await req.json()) as { messages?: unknown };
    if (!Array.isArray(body?.messages)) {
      return new Response(JSON.stringify({ error: 'Invalid request: messages array is required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    messages = body.messages as UIMessage[];
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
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

  return result.toUIMessageStreamResponse();
}