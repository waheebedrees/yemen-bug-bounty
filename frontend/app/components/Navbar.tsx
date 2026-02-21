'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X, Shield, FileText, Trophy, HelpCircle, LogIn, User, LogOut, Settings, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ThemeToggle } from './ThemeToggle';
import { getDashboardRouteForRole } from '@/lib/roleUtils';

export function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const { user, isAuthenticated, logout, clear, login } = useAuth();
    const pathname = usePathname();
    const router = useRouter();


    useEffect(()=>{

        if(user){
            const primaryRole = user.role ;
            console.log("primaryRole", primaryRole);
            const roleDashboard = getDashboardRouteForRole(primaryRole);
        }


    }, [])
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
        <nav className="fixed top-0 w-full z-50 bg-gray-900/95 backdrop-blur-md border-b border-blue-800/30 py-2 transition-colors duration-300">
            <div className="container mx-auto px-4 flex justify-between items-center">
                {/* Logo */}
                <Link href={isAuthenticated ? user?.role ?  getDashboardRouteForRole(user?.role): '/dashboard' : '/'} className="flex items-center space-x-2 group">
                    <div className="relative">
                        <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse"></div>
                        <div className="w-2.5 h-2.5 bg-blue-500 rounded-full absolute top-0 left-0 animate-ping"></div>
                    </div>
                    <span className="text-blue-400 font-mono text-lg font-bold tracking-wider group-hover:text-blue-300 transition-colors">
                        BUG_BOUNTY
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center space-x-6 flex-1 justify-end">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`flex items-center space-x-1.5 font-mono text-xs tracking-wider transition-all duration-300 hover:scale-105 ${isActivePath(link.href)
                                ? 'text-blue-400 font-bold'
                                : 'text-gray-300 hover:text-blue-400'
                                }`}
                        >
                            <link.icon className="w-3.5 h-3.5" />
                            <span>{link.name}</span>
                        </Link>
                    ))}

                    {/* Auth Section */}
                    {isAuthenticated ? (
                        <div className="relative flex items-center space-x-3 ml-6">
                            <ThemeToggle />
                            <button
                                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                className="flex items-center space-x-2 px-3 py-1.5 hover:bg-blue-900/20 rounded-full transition-all"
                            >
                                <div className="w-7 h-7 bg-gradient-to-br from-blue-600 to-blue-800 rounded-full flex items-center justify-center">
                                    <User className="w-3.5 h-3.5 text-white" />
                                </div>
                                <div className="text-left">
                                    <p className="text-blue-400 font-mono text-xs font-bold">
                                        {user?.firstName} {user?.lastName}
                                    </p>
                                    <p className="text-blue-300/60 font-mono text-[10px]">{user?.email}</p>
                                </div>
                            </button>

                            {/* User Dropdown */}
                            {isUserMenuOpen && (
                                <div className="absolute right-0 top-full mt-1 w-48 bg-gray-900 border border-blue-800/30 rounded-lg shadow-lg shadow-blue-900/20 overflow-hidden">
                                    <Link
                                        href="/profile"
                                        className="flex items-center space-x-2 px-3 py-2 hover:bg-blue-900/20 transition-colors"
                                        onClick={() => setIsUserMenuOpen(false)}
                                    >
                                        <User className="w-3.5 h-3.5 text-blue-400" />
                                        <span className="text-gray-200 font-mono text-xs">Profile</span>
                                    </Link>
                                    <Link
                                        href="/features/settings"
                                        className="flex items-center space-x-2 px-3 py-2 hover:bg-blue-900/20 transition-colors"
                                        onClick={() => setIsUserMenuOpen(false)}
                                    >
                                        <Settings className="w-3.5 h-3.5 text-blue-400" />
                                        <span className="text-gray-200 font-mono text-xs">Settings</span>
                                    </Link>
                                    <div className="border-t border-blue-800/30"></div>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center space-x-2 px-3 py-2 hover:bg-blue-900/20 transition-colors w-full text-left"
                                    >
                                        <LogOut className="w-3.5 h-3.5 text-blue-400" />
                                        <span className="text-gray-200 font-mono text-xs">Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center space-x-3 ml-6">
                            <Link
                                href="/auth/login"
                                className="px-3 py-1.5 border border-blue-500/50 text-blue-400 font-mono text-xs hover:bg-blue-500/10 hover:border-blue-400 transition-all duration-300 rounded"
                            >
                                <LogIn className="w-3.5 h-3.5 inline mr-1.5" />
                                Login
                            </Link>
                            <Link
                                href="/auth/register"
                                className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-blue-800 text-white font-mono text-xs hover:from-blue-500 hover:to-blue-700 transition-all duration-300 rounded shadow-lg shadow-blue-900/20"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden p-1.5"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? <X className="w-5 h-5 text-blue-400" /> : <Menu className="w-5 h-5 text-blue-400" />}
                </button>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-gray-900/95 backdrop-blur-md border-b border-blue-800/30">
                    <div className="container mx-auto px-4 py-3">
                        <div className="flex flex-col space-y-3">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className={`flex items-center space-x-2 py-1.5 transition-colors ${isActivePath(link.href)
                                        ? 'text-blue-400 font-bold'
                                        : 'text-gray-300 hover:text-blue-400'
                                        }`}
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    <link.icon className="w-4 h-4" />
                                    <span className="text-sm">{link.name}</span>
                                </Link>
                            ))}

                            {isAuthenticated && (  <div className="flex items-center justify-between pt-3 border-t border-blue-800/30">
                                <ThemeToggle />
                                <span className="text-gray-400 font-mono text-xs">Theme</span>
                            </div>) }
                          

                            <div className="space-y-2">
                                {isAuthenticated ? (
                                    <>
                                        <Link
                                            href="/profile"
                                            className="flex items-center space-x-2 py-1.5 text-gray-300"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            <User className="w-4 h-4 text-blue-400" />
                                            <span className="text-sm">Profile</span>
                                        </Link>
                                        <button
                                            onClick={() => {
                                                handleLogout();
                                                setIsMenuOpen(false);
                                            }}
                                            className="flex items-center space-x-2 py-1.5 text-gray-300 w-full"
                                        >
                                            <LogOut className="w-4 h-4 text-blue-400" />
                                            <span className="text-sm">Logout</span>
                                        </button>
                                    </>
                                ) : (
                                    <div className="flex flex-col space-y-2">
                                        <Link
                                            href="/auth/login"
                                            className="block w-full text-center py-1.5 border border-blue-500/50 text-blue-400 text-sm rounded"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            href="/auth/register"
                                            className="block w-full text-center py-1.5 bg-gradient-to-r from-blue-600 to-blue-800 text-white text-sm rounded"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Sign Up
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}