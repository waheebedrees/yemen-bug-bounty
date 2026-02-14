'use client';

import { Suspense, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, AlertCircle, User, Eye, EyeOff, CheckCircle } from 'lucide-react';
import DefaultLayout from '@/components/DefaultLayout';
function RegisterForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [success, setSuccess] = useState(false);

  const { register, isLoading, error, clearError } = useAuthStore();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setPasswordError('');
  };

  const validatePassword = () => {
    if (formData.password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!validatePassword()) return;

    try {
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
      });
      setSuccess(true);
    } catch (error) {
      console.error('Registration failed:', error);
    }
  };

  if (success) {
    return (
      <DefaultLayout className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" showNav={false} showFooter={false}>
        <div className="w-full max-w-md space-y-8">
          <div className="bg-black/80 backdrop-blur-md border border-red-900/40 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.05)]">
            <div className="text-center mb-6">
              <div className="mx-auto w-12 h-12 bg-green-900/20 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-6 h-6 text-green-500" />
              </div>
              <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">ACCOUNT CREATED</h1>
              <p className="text-red-300/60 font-mono text-xs">
                Welcome to the platform! Please check your email to verify your account.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-red-900/10 border border-red-900/30 rounded-lg p-4">
                <p className="text-red-300/80 text-xs font-mono">
                  📧 We&apos;ve sent a verification email to <span className="text-red-400 font-bold">{formData.email}</span>
                </p>
              </div>

              <button
                onClick={() => router.push('/dashboard')}
                className="w-full bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white text-sm font-bold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group font-mono shadow-lg shadow-red-900/20"
              >
                GO TO DASHBOARD
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </DefaultLayout>
    );
  }

  return (
    <DefaultLayout className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="bg-black/80 backdrop-blur-md border border-red-900/40 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.05)]">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-red-500 mb-2 font-mono tracking-wider">JOIN THE HUNT</h1>
            <p className="text-red-300/60 font-mono text-xs">Create your bug hunter account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {(error || passwordError) && (
              <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-3 rounded-lg flex items-start gap-2 text-xs">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{error || passwordError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="firstName" className="block text-red-400 font-mono text-xs mb-1.5 ml-1">
                  First Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-red-500/50" />
                  </div>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full bg-black/40 border border-red-900/50 rounded-lg py-2.5 pl-9 pr-4 text-sm text-red-200 placeholder-red-900/50 focus:outline-none focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 font-mono transition-all"
                    placeholder="John"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="lastName" className="block text-red-400 font-mono text-xs mb-1.5 ml-1">
                  Last Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-red-500/50" />
                  </div>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full bg-black/40 border border-red-900/50 rounded-lg py-2.5 pl-9 pr-4 text-sm text-red-200 placeholder-red-900/50 focus:outline-none focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 font-mono transition-all"
                    placeholder="Doe"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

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
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-black/40 border border-red-900/50 rounded-lg py-2.5 pl-9 pr-4 text-sm text-red-200 placeholder-red-900/50 focus:outline-none focus:border-red-500/80 focus:ring-1 focus:ring-red-500/50 font-mono transition-all"
                  placeholder="name@example.com"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-red-400 font-mono text-xs mb-1.5 ml-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-red-500/50" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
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
                  value={formData.confirmPassword}
                  onChange={handleChange}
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
              <p className={formData.password.length >= 8 ? 'text-green-500' : ''}>
                • At least 8 characters
              </p>
              <p className={formData.password === formData.confirmPassword && formData.password ? 'text-green-500' : ''}>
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
                  CREATE ACCOUNT
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-red-300/40 font-mono text-xs">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-red-400 hover:text-red-300 font-bold transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
}




export default function RegisterPage() {
  return (
      <Suspense fallback={<div className="text-red-500 font-mono">Loading...</div>}>
        <RegisterForm />
      </Suspense>  );
}
