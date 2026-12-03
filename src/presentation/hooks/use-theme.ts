'use client';

import { useCallback, useEffect, useState } from 'react';
import { makeCookieStorageAdapter } from '@/main/factories/storage';

const THEME_EVENT = 'themechange';

const applyTheme = (isDark: boolean) => {
  document.documentElement.classList.toggle('dark', isDark);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: isDark }));
};

const readIsDark = () =>
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('dark');

export const useTheme = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    setIsDarkMode(readIsDark());

    const handleChange = (event: Event) => {
      setIsDarkMode(Boolean((event as CustomEvent<boolean>).detail));
    };

    window.addEventListener(THEME_EVENT, handleChange);
    return () => window.removeEventListener(THEME_EVENT, handleChange);
  }, []);

  const setTheme = useCallback(async (isDark: boolean) => {
    applyTheme(isDark);
    try {
      await makeCookieStorageAdapter().set('theme', isDark ? 'dark' : 'light');
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  }, []);

  const toggleTheme = useCallback(() => setTheme(!readIsDark()), [setTheme]);

  return {
    isDarkMode,
    isMounted,
    toggleTheme,
    setTheme,
  };
};
