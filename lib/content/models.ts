export interface Model { slug: string; name: string; short: string; title: string; sub: string; how: { t: string; d: string }[]; good: string[]; note?: string }
export const MODELS: Model[] = [
  {
    slug: 'subscription', name: 'Subscription Billing', short: 'Recurring billing, automated end-to-end',
    title: 'Recurring billing, automated end-to-end',
    sub: 'Monthly, quarterly or annual invoices generated for the full life of the contract.',
    how: [
      { t: 'Set the term and cadence', d: 'Enter the contract value, start and end dates, and how often you bill.' },
      { t: 'Invoices are scheduled', d: 'Each billing period becomes a numbered invoice with the right dates and exact amount.' },
      { t: 'Revenue is spread evenly', d: 'The same deal produces a ratable revenue schedule across the term.' },
    ],
    good: ['SaaS and software licences', 'Retainers and managed services', 'Memberships and support plans'],
  },
  {
    slug: 'one-time', name: 'One-time & Fixed Fee', short: 'A single invoice with the right terms',
    title: 'One deal. One invoice. Zero friction.',
    sub: 'Bill a fixed fee on signature or at delivery, with payment terms applied automatically.',
    how: [
      { t: 'Enter the fixed fee', d: 'Total value, dates and payment terms are all you need.' },
      { t: 'Invoice is created', d: 'A single invoice is generated and ready to send.' },
      { t: 'Track to payment', d: 'Move it from draft to sent to paid and watch aging take care of lateness.' },
    ],
    good: ['Fixed-price projects', 'Set-up and onboarding fees', 'Equipment and licences'],
  },
  {
    slug: 'milestone', name: 'Milestone Billing', short: 'Invoice as each deliverable is completed',
    title: 'Bill as the work is delivered',
    sub: 'Create invoices for each milestone on a deal and track them one by one.',
    how: [
      { t: 'Create the deal', d: 'Record the full contract value and project dates.' },
      { t: 'Add milestone invoices', d: 'Add an invoice for each deliverable with its own amount and due date.' },
      { t: 'Follow the money', d: 'See milestones billed, collected and still to bill on the deal page.' },
    ],
    good: ['Software and design projects', 'Construction and installation', 'Consulting engagements'],
    note: 'Milestone amounts are entered by you; BillFromDeal does not infer them.',
  },
];
export const getModel = (slug: string) => MODELS.find((m) => m.slug === slug);
