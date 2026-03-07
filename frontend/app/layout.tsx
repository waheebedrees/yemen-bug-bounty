import { Geist, Geist_Mono } from "next/font/google";
import './style/globals.css'
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { ThemeProvider } from "./components/ThemeProvider";
 import { AuthProvider } from './providers';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground transition-colors duration-300`}
        >
        <AuthProvider>
        <ThemeProvider>
          {children}
        </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}



