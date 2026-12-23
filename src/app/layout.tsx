import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { OrdersProvider } from '@/lib/ordersStore';
import Nav from '@/components/Nav';
import './globals.css';

export const metadata: Metadata = {
  title: 'SalesPulse · Retail sales dashboard',
  description: 'A retail sales dashboard with KPIs, charts and an orders table, built with Next.js.',
  icons: { icon: `${process.env.BASE_PATH ?? ''}/favicon.svg` },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <OrdersProvider>
          <Nav />
          <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
          <footer className="py-8 text-center text-xs text-slate-500">
            Demo data, generated in the browser. Changes are saved in this browser only.
          </footer>
        </OrdersProvider>
      </body>
    </html>
  );
}
