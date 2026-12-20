import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { createClient } from '@/lib/supabase/server';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  let signedIn = false;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = !!data.user;
  } catch { /* render logged-out header if Supabase is unreachable */ }
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-white">Skip to main content</a>
      <Header signedIn={signedIn} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
