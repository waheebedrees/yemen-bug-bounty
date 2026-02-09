'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { Mail, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [success, setSuccess] = useState(false);
    const { forgotPassword, isLoading, error, clearError } = useAuthStore();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();

        try {
            await forgotPassword(email);
            setSuccess(true);
        } catch (error) {
            console.error('Forgot password failed:', error);
        }
    };

    if (success) {
        return (
            <Layout className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" showNav={false} showFooter={false}>
                <div className="w-full max-w-sm space-y-8">
                    <div className="bg-black/80 backdrop-blur-md border border-red-900/40 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.05)]">
                        <div className="text-center mb-6">
                            <div className="mx-auto w-12 h-12 bg-green-900/20 rounded-full flex items-center justify-center mb-4">
                                <CheckCircle className="w-6 h-6 text-green-500" />
                            </div>
                            <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">CHECK YOUR EMAIL</h1>
                            <p className="text-red-300/60 font-mono text-xs">
                                We&apos;ve sent password reset instructions to <span className="text-red-400">{email}</span>
                            </p>
                        </div>

                        <div className="space-y-4">
                            <p className="text-red-300/60 text-xs font-mono text-center">
                                Didn&apos;t receive the email? Check your spam folder or try again.
                            </p>

                            <Link
                                href="/auth/login"
                                className="w-full bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white text-sm font-bold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group font-mono shadow-lg shadow-red-900/20"
                            >
                                BACK TO LOGIN
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" showNav={false} showFooter={false}>
            <div className="w-full max-w-sm space-y-8">
                <div className="bg-black/80 backdrop-blur-md border border-red-900/40 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.05)]">
                    <div className="text-center mb-6">
                        <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">FORGOT PASSWORD</h1>
                        <p className="text-red-300/60 font-mono text-xs">
                            Enter your email to receive reset instructions
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-3 rounded-lg flex items-start gap-2 text-xs">
                                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div>
                            <label htmlFor="email" className="block text-red-400 font-mono text-xs mb-1.5 ml-1">
                                Email Address
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-4 w-4 text-red-500/50" />
                                </div>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/40 border border-red-900/50 rounded-lg py-2.5 pl-9 pr-4 text-sm text-red-200 placeholder-red-900/50 focus:outline-none focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 font-mono transition-all"
                                    placeholder="name@example.com"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 disabled:from-red-900 disabled:to-red-950 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group font-mono shadow-lg shadow-red-900/20"
                        >
                            {isLoading ? (
                                <>Processing...</>
                            ) : (
                                <>
                                    SEND RESET LINK
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center text-red-300/40 font-mono text-xs">
                        Remember your password?{' '}
                        <Link href="/auth/login" className="text-red-400 hover:text-red-300 font-bold transition-colors">
                            Sign In
                        </Link>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
