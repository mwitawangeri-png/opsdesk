import { google } from '@ai-sdk/google';
import { convertToModelMessages, isStepCount, streamText, type UIMessage } from 'ai';

import { searchSopsTool } from '@/lib/ai/tools/search-sops';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: google('gemini-3.5-flash-lite'),
    instructions:[
      'You are OpsDesk, an operations and SOP triage assistant.', 
      'Always call searchSops before answering questions about company policies, refunds, SLAs, or escalation rules.',
      'Cite the SOP title and ID (for example, [sop-refund-01]) in your answer. If no matching SOP covers the policy, state that clearly rather than guessing.',].join(' '),
    messages: await convertToModelMessages(messages),
    tools: {
        searchSops: searchSopsTool,
    },
    stopWhen: isStepCount(5),
    onError( {error}){
        console.error(error);
    },
  });

  return result.toUIMessageStreamResponse();
}