/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */


'use client';
import DefaultLayout from '@/components/DefaultLayout';
import Link from 'next/link';
import {
    Shield, Target, Award, Users, FileText, CheckCircle,
    TrendingUp, Globe, Lock, Zap, Heart, ArrowRight, MapPin,
    Phone, Mail, Github, Twitter, Linkedin
} from 'lucide-react';

export default function AboutPage() {
    const stats = [
        { label: 'Active Programs', value: '25+', icon: Target },
        { label: 'Security Researchers', value: '500+', icon: Users },
        { label: 'Vulnerabilities Found', value: '1,200+', icon: Shield },
        { label: 'Total Bounties Paid', value: '$50K+', icon: Award },
    ];

    const features = [
        {
            icon: Shield,
            title: 'Security First',
            description: 'Built with security at its core, following international best practices and Yemen\'s cybersecurity regulations.',
            color: 'text-red-500',
            bgColor: 'bg-red-900/20'
        },
        {
            icon: CheckCircle,
            title: 'Transparent Process',
            description: 'Clear guidelines, fair evaluation, and transparent communication throughout the entire reporting process.',
            color: 'text-green-500',
            bgColor: 'bg-green-900/20'
        },
        {
            icon: Award,
            title: 'Fair Compensation',
            description: 'Competitive bounties based on severity and impact, ensuring researchers are fairly rewarded for their work.',
            color: 'text-yellow-500',
            bgColor: 'bg-yellow-900/20'
        },
        {
            icon: Users,
            title: 'Expert Triage',
            description: 'Professional security team validates and triages all submissions with expertise and care.',
            color: 'text-blue-500',
            bgColor: 'bg-blue-900/20'
        },
        {
            icon: Lock,
            title: 'Confidential & Secure',
            description: 'All reports are handled with strict confidentiality and encrypted communication channels.',
            color: 'text-purple-500',
            bgColor: 'bg-purple-900/20'
        },
        {
            icon: Globe,
            title: 'NCA Compliant',
            description: 'Fully compliant with Yemen\'s National Cybersecurity Authority regulations and guidelines.',
            color: 'text-pink-500',
            bgColor: 'bg-pink-900/20'
        },
    ];

    const howItWorks = {
        researchers: [
            { step: '1', title: 'Find Vulnerabilities', description: 'Browse active programs and test for security vulnerabilities' },
            { step: '2', title: 'Submit Report', description: 'Document your findings and submit through our secure platform' },
            { step: '3', title: 'Get Rewarded', description: 'Receive bounties for valid vulnerabilities that help improve security' },
        ],
        institutions: [
            { step: '1', title: 'Create Program', description: 'Set up your bug bounty program with scope and rewards' },
            { step: '2', title: 'Review Reports', description: 'Evaluate submissions from security researchers' },
            { step: '3', title: 'Improve Security', description: 'Fix vulnerabilities and strengthen your security posture' },
        ],
    };

    return (
        <DefaultLayout showNav maxWidth="full">
            {/* Hero Section */}
            <section className="relative py-20 px-4 overflow-hidden">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-900/20 border border-red-900/40 rounded-full mb-6">
                            <MapPin className="w-4 h-4 text-red-400" />
                            <span className="text-red-400 font-mono text-sm">Yemen's First National Bug Bounty Platform</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-bold text-red-500 font-mono tracking-wider mb-6">
                            SECURING YEMEN'S
                            <br />
                            DIGITAL FUTURE
                        </h1>
                        <p className="text-red-300/80 font-mono text-lg max-w-3xl mx-auto leading-relaxed">
                            A national initiative to strengthen cybersecurity across government and educational institutions
                            through collaborative vulnerability disclosure and responsible security research.
                        </p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
                        {stats.map((stat, index) => {
                            const Icon = stat.icon;
                            return (
                                <div key={index} className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 text-center hover:border-red-500/50 transition-all duration-300">
                                    <Icon className="w-8 h-8 text-red-400 mx-auto mb-3" />
                                    <div className="text-3xl font-bold text-red-500 font-mono mb-2">{stat.value}</div>
                                    <div className="text-red-300/60 font-mono text-xs">{stat.label}</div>
                                </div>
                            );
                        })}
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/auth/register"
                            className="px-8 py-4 bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white font-mono font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-red-900/20"
                        >
                            JOIN AS RESEARCHER
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link
                            href="/auth/institution-register"
                            className="px-8 py-4 border-2 border-red-500/50 text-red-400 hover:bg-red-500/10 font-mono font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                        >
                            REGISTER INSTITUTION
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Mission Section */}
            <section className="py-20 px-4 bg-gradient-to-b from-transparent to-red-950/10">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-red-500 font-mono tracking-wider mb-4">
                            OUR MISSION
                        </h2>
                        <div className="w-20 h-1 bg-gradient-to-r from-red-700 to-red-900 mx-auto mb-6"></div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <p className="text-red-300/80 font-mono leading-relaxed">
                                The Yemen Bug Bounty Platform was created to address the growing cybersecurity challenges
                                facing Yemen's government and educational institutions. We provide a secure, transparent,
                                and efficient way for security researchers to help protect critical infrastructure.
                            </p>
                            <p className="text-red-300/80 font-mono leading-relaxed">
                                By connecting skilled security researchers with organizations that need protection, we're
                                building a safer digital ecosystem for all Yemenis while creating opportunities for local
                                talent to contribute to national security.
                            </p>
                            <div className="flex items-start gap-3 p-4 bg-red-900/10 border border-red-900/30 rounded-lg">
                                <Heart className="w-5 h-5 text-red-400 shrink-0 mt-1" />
                                <p className="text-red-300/80 font-mono text-sm">
                                    We're committed to empowering Yemeni security researchers and strengthening the nation's
                                    cybersecurity posture through collaboration and innovation.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-red-900/20 rounded-lg">
                                        <Target className="w-5 h-5 text-red-400" />
                                    </div>
                                    <h3 className="text-red-400 font-mono font-bold">Our Goal</h3>
                                </div>
                                <p className="text-red-300/60 font-mono text-sm">
                                    To become the leading platform for responsible vulnerability disclosure in Yemen and the region.
                                </p>
                            </div>

                            <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-green-900/20 rounded-lg">
                                        <Shield className="w-5 h-5 text-green-400" />
                                    </div>
                                    <h3 className="text-red-400 font-mono font-bold">Our Commitment</h3>
                                </div>
                                <p className="text-red-300/60 font-mono text-sm">
                                    Maintaining the highest standards of security, transparency, and fairness in all our operations.
                                </p>
                            </div>

                            <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-blue-900/20 rounded-lg">
                                        <Users className="w-5 h-5 text-blue-400" />
                                    </div>
                                    <h3 className="text-red-400 font-mono font-bold">Our Community</h3>
                                </div>
                                <p className="text-red-300/60 font-mono text-sm">
                                    Building a thriving community of security researchers dedicated to protecting Yemen's digital assets.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-4">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-red-500 font-mono tracking-wider mb-4">
                            WHY CHOOSE US
                        </h2>
                        <div className="w-20 h-1 bg-gradient-to-r from-red-700 to-red-900 mx-auto mb-6"></div>
                        <p className="text-red-300/60 font-mono max-w-2xl mx-auto">
                            We provide a comprehensive platform designed specifically for Yemen's cybersecurity needs
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <div
                                    key={index}
                                    className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group"
                                >
                                    <div className={`p-3 ${feature.bgColor} rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform`}>
                                        <Icon className={`w-6 h-6 ${feature.color}`} />
                                    </div>
                                    <h3 className="text-red-400 font-mono font-bold mb-3">{feature.title}</h3>
                                    <p className="text-red-300/60 font-mono text-sm leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-20 px-4 bg-gradient-to-b from-red-950/10 to-transparent">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-red-500 font-mono tracking-wider mb-4">
                            HOW IT WORKS
                        </h2>
                        <div className="w-20 h-1 bg-gradient-to-r from-red-700 to-red-900 mx-auto mb-6"></div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12">
                        {/* For Researchers */}
                        <div>
                            <h3 className="text-2xl font-bold text-red-400 font-mono mb-8 flex items-center gap-3">
                                <Users className="w-6 h-6" />
                                FOR RESEARCHERS
                            </h3>
                            <div className="space-y-6">
                                {howItWorks.researchers.map((item, index) => (
                                    <div key={index} className="flex gap-4">
                                        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-red-700 to-red-900 rounded-full flex items-center justify-center font-mono font-bold text-white">
                                            {item.step}
                                        </div>
                                        <div>
                                            <h4 className="text-red-400 font-mono font-bold mb-2">{item.title}</h4>
                                            <p className="text-red-300/60 font-mono text-sm">{item.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* For Institutions */}
                        <div>
                            <h3 className="text-2xl font-bold text-red-400 font-mono mb-8 flex items-center gap-3">
                                <Shield className="w-6 h-6" />
                                FOR INSTITUTIONS
                            </h3>
                            <div className="space-y-6">
                                {howItWorks.institutions.map((item, index) => (
                                    <div key={index} className="flex gap-4">
                                        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-red-700 to-red-900 rounded-full flex items-center justify-center font-mono font-bold text-white">
                                            {item.step}
                                        </div>
                                        <div>
                                            <h4 className="text-red-400 font-mono font-bold mb-2">{item.title}</h4>
                                            <p className="text-red-300/60 font-mono text-sm">{item.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section className="py-20 px-4">
                <div className="container mx-auto max-w-4xl">
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-8 md:p-12">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-red-500 font-mono tracking-wider mb-4">
                                GET IN TOUCH
                            </h2>
                            <p className="text-red-300/60 font-mono">
                                Have questions? We're here to help
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6 mb-8">
                            <div className="text-center">
                                <div className="p-3 bg-red-900/20 rounded-lg w-fit mx-auto mb-3">
                                    <Mail className="w-6 h-6 text-red-400" />
                                </div>
                                <h4 className="text-red-400 font-mono font-bold mb-2 text-sm">Email</h4>
                                <a href="mailto:security@yemen-bugbounty.gov.ye" className="text-red-300/60 font-mono text-xs hover:text-red-400 transition-colors">
                                    security@yemen-bugbounty.gov.ye
                                </a>
                            </div>

                            <div className="text-center">
                                <div className="p-3 bg-red-900/20 rounded-lg w-fit mx-auto mb-3">
                                    <Phone className="w-6 h-6 text-red-400" />
                                </div>
                                <h4 className="text-red-400 font-mono font-bold mb-2 text-sm">Phone</h4>
                                <p className="text-red-300/60 font-mono text-xs">+967 1 XXX XXX</p>
                            </div>

                            <div className="text-center">
                                <div className="p-3 bg-red-900/20 rounded-lg w-fit mx-auto mb-3">
                                    <MapPin className="w-6 h-6 text-red-400" />
                                </div>
                                <h4 className="text-red-400 font-mono font-bold mb-2 text-sm">Location</h4>
                                <p className="text-red-300/60 font-mono text-xs">Sana'a, Yemen</p>
                            </div>
                        </div>

                        <div className="flex justify-center gap-4">
                            <a href="#" className="p-3 bg-red-900/20 rounded-lg hover:bg-red-900/30 transition-colors">
                                <Github className="w-5 h-5 text-red-400" />
                            </a>
                            <a href="#" className="p-3 bg-red-900/20 rounded-lg hover:bg-red-900/30 transition-colors">
                                <Twitter className="w-5 h-5 text-red-400" />
                            </a>
                            <a href="#" className="p-3 bg-red-900/20 rounded-lg hover:bg-red-900/30 transition-colors">
                                <Linkedin className="w-5 h-5 text-red-400" />
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-20 px-4 bg-gradient-to-b from-transparent to-red-950/10">
                <div className="container mx-auto max-w-4xl text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-red-500 font-mono tracking-wider mb-6">
                        READY TO GET STARTED?
                    </h2>
                    <p className="text-red-300/80 font-mono mb-8 max-w-2xl mx-auto">
                        Join Yemen's growing community of security researchers and help protect our nation's digital infrastructure
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/auth/register"
                            className="px-8 py-4 bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white font-mono font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-red-900/20"
                        >
                            CREATE ACCOUNT
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link
                            href="/features/programs"
                            className="px-8 py-4 border-2 border-red-500/50 text-red-400 hover:bg-red-500/10 font-mono font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                        >
                            VIEW PROGRAMS
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </section>
        </DefaultLayout>
    );
}
