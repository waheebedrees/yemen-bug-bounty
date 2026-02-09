'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { Mail, ArrowRight, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

export default function VerifyEmailPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [verifying, setVerifying] = useState(true);
    const [success, setSuccess] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const { verifyEmail } = useAuthStore();

    useEffect(() => {
        const verify = async () => {
            if (!token) {
                setErrorMessage('Invalid verification link');
                setVerifying(false);
                return;
            }

            try {
                await verifyEmail(token);
                setSuccess(true);
                setVerifying(false);

                // Redirect to login after 3 seconds
                setTimeout(() => {
                    router.push('/login?verified=true');
                }, 3000);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (error: any) {
                setErrorMessage(error.response?.data?.message || 'Email verification failed');
                setVerifying(false);
            }
        };

        verify();
    }, [token, verifyEmail, router]);

    if (verifying) {
        return (
            <Layout className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" showNav={false} showFooter={false}>
                <div className="w-full max-w-sm space-y-8">
                    <div className="bg-black/80 backdrop-blur-md border border-red-900/40 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.05)]">
                        <div className="text-center">
                            <div className="mx-auto w-12 h-12 bg-red-900/20 rounded-full flex items-center justify-center mb-4">
                                <Loader2 className="w-6 h-6 text-red-500 animate-spin" />
                            </div>
                            <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">VERIFYING EMAIL</h1>
                            <p className="text-red-300/60 font-mono text-xs">
                                Please wait while we verify your email address...
                            </p>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    if (success) {
        return (
            <Layout className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" showNav={false} showFooter={false}>
                <div className="w-full max-w-sm space-y-8">
                    <div className="bg-black/80 backdrop-blur-md border border-red-900/40 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.05)]">
                        <div className="text-center mb-6">
                            <div className="mx-auto w-12 h-12 bg-green-900/20 rounded-full flex items-center justify-center mb-4">
                                <CheckCircle className="w-6 h-6 text-green-500" />
                            </div>
                            <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">EMAIL VERIFIED</h1>
                            <p className="text-red-300/60 font-mono text-xs">
                                Your email has been successfully verified
                            </p>
                        </div>

                        <div className="space-y-4">
                            <p className="text-red-300/60 text-xs font-mono text-center">
                                You can now sign in to your account
                            </p>

                            <Link
                                href="/login"
                                className="w-full bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white text-sm font-bold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group font-mono shadow-lg shadow-red-900/20"
                            >
                                SIGN IN NOW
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
                        <div className="mx-auto w-12 h-12 bg-red-900/20 rounded-full flex items-center justify-center mb-4">
                            <AlertCircle className="w-6 h-6 text-red-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">VERIFICATION FAILED</h1>
                        <p className="text-red-300/60 font-mono text-xs mb-4">
                            {errorMessage}
                        </p>
                    </div>

                    <div className="space-y-3">
                        <Link
                            href="/login"
                            className="w-full bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white text-sm font-bold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group font-mono shadow-lg shadow-red-900/20"
                        >
                            GO TO LOGIN
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>

                        <p className="text-red-300/40 font-mono text-xs text-center">
                            Need help?{' '}
                            <Link href="/contact" className="text-red-400 hover:text-red-300 font-bold transition-colors">
                                Contact Support
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
