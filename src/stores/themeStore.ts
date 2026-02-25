import { create } from 'zustand';

interface ThemeState {
    darkModeEnabled: boolean;
    setDarkMode: (enabled: boolean) => void;
    initTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
    darkModeEnabled: false, // Default to light mode
    setDarkMode: (enabled) => {
        localStorage.setItem('theme', enabled ? 'dark' : 'light');
        if (enabled) {
            document.documentElement.classList.remove('light');
        } else {
            document.documentElement.classList.add('light');
        }
        set({ darkModeEnabled: enabled });
    },
    initTheme: () => {
        const stored = localStorage.getItem('theme');
        // Let's assume light mode is default unless explicitly 'dark'
        const isDark = stored === 'dark';

        if (isDark) {
            document.documentElement.classList.remove('light');
        } else {
            document.documentElement.classList.add('light');
        }

        set({ darkModeEnabled: isDark });
    }
}));
