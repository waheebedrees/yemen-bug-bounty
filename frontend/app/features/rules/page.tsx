import { AlertTriangle, CheckCircle, XCircle, Target, Shield, Clock } from 'lucide-react'
import Layout
 from '@/components/Layout'
export default function RulesPage() {
    const authorizedTargets = [
        "*.gov.ye domains",
        "*.edu.ye domains",
        "YemenNet infrastructure",
        "Government web portals",
        "Public university systems"
    ]

    const prohibitedActions = [
        "Denial of Service (DoS/DDoS) testing",
        "Physical security testing",
        "Social engineering attacks",
        "Data exfiltration beyond PoC",
        "Testing outside scope",
        "Unauthorized access to data",
        "Modification or deletion of data"
    ]

    return (
        <Layout>
            <section className="min-h-screen pt-24 pb-20 px-4">
                <div className="container mx-auto max-w-4xl">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <h1 className="text-4xl md:text-5xl font-bold text-red-500 mb-4 font-mono">
                            RULES OF ENGAGEMENT
                        </h1>
                        <p className="text-red-300/80 font-mono">
                            Follow these rules strictly to operate under safe harbor protection
                        </p>
                    </div>

                    {/* Safe Harbor Notice */}
                    <div className="bg-gradient-to-r from-red-950/40 to-red-900/20 border-l-4 border-red-500 p-6 mb-8">
                        <div className="flex items-start space-x-4">
                            <Shield className="w-8 h-8 text-red-400 flex-shrink-0" />
                            <div>
                                <h3 className="text-xl font-bold text-red-400 mb-2 font-mono">SAFE HARBOR PROTECTION</h3>
                                <p className="text-red-300/90">
                                    Researchers acting in good faith and within these rules are protected from legal action under Yemeni Cybercrime Law Article X, as per Memorandum of Understanding with Ministry of Telecommunications.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Authorized Targets */}
                    <div className="mb-12">
                        <h2 className="text-2xl font-bold text-red-400 mb-6 flex items-center font-mono">
                            <Target className="w-6 h-6 mr-3" />
                            AUTHORIZED TARGETS
                        </h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            {authorizedTargets.map((target, idx) => (
                                <div key={idx} className="flex items-center space-x-3 bg-red-950/20 p-4 rounded border border-red-900/30">
                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                    <span className="text-red-300 font-mono">{target}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Prohibited Actions */}
                    <div className="mb-12">
                        <h2 className="text-2xl font-bold text-red-400 mb-6 flex items-center font-mono">
                            <XCircle className="w-6 h-6 mr-3" />
                            STRICTLY PROHIBITED
                        </h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            {prohibitedActions.map((action, idx) => (
                                <div key={idx} className="flex items-center space-x-3 bg-red-950/20 p-4 rounded border border-red-900/30">
                                    <AlertTriangle className="w-5 h-5 text-yellow-500" />
                                    <span className="text-red-300 font-mono">{action}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Disclosure Timeline */}
                    <div className="bg-black/50 border border-red-900/30 rounded-lg p-6">
                        <h2 className="text-2xl font-bold text-red-400 mb-6 flex items-center font-mono">
                            <Clock className="w-6 h-6 mr-3" />
                            RESPONSIBLE DISCLOSURE TIMELINE
                        </h2>
                        <div className="space-y-6">
                            <div className="flex items-center space-x-4">
                                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center font-mono">1</div>
                                <div>
                                    <h4 className="text-red-400 font-bold">Report Submission</h4>
                                    <p className="text-red-300/80 text-sm">Platform acknowledges within 24 hours</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center font-mono">2</div>
                                <div>
                                    <h4 className="text-red-400 font-bold">Validation & Triage</h4>
                                    <p className="text-red-300/80 text-sm">Within 7 business days</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center font-mono">3</div>
                                <div>
                                    <h4 className="text-red-400 font-bold">Institution Notification</h4>
                                    <p className="text-red-300/80 text-sm">Within 24 hours of validation</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center font-mono">4</div>
                                <div>
                                    <h4 className="text-red-400 font-bold">Remediation Period</h4>
                                    <p className="text-red-300/80 text-sm">90 days for critical vulnerabilities</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Legal Agreement */}
                    <div className="mt-12 p-6 border-2 border-red-500/30 rounded-lg">
                        <p className="text-red-300 text-center font-mono text-sm">
                            By registering on this platform, you agree to all rules and Yemeni laws.<br />
                            Violations may result in permanent ban and legal prosecution.
                        </p>
                    </div>
                </div>
            </section>
        </Layout>
    )
}