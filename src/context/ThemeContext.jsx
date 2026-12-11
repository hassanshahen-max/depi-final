import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { readJSON, writeJSON } from '../utils/storage';

const ThemeContext = createContext(null);
const THEME_KEY = 'medicare_theme';

function getInitialTheme() {
  const stored = readJSON(THEME_KEY, null);
  return stored === 'dark' || stored === 'light' ? stored : 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    // Lets native controls (scrollbars, date/time inputs) render dark too.
    document.documentElement.style.colorScheme = theme;
    writeJSON(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
