
'use client';

import { useState, useEffect, useRef } from 'react';
import DefaultLayout from '@/components/DefaultLayout';
import { Loading } from './components/Loading';
import Terminal from './components/Common/Terminal';
export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [lines, setLines] = useState<string[]>([]);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const messages = [
      "> Initializing security protocols...",
      "> Loading vulnerability database...",
      "> Establishing secure connection...",
      "> Verifying user credentials...",
      "> Scanning for threats...",
      "> Loading bug bounty programs...",
      "> System check complete.",
      "> Welcome to Yemen Bug Bounty Platform"
    ];

    let currentLine = 0;
    const interval = setInterval(() => {
      if (currentLine < messages.length) {
        setLines(prev => [...prev, messages[currentLine]]);
        currentLine++;
        
        // Scroll to bottom
        if (terminalRef.current) {
          terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
      } else {
        clearInterval(interval);
        setTimeout(() => setLoading(false), 1000);
      }
    }, 300);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <DefaultLayout showNav={false} showFooter={false}>
        <Loading  lines={lines} terminalRef={terminalRef}/>
      </DefaultLayout>
    );
  }

  return (
    <DefaultLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pt-20 pb-16 text-center">
          <h1 className="text-5xl font-bold text-gray-100 mb-6">
            Yemen Bug Bounty Platform
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            A secure platform for ethical hackers to report vulnerabilities
            and organizations to improve their security posture.
          </p>
          
        </div>
      </div>
    </DefaultLayout>
  );
}