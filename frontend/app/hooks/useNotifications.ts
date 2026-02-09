/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback } from 'react';
import { useNotificationStore, Toast, ToastType } from '@/store/notificationStore';

export function useNotifications() {
  const push = useNotificationStore((s: any) => s.push);

  const notify = useCallback((opts: { type?: ToastType; title?: string; description?: string; duration?: number }) => {
    const { type = 'info', title, description, duration = 6000 } = opts;
    return push({ type, title, description, duration });
  }, [push]);

  return { notify };
}
