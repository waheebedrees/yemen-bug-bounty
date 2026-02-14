'use client';

import { ReactNode } from 'react';
import ProtectedRoute from '@/auth/ProtectedRoute';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
interface LayoutProps {
    children: ReactNode;
    className?: string;
    showNav?: boolean;
    showFooter?: boolean;
    maxWidth?: 'full' | 'container' | 'narrow';
      requireAuth?: boolean;   // Add this

}
export default function DashboardLayout({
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


  


    <ProtectedRoute>
      <div className="bg-black text-red-300 relative min-h-screen flex flex-col">
        {/* Background Effects */}
        <div className="fixed inset-0 bg-[linear-gradient(rgba(220,38,38,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(220,38,38,0.05)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none"></div>
        <div className="fixed inset-0 bg-gradient-radial from-red-900/10 via-transparent to-transparent pointer-events-none"></div>

        {showNav && <Navbar />}
        {/* Content */}
        <main className={`relative z-10 flex-grow ${showNav ? 'pt-20' : ''} ${maxWidthClass} ${className}`}>
            {children}
        </main>
        {showFooter && <Footer />}
      </div>
    </ProtectedRoute>
  );
}