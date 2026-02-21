/* eslint-disable react/no-unescaped-entities */
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle, Shield } from 'lucide-react';
import { useState, Suspense } from 'react';
import { useAuth } from '@/hooks/useAuth';

const loginSchema = z.object({
    userEmail: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const searchParams = useSearchParams();
    const redirect = searchParams.get('redirect') || '/dashboard';
    const { login, isLoading, error, clearError, clear } = useAuth();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            rememberMe: false,
        },
    });

    const onSubmit = async (data: LoginFormData) => {
        clearError();
        clear()
        const ok = await login(data.userEmail, data.password, data.rememberMe || false);
        if (ok) {
            router.push(redirect);
        }
  
    };

    return (
        <div className="w-full max-w-md space-y-8">
            <div className="border border-blue-900/40 rounded-xl p-8 shadow-[0_0_50px_rgba(59,130,246,0.05)] bg-black/80 backdrop-blur-md">
                {/* Header */}
                <div className="text-center mb-8">

                    <h1 className="text-3xl font-bold text-blue-500 mb-2 font-mono tracking-wider">
                        YEMEN BUG BOUNTY
                    </h1>
                    <p className="text-blue-300/60 font-mono text-sm">
                        Secure access for security researchers
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    {error && (
                        <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-3 rounded-lg flex items-start gap-2 text-xs">
                            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div>
                        <label htmlFor="email" className="block text-blue-400 font-mono text-xs mb-2 ml-1">
                            Email Address
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-blue-500/50" />
                            </div>
                            <input
                                id="email"
                                type="email"
                                {...register('userEmail')}
                                className="w-full bg-black/40 border border-blue-900/50 rounded-lg py-3 pl-10 pr-4 text-sm text-blue-200 placeholder-blue-900/50 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/50 font-mono transition-all"
                                placeholder="researcher@example.com"
                                disabled={isLoading}
                            />
                        </div>
                        {errors.userEmail && <p className="mt-1.5 text-xs text-red-500 font-mono italic">{errors.userEmail.message}</p>}
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-blue-400 font-mono text-xs mb-2 ml-1">
                            Password
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-blue-500/50" />
                            </div>
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                {...register('password')}
                                className="w-full bg-black/40 border border-blue-900/50 rounded-lg py-3 pl-10 pr-12 text-sm text-blue-200 placeholder-blue-900/50 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/50 font-mono transition-all"
                                placeholder="••••••••"
                                disabled={isLoading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-blue-500/40 hover:text-blue-400 focus:outline-none transition-colors"
                                disabled={isLoading}
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                        {errors.password && <p className="mt-1.5 text-xs text-red-500 font-mono italic">{errors.password.message}</p>}
                    </div>

                    <div className="flex items-center justify-between text-xs font-mono">
                        <label className="flex items-center text-blue-300/60 hover:text-blue-300 cursor-pointer">
                            <input
                                type="checkbox"
                                {...register('rememberMe')}
                                className="mr-2 rounded border-blue-900/50 bg-black/40 text-blue-600 focus:ring-blue-900/50 focus:ring-offset-0"
                            />
                            Remember me
                        </label>
                        <Link
                            href="/auth/forgot-password"
                            className="text-blue-400 hover:text-blue-300 transition-colors"
                        >
                            Forgot password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-600 hover:to-blue-800 disabled:from-blue-900 disabled:to-blue-950 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group font-mono shadow-lg shadow-blue-900/20"
                    >
                        {isLoading ? (
                            <>Processing...</>
                        ) : (
                            <>
                                SIGN IN
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-6 space-y-3">
                    <div className="border-t border-blue-900/30 pt-6">
                        <p className="text-center text-blue-300/40 font-mono text-xs mb-3">
                            Don't have an account?
                        </p>
                        <Link
                            href="/auth/register"
                            className="block w-full text-center py-2.5 px-4 border border-blue-900/50 hover:border-blue-500/50 text-blue-400 hover:text-blue-300 font-mono text-xs rounded-lg transition-all"
                        >
                            Create Researcher Account
                        </Link>
                    </div>

                    <div className="text-center">
                        <Link
                            href="/auth/institution/login"
                            className="text-blue-300/60 hover:text-blue-300 font-mono text-xs transition-colors"
                        >
                            ← Institution Portal
                        </Link>
                    </div>
                </div>

                <div className="mt-6 p-3 bg-blue-900/10 border border-blue-900/30 rounded-lg">
                    <p className="text-blue-300/60 font-mono text-xs text-center">
                        🔒 Secure login for Yemen's Bug Bounty Platform
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="text-blue-500 font-mono">Loading...</div>}>
            <LoginForm />
        </Suspense>
    );
}