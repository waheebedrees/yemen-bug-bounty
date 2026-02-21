'use client';

import { useState, useEffect, useRef } from 'react';
import {
  AlertTriangle, CheckCircle, XCircle, Target, Shield, Clock,
  Book, Zap, Lock, AlertCircle, FileText, Users, Scale, ExternalLink,
  ChevronDown, ChevronRight, Terminal, Cpu, Fingerprint, Database,
  Eye, EyeOff, Scan, Key, Server, Network, ShieldAlert, Code
} from 'lucide-react';

export default function RulesPage() {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    safeHarbor: true,
    authorizedTargets: true,
    prohibitedActions: true,
    disclosureTimeline: true,
    bountyTiers: false,
    legalFramework: false
  });

  const [activeSection, setActiveSection] = useState<string>('safe-harbor');
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const sectionRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  // Scanning animation
  useEffect(() => {
    const scanInterval = setInterval(() => {
      if (isScanning) {
        setScanProgress(prev => {
          if (prev >= 100) {
            setIsScanning(false);
            return 0;
          }
          return prev + 20;
        });
      }
    }, 200);

    return () => clearInterval(scanInterval);
  }, [isScanning]);

  // Scroll spy for TOC
  useEffect(() => {
    const handleScroll = () => {
      const sections = Object.keys(sectionRefs.current);
      let currentSection = '';

      for (const section of sections) {
        const element = sectionRefs.current[section];
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 100 && rect.bottom >= 100) {
            currentSection = section;
            break;
          }
        }
      }

      if (currentSection && currentSection !== activeSection) {
        setActiveSection(currentSection);
        setIsScanning(true);
        setScanProgress(0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeSection]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const scrollToSection = (sectionId: string) => {
    const element = sectionRefs.current[sectionId];
    if (element) {
      window.scrollTo({
        top: element.offsetTop - 100,
        behavior: 'smooth'
      });
      setActiveSection(sectionId);
      setIsScanning(true);
      setScanProgress(0);
    }
  };

  const tocSections = [
    { id: 'safe-harbor', label: 'SAFE HARBOR', icon: Shield, status: 'ACTIVE' },
    { id: 'authorized-targets', label: 'AUTHORIZED TARGETS', icon: Target, status: 'SCOPE' },
    { id: 'prohibited-actions', label: 'PROHIBITED ACTIONS', icon: XCircle, status: 'BLOCKED' },
    { id: 'disclosure-timeline', label: 'DISCLOSURE TIMELINE', icon: Clock, status: 'PENDING' },
    { id: 'bounty-tiers', label: 'BOUNTY TIERS', icon: Zap, status: 'REWARD' },
    { id: 'faq', label: 'FAQ', icon: Book, status: 'INFO' },
    { id: 'legal', label: 'LEGAL', icon: Scale, status: 'COMPLIANCE' }
  ];

  const authorizedTargets = [
    { target: "*.gov.ye domains", priority: "HIGH", description: "All Yemeni government websites and portals" },
    { target: "*.edu.ye domains", priority: "MEDIUM", description: "Educational institutions and university systems" },
    { target: "YemenNet infrastructure", priority: "CRITICAL", description: "National internet service provider systems" },
    { target: "Government web portals", priority: "HIGH", description: "Public service and information portals" },
    { target: "Public university systems", priority: "MEDIUM", description: "Student portals and academic management systems" }
  ];

  const prohibitedActions = [
    { action: "Denial of Service (DoS/DDoS) testing", severity: "HIGH", penalty: "IMMEDIATE BAN + Legal action", icon: Zap },
    { action: "Physical security testing", severity: "CRITICAL", penalty: "LEGAL PROSECUTION", icon: Lock },
    { action: "Social engineering attacks", severity: "HIGH", penalty: "PERMANENT BAN", icon: Users },
    { action: "Data exfiltration beyond PoC", severity: "CRITICAL", penalty: "LEGAL PROSECUTION", icon: AlertCircle },
    { action: "Testing outside scope", severity: "MEDIUM", penalty: "WARNING then BAN", icon: Target },
    { action: "Unauthorized access to data", severity: "HIGH", penalty: "PERMANENT BAN", icon: Lock },
    { action: "Modification or deletion of data", severity: "CRITICAL", penalty: "LEGAL PROSECUTION", icon: XCircle }
  ];

  const bountyTiers = [
    { level: "CRITICAL", range: "$5,000 - $20,000", examples: ["RCE", "SQLi", "Auth Bypass"], color: "bg-blue-600" },
    { level: "HIGH", range: "$1,000 - $5,000", examples: ["XSS", "CSRF", "IDOR"], color: "bg-indigo-500" },
    { level: "MEDIUM", range: "$500 - $1,000", examples: ["Info Disclosure", "SSRF"], color: "bg-purple-500" },
    { level: "LOW", range: "$100 - $500", examples: ["CSP Bypass", "Clickjacking"], color: "bg-cyan-500" }
  ];

  const faqs = [
    { question: "What qualifies for safe harbor protection?", answer: "Only activities conducted in good faith, within scope, following responsible disclosure timeline, and without causing damage or disruption." },
    { question: "How long does validation take?", answer: "Critical vulnerabilities are triaged within 24 hours. Most reports are validated within 3-7 business days." },
    { question: "Can I test production systems?", answer: "Only with explicit permission. Most testing should be conducted on staging/test environments when available." },
    { question: "What evidence is required for reports?", answer: "Clear PoC (screenshots, videos, or code), detailed impact assessment, and reproduction steps are mandatory." }
  ];

  return (
    <>
      <div className="min-h-screen pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* TOC Sidebar */}
          <div className="fixed right-8 top-1/2 transform -translate-y-1/2 w-64 z-40 hidden lg:block">
            <div className="bg-gray-900/90 backdrop-blur-md border border-blue-800/30 rounded-xl p-4 shadow-2xl shadow-blue-900/20">
              {/* TOC Header */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Terminal className="w-5 h-5 text-blue-400" />
                    <h3 className="text-blue-400 font-mono text-sm font-bold tracking-wider">NAVIGATION</h3>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className={`w-2 h-2 rounded-full ${isScanning ? 'bg-blue-400 animate-pulse' : 'bg-blue-600'}`}></div>
                    <div className="w-2 h-2 rounded-full bg-blue-700"></div>
                    <div className="w-2 h-2 rounded-full bg-blue-800"></div>
                  </div>
                </div>

                {/* Scanning Animation */}
                <div className="relative h-0.5 bg-blue-900/20 rounded-full overflow-hidden mb-4">
                  <div
                    className="absolute h-full bg-gradient-to-r from-transparent via-blue-400 to-transparent"
                    style={{
                      width: '100%',
                      left: `${scanProgress - 100}%`,
                      transition: isScanning ? 'left 0.2s linear' : 'none'
                    }}
                  ></div>
                </div>
              </div>

              {/* TOC Items */}
              <div className="space-y-2">
                {tocSections.map((section) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;

                  return (
                    <button
                      key={section.id}
                      onClick={() => scrollToSection(section.id)}
                      className={`w-full text-left p-2.5 rounded-lg transition-all duration-300 relative overflow-hidden group ${isActive
                        ? 'bg-blue-900/20 border border-blue-500/50'
                        : 'hover:bg-blue-900/10 border border-transparent'
                        }`}
                    >
                      {isActive && (
                        <>
                          <div className="absolute inset-0 bg-blue-500/5"></div>
                          <div className="absolute top-0 left-0 w-1 h-full bg-blue-400"></div>
                        </>
                      )}

                      <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center space-x-3">
                          <div className={`p-1.5 rounded ${isActive ? 'bg-blue-500/20' : 'bg-blue-900/20'}`}>
                            <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-blue-500/70'}`} />
                          </div>
                          <span className={`font-mono text-xs tracking-wider ${isActive ? 'text-blue-400' : 'text-gray-400'}`}>
                            {section.label}
                          </span>
                        </div>

                        {/* Status indicator */}
                        <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          section.status === 'ACTIVE' ? 'bg-green-600/20 text-green-400' :
                          section.status === 'SCOPE' ? 'bg-blue-600/20 text-blue-400' :
                          section.status === 'BLOCKED' ? 'bg-red-600/20 text-red-400' :
                          section.status === 'REWARD' ? 'bg-yellow-600/20 text-yellow-400' :
                          'bg-gray-700 text-gray-300'
                        }`}>
                          {section.status}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* System Status Footer */}
              <div className="mt-6 pt-4 border-t border-blue-800/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-500 font-mono text-xs tracking-wider">SYSTEM</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-500 text-xs font-mono">ONLINE</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-mono text-xs tracking-wider">ENCRYPTION</span>
                  <div className="flex items-center space-x-1">
                    <Key className="w-3 h-3 text-blue-400" />
                    <span className="text-blue-400 text-xs font-mono">AES-256</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:pr-80">
            {/* Page Header */}
            <div className="text-center mb-12 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/10 to-transparent h-px top-1/2"></div>
              <h1 className="text-4xl md:text-6xl font-bold text-blue-400 mb-4 font-mono tracking-wider">
                RULES OF ENGAGEMENT
              </h1>
              <p className="text-gray-400 font-mono text-lg mt-6">
                Strict adherence required for safe harbor protection under Yemeni Cybercrime Law
              </p>
            </div>

            {/* Safe Harbor Section */}
            <section
              id="safe-harbor"
              ref={el => { sectionRefs.current['safe-harbor'] = el }}
              className="mb-12 scroll-mt-24"
            >
              <div className="bg-gray-900/50 border border-blue-800/30 rounded-xl p-6 shadow-xl relative overflow-hidden">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-900/20 rounded-xl relative">
                      <Shield className="w-8 h-8 text-blue-400" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-blue-400 font-mono">SAFE HARBOR PROTECTION</h2>
                      <p className="text-gray-500 text-sm font-mono">Article X, Yemeni Cybercrime Law</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-gray-300">
                    Researchers acting in good faith and within these rules are protected from legal action under the
                    <span className="text-blue-400 font-bold"> Yemeni Cybercrime Law Article X</span>, as per Memorandum of Understanding with
                    <span className="text-blue-400 font-bold"> Ministry of Telecommunications & Information Technology</span>.
                  </p>

                  <div className="grid sm:grid-cols-2 gap-4 mt-6">
                    <div className="bg-gray-800/50 p-4 rounded-lg border border-blue-800/30">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-green-400 font-bold">PROTECTED</span>
                      </div>
                      <ul className="text-gray-400 text-sm space-y-1">
                        <li className="flex items-center">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></div>
                          Responsible vulnerability discovery
                        </li>
                        <li className="flex items-center">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></div>
                          Within scope testing
                        </li>
                        <li className="flex items-center">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></div>
                          Following disclosure timeline
                        </li>
                      </ul>
                    </div>

                    <div className="bg-gray-800/50 p-4 rounded-lg border border-blue-800/30">
                      <div className="flex items-center space-x-2 mb-2">
                        <XCircle className="w-5 h-5 text-red-500" />
                        <span className="text-red-400 font-bold">NOT PROTECTED</span>
                      </div>
                      <ul className="text-gray-400 text-sm space-y-1">
                        <li className="flex items-center">
                          <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></div>
                          Malicious exploitation
                        </li>
                        <li className="flex items-center">
                          <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></div>
                          Out of scope testing
                        </li>
                        <li className="flex items-center">
                          <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></div>
                          Data theft or destruction
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Authorized Targets Section */}
            <section
              id="authorized-targets"
              ref={el => { sectionRefs.current['authorized-targets'] = el }}
              className="mb-12 scroll-mt-24"
            >
              <div className="bg-gray-900/50 border border-blue-800/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-900/20 rounded-lg">
                      <Target className="w-6 h-6 text-blue-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-blue-400 font-mono">AUTHORIZED TARGETS</h2>
                  </div>
                </div>

                <div className="space-y-4">
                  {authorizedTargets.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-4 bg-gray-800/30 rounded-lg border border-blue-800/30 hover:border-blue-500/50 transition-all"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-blue-900/20 rounded-lg">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        </div>
                        <div>
                          <h3 className="text-gray-200 font-bold">{item.target}</h3>
                          <p className="text-gray-500 text-sm">{item.description}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        item.priority === 'CRITICAL' ? 'bg-blue-600 text-white' :
                        item.priority === 'HIGH' ? 'bg-indigo-600 text-white' :
                        'bg-purple-600 text-white'
                      }`}>
                        {item.priority}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Prohibited Actions Section */}
            <section
              id="prohibited-actions"
              ref={el => { sectionRefs.current['prohibited-actions'] = el }}
              className="mb-12 scroll-mt-24"
            >
              <div className="bg-gray-900/50 border border-blue-800/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-900/20 rounded-lg">
                      <AlertTriangle className="w-6 h-6 text-yellow-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-blue-400 font-mono">PROHIBITED ACTIONS</h2>
                  </div>
                </div>

                <div className="space-y-4">
                  {prohibitedActions.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={idx}
                        className="p-4 bg-gray-800/30 rounded-lg border border-blue-800/30 hover:border-blue-500/50 transition-all"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-900/20 rounded-lg">
                              <Icon className="w-5 h-5 text-blue-400" />
                            </div>
                            <span className="text-gray-200 font-bold">{item.action}</span>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            item.severity === 'CRITICAL' ? 'bg-red-600 text-white' :
                            item.severity === 'HIGH' ? 'bg-orange-600 text-white' :
                            'bg-yellow-600 text-white'
                          }`}>
                            {item.severity}
                          </span>
                        </div>
                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-blue-800/30">
                          <div className="flex items-center space-x-2">
                            <ShieldAlert className="w-4 h-4 text-blue-400" />
                            <span className="text-gray-500 text-sm">Penalty:</span>
                          </div>
                          <span className="text-red-400 font-bold text-sm">{item.penalty}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* FAQ Section */}
            <section
              id="faq"
              ref={el => { sectionRefs.current['faq'] = el; }}
              className="mt-12 bg-gray-900/50 border border-blue-800/30 rounded-xl p-6 scroll-mt-24"
            >
              <div className="flex items-center space-x-3 mb-6">
                <Book className="w-6 h-6 text-blue-400" />
                <h2 className="text-2xl font-bold text-blue-400 font-mono">FREQUENTLY ASKED QUESTIONS</h2>
              </div>

              <div className="space-y-4">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="border border-blue-800/30 rounded-lg overflow-hidden">
                    <button
                      className="w-full p-4 text-left flex justify-between items-center hover:bg-blue-900/10 transition-colors"
                      onClick={() => toggleSection(`faq-${idx}`)}
                    >
                      <span className="text-gray-200 font-medium">{faq.question}</span>
                      {expandedSections[`faq-${idx}`] ? 
                        <ChevronDown className="w-5 h-5 text-blue-400" /> : 
                        <ChevronRight className="w-5 h-5 text-blue-400" />
                      }
                    </button>
                    {expandedSections[`faq-${idx}`] && (
                      <div className="p-4 pt-0 border-t border-blue-800/30">
                        <p className="text-gray-400">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Global CSS animations */}
      <style jsx global>{`
        @keyframes scan {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </>
  );
}