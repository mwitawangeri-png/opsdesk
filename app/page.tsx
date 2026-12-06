'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';

import { OpsDeskWidget } from '@/components/opsdesk-widget';
import { getOpsDeskConfig } from '@/lib/config/opsdesk';

export default function HomePage() {
  const { brandName } = getOpsDeskConfig();

  const [input, setInput] = useState('');
  const { messages, sendMessage, status } = useChat();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status !== 'ready') return;

    sendMessage({ text: input });
    setInput('');
  };

  return (
    <main className="min-h-screen bg-zinc-100 p-8 text-zinc-900">
      <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Operations Portal
        </p>
        <h1 className="mt-2 text-2xl font-bold">{brandName} Workspace</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Use the floating chat button in the bottom-right corner to check SOPs, review
          refund or SLA thresholds, or escalate exceptions.
        </p>
      </div>

      <OpsDeskWidget brandName={brandName} />
    </main>
  );
}