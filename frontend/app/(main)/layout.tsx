'use client';

import { ReactNode } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export default function MainLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            {/* Background Effects (Consistent with the platform's hacker aesthetic) */}
            <div className="fixed inset-0 bg-[linear-gradient(rgba(220,38,38,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(220,38,38,0.05)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none z-0"></div>
            <div className="fixed inset-0 bg-gradient-radial from-red-900/10 via-transparent to-transparent pointer-events-none z-0"></div>

            <Navbar />
            <main className="flex-grow pt-20">
                {children}
            </main>
            <Footer />
        </div>
    );
}
