import { createContext, useContext, useLayoutEffect, useState } from 'react';
import { APP_CONFIG } from '@/config/app.config';
import { getPreferences } from '@/config/runtime.config';

const ThemeContext = createContext();




function readStoredTheme() {
  try { return localStorage.getItem('app-theme'); } catch { return null; }
}
function writeStoredTheme(theme) {
  try { localStorage.setItem('app-theme', theme); } catch {   }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(
    () => getPreferences().theme || readStoredTheme() || APP_CONFIG.defaultTheme || 'system'
  );

  useLayoutEffect(() => {
    const sync = () => setTheme(getPreferences().theme);
    window.addEventListener('iqcloud:preferences', sync);
    window.addEventListener('storage', sync);
    window.addEventListener('babiesiq:theme-changed', sync);
    return () => {
      window.removeEventListener('iqcloud:preferences', sync);
      window.removeEventListener('storage', sync);
      window.removeEventListener('babiesiq:theme-changed', sync);
    };
  }, []);

  useLayoutEffect(() => {
    if (document.documentElement.dataset.platformTheme) return;
    writeStoredTheme(theme);

    const apply = () => {
      const isDark =
        theme === 'dark' ||
        (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.classList.toggle('dark', isDark);
    };

    apply();

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
