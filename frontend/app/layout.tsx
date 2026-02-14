
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import './style/index.css'
import './style/globals.css'

import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Yemen Bug Bounty Platform\n",
  description: " this is a bug bounty platform built with Next.js, designed to help security researchers and organizations manage vulnerability disclosures effectively.",
  keywords: ["Bug Bounty", "Security", "Vulnerability", "Penetration Testing", "Cybersecurity"],
  authors: [{ name: "Bug Bounty Team" }],
  openGraph: {
    title: "Bug Bounty Platform",
    description: " this is a bug bounty platform built with Next.js, designed to help security researchers and organizations manage vulnerability disclosures effectively.",
    type: "website",
  }
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}



