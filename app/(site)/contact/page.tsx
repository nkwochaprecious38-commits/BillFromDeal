import type { Metadata } from 'next';
import { ContactForm } from '@/components/forms/ContactForm';
export const metadata: Metadata = { title: 'Contact', description: 'Talk to the BillFromDeal team.' };
export default function Contact() {
  return (
    <section className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-2">
      <div><p className="mb-8">Contact</p><h1 className="h-hero max-w-[12ch]">Let’s talk about your deals.</h1><p className="lead mt-6 max-w-md text-lg">Questions about plans, limits or a larger rollout? Send a note and we’ll get back to you.</p></div>
      <div className="rounded-xl bg-mist p-6 md:p-10"><ContactForm /></div>
    </section>
  );
}
