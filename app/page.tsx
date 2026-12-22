import { OpsDeskWidget } from '@/components/opsdesk-widget';
import { getOpsDeskConfig } from '@/lib/config/opsdesk';

const painPoints = [
  {
    tag: 'Playbooks',
    title: 'Buried SOPs & Scattered Docs',
    description:
      'Critical refund rules, SLA windows, and handoff steps live in documents nobody opens mid-shift when answers are needed fast.',
  },
  {
    tag: 'Consistency',
    title: 'Guesswork Across Shifts',
    description:
      'Without a single source of truth, teammates interpret policies differently—creating uneven customer and internal replies.',
  },
  {
    tag: 'Accountability',
    title: 'Dropped Exceptions & No Log',
    description:
      'Urgent edge cases get lost in chats or lack context when escalated, leaving operators blind to what succeeded or failed.',
  },
];

const workflowSteps = [
  {
    step: '01',
    title: 'Load Your Operating Rules',
    description:
      'Index your approved refund, SLA, and escalation SOPs so policy answers stay anchored to real documentation.',
  },
  {
    step: '02',
    title: 'Answer & Triage in Real Time',
    description:
      'Operators and teams get clear policy guidance with SOP references—or automatic escalation when a threshold is crossed.',
  },
  {
    step: '03',
    title: 'Route & Audit Every Escalation',
    description:
      'Exceptions dispatch to your webhook workflow with structured details while every attempt is recorded in an audit log.',
  },
];

const trustPillars = [
  {
    title: 'Policy-Grounded Responses',
    description:
      'Checks your documented SOPs before answering instead of inventing rules or guessing edge-case limits.',
  },
  {
    title: 'Structured Escalation Handoffs',
    description:
      'Packages severity, category, SOP context, and summary cleanly for downstream workflows and human reviewers.',
  },
  {
    title: 'Complete Escalation Audit Trail',
    description:
      'Records both successful and failed escalation attempts with status codes, error details, and timestamps.',
  },
  {
    title: 'Client-Ready Branding & Config',
    description:
      'Swap brand naming, SOP sets, and webhook routing per client deployment without rewriting core agent logic.',
  },
];

const WALKTHROUGH_YOUTUBE_ID = 'T6tyTGneqFQ';
const WALKTHROUGH_WATCH_URL = `https://www.youtube.com/watch?v=${WALKTHROUGH_YOUTUBE_ID}`;
const WALKTHROUGH_EMBED_URL = `https://www.youtube-nocookie.com/embed/${WALKTHROUGH_YOUTUBE_ID}?rel=0`;

