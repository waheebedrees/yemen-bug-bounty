'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  AlertTriangle, CheckCircle, XCircle, Target, Shield, Clock, 
  Book, Zap, Lock, AlertCircle, FileText, Users, Scale, ExternalLink,
  ChevronDown, ChevronRight, Terminal, Cpu, Fingerprint, Database,
  Eye, EyeOff, Scan, Key, Server, Network, ShieldAlert, Code
} from 'lucide-react';
import DefaultLayout from '@/components/DefaultLayout';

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
        // Trigger scan animation on section change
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
    { id: 'safe-harbor', label: 'SAFE HARBOR', icon: Shield, threatLevel: 'PROTECTED' },
    { id: 'authorized-targets', label: 'AUTHORIZED TARGETS', icon: Target, threatLevel: 'GREEN' },
    { id: 'prohibited-actions', label: 'PROHIBITED ACTIONS', icon: XCircle, threatLevel: 'RED' },
    { id: 'disclosure-timeline', label: 'DISCLOSURE TIMELINE', icon: Clock, threatLevel: 'AMBER' },
    { id: 'bounty-tiers', label: 'BOUNTY TIERS', icon: Zap, threatLevel: 'CRITICAL' },
    { id: 'faq', label: 'FAQ', icon: Book, threatLevel: 'INFO' },
    { id: 'legal', label: 'LEGAL', icon: Scale, threatLevel: 'WARNING' }
  ];

  const authorizedTargets = [
    { target: "*.gov.ye domains", severity: "HIGH", description: "All Yemeni government websites and portals" },
    { target: "*.edu.ye domains", severity: "MEDIUM", description: "Educational institutions and university systems" },
    { target: "YemenNet infrastructure", severity: "CRITICAL", description: "National internet service provider systems" },
    { target: "Government web portals", severity: "HIGH", description: "Public service and information portals" },
    { target: "Public university systems", severity: "MEDIUM", description: "Student portals and academic management systems" }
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
    { level: "CRITICAL", range: "$5,000 - $20,000", examples: ["RCE", "SQLi", "Auth Bypass"], color: "bg-red-600" },
    { level: "HIGH", range: "$1,000 - $5,000", examples: ["XSS", "CSRF", "IDOR"], color: "bg-orange-500" },
    { level: "MEDIUM", range: "$500 - $1,000", examples: ["Info Disclosure", "SSRF"], color: "bg-yellow-500" },
    { level: "LOW", range: "$100 - $500", examples: ["CSP Bypass", "Clickjacking"], color: "bg-blue-500" }
  ];

  const faqs = [
    { question: "What qualifies for safe harbor protection?", answer: "Only activities conducted in good faith, within scope, following responsible disclosure timeline, and without causing damage or disruption." },
    { question: "How long does validation take?", answer: "Critical vulnerabilities are triaged within 24 hours. Most reports are validated within 3-7 business days." },
    { question: "Can I test production systems?", answer: "Only with explicit permission. Most testing should be conducted on staging/test environments when available." },
    { question: "What evidence is required for reports?", answer: "Clear PoC (screenshots, videos, or code), detailed impact assessment, and reproduction steps are mandatory." }
  ];

  return (
    <DefaultLayout maxWidth='container'>
      <div className="min-h-screen pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Cyber Security TOC */}
          <div className="fixed right-8 top-1/2 transform -translate-y-1/2 w-64 z-40 hidden lg:block">
            <div className="bg-black/90 backdrop-blur-md border border-red-900/40 rounded-xl p-4 shadow-2xl">
              {/* TOC Header with Terminal Animation */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Terminal className="w-5 h-5 text-red-500" />
                    <h3 className="text-red-400 font-mono text-sm font-bold tracking-wider">NAV_ENGAGE</h3>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className={`w-2 h-2 rounded-full ${isScanning ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                    <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  </div>
                </div>
                
                {/* Scanning Animation Line */}
                <div className="relative h-1 bg-red-900/30 rounded-full overflow-hidden mb-4">
                  <div 
                    className="absolute h-full bg-gradient-to-r from-transparent via-green-500 to-transparent"
                    style={{ 
                      width: '100%', 
                      left: `${scanProgress - 100}%`,
                      transition: isScanning ? 'left 0.2s linear' : 'none'
                    }}
                  ></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-transparent to-red-500/10"></div>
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
                      className={`w-full text-left p-3 rounded-lg transition-all duration-300 relative overflow-hidden group ${
                        isActive 
                          ? 'bg-gradient-to-r from-red-900/40 to-red-900/20 border border-red-500/50' 
                          : 'hover:bg-red-900/20 border border-transparent'
                      }`}
                    >
                      {/* Active indicator with scanning effect */}
                      {isActive && (
                        <>
                          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-transparent to-red-500/5"></div>
                          <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                          <div className="absolute top-0 right-0 w-10 h-full bg-gradient-to-l from-red-500/20 to-transparent"></div>
                        </>
                      )}

                      <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center space-x-3">
                          <div className={`p-1.5 rounded ${
                            isActive ? 'bg-red-500/20' : 'bg-red-900/20'
                          }`}>
                            <Icon className={`w-4 h-4 ${
                              isActive ? 'text-red-400' : 'text-red-500'
                            }`} />
                          </div>
                          <span className={`font-mono text-sm tracking-wider ${
                            isActive ? 'text-red-300' : 'text-red-400/70'
                          }`}>
                            {section.label}
                          </span>
                        </div>
                        
                        {/* Threat level indicator */}
                        <div className={`px-2 py-1 rounded text-xs font-bold ${
                          section.threatLevel === 'RED' ? 'bg-red-600/80 text-white animate-pulse' :
                          section.threatLevel === 'AMBER' ? 'bg-yellow-600/80 text-white' :
                          section.threatLevel === 'GREEN' ? 'bg-green-600/80 text-white' :
                          section.threatLevel === 'CRITICAL' ? 'bg-red-700 text-white animate-pulse' :
                          section.threatLevel === 'WARNING' ? 'bg-amber-600/80 text-white' :
                          section.threatLevel === 'PROTECTED' ? 'bg-green-700/80 text-white' :
                          'bg-blue-600/80 text-white'
                        }`}>
                          {section.threatLevel}
                        </div>
                      </div>

                      {/* Connection lines animation */}
                      {isActive && (
                        <div className="absolute bottom-0 left-0 right-0 h-px">
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500 to-transparent animate-pulse"></div>
                        </div>
                      )}

                      {/* Binary code background effect */}
                      <div className="absolute inset-0 opacity-5 pointer-events-none">
                        <div className="absolute top-2 right-2 text-[6px] font-mono text-red-400">
                          1011
                        </div>
                        <div className="absolute bottom-2 left-2 text-[6px] font-mono text-red-400">
                          0101
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* System Status Footer */}
              <div className="mt-6 pt-4 border-t border-red-900/40">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-red-400/70 font-mono text-xs tracking-wider">SEC_STAT</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-500 text-xs font-mono">ACTIVE</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-red-400/70 font-mono text-xs tracking-wider">ENCRYPT</span>
                  <div className="flex items-center space-x-1">
                    <Key className="w-3 h-3 text-green-500" />
                    <span className="text-green-500 text-xs font-mono">AES-256</span>
                  </div>
                </div>
              </div>

              {/* Terminal Output Effect */}
              <div className="mt-4 p-2 bg-black/50 rounded border border-red-900/30 overflow-hidden">
                <div className="font-mono text-xs text-green-400/70 space-y-1">
                  <div className="flex justify-between">
                    <span>{'>'} sec_check.exe</span>
                    <span className="text-amber-500">[RUNNING]</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{'>'} toc_sync.exe</span>
                    <span className="text-green-500">[ACTIVE]</span>
                  </div>
                  <div className="text-red-400/50 text-[10px]">
                    Last sync: {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:pr-80">
            {/* Page Header with Glitch Effect */}
            <div 
              className="text-center mb-12 relative"
              ref={el => {sectionRefs.current['header'] = el}}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent h-px top-1/2"></div>
              <h1 className="text-4xl md:text-6xl font-bold text-red-500 mb-4 font-mono relative inline-block glitch">
                RULES OF ENGAGEMENT
                <span className="absolute top-0 left-0.5 text-red-400 opacity-30">RULES OF ENGAGEMENT</span>
                <span className="absolute top-0.5 left-0 text-red-300 opacity-20">RULES OF ENGAGEMENT</span>
              </h1>
              <p className="text-red-300/80 font-mono text-lg mt-6">
                Strict adherence required for safe harbor protection under Yemeni Cybercrime Law
              </p>
            </div>

            {/* Safe Harbor Section */}
            <section 
              id="safe-harbor"
              ref={el => {sectionRefs.current['safe-harbor'] = el}}
              className="mb-12 scroll-mt-24"
            >
              <div className="bg-gradient-to-br from-red-950/60 to-black border border-red-900/40 rounded-xl p-6 shadow-xl relative overflow-hidden">
                {/* Binary code background */}
                <div className="absolute inset-0 opacity-5 pointer-events-none overflow-hidden">
                  <div className="absolute top-4 right-4 font-mono text-xs text-red-400">
                    01101000 01100001 01110010 01100010 01101111 01110010
                  </div>
                  <div className="absolute bottom-4 left-4 font-mono text-xs text-red-400">
                    01010011 01000001 01000110 01000101
                  </div>
                </div>

                <div className="flex items-start justify-between mb-6 relative z-10">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-red-900/30 rounded-xl relative">
                      <Shield className="w-8 h-8 text-red-400" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-red-400 font-mono">SAFE HARBOR PROTECTION</h2>
                      <p className="text-red-300/60 text-sm font-mono">Article X, Yemeni Cybercrime Law</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4 relative z-10">
                  <p className="text-red-300">
                    Researchers acting in good faith and within these rules are protected from legal action under the 
                    <span className="text-red-400 font-bold"> Yemeni Cybercrime Law Article X</span>, as per Memorandum of Understanding with 
                    <span className="text-red-400 font-bold"> Ministry of Telecommunications & Information Technology</span>.
                  </p>
                  
                  <div className="grid sm:grid-cols-2 gap-4 mt-6">
                    <div className="bg-red-900/20 p-4 rounded-lg border border-red-900/30 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-2 h-full bg-green-500/30"></div>
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-500 animate-pulse" />
                        <span className="text-green-400 font-bold">PROTECTED</span>
                      </div>
                      <ul className="text-red-300/80 text-sm space-y-1">
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          Responsible vulnerability discovery
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          Within scope testing
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          Following disclosure timeline
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          Non-disruptive testing methods
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-red-900/20 p-4 rounded-lg border border-red-900/30 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-2 h-full bg-red-500/30"></div>
                      <div className="flex items-center space-x-2 mb-2">
                        <XCircle className="w-5 h-5 text-red-500" />
                        <span className="text-red-400 font-bold">NOT PROTECTED</span>
                      </div>
                      <ul className="text-red-300/80 text-sm space-y-1">
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                          Malicious exploitation
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                          Out of scope testing
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                          Data theft or destruction
                        </li>
                        <li className="flex items-center">
                          <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                          Denial of Service attacks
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
              ref={el => {sectionRefs.current['authorized-targets'] = el}}
              className="mb-12 scroll-mt-24"
            >
              <div className="bg-black/40 border border-red-900/30 rounded-xl p-6 relative overflow-hidden">
                {/* Network nodes animation */}
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                  <div className="absolute top-1/4 left-1/4 w-4 h-4 border border-red-500 rounded-full animate-ping"></div>
                  <div className="absolute bottom-1/4 right-1/4 w-3 h-3 border border-red-500 rounded-full animate-ping delay-300"></div>
                </div>

                <div className="flex items-center justify-between mb-6 relative z-10">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-red-900/30 rounded-lg">
                      <Target className="w-6 h-6 text-red-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-red-400 font-mono">AUTHORIZED TARGETS</h2>
                  </div>
                </div>
                
                <div className="space-y-4 relative z-10">
                  {authorizedTargets.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-center justify-between p-4 bg-red-950/20 rounded-lg border border-red-900/30 hover:border-red-500/50 transition-all group relative overflow-hidden"
                    >
                      {/* Connection line animation */}
                      <div className="absolute left-0 top-1/2 w-0 group-hover:w-full h-px bg-gradient-to-r from-red-500/50 to-transparent transition-all duration-500"></div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="relative">
                          <div className="p-2 bg-red-900/30 rounded-lg group-hover:scale-110 transition-transform">
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          </div>
                          <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        </div>
                        <div>
                          <h3 className="text-red-300 font-bold">{item.target}</h3>
                          <p className="text-red-300/60 text-sm">{item.description}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        item.severity === 'CRITICAL' ? 'bg-red-600 animate-pulse' :
                        item.severity === 'HIGH' ? 'bg-orange-500' :
                        'bg-yellow-500'
                      }`}>
                        {item.severity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Prohibited Actions Section */}
            <section 
              id="prohibited-actions"
              ref={el => {sectionRefs.current['prohibited-actions'] = el}}
              className="mb-12 scroll-mt-24"
            >
              <div className="bg-black/40 border border-red-900/30 rounded-xl p-6 relative overflow-hidden">
                {/* Warning pulse effect */}
                <div className="absolute inset-0 opacity-20 pointer-events-none">
                  <div className="absolute inset-0 bg-red-500 rounded-xl animate-pulse"></div>
                </div>

                <div className="flex items-center justify-between mb-6 relative z-10">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-red-900/30 rounded-lg">
                      <AlertTriangle className="w-6 h-6 text-yellow-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-red-400 font-mono">STRICTLY PROHIBITED</h2>
                  </div>
                </div>
                
                <div className="space-y-4 relative z-10">
                  {prohibitedActions.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div 
                        key={idx} 
                        className="p-4 bg-red-950/20 rounded-lg border border-red-900/30 hover:border-red-500/50 transition-all relative group"
                      >
                        {/* Blinking warning dot */}
                        <div className="absolute -left-2 top-1/2 w-4 h-4 bg-red-500 rounded-full animate-pulse transform -translate-y-1/2"></div>
                        
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-red-900/30 rounded-lg group-hover:scale-110 transition-transform">
                              <Icon className="w-5 h-5 text-red-400" />
                            </div>
                            <span className="text-red-300 font-bold">{item.action}</span>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            item.severity === 'CRITICAL' ? 'bg-red-600 animate-pulse' :
                            item.severity === 'HIGH' ? 'bg-red-500' :
                            'bg-yellow-500'
                          }`}>
                            {item.severity}
                          </span>
                        </div>
                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-red-900/30">
                          <div className="flex items-center space-x-2">
                            <ShieldAlert className="w-4 h-4 text-red-400" />
                            <span className="text-red-300/60 text-sm">Penalty:</span>
                          </div>
                          <span className="text-red-400 font-bold text-sm animate-pulse">{item.penalty}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Continue with other sections similarly... */}
            
            {/* Add FAQ section */}
            <section 
              id="faq"
              ref={el => { sectionRefs.current['faq'] = el; }}
              className="mt-12 bg-black/40 border border-red-900/30 rounded-xl p-6 scroll-mt-24"
            >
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
        
        @keyframes glitch {
          0% { transform: translate(0); }
          20% { transform: translate(-2px, 2px); }
          40% { transform: translate(-2px, -2px); }
          60% { transform: translate(2px, 2px); }
          80% { transform: translate(2px, -2px); }
          100% { transform: translate(0); }
        }
        
        .glitch {
          position: relative;
        }
        
        .glitch:hover::before,
        .glitch:hover::after {
          content: attr(data-text);
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }
        
        .glitch:hover::before {
          animation: glitch 0.3s infinite;
          color: #f87171;
          z-index: -1;
        }
        
        .glitch:hover::after {
          animation: glitch 0.3s infinite reverse;
          color: #60a5fa;
          z-index: -2;
        }
      `}</style>
    </DefaultLayout>
  );
}