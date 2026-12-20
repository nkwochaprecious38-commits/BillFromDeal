import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'BillFromDeal — Turn every deal into a bill', template: '%s | BillFromDeal' },
  description: 'BillFromDeal turns signed deals into invoices, collections tracking, revenue recognition schedules and reporting — in one connected system.',
  icons: { icon: '/icon.png', apple: '/apple-icon.png' },
  openGraph: { title: 'BillFromDeal', description: 'Turn every deal into a bill.', type: 'website', images: ['/logo-full.png'] },
};
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
