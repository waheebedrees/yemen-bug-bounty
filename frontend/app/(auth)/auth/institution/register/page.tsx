'use client';

import Link from 'next/link';
import { Building, ArrowRight } from 'lucide-react';

export default function InstitutionRegisterPage() {
    return (
        <div className="w-full max-w-2xl space-y-8 relative z-10">
            <div className="border border-blue-900/40 rounded-xl p-10 shadow-[0_0_50px_rgba(59,130,246,0.05)] bg-black/80 backdrop-blur-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-900/20 rounded-full mb-6">
                        <Building className="w-10 h-10 text-blue-500" />
                    </div>
                    <h1 className="text-4xl font-bold text-blue-500 mb-3 font-mono tracking-wider">
                        INSTITUTION REGISTRATION
                    </h1>
                    <p className="text-blue-300/60 font-mono text-base">
                        Register your organization to participate in the Yemen Bug Bounty Platform
                    </p>
                </div>

                {/* Coming Soon Notice */}
                <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-8 mb-8">
                    <h2 className="text-xl font-bold text-blue-400 mb-4 font-mono text-center">
                        Registration Process
                    </h2>
                    <div className="space-y-4 text-blue-300/80 font-mono text-sm">
                        <p className="text-center">
                            Institution registration requires verification and approval from platform administrators.
                        </p>
                        <div className="border-t border-blue-900/30 pt-4 mt-4">
                            <h3 className="font-bold text-blue-400 mb-3">Requirements:</h3>
                            <ul className="space-y-2 list-disc list-inside">
                                <li>Official government or organizational email</li>
                                <li>Valid registration documents</li>
                                <li>Authorized representative information</li>
                                <li>Institution verification details</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Contact Information */}
                <div className="bg-blue-900/10 border border-blue-900/30 rounded-lg p-6 mb-6">
                    <h3 className="text-blue-400 font-mono font-bold mb-3 text-center">
                        To Register Your Institution
                    </h3>
                    <p className="text-blue-300/60 font-mono text-sm text-center">
                        Please contact the platform administrators at:
                    </p>
                    <p className="text-blue-400 font-mono text-center mt-2 font-bold">
                        admin@yemenbugbounty.gov.ye
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                    <Link
                        href="/auth/institution/login"
                        className="block w-full bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-600 hover:to-blue-800 text-white text-sm font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group font-mono shadow-lg shadow-blue-900/20"
                    >
                        Already Registered? Sign In
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <Link
                        href="/"
                        className="block w-full text-center py-3 px-4 border border-blue-900/50 hover:border-blue-500/50 text-blue-400 hover:text-blue-300 font-mono text-sm rounded-lg transition-all"
                    >
                        ← Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
