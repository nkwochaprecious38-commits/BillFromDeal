export interface SolutionBlock { tag: string; title: string; desc: string; items: { t: string; d: string }[]; link?: { label: string; href: string } }
export interface Solution { slug: string; name: string; short: string; title: string; sub: string; stats: { v: string; l: string }[]; statement: string; blocks: SolutionBlock[] }

export const SOLUTIONS: Solution[] = [
  {
    slug: 'finance-accounting', name: 'Finance & Accounting', short: 'Close faster and manage cash flow with confidence',
    title: 'Less chaos, more cash-flow clarity.',
    sub: 'Help finance and accounting teams bill on time, collect faster and know exactly what has been earned — with one trail from deal to revenue.',
    stats: [{ v: '1', l: 'source of truth per deal' }, { v: '0', l: 'manual invoice re-keying' }, { v: '4', l: 'aging buckets, auto-assigned' }],
    statement: 'BillFromDeal gives CFOs cash-flow clarity and controllers the speed and accuracy to close the books with confidence.',
    blocks: [
      { tag: 'Automate workflows', title: 'Automate deal-to-cash across the whole cycle', desc: 'Contract terms flow into invoices, invoices into collections and collections into reports — without a single re-entry.', items: [{ t: 'Centralized workflows', d: 'Customers, deals, invoices and payments live in one connected system.' }, { t: 'AI that does the typing', d: 'Extract terms from a contract, review, save. The schedule builds itself.' }], link: { label: 'Explore Billing', href: '/products/billing' } },
      { tag: 'Get paid faster', title: 'Get paid faster with disciplined collections', desc: 'Aging, overdue tracking and AI-drafted reminders keep receivables moving.', items: [{ t: 'Collections without chasing', d: 'See every overdue invoice with days late and balance due.' }, { t: 'Any model, any customer', d: 'Monthly, quarterly, annual, one-time or milestone — all tracked identically.' }], link: { label: 'Explore Collections', href: '/products/collections' } },
      { tag: 'Close faster', title: 'Close faster, stay consistent', desc: 'Ratable recognition schedules and deferred revenue balances are ready before the month ends.', items: [{ t: 'Revenue close, simplified', d: 'Recognized and deferred revenue per month, reproducible from the deal terms.' }, { t: 'Audit-friendly trail', d: 'Every figure traces back to a deal you can open and inspect.' }], link: { label: 'Explore Revenue Recognition', href: '/products/revenue-recognition' } },
      { tag: 'See everything', title: 'Reporting across the entire revenue cycle', desc: 'MRR, ARR, billed vs collected and AR aging update the moment your data does.', items: [{ t: 'Real-time dashboard', d: 'Know where you stand without building a report.' }, { t: 'Exports on demand', d: 'CSV for deals and invoices whenever your accountant asks.' }], link: { label: 'Explore Reporting', href: '/products/reporting' } },
    ],
  },
  {
    slug: 'revops', name: 'RevOps', short: 'Align go-to-market and finance with unified revenue data',
    title: 'One revenue record that sales and finance both trust.',
    sub: 'Close the gap between what was sold and what is billed. Every deal carries its commercial terms all the way into the invoice.',
    stats: [{ v: '1', l: 'deal record for sales and finance' }, { v: '5', l: 'billing cadences supported' }, { v: '12', l: 'months of billed-vs-collected view' }],
    statement: 'When the deal is the source of truth, handoffs between sales and finance stop being a source of errors.',
    blocks: [
      { tag: 'Handoff', title: 'Hand off a deal, not a spreadsheet', desc: 'Capture value, term, billing frequency and payment terms once. Finance gets the invoice schedule without a meeting.', items: [{ t: 'Structured deal intake', d: 'Required fields prevent incomplete handoffs.' }, { t: 'Contract on file', d: 'The signed document is stored privately and linked to the deal.' }], link: { label: 'See Billing', href: '/products/billing' } },
      { tag: 'Visibility', title: 'See pipeline turn into revenue', desc: 'Track every active deal from signature to invoice to payment to recognized revenue.', items: [{ t: 'Deal status', d: 'Draft, active, completed and cancelled states.' }, { t: 'Customer view', d: 'All deals and invoices per customer in one place.' }], link: { label: 'See Reporting', href: '/products/reporting' } },
      { tag: 'Renewals', title: 'Never miss a renewal date', desc: 'End dates are first-class data, so upcoming renewals are visible long before they matter.', items: [{ t: 'Term-aware', d: 'Start and end dates drive billing and recognition.' }, { t: 'Clean ARR', d: 'ARR is calculated from contract value and term, not guessed.' }], link: { label: 'See pricing', href: '/pricing' } },
    ],
  },
  {
    slug: 'product-engineering', name: 'Product & Engineering', short: 'Launch with scalable, configurable billing',
    title: 'Ship products without building a billing back-office.',
    sub: 'Founders and product teams can stand up deal-based billing today and leave the invoicing logic to BillFromDeal.',
    stats: [{ v: '0', l: 'billing code to write' }, { v: '1', l: 'database with row-level security' }, { v: '∞', l: 'exports via CSV' }],
    statement: 'Your engineers should be building product. BillFromDeal handles the invoicing, tracking and reporting around every deal.',
    blocks: [
      { tag: 'Launch', title: 'Start billing in an afternoon', desc: 'Create a deal, choose a cadence and the schedule is live. No billing engine to configure.', items: [{ t: 'Flexible cadences', d: 'Monthly, quarterly, annual, one-time and milestone.' }, { t: 'Sensible defaults', d: 'Payment terms, numbering and periods pre-filled.' }], link: { label: 'Explore billing models', href: '/billing-models' } },
      { tag: 'Control', title: 'Your data, your rules', desc: 'Every row is protected by row-level security in your own account and exportable at any time.', items: [{ t: 'Private by default', d: 'No one else can read your customers, deals or contracts.' }, { t: 'No lock-in', d: 'Export to CSV whenever you like.' }], link: { label: 'Read about security', href: '/security' } },
      { tag: 'AI', title: 'AI where it helps, math where it counts', desc: 'AI reads contracts and drafts messages. Every number is computed deterministically.', items: [{ t: 'Reviewed extraction', d: 'Nothing is saved until you approve it.' }, { t: 'Usage limits', d: 'Clear monthly AI allowances per plan.' }], link: { label: 'Explore AI', href: '/ai' } },
    ],
  },
  {
    slug: 'agencies-consultants', name: 'Agencies & Consultants', short: 'Get your projects paid and grow your practice',
    title: 'Get every engagement billed and paid.',
    sub: 'Retainers, fixed-fee projects and milestone work — tracked, invoiced and collected without the admin.',
    stats: [{ v: '3', l: 'ways to bill: retainer, fixed-fee, milestone' }, { v: '1', l: 'place for every client contract' }, { v: '90+', l: 'day aging bucket tracked' }],
    statement: 'Spend your time on clients, not on chasing paperwork.',
    blocks: [
      { tag: 'Retainers', title: 'Recurring retainers on autopilot', desc: 'Set the monthly fee once and invoices are scheduled for the whole engagement.', items: [{ t: 'Monthly invoices', d: 'Generated for the full term with correct due dates.' }, { t: 'Clear periods', d: 'Each invoice shows the period it covers.' }], link: { label: 'Subscription billing', href: '/billing-models/subscription' } },
      { tag: 'Projects', title: 'Fixed-fee and milestone projects', desc: 'Invoice on signature or as each milestone lands — and track every payment.', items: [{ t: 'Milestone invoices', d: 'Add and track an invoice per milestone.' }, { t: 'Paid tracking', d: 'Know which milestones are still outstanding.' }], link: { label: 'Milestone billing', href: '/billing-models/milestone' } },
      { tag: 'Collections', title: 'Polite, consistent follow-up', desc: 'AI drafts reminders for late invoices using the real details.', items: [{ t: 'Overdue list', d: 'Who owes what, and for how long.' }, { t: 'Drafted reminders', d: 'Edit and send from your own email.' }], link: { label: 'Collections', href: '/products/collections' } },
    ],
  },
];
export const getSolution = (slug: string) => SOLUTIONS.find((s) => s.slug === slug);
