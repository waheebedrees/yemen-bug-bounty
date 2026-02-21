/* eslint-disable react/no-unescaped-entities */
'use client';

import { useState, useEffect } from 'react';
import { Trophy, Award, Medal, Star, TrendingUp, Shield, Target, Zap, Users, Crown, Code, Terminal, Globe, Lock, Sparkles, ChevronRight, Flame, Diamond, Bell } from 'lucide-react';
import Hero from '@/components/Hero';
import Card from '@/components/Card';

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState('all-time');
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [glitchText, setGlitchText] = useState(false);

  // Simulate data loading effect
  useEffect(() => {
    const interval = setInterval(() => {
      setGlitchText(prev => !prev);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Placeholder top researchers (for visual effect)
  const topResearchers = [
    { rank: 1, name: "SEC_R3S3ARCH3R", points: 8472, reports: 23, accepted: 19, bounty: 12450, badge: "ELITE", color: "from-yellow-400 to-amber-600" },
    { rank: 2, name: "Z3R0_DAY_HUNT3R", points: 7631, reports: 18, accepted: 15, bounty: 9820, badge: "MASTER", color: "from-gray-300 to-gray-500" },
    { rank: 3, name: "BINARY_WIZARD", points: 6904, reports: 15, accepted: 13, bounty: 8750, badge: "EXPERT", color: "from-amber-600 to-orange-700" },
  ];

  return (
    <>
      <Hero
        title="Hall of Fame"
        subtitle="Recognizing the elite researchers securing Yemen's digital landscape."
      />

      <section className="container mx-auto px-6 py-12">
        {/* Season Stats Banner - Theme aware */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs font-mono mb-1">ACTIVE RESEARCHERS</p>
                <p className="text-2xl font-bold text-primary">156</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="w-5 h-5 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs font-mono mb-1">TOTAL REPORTS</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">1,247</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-lg">
                <Target className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs font-mono mb-1">BOUNTIES PAID</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">$284K</p>
              </div>
              <div className="p-3 bg-yellow-500/10 rounded-lg">
                <Trophy className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs font-mono mb-1">SEASON</p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">ALPHA</p>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-lg">
                <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Card className="overflow-hidden border-border">
          {/* Tabs */}
          <div className="border-b border-border px-6 pt-4">
            <div className="flex space-x-6">
              <button
                onClick={() => setActiveTab('all-time')}
                className={`pb-4 px-2 font-mono text-sm transition-all relative ${activeTab === 'all-time'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                ALL TIME
                {activeTab === 'all-time' && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('season-1')}
                className={`pb-4 px-2 font-mono text-sm transition-all relative ${activeTab === 'season-1'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                SEASON 1
                <span className="ml-2 px-1.5 py-0.5 bg-gradient-to-r from-primary to-primary/80 text-white text-[10px] rounded font-bold">
                  NEW
                </span>
              </button>
              <button
                onClick={() => setActiveTab('monthly')}
                className={`pb-4 px-2 font-mono text-sm transition-all ${activeTab === 'monthly'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                MONTHLY
              </button>
            </div>
          </div>

          {/* Coming Soon Content */}
          <div className="flex flex-col items-center justify-center py-20 text-center relative overflow-hidden">
            {/* Background Effects - Theme aware */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Binary rain effect - subtle in both themes */}
              <div className="absolute inset-0 opacity-5 dark:opacity-10">
                {[...Array(10)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute text-primary/30 text-xs font-mono animate-pulse"
                    style={{
                      left: `${i * 10}%`,
                      // eslint-disable-next-line react-hooks/purity
                      top: `${Math.random() * 100}%`,
                      animationDelay: `${i * 0.2}s`
                    }}
                  >
                    01010110
                  </div>
                ))}
              </div>

              {/* Grid lines - theme aware */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(var(--primary-rgb),0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(var(--primary-rgb),0.03)_1px,transparent_1px)] bg-[size:50px_50px]"></div>

              {/* Scanning line - theme aware */}
              <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-primary/10 to-transparent animate-scan"></div>
            </div>

            {/* Podium Preview - Theme aware */}
            <div className="relative z-10 mb-12 w-full max-w-2xl mx-auto">
              <div className="flex items-end justify-center gap-4">
                {/* 2nd Place */}
                <div 
                  className="w-1/3 transform transition-all duration-300 hover:-translate-y-2"
                  onMouseEnter={() => setHoveredCard(2)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div className="bg-gradient-to-t from-muted to-card p-4 rounded-t-xl border border-border">
                    <div className="flex justify-center mb-2">
                      <Medal className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-foreground/70 font-mono text-xs text-center truncate">Z3R0_DAY</p>
                    <p className="text-muted-foreground text-[10px] text-center">7,631 pts</p>
                  </div>
                  <div className="h-24 bg-gradient-to-t from-muted to-card rounded-b-xl border-x border-b border-border flex items-center justify-center">
                    <span className="text-2xl font-bold text-muted-foreground">2</span>
                  </div>
                </div>

                {/* 1st Place */}
                <div 
                  className="w-1/3 transform transition-all duration-300 hover:-translate-y-4"
                  onMouseEnter={() => setHoveredCard(1)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div className="bg-gradient-to-t from-yellow-500 to-yellow-600 dark:from-yellow-600 dark:to-yellow-700 p-4 rounded-t-xl border border-yellow-400 relative overflow-hidden">
                    <Crown className="absolute -top-2 -right-2 w-8 h-8 text-yellow-200 rotate-12 opacity-50" />
                    <div className="flex justify-center mb-2">
                      <Trophy className="w-10 h-10 text-yellow-100" />
                    </div>
                    <p className="text-yellow-100 font-mono text-sm text-center font-bold truncate">SEC_R3S3ARCH3R</p>
                    <p className="text-yellow-200 text-xs text-center">8,472 pts</p>
                  </div>
                  <div className="h-32 bg-gradient-to-t from-yellow-600 to-yellow-700 dark:from-yellow-700 dark:to-yellow-800 rounded-b-xl border-x border-b border-yellow-500 flex items-center justify-center">
                    <span className="text-4xl font-bold text-yellow-300">1</span>
                  </div>
                </div>

                {/* 3rd Place */}
                <div 
                  className="w-1/3 transform transition-all duration-300 hover:-translate-y-1"
                  onMouseEnter={() => setHoveredCard(3)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div className="bg-gradient-to-t from-amber-500 to-amber-600 dark:from-amber-600 dark:to-amber-700 p-4 rounded-t-xl border border-amber-500">
                    <div className="flex justify-center mb-2">
                      <Award className="w-8 h-8 text-amber-100" />
                    </div>
                    <p className="text-amber-100 font-mono text-xs text-center truncate">BINARY_WIZARD</p>
                    <p className="text-amber-200 text-[10px] text-center">6,904 pts</p>
                  </div>
                  <div className="h-20 bg-gradient-to-t from-amber-600 to-amber-700 dark:from-amber-700 dark:to-amber-800 rounded-b-xl border-x border-b border-amber-500 flex items-center justify-center">
                    <span className="text-2xl font-bold text-amber-300">3</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Message */}
            <div className="relative z-10 max-w-2xl mx-auto px-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-border rounded-full mb-6">
                <Terminal className="w-4 h-4 text-primary" />
                <span className="text-primary font-mono text-xs"> 
                  _ INITIALIZING LEADERBOARD v1.0</span>
              </div>

              <div className="relative mb-4">
                <h2 className={`text-4xl md:text-5xl font-bold font-mono mb-4 transition-all duration-300 ${glitchText ? 'glitch' : ''}`} data-text="RANKINGS_INBOUND">
                  <span className="bg-gradient-to-r from-primary via-primary/80 to-purple-500 bg-clip-text text-transparent">
                    RANKINGS_INBOUND
                  </span>
                </h2>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-green-600 dark:text-green-400 font-mono text-xs">SYSTEM ACTIVE</span>
                </div>
              </div>

              <p className="text-muted-foreground font-mono text-sm mb-8 leading-relaxed">
                Our first season is currently being calculated. <br />
                <span className="text-primary">Top researchers are already competing</span> for the inaugural season rewards.
              </p>

              {/* Progress Bar */}
              <div className="max-w-md mx-auto mb-8">
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted-foreground">CALCULATING RESULTS</span>
                  <span className="text-primary">78%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary via-primary/80 to-purple-600 rounded-full animate-progress" style={{ width: '78%' }}></div>
                </div>
                <p className="text-muted-foreground/50 text-[10px] font-mono mt-2 text-center">
                  Estimated completion: Season 1 launch
                </p>
              </div>

              {/* Feature Teasers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                <div className="p-4 bg-card/50 border border-border rounded-lg hover:border-primary/50 transition-all group">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:scale-110 transition-transform">
                      <Diamond className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">ELITE REWARDS</span>
                  </div>
                  <p className="text-xs text-muted-foreground/70">Top 10 researchers receive exclusive badges and bonuses</p>
                </div>

                <div className="p-4 bg-card/50 border border-border rounded-lg hover:border-primary/50 transition-all group">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:scale-110 transition-transform">
                      <Globe className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">NATIONAL HALL</span>
                  </div>
                  <p className="text-xs text-muted-foreground/70">Yemeni researchers ranked separately for national recognition</p>
                </div>

                <div className="p-4 bg-card/50 border border-border rounded-lg hover:border-primary/50 transition-all group">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:scale-110 transition-transform">
                      <Flame className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">STREAK BONUS</span>
                  </div>
                  <p className="text-xs text-muted-foreground/70">Consecutive valid reports multiply your points</p>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
                <button className="px-6 py-3 bg-primary text-primary-foreground font-mono text-sm rounded-lg hover:bg-primary/90 transition-all duration-300 flex items-center gap-2 shadow-lg shadow-primary/20 group">
                  <Bell className="w-4 h-4 group-hover:animate-pulse" />
                  NOTIFY ME ON LAUNCH
                </button>
                <button className="px-6 py-3 border border-border text-foreground font-mono text-sm rounded-lg hover:bg-accent transition-all duration-300 flex items-center gap-2">
                  <Code className="w-4 h-4" />
                  VIEW API
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Stats Preview */}
              <div className="mt-12 pt-8 border-t border-border">
                <p className="text-xs font-mono text-muted-foreground/50 mb-4">PREVIEW DATA · SEASON 1 ALPHA</p>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-2xl font-bold text-primary">156</p>
                    <p className="text-xs text-muted-foreground font-mono">ACTIVE</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">1.2k</p>
                    <p className="text-xs text-muted-foreground font-mono">REPORTS</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">$284k</p>
                    <p className="text-xs text-muted-foreground font-mono">BOUNTIES</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Season Information */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card/50 border border-border rounded-xl p-6">
            <h3 className="text-lg font-bold text-primary font-mono mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              SEASON 1 REWARDS
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm">
                <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
                <span className="text-foreground/70">🥇 1st Place: <span className="text-yellow-600 dark:text-yellow-400">$5,000</span> + Elite Badge</span>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                <span className="text-foreground/70">🥈 2nd Place: <span className="text-gray-600 dark:text-gray-400">$3,000</span> + Master Badge</span>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <div className="w-1.5 h-1.5 bg-amber-600 rounded-full"></div>
                <span className="text-foreground/70">🥉 3rd Place: <span className="text-amber-600 dark:text-amber-400">$2,000</span> + Expert Badge</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-muted-foreground">
                <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                <span>4th-10th: Recognition + Special Role</span>
              </li>
            </ul>
          </div>

          <div className="bg-card/50 border border-border rounded-xl p-6">
            <h3 className="text-lg font-bold text-primary font-mono mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              YEMENI RESEARCHER HONORS
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              Special recognition for Yemen-based researchers making significant contributions to national cybersecurity.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 border-2 border-background flex items-center justify-center">
                    <span className="text-xs text-white font-bold">YE</span>
                  </div>
                ))}
              </div>
              <span className="text-xs text-muted-foreground font-mono">+12 active researchers</span>
            </div>
          </div>
        </div>
      </section>

      {/* Global CSS animations */}
      <style jsx global>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
        
        @keyframes progress {
          0% { width: 0%; }
          50% { width: 78%; }
          100% { width: 78%; }
        }
        
        .animate-scan {
          animation: scan 8s linear infinite;
        }
        
        .animate-progress {
          animation: progress 2s ease-in-out infinite;
        }
        
        .glitch {
          position: relative;
          animation: glitch 0.3s infinite;
        }
        
        @keyframes glitch {
          0% { transform: translate(0); }
          20% { transform: translate(-2px, 2px); }
          40% { transform: translate(-2px, -2px); }
          60% { transform: translate(2px, 2px); }
          80% { transform: translate(2px, -2px); }
          100% { transform: translate(0); }
        }
        
        /* RGB variable for primary color - add this to your root CSS */
        :root {
          --primary-rgb: 59, 130, 246; /* Blue RGB values */
        }
        
        .dark {
          --primary-rgb: 96, 165, 250; /* Lighter blue for dark mode */
        }
      `}</style>
    </>
  );
}