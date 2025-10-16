'use client';
import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'system' | 'light' | 'dark';
const KEY = 'qualia:theme';

const ThemeCtx = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({
  theme: 'system',
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('system');

  useEffect(() => {
    const saved = (localStorage.getItem(KEY) as Theme) || 'system';
    apply(saved);
    setThemeState(saved);
  }, []);

  function apply(next: Theme) {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = next === 'dark' || (next === 'system' && prefersDark);
    root.classList.toggle('dark', dark);
    localStorage.setItem(KEY, next);
  }

  function setTheme(next: Theme) {
    apply(next);
    setThemeState(next);
  }

  return <ThemeCtx.Provider value={{ theme, setTheme }}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  return useContext(ThemeCtx);
}
