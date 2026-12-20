export interface Article { slug: string; title: string; kind: 'Guide' | 'Blog'; date: string; excerpt: string; body: { h?: string; p: string }[] }

export const ARTICLES: Article[] = [
  {
    slug: 'what-is-revenue-automation', title: 'What is revenue automation?', kind: 'Guide', date: '2026-12-01',
    excerpt: 'How modern teams connect deals, invoices, payments and revenue so nothing is typed twice.',
    body: [
      { p: 'Revenue automation is the practice of letting the details of a signed deal drive everything that happens afterwards: the invoices you send, the payments you chase, and the revenue you report. Instead of a person copying figures from a contract into an invoice template, then into a tracker, then into a report, the deal is entered once and every downstream step reads from it.' },
      { h: 'Why manual billing breaks down', p: 'Manual billing works for the first handful of customers. As volume grows, three failure modes appear: invoices go out late because someone forgot, amounts are wrong because a term was misread, and nobody can say with confidence how much has been earned versus merely billed. Each of these costs cash, time or credibility.' },
      { h: 'The deal as the source of truth', p: 'The fix is structural, not heroic. Treat the deal — customer, value, term, billing cadence, payment terms — as the single record. From it you can generate an invoice schedule, derive due dates, compute aging and spread revenue across the service period. When something changes, you change the deal, not five documents.' },
      { h: 'Where AI fits', p: 'AI is genuinely useful at the front of the process: reading a contract and proposing the structured terms. It should not be trusted with arithmetic. The safest design lets AI draft, a person review, and deterministic code calculate every number that matters.' },
      { h: 'Getting started', p: 'Start by listing every active contract and its billing cadence. Enter each as a deal, let the schedule generate, and compare it to what you currently bill. Differences are either errors in the old process or terms worth clarifying with the customer.' },
    ],
  },
  {
    slug: 'straight-line-revenue-recognition', title: 'Straight-line revenue recognition, explained', kind: 'Guide', date: '2026-12-02',
    excerpt: 'Why billing an annual contract upfront does not mean you earned the revenue upfront.',
    body: [
      { p: 'When you deliver a service continuously over a period — hosting, support, a retainer — accounting standards such as ASC 606 generally call for recognizing the revenue as the service is delivered, not when the invoice is sent or paid. The simplest approach for evenly delivered services is straight-line (ratable) recognition.' },
      { h: 'A worked example', p: 'Suppose you sign a twelve-month, $12,000 contract starting 1 January and invoice the full amount upfront. You have billed $12,000 on day one, but you have earned only about $1,000 by the end of January. The other $11,000 is deferred revenue — a liability representing service you still owe.' },
      { h: 'Counting days, not months', p: 'Months have different lengths, so a precise schedule weights each month by the number of service days it contains. The last month absorbs any rounding so the schedule always totals exactly the contract value. This is how BillFromDeal calculates every schedule.' },
      { h: 'What this does not cover', p: 'Straight-line works when value is delivered evenly. Usage-based contracts, contracts with several distinct deliverables or variable consideration need more judgement. Always confirm your treatment with a qualified accountant.' },
    ],
  },
  {
    slug: 'how-to-reduce-dso', title: 'How to reduce DSO: a practical collections checklist', kind: 'Guide', date: '2026-12-03',
    excerpt: 'Seven habits that shorten the time between sending an invoice and getting paid.',
    body: [
      { p: 'Days sales outstanding (DSO) measures how long it takes, on average, to collect cash after a sale. Lowering it improves cash flow without winning a single new customer.' },
      { h: '1. Invoice on time, every time', p: 'The clock starts when the invoice is issued. Generate invoices from the contract schedule so they go out on the right day automatically.' },
      { h: '2. Make terms explicit', p: 'Put the due date on the invoice, not just “Net 30”. Shorter terms, where the customer will accept them, shorten DSO directly.' },
      { h: '3. Watch aging weekly', p: 'Review what is 1–30, 31–60, 61–90 and 90+ days past due. Older balances get harder to collect each week.' },
      { h: '4. Follow up early and politely', p: 'A friendly reminder the day after the due date resolves most late payments. Use a consistent template that cites the invoice number, amount and date.' },
      { h: '5. Know who to contact', p: 'Store the billing contact on the customer record so reminders reach the person who can pay.' },
      { h: '6. Record payments promptly', p: 'Mark invoices paid as soon as funds arrive so your aging report is trustworthy and you never chase a customer who has already paid.' },
      { h: '7. Escalate with a plan', p: 'Decide in advance what happens at 30, 60 and 90 days — a call, a final notice, a pause on new work — and apply it consistently.' },
    ],
  },
  {
    slug: 'choosing-a-billing-model', title: 'Subscription, fixed-fee or milestone: choosing a billing model', kind: 'Blog', date: '2026-12-04',
    excerpt: 'How the way you bill shapes cash flow, risk and the effort of every invoice.',
    body: [
      { p: 'The billing model is not just an accounting detail; it decides when cash arrives and how much risk you carry. Here is how the three most common models compare.' },
      { h: 'Subscription', p: 'Recurring invoices — monthly, quarterly or annually — give predictable cash and make forecasting easy. They suit ongoing services. Annual upfront billing improves cash flow but creates deferred revenue to track.' },
      { h: 'Fixed fee', p: 'A single invoice on signature or delivery is simple for everyone. It front-loads cash if billed on signature but offers the customer little protection, so deposits plus a final payment are common compromises.' },
      { h: 'Milestone', p: 'Billing as deliverables complete aligns payment with progress and builds trust on larger projects. The trade-off is administration: every milestone needs its own invoice and its own follow-up.' },
      { h: 'Choosing', p: 'Ask three questions: how predictable is the work, how much does the customer trust you with prepayment, and how much admin can you absorb? Whatever you choose, enter it once as a deal and let the schedule do the rest.' },
    ],
  },
];
export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
