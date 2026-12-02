import { google } from '@ai-sdk/google';
import { convertToModelMessages, isStepCount, streamText, type UIMessage } from 'ai';

import { searchSopsTool } from '@/lib/ai/tools/search-sops';
import { escalateIssueTool } from '@/lib/ai/tools/escalate-issue';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: google('gemini-3.5-flash-lite'),
    instructions:[
        'You are OpsDesk, an operations and SOP triage assistant.',
        'Always call searchSops before answering questions about company policies, refunds, SLAs, or escalation rules.',
        'Cite the SOP title and ID (for example, [sop-refund-01]) in your answer. If no matching SOP covers the policy, state that clearly rather than guessing.',
        'Call escalateIssue when a situation requires human escalation, policy override, urgent SLA/security handling, or operational action—and pass the relevant sopId when an SOP applies.',
        'Do not call escalateIssue twice for the exact same issue in a single turn; once escalated, report the outcome clearly to the user.',].join(' '),
    messages: await convertToModelMessages(messages),
    tools: {
        searchSops: searchSopsTool,
        escalateIssue: escalateIssueTool,
    },
    stopWhen: isStepCount(5),
    onError( {error}){
        console.error(error);
    },
  });

  return result.toUIMessageStreamResponse();
}