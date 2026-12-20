export interface Feature { tag: string; title: string; desc: string; bullets: string[] }
export interface ProductPage {
  slug: string; name: string; short: string; eyebrow: string; title: string; sub: string;
  whyTitle: string; why: { t: string; d: string }[];
  featTitle: string; featSub: string; features: Feature[];
  syncTitle: string; syncBullets: string[];
}

export const PRODUCTS: ProductPage[] = [
  {
    slug: 'billing', name: 'Billing', short: 'Generate invoices straight from deal terms', eyebrow: 'Billing',
    title: 'Turn deals into invoices, instantly',
    sub: 'Accurate billing for every pricing structure — generated from the deal itself, from signature to cash.',
    whyTitle: 'Scale your invoicing without scaling headcount',
    why: [
      { t: 'Stop retyping contracts', d: 'Enter a deal once — or let AI read the contract for you — and the full invoice schedule is built for you. No spreadsheets, no copy-paste.' },
      { t: 'Numbers that always add up', d: 'Schedules are calculated in exact cents, so a deal split across twelve invoices totals precisely the contract value. Every time.' },
      { t: 'Bill the day the deal closes', d: 'Invoices are created the moment a deal is saved, with issue dates, due dates and billing periods already set from your payment terms.' },
    ],
    featTitle: 'What BillFromDeal automates, so you don’t have to',
    featSub: 'Invoice generation, numbering, due dates and status tracking — handled from the first deal to the last payment.',
    features: [
      { tag: 'Automated invoicing', title: 'Generate invoices for any billing cadence', desc: 'Pick monthly, quarterly, annual, one-time or milestone billing. BillFromDeal turns the deal terms into dated, numbered invoices with the correct periods and due dates.', bullets: ['Deal-driven billing schedule creation', 'Sequential invoice numbers per account', 'Net-0 to Net-365 payment terms'] },
      { tag: 'Contract intelligence', title: 'Read terms straight from the contract', desc: 'Upload a PDF or paste contract text and the AI extracts the customer, value, dates, billing frequency and payment terms into a draft you review before anything is saved.', bullets: ['Structured, validated extraction', 'You approve every field before saving', 'Original contract stored privately'] },
      { tag: 'Milestones', title: 'Bill complex projects milestone by milestone', desc: 'For project work, add invoices for each milestone on the deal and track them individually through draft, sent and paid.', bullets: ['Add invoices to any deal', 'Per-invoice status and dates', 'Totals stay visible on the deal'] },
      { tag: 'Real-time adjustments', title: 'Change the deal. The schedule follows.', desc: 'Renegotiated a start date or value? Regenerate the unpaid part of the schedule in one click. Paid invoices are never touched.', bullets: ['Regenerate unpaid invoices', 'Paid history is preserved', 'Clear confirmation before changes'] },
    ],
    syncTitle: 'Keep your finance data portable',
    syncBullets: ['Export every invoice and deal to CSV in one click', 'Clean, consistent columns ready for your accountant', 'Native accounting-system connectors are on the roadmap'],
  },
  {
    slug: 'collections', name: 'Collections', short: 'Cut days-sales-outstanding without chasing', eyebrow: 'Collections',
    title: 'Get paid faster, without the chasing',
    sub: 'See exactly what is owed, what is late and who to contact — and let AI draft the follow-up for you.',
    whyTitle: 'Collections without the awkward emails',
    why: [
      { t: 'One view of everything owed', d: 'Open, due soon and overdue invoices in one place, grouped by customer and aging bucket.' },
      { t: 'Overdue the moment it is overdue', d: 'Statuses are calculated from due dates, so nothing quietly slips past 30, 60 or 90 days.' },
      { t: 'Reminders in your voice', d: 'AI drafts a polite, specific reminder for any overdue invoice. You edit it and send it from your own inbox.' },
    ],
    featTitle: 'Everything you need to collect on time',
    featSub: 'Track every invoice from sent to paid, understand your aging, and keep the follow-up consistent.',
    features: [
      { tag: 'Receivables', title: 'A live receivables ledger', desc: 'Every invoice, its due date, days overdue and balance — filterable by status and customer.', bullets: ['Open, overdue and paid views', 'Mark sent and paid in one click', 'Paid timestamp recorded'] },
      { tag: 'Aging', title: 'Aging buckets that update themselves', desc: 'Outstanding balances are split into 0–30, 31–60, 61–90 and 90+ days past due, so you know where to focus first.', bullets: ['Automatic bucket assignment', 'Totals per bucket', 'Chart on the collections page'] },
      { tag: 'AI reminders', title: 'Draft the follow-up in seconds', desc: 'Generate a courteous reminder for an overdue invoice using the real amount, invoice number and due date. Copy it, tweak it, send it.', bullets: ['Tone matched to how overdue it is', 'Uses only real invoice data', 'Counts toward your monthly AI allowance'] },
      { tag: 'Payments', title: 'Payment status you can trust', desc: 'Mark invoices paid when funds land. Collected cash is reflected instantly in your reporting.', bullets: ['Paid vs outstanding at a glance', 'Collected-per-month reporting', 'Full invoice history per customer'] },
    ],
    syncTitle: 'From invoice to cash, in one place',
    syncBullets: ['Customer records linked to every deal and invoice', 'Notifications when invoices become overdue', 'Export receivables to CSV any time'],
  },
  {
    slug: 'revenue-recognition', name: 'Revenue Recognition', short: 'Ratable revenue schedules for every deal', eyebrow: 'Revenue Recognition',
    title: 'Accurate. Automated. Audit-ready.',
    sub: 'Straight-line revenue schedules for every contract, so deferred and recognized revenue are never a guess.',
    whyTitle: 'Know what you have earned, not just what you have billed',
    why: [
      { t: 'Billing is not revenue', d: 'An annual invoice is not a month of revenue. BillFromDeal spreads each deal across its service period so recognized and deferred amounts are always clear.' },
      { t: 'Deterministic by design', d: 'Recognition is calculated with exact day-count maths — never by AI — and always reconciles to the total contract value.' },
      { t: 'Ready for your accountant', d: 'A month-by-month schedule per deal, with cumulative recognized and remaining deferred balances.' },
    ],
    featTitle: 'Revenue, recognized the right way',
    featSub: 'Ratable recognition over the contract term, built to line up with the way ASC 606 treats services delivered over time.',
    features: [
      { tag: 'Schedules', title: 'A schedule for every deal', desc: 'Pick a deal and see recognized, cumulative and deferred revenue for each month of the term.', bullets: ['Day-weighted monthly amounts', 'Last month absorbs rounding', 'Always sums to the contract value'] },
      { tag: 'Portfolio view', title: 'Recognized vs deferred across the business', desc: 'See the total revenue recognized to date and the deferred balance still to be earned across every active deal.', bullets: ['Recognized year-to-date', 'Deferred revenue balance', 'Month-by-month recognized chart'] },
      { tag: 'Billed vs earned', title: 'Compare billing with recognition', desc: 'Spot contracts where you have billed ahead of delivery or earned revenue you have not yet invoiced.', bullets: ['Billed-to-date per deal', 'Unbilled and deferred indicators', 'Clear per-deal breakdown'] },
      { tag: 'Auditability', title: 'Every number traceable', desc: 'Each figure comes from the deal terms you entered — start date, end date and total value — so a reviewer can reproduce it with a calculator.', bullets: ['No hidden adjustments', 'Terms stored with the deal', 'CSV export for review'] },
    ],
    syncTitle: 'A note on scope',
    syncBullets: ['Ratable (straight-line) recognition is supported today', 'Usage-based and multi-element allocations are not yet supported', 'BillFromDeal is a tool, not an accounting firm — confirm treatment with your accountant'],
  },
  {
    slug: 'reporting', name: 'Reporting', short: 'Revenue insights you can act on immediately', eyebrow: 'Reporting',
    title: 'Revenue insights you can act on immediately',
    sub: 'From weekly cash chasing to quarterly planning, see the whole picture from one dataset.',
    whyTitle: 'From tactical workflows to strategic planning',
    why: [
      { t: 'One source of truth', d: 'Deals, invoices, payments and revenue come from the same records, so every report agrees with every other.' },
      { t: 'Real-time, not month-end', d: 'Charts update the moment you save a deal or mark an invoice paid.' },
      { t: 'Export anything', d: 'Take the data to your spreadsheet or accountant with a clean CSV export.' },
    ],
    featTitle: 'The reports you need, from the records you already keep',
    featSub: 'A dashboard built around the questions finance and founders ask every week.',
    features: [
      { tag: 'Dashboard', title: 'Your numbers on one screen', desc: 'Contract value, billed, collected, outstanding and overdue — with a 12-month view of billed vs collected.', bullets: ['Key metrics at a glance', 'Billed vs collected chart', 'Overdue alerts'] },
      { tag: 'Recurring revenue', title: 'MRR and ARR from your deals', desc: 'Normalised monthly and annual recurring revenue across active deals, calculated from contract value and term.', bullets: ['MRR and ARR', 'Active deal count', 'Top customers by value'] },
      { tag: 'Receivables', title: 'AR aging report', desc: 'Outstanding balances by days past due, ready to act on.', bullets: ['Aging buckets', 'Overdue by customer', 'Collected this month'] },
      { tag: 'Revenue', title: 'Recognized revenue by month', desc: 'See recognized and deferred revenue across all deals over time.', bullets: ['Monthly recognized chart', 'Deferred balance', 'Exportable data'] },
    ],
    syncTitle: 'Reports that travel',
    syncBullets: ['One-click CSV export for deals and invoices', 'Consistent field names for your accountant', 'Row-level security keeps your data yours alone'],
  },
];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
