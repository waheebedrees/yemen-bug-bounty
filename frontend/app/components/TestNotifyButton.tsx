"use client";

import React from 'react';
import { useNotificationStore } from '../store/notificationStore';

export default function TestNotifyButton() {
  const push = useNotificationStore((s) => s.push);

  const handleShow = () => {
    push({
      type: 'success',
      title: 'Test Notification',
      description: 'Notifications are working — this is a test toast.',
      duration: 4000,
    });
  };

  return (
    <button
      onClick={handleShow}
      aria-label="Show test notification"
      className="inline-flex items-center gap-2 px-3 py-2 bg-red-800 hover:bg-red-700 text-white rounded-md shadow-md text-sm"
    >
      Show Toast
    </button>
  );
}
