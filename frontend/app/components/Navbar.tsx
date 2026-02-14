'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Menu, X, Shield, FileText, Trophy, HelpCircle, LogIn, User, LogOut, Settings, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();

    const publicLinks = [
        { name: 'About', href: '/features/about', icon: Shield },
        { name: 'Rules', href: '/features/rules', icon: FileText },
        { name: 'Leaderboard', href: '/features/leaderboard', icon: Trophy },
        { name: 'FAQ', href: '/features/faq', icon: HelpCircle },
    ];

    const authenticatedLinks = [
        { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
        { name: 'Reports', href: '/reports', icon: FileText },
        { name: 'Programs', href: '/programs', icon: Trophy },
    ];

    const navLinks = isAuthenticated ? authenticatedLinks : publicLinks;

    const handleLogout = async () => {
        if (user) {
            await logout(user);
              router.push('/');

            setIsUserMenuOpen(false);
        }
    };

    const isActivePath = (href: string) => {
        return pathname === href;
    };

    return (
        <nav className="fixed top-0 w-full z-50 bg-black/90 backdrop-blur-md border-b border-red-900/30 py-1">
            <div className="container mx-auto px-6 flex justify-between items-center">
                {/* Logo */}
                <Link href={isAuthenticated ? '/dashboard' : '/'} className="flex items-center space-x-2 group">
                    <div className="relative">
                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                        <div className="w-3 h-3 bg-red-500 rounded-full absolute top-0 left-0 animate-ping"></div>
                    </div>
                    <span className="text-red-400 font-mono text-xl font-bold tracking-wider group-hover:text-red-300 transition-colors">
                        BUG_BOUNTY
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center space-x-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`flex items-center space-x-2 font-mono text-sm tracking-wider transition-all duration-300 hover:scale-105 ${isActivePath(link.href)
                                ? 'text-red-500 font-bold'
                                : 'text-red-300 hover:text-red-500'
                                }`}
                        >
                            <link.icon className="w-4 h-4" />
                            <span>{link.name}</span>
                        </Link>
                    ))}

                    {/* Auth Section */}
                    {isAuthenticated ? (
                        <div className="relative ml-8">
                            <button
                                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                className="flex items-center space-x-3 px-4 py-2  hover:bg-red-500/10 rounded-full transition-all"
                            >
                                <div className="w-8 h-8 bg-gradient-to-br from-red-700 to-red-900 rounded-full flex items-center justify-center">
                                    <User className="w-4 h-4 text-white" />
                                </div>
                                <div className="text-left">
                                    <p className="text-red-400 font-mono text-sm font-bold">
                                        {user?.firstName} {user?.lastName}
                                    </p>
                                    <p className="text-red-300/60 font-mono text-xs">{user?.email}</p>
                                </div>
                            </button>

                            {/* User Dropdown */}
                            {isUserMenuOpen && (
                                <div className="absolute right-0 mt-2 w-56 bg-black/95 backdrop-blur-md border border-red-900/50 rounded-lg shadow-lg overflow-hidden">
                                    <Link
                                        href="/auth/profile"
                                        className="flex items-center space-x-3 px-4 py-3 hover:bg-red-900/20 transition-colors"
                                        onClick={() => setIsUserMenuOpen(false)}
                                    >
                                        <User className="w-4 h-4 text-red-400" />
                                        <span className="text-red-300 font-mono text-sm">Profile</span>
                                    </Link>
                                    <Link
                                        href="/features/settings"
                                        className="flex items-center space-x-3 px-4 py-3 hover:bg-red-900/20 transition-colors"
                                        onClick={() => setIsUserMenuOpen(false)}
                                    >
                                        <Settings className="w-4 h-4 text-red-400" />
                                        <span className="text-red-300 font-mono text-sm">Settings</span>
                                    </Link>
                                    <div className="border-t border-red-900/30"></div>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center space-x-3 px-4 py-3 hover:bg-red-900/20 transition-colors w-full text-left"
                                    >
                                        <LogOut className="w-4 h-4 text-red-400" />
                                        <span className="text-red-300 font-mono text-sm">Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center space-x-4 ml-8">
                            <Link
                                href="/auth/login"
                                className="px-4 py-2 border border-red-500/50 text-red-400 font-mono text-sm hover:bg-red-500/10 hover:border-red-500 transition-all duration-300 rounded"
                            >
                                <LogIn className="w-4 h-4 inline mr-2" />
                                Login
                            </Link>
                            <Link
                                href="/auth/register"
                                className="px-4 py-2 bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white font-mono text-sm transition-all duration-300 rounded"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden p-2"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? <X className="w-6 h-6 text-red-400" /> : <Menu className="w-6 h-6 text-red-400" />}
                </button>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-black/95 backdrop-blur-md border-b border-red-900/30">
                    <div className="container mx-auto px-6 py-4">
                        <div className="flex flex-col space-y-4">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className={`flex items-center space-x-3 py-2 transition-colors ${isActivePath(link.href)
                                        ? 'text-red-500 font-bold'
                                        : 'text-red-300 hover:text-red-500'
                                        }`}
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    <link.icon className="w-5 h-5" />
                                    <span>{link.name}</span>
                                </Link>
                            ))}

                            <div className="pt-4 border-t border-red-900/30 space-y-3">
                                {isAuthenticated ? (
                                    <>
                                        <Link
                                            href="/auth/profile"
                                            className="flex items-center space-x-3 py-2 text-red-300"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            <User className="w-5 h-5" />
                                            <span>Profile</span>
                                        </Link>
                                        <button
                                            onClick={handleLogout}

                                            className="flex items-center space-x-3 py-2 text-red-300 w-full"
                                        >
                                            <LogOut className="w-5 h-5" />
                                            <span>Logout</span>
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            className="block w-full text-center py-2 border border-red-500/50 text-red-400 rounded"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            href="/register"
                                            className="block w-full text-center py-2 bg-red-600 text-white rounded"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Sign Up
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}