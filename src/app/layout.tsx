import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import './globals.css';
import { OrderProvider } from '@/context/OrderContext';
import { ToastNotification } from '@/components/ToastNotification';
import { FestiveOverlay } from '@/components/FestiveOverlay';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['600', '700', '800'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'KlinRug | On-Demand Carpet Cleaning in Kenya',
  description: 'Free doorstep pickup & delivery at KES 250/kg with M-Pesa Express.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F7F9FA] text-[#111827] antialiased">
        <OrderProvider>
          <main className="flex-1">{children}</main>
          <FestiveOverlay />
          <ToastNotification />
        </OrderProvider>
      </body>
    </html>
  );
}
