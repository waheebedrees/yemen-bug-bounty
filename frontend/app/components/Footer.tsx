/* eslint-disable react/no-unescaped-entities */
'use client';

import Link from 'next/link';
import { Shield, Mail, MapPin, Phone, Github, Twitter, Linkedin } from 'lucide-react';

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative z-10 bg-card/80 backdrop-blur-md border-t border-border mt-20">
            <div className="container mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand Section */}
                    <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                            <div className="relative">
                                <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                                <div className="w-3 h-3 bg-primary rounded-full absolute top-0 left-0 animate-ping"></div>
                            </div>
                            <span className="text-primary font-mono text-lg font-bold tracking-wider">
                                YEMEN_BUG_BOUNTY
                            </span>
                        </div>
                        <p className="text-muted-foreground font-mono text-xs leading-relaxed">
                            Yemen's first national bug bounty platform, securing government and educational institutions.
                        </p>
                        <div className="flex items-center space-x-4">
                            <a href="#" className="text-primary hover:text-primary-foreground transition-colors">
                                <Github className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-primary hover:text-primary-foreground transition-colors">
                                <Twitter className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-primary hover:text-primary-foreground transition-colors">
                                <Linkedin className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Platform Links */}
                    <div>
                        <h3 className="text-primary font-mono font-bold mb-4 text-sm uppercase">PLATFORM</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/features/about" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/programs" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    Programs
                                </Link>
                            </li>
                            <li>
                                <Link href="/features/leaderboard" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    Leaderboard
                                </Link>
                            </li>
                            <li>
                                <Link href="/features/rules" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    Rules & Guidelines
                                </Link>
                            </li>
                            <li>
                                <Link href="/features/faq" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    FAQ
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal Links */}
                    <div>
                        <h3 className="text-primary font-mono font-bold mb-4 text-sm uppercase">LEGAL</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/features/terms" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    Terms of Service
                                </Link>
                            </li>
                            <li>
                                <Link href="/features/privacy" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/features/disclosure" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    Disclosure Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/features/compliance" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    Compliance
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h3 className="text-primary font-mono font-bold mb-4 text-sm uppercase">CONTACT</h3>
                        <ul className="space-y-3">
                            <li className="flex items-start space-x-2">
                                <Mail className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                <a href="mailto:security@yemen-bugbounty.gov.ye" className="text-muted-foreground hover:text-primary font-mono text-xs transition-colors">
                                    security@yemen-bugbounty.gov.ye
                                </a>
                            </li>
                            <li className="flex items-start space-x-2">
                                <Phone className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                <span className="text-muted-foreground font-mono text-xs">
                                    +967 1 XXX XXX
                                </span>
                            </li>
                            <li className="flex items-start space-x-2">
                                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                <span className="text-muted-foreground font-mono text-xs">
                                    Sana'a, Yemen
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 pt-8 border-t border-border">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                        <p className="text-muted-foreground font-mono text-xs">
                            © {currentYear} Yemen Bug Bounty Platform. All rights reserved.
                        </p>

                        {/* Compliance Badges */}
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2 px-3 py-1 bg-muted/20 border border-border rounded">
                                <Shield className="w-3 h-3 text-primary" />
                                <span className="text-primary font-mono text-xs">NCA Compliant</span>
                            </div>
                            <div className="flex items-center space-x-2 px-3 py-1 bg-muted/20 border border-border rounded">
                                <Shield className="w-3 h-3 text-primary" />
                                <span className="text-primary font-mono text-xs">Gov Approved</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
