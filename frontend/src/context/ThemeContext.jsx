import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';

export const ThemeContext = createContext(null);

const getTimePeriod = (date = new Date()) => {
  const hour = date.getHours();
  // Day (Bright) from 06:00 to 17:59; Night (Dark) from 18:00 to 05:59
  return hour >= 6 && hour < 18 ? 'light' : 'dark';
};

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeModeState] = useState(() => {
    const saved = localStorage.getItem('maya_theme_mode');
    if (saved === 'auto' || saved === 'day' || saved === 'night') {
      return saved;
    }
    return 'auto';
  });

  const [clockTick, setClockTick] = useState(() => new Date());

  // Keep time synced so Auto mode switches smoothly at 06:00 and 18:00
  useEffect(() => {
    const interval = setInterval(() => {
      setClockTick(new Date());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const resolvedTheme =
    themeMode === 'day'
      ? 'light'
      : themeMode === 'night'
        ? 'dark'
        : getTimePeriod(clockTick);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  const setThemeMode = useCallback((mode) => {
    if (mode === 'auto' || mode === 'day' || mode === 'night') {
      setThemeModeState(mode);
      localStorage.setItem('maya_theme_mode', mode);
    }
  }, []);

  const cycleThemeMode = useCallback(() => {
    setThemeModeState((prev) => {
      const next = prev === 'auto' ? 'day' : prev === 'day' ? 'night' : 'auto';
      localStorage.setItem('maya_theme_mode', next);
      return next;
    });
  }, []);

  const formattedTime = clockTick.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  const value = {
    themeMode,
    resolvedTheme,
    isDark: resolvedTheme === 'dark',
    isLight: resolvedTheme === 'light',
    formattedTime,
    setThemeMode,
    cycleThemeMode
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};
