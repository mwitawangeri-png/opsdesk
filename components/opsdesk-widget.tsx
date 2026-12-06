'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { MarkdownMessage } from './markdown-message';

interface OpsDeskWidgetProps {
  brandName: string;
}

export function OpsDeskWidget({ brandName }: OpsDeskWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, error } = useChat();

  const isBusy = status === 'submitted' || status === 'streaming';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isBusy) return;
    setInput('');
    await sendMessage({ text: trimmed });
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen ? (
        <div className="flex h-[500px] w-[380px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-900 px-4 py-3 text-white">
            <div>
              <h2 className="text-sm font-semibold">{brandName}</h2>
              <p className="text-xs text-zinc-400">SOP &amp; Escalation Assistant</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={`Minimize ${brandName}`}
              className="rounded-md px-2 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
            >
              Minimize
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.length === 0 && (
              <div className="rounded-xl bg-zinc-50 p-3 text-xs leading-relaxed text-zinc-600">
                Ask about company SOPs (refunds, SLAs, escalations) or report an issue that needs
                review.
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <span className="mb-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                  {m.role === 'user' ? 'You' : brandName}
                </span>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                    m.role === 'user'
                      ? 'whitespace-pre-wrap bg-zinc-900 text-sm text-white'
                      : 'bg-zinc-100 text-zinc-800'
                  }`}
                >
                  {m.parts.map((part, idx) => {
                    if (part.type === 'text') {
                      if (m.role === 'assistant') {
                        return <MarkdownMessage key={idx} content={part.text} />;
                      }
                      return <span key={idx}>{part.text}</span>;
                    }
                    if (part.type.startsWith('tool-')) {
                      return (
                        <div
                          key={idx}
                          className="my-1 rounded bg-zinc-200/70 px-2 py-1 font-mono text-[11px] text-zinc-600"
                        >
                          Running {part.type.replace('tool-', '')}...
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            ))}

            {isBusy && (
              <div className="text-xs text-zinc-400">
                {status === 'submitted' ? 'Thinking...' : 'Responding...'}
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                Something went wrong. Please try again.
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-zinc-200 p-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask an SOP question or escalate..."
                disabled={isBusy}
                className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-zinc-900 disabled:bg-zinc-50"
              />
              <button
                type="submit"
                disabled={isBusy || !input.trim()}
                className="rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-40"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-zinc-800"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>{brandName}</span>
        </button>
      )}
    </div>
  );
}