import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Codrillion - Who Wants to Be a Codrillionaire | C Programming Challenge',
  description: 'Climb 8 daily prize tiers up to $1 Codrillion with C coding multiple choice, fill in the blanks, and AI-evaluated code challenges!',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-codrillion-900 text-slate-100 min-h-screen selection:bg-amber-500/30">
        {children}
      </body>
    </html>
  );
}
