'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { Lock, ArrowRight, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';

export default function ResetPasswordPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [success, setSuccess] = useState(false);
    const [passwordError, setPasswordError] = useState('');

    const { resetPassword, isLoading, error, clearError } = useAuthStore();

    useEffect(() => {
        if (!token) {
            router.push('/forgot-password');
        }
    }, [token, router]);

    const validatePassword = () => {
        if (newPassword.length < 8) {
            setPasswordError('Password must be at least 8 characters');
            return false;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError('Passwords do not match');
            return false;
        }
        setPasswordError('');
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();

        if (!validatePassword() || !token) return;

        try {
            await resetPassword(token, newPassword);
            setSuccess(true);
            setTimeout(() => {
                router.push('/login');
            }, 3000);
        } catch (error) {
            console.error('Reset password failed:', error);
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
                            <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">PASSWORD RESET</h1>
                            <p className="text-red-300/60 font-mono text-xs">
                                Your password has been successfully reset
                            </p>
                        </div>

                        <p className="text-red-300/60 text-xs font-mono text-center mb-4">
                            Redirecting to login page...
                        </p>

                        <Link
                            href="/auth/login"
                            className="w-full bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white text-sm font-bold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group font-mono shadow-lg shadow-red-900/20"
                        >
                            GO TO LOGIN
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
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
                        <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">RESET PASSWORD</h1>
                        <p className="text-red-300/60 font-mono text-xs">
                            Enter your new password
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {(error || passwordError) && (
                            <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-3 rounded-lg flex items-start gap-2 text-xs">
                                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                <span>{error || passwordError}</span>
                            </div>
                        )}

                        <div>
                            <label htmlFor="newPassword" className="block text-red-400 font-mono text-xs mb-1.5 ml-1">
                                New Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-4 w-4 text-red-500/50" />
                                </div>
                                <input
                                    id="newPassword"
                                    name="newPassword"
                                    type={showPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full bg-black/40 border border-red-900/50 rounded-lg py-2.5 pl-9 pr-10 text-sm text-red-200 placeholder-red-900/50 focus:outline-none focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 font-mono transition-all"
                                    placeholder="••••••••"
                                    required
                                    disabled={isLoading}
                                    minLength={8}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-red-500/40 hover:text-red-400 focus:outline-none transition-colors"
                                    disabled={isLoading}
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className="block text-red-400 font-mono text-xs mb-1.5 ml-1">
                                Confirm Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-4 w-4 text-red-500/50" />
                                </div>
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-black/40 border border-red-900/50 rounded-lg py-2.5 pl-9 pr-10 text-sm text-red-200 placeholder-red-900/50 focus:outline-none focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 font-mono transition-all"
                                    placeholder="••••••••"
                                    required
                                    disabled={isLoading}
                                    minLength={8}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-red-500/40 hover:text-red-400 focus:outline-none transition-colors"
                                    disabled={isLoading}
                                >
                                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <div className="text-xs font-mono text-red-300/60 space-y-1">
                            <p className={newPassword.length >= 8 ? 'text-green-500' : ''}>
                                • At least 8 characters
                            </p>
                            <p className={newPassword === confirmPassword && newPassword ? 'text-green-500' : ''}>
                                • Passwords match
                            </p>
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
                                    RESET PASSWORD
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
