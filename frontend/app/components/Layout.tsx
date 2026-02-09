import type { ReactNode } from 'react';
import { Nav } from './Nav';
import { Footer } from './Footer';
import Notifications from './Notifications';
import TestNotifyButton from './TestNotifyButton';

interface LayoutProps {
    children: ReactNode;
    className?: string;
    showNav?: boolean;
    showFooter?: boolean;
    maxWidth?: 'full' | 'container' | 'narrow';
}

export default function Layout({
    children,
    className = '',
    showNav = true,
    showFooter = true,
    maxWidth = 'full'
}: LayoutProps) {
    const maxWidthClass = {
        full: '',
        container: 'max-w-7xl mx-auto',
        narrow: 'max-w-4xl mx-auto'
    }[maxWidth];

    

    return (
        <div className="bg-black text-red-300 relative min-h-screen flex flex-col">
            {/* Background Effects */}
            <div className="fixed inset-0 bg-[linear-gradient(rgba(220,38,38,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(220,38,38,0.05)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none"></div>
            <div className="fixed inset-0 bg-gradient-radial from-red-900/10 via-transparent to-transparent pointer-events-none"></div>

            {showNav && <Nav />}

            {/* Content */}
            <main className={`relative z-10 flex-grow ${showNav ? 'pt-20' : ''} ${maxWidthClass} ${className}`}>
                {children}
            </main>

            <Notifications />

            {/* Test notification button (floating, visible on all pages) */}
            <div className="fixed top-24 right-6 z-50">
                <TestNotifyButton />
            </div>

            {showFooter && <Footer />}
        </div>
    );
}
