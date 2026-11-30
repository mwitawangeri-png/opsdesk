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
  ];