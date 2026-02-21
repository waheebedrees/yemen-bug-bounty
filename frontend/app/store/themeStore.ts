import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
    theme: Theme;
    actualTheme: 'light' | 'dark'; // The actual applied theme (resolved from system if needed)
    setTheme: (theme: Theme) => void;
    initializeTheme: () => void;
}

// Get system preference
const getSystemTheme = (): 'light' | 'dark' => {
    if (typeof window === 'undefined') return 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

// Apply theme to document
const applyTheme = (theme: 'light' | 'dark') => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    const body = document.body;

    if (theme === 'dark') {
        root.classList.add('dark');
        body.classList.add('dark');
    } else {
        root.classList.remove('dark');
        body.classList.remove('dark');
    }
};

export const useThemeStore = create<ThemeState>()(
    persist(
        (set, get) => ({
            theme: 'system',
            actualTheme: 'dark',

            setTheme: (theme: Theme) => {
                const actualTheme = theme === 'system' ? getSystemTheme() : theme;
                applyTheme(actualTheme);

                console.log("theme clicked", actualTheme)

                set({ theme, actualTheme });
            },

            initializeTheme: () => {
                const { theme } = get();
                const actualTheme = theme === 'system' ? getSystemTheme() : theme;
                applyTheme(actualTheme);
                set({ actualTheme });

                // Listen for system theme changes
                if (typeof window !== 'undefined') {
                    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
                    const handleChange = (e: MediaQueryListEvent) => {
                        const { theme } = get();
                        if (theme === 'system') {
                            const newActualTheme = e.matches ? 'dark' : 'light';
                            applyTheme(newActualTheme);
                            set({ actualTheme: newActualTheme });
                        }
                    };

                    mediaQuery.addEventListener('change', handleChange);
                }
            },
        }),
        {
            name: 'theme-storage',
            partialize: (state) => ({ theme: state.theme }),
        }
    )
);
