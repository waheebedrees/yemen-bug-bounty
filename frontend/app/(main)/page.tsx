
'use client';

import LoadingSpinner from '../components/LoadingSpinner';
import { useState, useEffect } from 'react';
export default function HomePage() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const interval = setInterval(() => {
      clearInterval(interval);
      setTimeout(() => setLoading(false), 1000);

    }, 300);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div className="pt-20 pb-16 text-center">
        <h1 className="text-5xl font-bold text-foreground mb-6">
          Yemen Bug Bounty Platform
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-3xl mx-auto">
          A secure platform for ethical hackers to report vulnerabilities
          and organizations to improve their security posture.
        </p>
      </div>
    </div>
  );
}