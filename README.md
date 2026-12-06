# OpsDesk — SOP & Escalation Triage Agent

OpsDesk is a B2B operations and triage AI agent built with **Next.js (App Router)**, **Vercel AI SDK**, **Google Gemini**, **Postgres + `pgvector`**, and **n8n**. It answers operational policy questions using grounded Retrieval-Augmented Generation (RAG) over company Standard Operating Procedures (SOPs) and escalates exceptions to external workflows with a persistent audit trail.

---

## Architecture Overview

* **Frontend UI (`app/page.tsx`, `components/opsdesk-widget.tsx`):** Landing/integration overview paired with a floating, toggleable chat widget powered by `@ai-sdk/react` (`useChat`).
* **Agent Orchestration (`app/api/chat/route.ts`):** Streaming Server-Sent Events (SSE) endpoint using `streamText` with multi-step tool execution (`isStepCount(5)`).
* **SOP Knowledge Base (`lib/rag/search.ts`, `lib/rag/sops.ts`):** Semantic cosine similarity search (`<=>`) against 1536-dimensional `gemini-embedding-001` vectors stored in PostgreSQL (`pgvector`).
* **Escalation & Audit Trail (`lib/ai/tools/escalate-issue.ts`, `lib/db/escalation-audit.ts`):** Dispatches structured JSON payloads to an n8n webhook with shared-secret authentication (`x-opsdesk-secret`) and a 10-second timeout (`AbortSignal.timeout`), logging every `'succeeded'` and `'failed'` attempt to `escalation_audits`.
* **Client Configuration (`lib/config/opsdesk.ts`):** Centralizes brand naming, webhook routing, timeouts, and step limits per deployment.

---

## Prerequisites

* **Node.js** 18.18+ (or 20+)
* **PostgreSQL** database with the **`pgvector`** extension enabled (e.g., Neon, Supabase, or self-hosted Postgres)
* **Google Gemini API Key** (`GOOGLE_GENERATIVE_AI_API_KEY`)
* **n8n** instance with a POST webhook workflow configured to verify `x-opsdesk-secret`

---

## Setup & Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` in the project root and populate your credentials:

```bash
cp .env.example .env.local
```

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key
DATABASE_URL=postgresql://user:password@host:5432/database
N8N_ESCALATION_WEBHOOK_URL=https://your-n8n-instance/webhook/opsdesk-escalate
N8N_WEBHOOK_SECRET=your_shared_webhook_secret
OPSDESK_BRAND_NAME=OpsDesk
```

*(Note: If your `DATABASE_URL` password contains special characters such as `@`, `:`, or `#`, URL-encode them.)*

### 3. Provision Database Tables

Run the following SQL against your PostgreSQL database to enable `pgvector` and create the `sops` and `escalation_audits` tables:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS sops (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS sops_category_idx ON sops (category);

CREATE TABLE IF NOT EXISTS escalation_audits (
  id BIGSERIAL PRIMARY KEY,
  ticket_id TEXT,
  sop_id TEXT,
  severity TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  customer_email TEXT,
  status TEXT NOT NULL,
  http_status INTEGER,
  error_message TEXT,
  webhook_response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS escalation_audits_created_at_idx
  ON escalation_audits (created_at DESC);

CREATE INDEX IF NOT EXISTS escalation_audits_severity_idx
  ON escalation_audits (severity);
```

### 4. Seed SOP Documents

Populate the `sops` table with 1536-dimensional embeddings:

```bash
npx tsx scripts/seed-sops.ts
```

Re-run this command whenever you add or edit SOP policies in `lib/rag/sops.ts`.

### 5. Start the Development Server

```bash
npm run dev
```

Open `http://localhost:3000` and click the floating chat launcher in the bottom-right corner.

---

## Project Structure

```text
├── app/
│   ├── api/chat/route.ts          # Streaming agent route & tool loop
│   └── page.tsx                   # Landing page + mounted OpsDeskWidget
├── components/
│   └── opsdesk-widget.tsx         # Floating expandable client chat widget
├── lib/
│   ├── ai/tools/
│   │   ├── search-sops.ts         # Semantic SOP retrieval tool
│   │   └── escalate-issue.ts      # n8n escalation webhook tool + audit logging
│   ├── config/
│   │   └── opsdesk.ts             # Centralized client & runtime config
│   ├── db/
│   │   ├── pool.ts                # Shared pg connection pool
│   │   ├── schema.sql             # Database DDL for sops and escalation_audits
│   │   └── escalation-audit.ts    # Audit log persistence helper
│   └── rag/
│       ├── sops.ts                # Client SOP definitions
│       └── search.ts              # Gemini embedding & pgvector search/seed logic
├── scripts/
│   └── seed-sops.ts               # CLI script to seed SOP embeddings into Postgres
└── .env.example                   # Environment variable template
```

---

## Verification Checklist

1. **SOP Retrieval:** Ask a policy question (e.g., refund limits or SLA response windows) and confirm cited SOP IDs are returned from Postgres.
2. **Escalation Flow:** Request an exception exceeding policy thresholds (e.g., a `$750` refund) and verify n8n receives the payload with `x-opsdesk-secret` and logs a `'succeeded'` record in `escalation_audits`.
3. **Failure & Timeout Safety:** Verify invalid webhook credentials or timeouts log a `'failed'` record in `escalation_audits` without crashing the chat stream.