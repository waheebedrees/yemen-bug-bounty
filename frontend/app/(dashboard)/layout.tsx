'use client';

import { ReactNode } from 'react';
import { Navbar } from '../components/Navbar';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Footer } from '@/components/Footer';

import { useAuth } from '@/hooks/useAuth';
export default function DashboardLayout({

    children,
}: {
    children: ReactNode;
}) {

    // const {isLoading, isAuthenticated, clear} = useAuth();

    // if(!isAuthenticated && !isLoading){
    //     clear()
    // }

    return (
        <ProtectedRoute>
        <div className="min-h-screen flex flex-col bg-background text-foreground">
                <div className="fixed inset-0 bg-[linear-gradient(rgba(220,38,38,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(220,38,38,0.05)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none z-0"></div>
                <div className="fixed inset-0 bg-gradient-radial from-red-900/10 via-transparent to-transparent pointer-events-none z-0"></div>

                <Navbar />

                <main className="relative z-10 flex-grow pt-20">
                    {children}
                </main>

                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            background: 'var(--card)',
                            color: 'var(--card-foreground)',
                            border: '1px solid var(--border)',
                        },
                    }}
                />
                <Footer/>
            </div>
        </ProtectedRoute>
    );
}
