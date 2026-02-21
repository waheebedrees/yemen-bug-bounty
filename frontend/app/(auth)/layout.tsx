'use client';

import { ReactNode } from 'react';

export default function AuthLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground relative overflow-x-hidden">
            {/* Background Effects (Consistent with the platform's hacker aesthetic) */}
            <div className="fixed inset-0 bg-[linear-gradient(rgba(220,38,38,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(220,38,38,0.05)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none z-0"></div>
            <div className="fixed inset-0 bg-gradient-radial from-red-900/10 via-transparent to-transparent pointer-events-none z-0"></div>

            <main className="relative z-10 flex-grow w-full flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}
