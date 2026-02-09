"use client";

import { useEffect } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';

export default function Notifications() {
  interface Toast {
    id: string;
    type: 'success' | 'error' | 'warning' | string;
    title?: string;
    description?: string;
    duration?: number;
  }

  interface NotificationStore {
    toasts: Toast[];
    remove: (id: string) => void;
  }

  const toasts = useNotificationStore((s: NotificationStore) => s.toasts);
  const remove = useNotificationStore((s: NotificationStore) => s.remove);

  useEffect(() => {
    // auto-dismiss toasts
    toasts.forEach((t: Toast) => {
      if (t.duration && t.duration > 0) {
        const timer = setTimeout(() => remove(t.id), t.duration);
        return () => clearTimeout(timer);
      }
      return undefined;
    });
  }, [toasts, remove]);

  const iconFor = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      default:
        return <Info className="w-5 h-5 text-sky-400" />;
    }
  };

  if (!toasts.length) return null;

  return (
    <div className="fixed z-50 bottom-6 right-6 flex flex-col gap-4 w-full max-w-sm pointer-events-none">
      {toasts.map((t: Toast) => (
      <div key={t.id} className="pointer-events-auto">
        <div className="flex items-start gap-3 p-4 bg-gradient-to-br from-[#071126]/80 to-[#0b1220]/70 border border-gray-800 rounded-lg shadow-lg">
        <div className="mt-0.5">{iconFor(t.type)}</div>
        <div className="flex-1">
          {t.title && <div className="font-semibold text-white">{t.title}</div>}
          {t.description && <div className="text-sm text-red-300/80 mt-1">{t.description}</div>}
        </div>
        <button
          className="ml-2 text-red-300/60 hover:text-red-200"
          onClick={(): void => remove(t.id)}
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
        </div>
      </div>
      ))}
    </div>
  );
}
