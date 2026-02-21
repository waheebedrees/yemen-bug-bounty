'use client';

import { Sun, Moon, Monitor } from 'lucide-react';
import { useThemeStore } from '../store/themeStore';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
    const { theme, actualTheme, setTheme } = useThemeStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <div className="w-9 h-9 rounded-lg bg-gray-800/50 animate-pulse" />
        );
    }

    const themes: Array<{ value: 'light' | 'dark' | 'system'; icon: typeof Sun; label: string }> = [
        { value: 'light', icon: Sun, label: 'Light' },
        { value: 'dark', icon: Moon, label: 'Dark' },
        { value: 'system', icon: Monitor, label: 'System' },
    ];

    return (
        <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-800/50 dark:bg-gray-800/50 border border-gray-700/50 dark:border-gray-700/50">
            {themes.map(({ value, icon: Icon, label }) => {
                const isActive = theme === value;

                return (
                    <button
                        key={value}
                        onClick={() => setTheme(value)}
                        className={`
              relative p-2 rounded-md transition-all duration-200
              ${isActive
                                ? actualTheme === 'dark'
                                    ? 'bg-red-900/30 text-red-400'
                                    : 'bg-blue-900/30 text-blue-600'
                                : 'text-gray-400 hover:text-gray-300 hover:bg-gray-700/30'
                            }`}
                        title={label}
                        aria-label={`Switch to ${label} theme`}
                    >
                        <Icon className="w-4 h-4" />
                    </button>
                );
            })}
        </div>
    );
}
