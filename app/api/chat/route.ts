import { google } from '@ai-sdk/google';
import { convertToModelMessages, streamText, type UIMessage } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: google('gemini-3.5-flash-lite'),
    instructions:
      'You are OpsDesk, an operations and SOP triage assistant. Be clear, accurate, and grounded in verified details.',
    messages: await convertToModelMessages(messages),
    onError( {error}){
        console.error(error);
    },
  });

  return result.toUIMessageStreamResponse();
}