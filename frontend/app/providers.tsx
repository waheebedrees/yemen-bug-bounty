'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const initialize = useAuthStore((state) => state.initialize);
  const clear = useAuthStore((state) => state.clear);

  useEffect(() => {
    // Wait for store rehydration before initializing
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      initialize();
    });
    if (useAuthStore.persist.hasHydrated()) {
      initialize();
    }
    return () => unsub();
  }, [initialize]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clear();
      router.push('/');
    };
    window.addEventListener('unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unauthorized', handleUnauthorized);
  }, [router, clear]);

  return <>{children}</>;
}