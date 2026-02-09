
'use client';


import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useState, Suspense } from 'react';


const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const searchParams = useSearchParams();
    const redirect = searchParams.get('redirect') || '/dashboard';
    const { login, isLoading, error, clearError } = useAuth();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    // Handle session expiration by clearing everything
    const onSubmit = async (data: LoginFormData) => {
        clearError();
        try {
            const ok = await login(data.email, data.password);
            if (ok) {
                router.push(redirect);
            }
        } catch (err) {
            // error handled in store (toast + inline message); no further action
        }
    };

    return (
        <div className="w-full max-w-sm space-y-8">
            <div className="bg-black/80 backdrop-blur-md border border-red-900/40 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.05)]">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">WELCOME BACK</h1>
                    <p className="text-red-300/60 font-mono text-xs">Sign in to continue hunting</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {error && (
                        <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-3 rounded-lg flex items-start gap-2 text-xs">
                            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}
                    <div>
                        <label htmlFor="email" className="block text-red-400 font-mono text-xs mb-1.5 ml-1">Email Address</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-4 w-4 text-red-500/50" />
                            </div>
                            <input
                                id="email"
                                type="email"
                                {...register('email')}
                                className="w-full bg-black/40 border border-red-900/50 rounded-lg py-2.5 pl-9 pr-4 text-sm text-red-200 placeholder-red-900/50 focus:outline-none focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 font-mono transition-all"
                                placeholder="name@example.com"
                                disabled={isLoading}
                            />
                        </div>
                        {errors.email && <p className="mt-1 text-xs text-red-500 font-mono italic">{errors.email.message}</p>}
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-red-400 font-mono text-xs mb-1.5 ml-1">Password</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-4 w-4 text-red-500/50" />
                            </div>
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                {...register('password')}
                                className="w-full bg-black/40 border border-red-900/50 rounded-lg py-2.5 pl-9 pr-10 text-sm text-red-200 placeholder-red-900/50 focus:outline-none focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 font-mono transition-all"
                                placeholder="••••••••"
                                disabled={isLoading}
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
                        {errors.password && <p className="mt-1 text-xs text-red-500 font-mono italic">{errors.password.message}</p>}
                    </div>

                    <div className="flex items-center justify-between text-xs font-mono">
                        <label className="flex items-center text-red-300/60 hover:text-red-300 cursor-pointer">
                            <input id="remember-me" name="remember-me" type="checkbox" className="mr-2 rounded border-red-900/50 bg-black/40 text-red-600 focus:ring-red-900/50 focus:ring-offset-0" />
                            Remember me
                        </label>
                        <Link href="/auth/forgot-password" title="Forgot Password" className="text-red-400 hover:text-red-300 transition-colors">Forgot password?</Link>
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
                                SIGN IN
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center text-red-300/40 font-mono text-xs">
                    Don&lsquo;t have an account?{' '}
                    <Link href="/auth/register" className="text-red-400 hover:text-red-300 font-bold transition-colors">Join Now</Link>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Layout className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" showNav={false} showFooter={false}>
            <Suspense fallback={<div className="text-red-500 font-mono">Loading...</div>}>
                <LoginForm />
            </Suspense>
        </Layout>
    );
}