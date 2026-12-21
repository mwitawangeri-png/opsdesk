import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'OpsDesk — SOP-Grounded Triage & Escalation Agent',
  description: 'Turn scattered SOPs into consistent answers and audited escalations. Test the live OpsDesk triage widget before deploying for your team.',
  openGraph: {
    title: 'OpsDesk — SOP-Grounded Triage & Escalation Agent',
    description:
      'Consistent SOP-backed answers and tracked escalations for founders and operations teams.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'OpsDesk — SOP-Grounded Triage & Escalation Agent',
    description:
      'Consistent SOP-backed answers and tracked escalations for founders and operations teams.',
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      <Analytics />
      </body>
    </html>
  );
}