export default function HomePage() {
  const { brandName } = getOpsDeskConfig();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-slate-900 selection:text-white">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
              OD
            </span>
            <span className="text-base font-bold tracking-tight text-slate-900">
              {brandName}
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#problem" className="transition hover:text-slate-900">
              Why {brandName}
            </a>
            <a href="#how-it-works" className="transition hover:text-slate-900">
              How It Works
            </a>
            <a href="#walkthrough" className="transition hover:text-slate-900">Walkthrough</a>
            <a href="#live-test" className="transition hover:text-slate-900">
              Live Demo
            </a>
            <a href="#reliability" className="transition hover:text-slate-900">
              Reliability
            </a>
          </nav>

          <a
            href="#live-test"
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            Try Triage Widget
          </a>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="border-b border-slate-200/70 bg-gradient-to-b from-white to-slate-50">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                SOP &amp; Escalation Triage Agent
              </div>

              <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Stop losing time to scattered SOPs and dropped escalations.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {brandName} gives founders and operations teams fast, policy-grounded answers
                from your own SOPs—and escalates high-stakes exceptions to your team with a
                full audit log.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#live-test"
                  className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  Test Live Triage Flow
                </a>
                <a
                  href="#how-it-works"
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  See How It Works
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-6 border-t border-slate-200/80 pt-6 text-xs text-slate-600">
                <div>
                  <span className="font-semibold text-slate-900">SOP-Grounded</span> — Cites
                  approved policy rules
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Exception Routing</span> —
                  Escalates over-limit requests
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Audit Logged</span> — Tracks
                  every escalation attempt
                </div>
              </div>
            </div>

            {/* Visual + Triage Preview Card */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
                <img
                  src="https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1000&q=80"
                  alt="Operations team reviewing workflows and escalations"
                  className="h-44 w-full object-cover"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Live Triage Example
                    </span>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                      Escalated
                    </span>
                  </div>

                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800">
                    “A VIP customer is requesting a $750 refund.”
                  </div>

                  <div className="mt-3 space-y-2 rounded-xl border border-slate-200/90 bg-white p-3.5 text-xs text-slate-700">
                    <p className="font-semibold text-slate-900">{brandName} Triage Steps</p>
                    <p className="flex items-center gap-2">
                      <span className="font-bold text-emerald-600">✓</span>
                      <span>Checked standard refund policy &amp; approval threshold</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="font-bold text-emerald-600">✓</span>
                      <span>Identified exception requiring human review</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="font-bold text-emerald-600">✓</span>
                      <span>Sent escalation payload &amp; wrote audit record</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pain Points */}
        <section id="problem" className="mx-auto max-w-6xl px-6 py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              The Bottleneck
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Growing teams break from inconsistent execution, not lack of effort.
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {painPoints.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:shadow-md"
              >
                <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  {item.tag}
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid items-end gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Workflow
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  How {brandName} handles everyday SOPs and exceptions
                </h2>
              </div>
              <p className="text-sm text-slate-600 lg:col-span-5">
                Designed so operators get fast policy answers routine cases—and immediate
                escalation with context when something needs human sign-off.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {workflowSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-6"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 font-mono text-xs font-bold text-white">
                    {item.step}
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Video Walkthrough */}
        <section id="walkthrough" className="mx-auto max-w-6xl px-6 py-16">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Walkthrough
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  Watch {brandName} in action
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  See how {brandName} handles SOP lookups, a $750 refund exception, and
                  audit logging.
                </p>
              </div>
              <a
                href={WALKTHROUGH_WATCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-slate-700 underline underline-offset-4 hover:text-slate-900"
              >
                Watch on YouTube
              </a>
            </div>

            <div className="mt-6 aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
              <iframe
                className="h-full w-full"
                src={WALKTHROUGH_EMBED_URL}
                title={`${brandName} SOP & Escalation Triage Walkthrough`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        </section>

        {/* Interactive Sandbox Callout */}
        <section id="live-test" className="mx-auto max-w-6xl px-6 py-16">
          <div className="overflow-hidden rounded-3xl bg-slate-900 p-8 text-white shadow-xl sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">
                  Interactive Sandbox
                </span>
                <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                  Try {brandName} right now in the floating chat widget
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Open the chat button in the bottom-right corner and test how {brandName}{' '}
                  looks up SOPs and escalates exceptions in real time.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm">
                    <span className="font-semibold text-emerald-300">SOP Lookup:</span>{' '}
                    “What is our standard refund policy and SLA response time?”
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm">
                    <span className="font-semibold text-amber-300">Escalation Test:</span>{' '}
                    “A customer is asking for a $750 refund exception—please help escalate.”
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                  <img
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80"
                    alt="Support and operations specialists collaborating"
                    className="h-52 w-full object-cover opacity-90"
                  />
                  <div className="p-4 text-xs text-slate-300">
                    Click the <span className="font-semibold text-white">bottom-right chat icon</span>{' '}
                    to start a conversation. Your thread stays open as you browse.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust & Reliability */}
        <section id="reliability" className="mx-auto max-w-6xl px-6 pb-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Built for Operations
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Practical guardrails founders can trust
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {trustPillars.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
        {/* Scheduling CTA */}
        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="rounded-2xl border border-slate-200 bg-slate-900 p-8 text-white shadow-sm sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                  Ready to Deploy
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">
                  See {brandName} wired to your own SOPs
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Book a quick 15-minute walkthrough to map out your company playbooks,
                  approval limits, and escalation workflows.
                </p>
              </div>

              <a
                href="https://calendar.app.google/vsANtbZtCMaKAuK89"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-200"
              >
                Book a 15-Min Walkthrough
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-6 text-xs text-slate-500 sm:flex-row">
          <span>{brandName} — SOP &amp; Escalation Triage</span>
          <span>Built for clear operations, reliable escalations, and full visibility.</span>
        </div>
      </footer>

      <OpsDeskWidget brandName={brandName} />
    </div>
  );
}