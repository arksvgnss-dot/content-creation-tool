import React, { createContext, useContext, useEffect, useState } from 'react';
import { theme as antdTheme, ThemeConfig } from 'antd';

interface ThemeContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (val: boolean) => void;
  antdThemeConfig: ThemeConfig;
}

const THEME_STORAGE_KEY = 'cct_theme_preference_v1';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved !== null) {
        return saved === 'dark';
      }
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDarkMode ? 'dark' : 'light');
    } catch (e) {
      console.warn('Unable to persist theme to localStorage:', e);
    }

    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.setAttribute('data-theme', 'dark');
      document.documentElement.style.colorScheme = 'dark';
      document.body.style.backgroundColor = '#090c14';
      document.body.style.color = '#f8fafc';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
      document.body.setAttribute('data-theme', 'light');
      document.documentElement.style.colorScheme = 'light';
      document.body.style.backgroundColor = '#f4f6fb';
      document.body.style.color = '#0f172a';
    }
  }, [isDarkMode]);

  // Listen to system changes if user hasn't explicitly set preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === null) {
        setIsDarkMode(e.matches);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);
  const setDarkMode = (val: boolean) => setIsDarkMode(val);

  // Modern Obsidian/Slate Dark Palette & Apple Clean Light Palette
  const antdThemeConfig: ThemeConfig = {
    algorithm: isDarkMode ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: isDarkMode ? '#818cf8' : '#4f46e5', // Vibrant soft indigo in dark
      colorInfo: isDarkMode ? '#38bdf8' : '#0284c7',    // Sky blue
      colorSuccess: isDarkMode ? '#34d399' : '#10b981', // Clean mint emerald
      colorWarning: isDarkMode ? '#fbbf24' : '#f59e0b', // Warm amber
      colorError: isDarkMode ? '#fb7185' : '#ef4444',   // Rose red
      borderRadius: 12,
      borderRadiusLG: 18,
      borderRadiusSM: 8,
      fontFamily: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Plus Jakarta Sans", system-ui, sans-serif`,
      
      // Clean solid surfaces that antd darkAlgorithm uses for perfect contrast calculations
      colorBgBase: isDarkMode ? '#0b0d14' : '#f8fafc',
      colorBgContainer: isDarkMode ? '#131722' : '#ffffff',
      colorBgElevated: isDarkMode ? '#1a1f30' : '#ffffff',
      colorBgLayout: isDarkMode ? '#0b0d14' : '#f8fafc',
      
      // Crisp visible borders
      colorBorder: isDarkMode ? '#242a3e' : '#e2e8f0',
      colorBorderSecondary: isDarkMode ? '#1b2030' : '#f1f5f9',
      
      // High contrast legible typography
      colorText: isDarkMode ? '#f8fafc' : '#0f172a',
      colorTextSecondary: isDarkMode ? '#94a3b8' : '#64748b',
      colorTextTertiary: isDarkMode ? '#64748b' : '#94a3b8',
      colorTextQuaternary: isDarkMode ? '#475569' : '#cbd5e1',
    },
    components: {
      Card: {
        headerBg: 'transparent',
      },
      Button: {
        fontWeight: 600,
        controlHeight: 40,
        borderRadius: 12,
      },
      Input: {
        controlHeight: 40,
        borderRadius: 12,
      },
      Select: {
        controlHeight: 40,
        borderRadius: 12,
      },
      Tabs: {
        titleFontSize: 14,
      },
      Tag: {
        borderRadiusSM: 9999,
      },
      Radio: {
        borderRadius: 8,
      },
      Alert: {
        borderRadiusLG: 14,
      },
      Table: {
        borderRadius: 12,
      },
      Modal: {
        borderRadiusLG: 20,
      },
    },
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode, setDarkMode, antdThemeConfig }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
