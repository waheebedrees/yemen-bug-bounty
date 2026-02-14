'use client';

import { useState } from 'react';
import { 
  AlertTriangle, CheckCircle, XCircle, Target, Shield, Clock, 
  Book, Zap, Lock, AlertCircle, FileText, Users, Scale, ExternalLink,
  ChevronDown, ChevronRight
} from 'lucide-react';
import DefaultLayout from '@/components/DefaultLayout';

export default function RulesPage() {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    safeHarbor: true,
    authorizedTargets: true,
    prohibitedActions: true,
    disclosureTimeline: true,
    reportingGuidelines: false,
    bountyTiers: false,
    legalFramework: false
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const authorizedTargets = [
    { 
      target: "*.gov.ye domains", 
      severity: "HIGH",
      description: "All Yemeni government websites and portals"
    },
    { 
      target: "*.edu.ye domains", 
      severity: "MEDIUM",
      description: "Educational institutions and university systems"
    },
    { 
      target: "YemenNet infrastructure", 
      severity: "CRITICAL",
      description: "National internet service provider systems"
    },
    { 
      target: "Government web portals", 
      severity: "HIGH",
      description: "Public service and information portals"
    },
    { 
      target: "Public university systems", 
      severity: "MEDIUM",
      description: "Student portals and academic management systems"
    }
  ];

  const prohibitedActions = [
    { 
      action: "Denial of Service (DoS/DDoS) testing",
      severity: "HIGH",
      penalty: "IMMEDIATE BAN + Legal action",
      icon: Zap
    },
    { 
      action: "Physical security testing",
      severity: "CRITICAL", 
      penalty: "LEGAL PROSECUTION",
      icon: Lock
    },
    { 
      action: "Social engineering attacks",
      severity: "HIGH",
      penalty: "PERMANENT BAN",
      icon: Users
    },
    { 
      action: "Data exfiltration beyond PoC",
      severity: "CRITICAL",
      penalty: "LEGAL PROSECUTION",
      icon: AlertCircle
    },
    { 
      action: "Testing outside scope",
      severity: "MEDIUM",
      penalty: "WARNING then BAN",
      icon: Target
    },
    { 
      action: "Unauthorized access to data",
      severity: "HIGH",
      penalty: "PERMANENT BAN",
      icon: Lock
    },
    { 
      action: "Modification or deletion of data",
      severity: "CRITICAL",
      penalty: "LEGAL PROSECUTION",
      icon: XCircle
    }
  ];

  const bountyTiers = [
    {
      level: "CRITICAL",
      range: "$5,000 - $20,000",
      examples: ["RCE", "SQLi", "Auth Bypass"],
      color: "bg-red-600"
    },
    {
      level: "HIGH",
      range: "$1,000 - $5,000",
      examples: ["XSS", "CSRF", "IDOR"],
      color: "bg-orange-500"
    },
    {
      level: "MEDIUM",
      range: "$500 - $1,000",
      examples: ["Info Disclosure", "SSRF"],
      color: "bg-yellow-500"
    },
    {
      level: "LOW",
      range: "$100 - $500",
      examples: ["CSP Bypass", "Clickjacking"],
      color: "bg-blue-500"
    }
  ];

  const faqs = [
    {
      question: "What qualifies for safe harbor protection?",
      answer: "Only activities conducted in good faith, within scope, following responsible disclosure timeline, and without causing damage or disruption."
    },
    {
      question: "How long does validation take?",
      answer: "Critical vulnerabilities are triaged within 24 hours. Most reports are validated within 3-7 business days."
    },
    {
      question: "Can I test production systems?",
      answer: "Only with explicit permission. Most testing should be conducted on staging/test environments when available."
    },
    {
      question: "What evidence is required for reports?",
      answer: "Clear PoC (screenshots, videos, or code), detailed impact assessment, and reproduction steps are mandatory."
    }
  ];

  return (
    <DefaultLayout maxWidth='container'>
      <div className="min-h-screen pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Page Header */}
          <div className="text-center mb-12 relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent h-px top-1/2"></div>
            <h1 className="text-4xl md:text-6xl font-bold text-red-500 mb-4 font-mono relative inline-block">
              RULES OF ENGAGEMENT
              <div className="absolute -bottom-2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>
            </h1>
            <p className="text-red-300/80 font-mono text-lg mt-6">
              Strict adherence required for safe harbor protection under Yemeni Cybercrime Law
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Rules & Targets */}
            <div className="lg:col-span-2 space-y-8">
              {/* Safe Harbor Card */}
              <div className="bg-gradient-to-br from-red-950/60 to-black border border-red-900/40 rounded-xl p-6 shadow-xl">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-red-900/30 rounded-xl">
                      <Shield className="w-8 h-8 text-red-400" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-red-400 font-mono">SAFE HARBOR PROTECTION</h2>
                      <p className="text-red-300/60 text-sm font-mono">Article X, Yemeni Cybercrime Law</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleSection('safeHarbor')}
                    className="text-red-400 hover:text-red-300"
                  >
                    {expandedSections.safeHarbor ? <ChevronDown /> : <ChevronRight />}
                  </button>
                </div>
                
                {expandedSections.safeHarbor && (
                  <div className="space-y-4">
                    <p className="text-red-300">
                      Researchers acting in good faith and within these rules are protected from legal action under the 
                      <span className="text-red-400 font-bold"> Yemeni Cybercrime Law Article X</span>, as per Memorandum of Understanding with 
                      <span className="text-red-400 font-bold"> Ministry of Telecommunications & Information Technology</span>.
                    </p>
                    
                    <div className="grid sm:grid-cols-2 gap-4 mt-6">
                      <div className="bg-red-900/20 p-4 rounded-lg border border-red-900/30">
                        <div className="flex items-center space-x-2 mb-2">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span className="text-red-400 font-bold">PROTECTED</span>
                        </div>
                        <ul className="text-red-300/80 text-sm space-y-1">
                          <li>• Responsible vulnerability discovery</li>
                          <li>• Within scope testing</li>
                          <li>• Following disclosure timeline</li>
                          <li>• Non-disruptive testing methods</li>
                        </ul>
                      </div>
                      
                      <div className="bg-red-900/20 p-4 rounded-lg border border-red-900/30">
                        <div className="flex items-center space-x-2 mb-2">
                          <XCircle className="w-5 h-5 text-red-500" />
                          <span className="text-red-400 font-bold">NOT PROTECTED</span>
                        </div>
                        <ul className="text-red-300/80 text-sm space-y-1">
                          <li>• Malicious exploitation</li>
                          <li>• Out of scope testing</li>
                          <li>• Data theft or destruction</li>
                          <li>• Denial of Service attacks</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Authorized Targets */}
              <div className="bg-black/40 border border-red-900/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <Target className="w-6 h-6 text-red-400" />
                    <h2 className="text-2xl font-bold text-red-400 font-mono">AUTHORIZED TARGETS</h2>
                  </div>
                  <button 
                    onClick={() => toggleSection('authorizedTargets')}
                    className="text-red-400 hover:text-red-300"
                  >
                    {expandedSections.authorizedTargets ? <ChevronDown /> : <ChevronRight />}
                  </button>
                </div>
                
                {expandedSections.authorizedTargets && (
                  <div className="space-y-4">
                    {authorizedTargets.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-center justify-between p-4 bg-red-950/20 rounded-lg border border-red-900/30 hover:border-red-500/50 transition-all group"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="p-2 bg-red-900/30 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          </div>
                          <div>
                            <h3 className="text-red-300 font-bold">{item.target}</h3>
                            <p className="text-red-300/60 text-sm">{item.description}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          item.severity === 'CRITICAL' ? 'bg-red-600' :
                          item.severity === 'HIGH' ? 'bg-orange-500' :
                          'bg-yellow-500'
                        }`}>
                          {item.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Prohibited Actions */}
              <div className="bg-black/40 border border-red-900/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-6 h-6 text-yellow-500" />
                    <h2 className="text-2xl font-bold text-red-400 font-mono">STRICTLY PROHIBITED</h2>
                  </div>
                  <button 
                    onClick={() => toggleSection('prohibitedActions')}
                    className="text-red-400 hover:text-red-300"
                  >
                    {expandedSections.prohibitedActions ? <ChevronDown /> : <ChevronRight />}
                  </button>
                </div>
                
                {expandedSections.prohibitedActions && (
                  <div className="space-y-4">
                    {prohibitedActions.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <div 
                          key={idx} 
                          className="p-4 bg-red-950/20 rounded-lg border border-red-900/30 hover:border-red-500/50 transition-all"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="p-2 bg-red-900/30 rounded-lg">
                                <Icon className="w-5 h-5 text-red-400" />
                              </div>
                              <span className="text-red-300 font-bold">{item.action}</span>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                              item.severity === 'CRITICAL' ? 'bg-red-600' :
                              item.severity === 'HIGH' ? 'bg-red-500' :
                              'bg-yellow-500'
                            }`}>
                              {item.severity}
                            </span>
                          </div>
                          <div className="flex justify-between items-center mt-4 pt-4 border-t border-red-900/30">
                            <span className="text-red-300/60 text-sm">Penalty:</span>
                            <span className="text-red-400 font-bold text-sm">{item.penalty}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Bounty & Timeline */}
            <div className="space-y-8">
              {/* Bounty Tiers */}
              <div className="bg-gradient-to-br from-red-950/60 to-black border border-red-900/40 rounded-xl p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <Zap className="w-6 h-6 text-yellow-500" />
                  <h2 className="text-2xl font-bold text-red-400 font-mono">BOUNTY TIERS</h2>
                </div>
                
                <div className="space-y-4">
                  {bountyTiers.map((tier, idx) => (
                    <div key={idx} className="p-4 bg-black/40 rounded-lg border border-red-900/30">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${tier.color}`}></div>
                          <span className="text-red-300 font-bold">{tier.level}</span>
                        </div>
                        <span className="text-yellow-400 font-bold">{tier.range}</span>
                      </div>
                      <div className="text-red-300/80 text-sm">
                        <span className="text-red-400">Examples: </span>
                        {tier.examples.join(", ")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Disclosure Timeline */}
              <div className="bg-black/40 border border-red-900/30 rounded-xl p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <Clock className="w-6 h-6 text-red-400" />
                  <h2 className="text-2xl font-bold text-red-400 font-mono">DISCLOSURE TIMELINE</h2>
                </div>
                
                <div className="space-y-6 relative">
                  {/* Timeline line */}
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-red-900/50"></div>
                  
                  {[
                    { step: 1, title: "Report Submission", time: "Within 24h", desc: "Platform acknowledges receipt" },
                    { step: 2, title: "Validation & Triage", time: "7 business days", desc: "Technical assessment and severity rating" },
                    { step: 3, title: "Institution Notification", time: "24h post-validation", desc: "Vulnerability details shared with responsible party" },
                    { step: 4, title: "Remediation Period", time: "90 days", desc: "Critical vulnerabilities must be patched" },
                    { step: 5, title: "Public Disclosure", time: "After remediation", desc: "Optional with institution consent" }
                  ].map((item, idx) => (
                    <div key={idx} className="relative pl-10">
                      <div className="absolute left-0 w-8 h-8 bg-red-600 rounded-full flex items-center justify-center font-bold">
                        {item.step}
                      </div>
                      <div className="mb-2">
                        <div className="flex justify-between items-start">
                          <h4 className="text-red-400 font-bold">{item.title}</h4>
                          <span className="text-red-300/60 text-sm bg-red-900/20 px-2 py-1 rounded">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-red-300/80 text-sm mt-1">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-gradient-to-br from-red-950/40 to-black border border-red-900/40 rounded-xl p-6">
                <h3 className="text-lg font-bold text-red-400 mb-4 font-mono">PLATFORM STATS</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-red-500 mb-1">128</div>
                    <div className="text-red-300/60 text-sm">Total Reports</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-500 mb-1">$42K</div>
                    <div className="text-red-300/60 text-sm">Paid Out</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-yellow-500 mb-1">24</div>
                    <div className="text-red-300/60 text-sm">Critical Fixed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-500 mb-1">87%</div>
                    <div className="text-red-300/60 text-sm">Success Rate</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mt-12 bg-black/40 border border-red-900/30 rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-6">
              <Book className="w-6 h-6 text-red-400" />
              <h2 className="text-2xl font-bold text-red-400 font-mono">FREQUENTLY ASKED QUESTIONS</h2>
            </div>
            
            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div key={idx} className="border border-red-900/30 rounded-lg overflow-hidden">
                  <button 
                    className="w-full p-4 text-left flex justify-between items-center hover:bg-red-900/10 transition-colors"
                    onClick={() => toggleSection(`faq-${idx}`)}
                  >
                    <span className="text-red-300 font-medium">{faq.question}</span>
                    {expandedSections[`faq-${idx}`] ? <ChevronDown /> : <ChevronRight />}
                  </button>
                  {expandedSections[`faq-${idx}`] && (
                    <div className="p-4 pt-0">
                      <p className="text-red-300/80">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Legal Footer */}
          <div className="mt-12 p-6 border-2 border-red-500/30 rounded-xl bg-gradient-to-r from-red-950/30 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Scale className="w-6 h-6 text-red-400" />
                <div>
                  <p className="text-red-300 text-sm font-mono">
                    By registering on this platform, you agree to all rules and Yemeni laws.<br />
                    <span className="text-red-400 font-bold">Violations may result in permanent ban and legal prosecution.</span>
                  </p>
                </div>
              </div>
              <button className="px-4 py-2 bg-gradient-to-r from-red-700 to-red-900 text-white text-sm font-mono rounded-lg hover:from-red-600 hover:to-red-800 transition-all">
                DOWNLOAD FULL POLICY
              </button>
            </div>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
}