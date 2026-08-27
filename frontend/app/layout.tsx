import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'LAND-Pulse | National Land Governance Platform',
  description: 'SIH26019 - National Digital Platform for Research, Policy Innovation, and Evidence-Based Land Governance',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 lg:ml-0 p-4 lg:p-8 pt-16 lg:pt-8 overflow-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
