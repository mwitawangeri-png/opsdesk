'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';

export default function OpsDeskChatPage() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status } = useChat();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status !== 'ready') return;

    sendMessage({ text: input });
    setInput('');
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col p-6">
      <h1 className="mb-4 text-xl font-semibold">OpsDesk — SOP &amp; Triage Agent</h1>

      <div className="mb-4 flex-1 space-y-3 overflow-y-auto rounded border p-4">
        {messages.map((message) => (
          <div key={message.id} className="whitespace-pre-wrap">
            <strong>{message.role === 'user' ? 'You: ' : 'OpsDesk: '}</strong>
            {message.parts.map((part, index) =>
              part.type === 'text' ? <span key={index}>{part.text}</span> : null
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about an SOP or escalation rule..."
          className="flex-1 rounded border px-3 py-2"
        />
        <button
          type="submit"
          disabled={status !== 'ready'}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {status === 'streaming' ? 'Thinking...' : 'Send'}
        </button>
      </form>
    </main>
  );
}