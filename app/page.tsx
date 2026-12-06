'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';

import { OpsDeskWidget } from '@/components/opsdesk-widget';
import { getOpsDeskConfig } from '@/lib/config/opsdesk';

// -------------- Added variables
const capabilities = [
  {
    title: 'Grounded SOP Retrieval',
    description:
      'Searches seeded company SOPs in Postgres with pgvector so answers stay tied to approved refund, SLA, and escalation policies.',
  },
  {
    title: 'Automated Escalation & Audits',
    description:
      'Sends structured escalation payloads to n8n with secret-header auth and timeouts while logging every outcome to escalation_audits.',
  },
  {
    title: 'Drop-In Client Widget',
    description:
      'Mounts a floating bottom-right triage panel that preserves conversation history across open and close states.',
  },
];

const integrationSteps = [
  {
    step: '01',
    title: 'Provision Postgres + pgvector',
    detail:
      'Enable the vector extension and create the sops (1536-dim embeddings) and escalation_audits tables.',
  },
  {
    step: '02',
    title: 'Configure Environment Variables',
    detail:
      'Set GOOGLE_GENERATIVE_AI_API_KEY, DATABASE_URL, N8N_ESCALATION_WEBHOOK_URL, N8N_WEBHOOK_SECRET, and optional OPSDESK_BRAND_NAME.',
  },
  {
    step: '03',
    title: 'Seed Client SOPs',
    detail:
      'Populate the client’s policy documents and run npx tsx scripts/seed-sops.ts to index embeddings.',
  },
  {
    step: '04',
    title: 'Connect n8n & Mount the Widget',
    detail:
      'Point your n8n escalation webhook to Slack, email, or a ticketing queue, and render <OpsDeskWidget /> on your portal.',
  },
];

// -------------- Added variables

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
    <main className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="mx-auto max-w-5xl px-6 py-14">
        {/* Hero */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            B2B Operations &amp; Triage Agent
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {brandName} — SOP Lookups &amp; Escalation Triage
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600">
            Built with Next.js App Router, Vercel AI SDK, Gemini, Postgres + pgvector, and
            n8n webhooks. {brandName} answers operational policy questions using cited SOPs
            and escalates exceptions with an auditable trail.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium text-zinc-700">
            <span className="rounded-full bg-zinc-100 px-3 py-1.5">
              Next.js + AI SDK Streaming
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1.5">
              pgvector RAG (1536d)
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1.5">
              n8n Webhook + Audit Log
            </span>
          </div>
        </section>

        {/* Capabilities */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-zinc-900">Core Capabilities</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {capabilities.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
              >
                <h3 className="text-sm font-semibold text-zinc-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Integration Guide */}
        <section className="mt-10 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-zinc-900">Client Integration Steps</h2>
          <p className="mt-1 text-sm text-zinc-600">
            How to deploy {brandName} for a new client environment:
          </p>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2">
            {integrationSteps.map((item) => (
              <li
                key={item.step}
                className="rounded-xl border border-zinc-100 bg-zinc-50 p-4"
              >
                <span className="font-mono text-xs font-semibold text-zinc-500">
                  STEP {item.step}
                </span>
                <h3 className="mt-1 text-sm font-semibold text-zinc-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <OpsDeskWidget brandName={brandName} />
    </main>
  );
}