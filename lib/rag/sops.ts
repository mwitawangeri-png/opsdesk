export interface SopDocument {
  id: string;
  title: string;
  category: 'refunds' | 'escalation' | 'sla';
  content: string;
}

export const COMPANY_SOPS: SopDocument[] = [
  {
    id: 'sop-refund-01',
    title: 'Enterprise & Standard Refund Policy',
    category: 'refunds',
    content:
      'Standard plans are eligible for a full refund within 14 days of initial purchase if usage is under 500 API calls. Refunds over $500 or requests past 14 days require Tier-2 Billing Manager escalation.',
  },
  {
    id: 'sop-sla-02',
    title: 'Incident Severity & SLA Response Windows',
    category: 'sla',
    content:
      'P1 Critical (complete service outage) requires acknowledgment within 15 minutes and immediate escalation to the on-call engineer. P2 High (degraded performance) has a 2-hour response SLA.',
  },
  {
    id: 'sop-esc-03',
    title: 'Customer Escalation & Security Reporting',
    category: 'escalation',
    content:
      'Any report involving suspected data exposure, unauthorized access, or legal threats must be escalated immediately as High Priority to Security & Ops without promising timeline guarantees.',
  },
  {
    id: 'sop-refund-04',
    title: 'Duplicate Charges & Billing Disputes',
    category: 'refunds',
    content:
      'Confirmed duplicate charges on the same billing cycle qualify for a full refund regardless of the 14-day window once verified against payment records. Chargebacks or formal invoice disputes must be escalated to Finance and flagged before issuing credits.',
  },
  {
    id: 'sop-sla-05',
    title: 'After-Hours, Weekends & Holiday Coverage',
    category: 'sla',
    content:
      'Routine billing and account questions received outside business hours or on holidays target the next business day for first response. Only P1 outages and active security alerts trigger immediate off-hours escalation.',
  },
  {
    id: 'sop-esc-06',
    title: 'VIP Contract Overrides & Custom Terms',
    category: 'escalation',
    content:
      'Verbal promises or Slack mentions do not override standard contract terms. Any request for custom SLAs, extended payment terms, or exceptions to published limits requires written approval from Ops Leadership and escalation via the triage workflow.',
  },
  {
    id: 'sop-esc-07',
    title: 'Client Onboarding Handoff & Access Requests',
    category: 'escalation',
    content:
      'New workspace provisioning, role changes, or revoking access for departed team members must follow the documented onboarding checklist. Never share shared credentials in chat; escalate elevated permission requests to an Admin.',
  },
];