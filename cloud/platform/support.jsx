import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import SupportLauncher from '../src/components/SupportLauncher';
import { browserLanguage, canonicalLanguage, LANGUAGE_STORAGE_KEY, RTL_LANGUAGES } from '../src/i18n/config';
import labels from './shell-languages.json';

function updateShellLanguage() {
  let saved;
  try {
    const cloud = JSON.parse(localStorage.getItem('iqcloud:preferences:v1') || '{}');
    saved = localStorage.getItem(LANGUAGE_STORAGE_KEY) || cloud?.language || localStorage.getItem('babiesiq-lang');
  } catch {}
  const language = canonicalLanguage(saved || browserLanguage());
  document.documentElement.lang = language;
  document.documentElement.dir = RTL_LANGUAGES.has(language) ? 'rtl' : 'ltr';
  for (const element of document.querySelectorAll('[data-platform-copy]')) {
    const english = element.dataset.platformCopy;
    element.textContent = language === 'en' && english === 'Documentation' ? 'API docs' : labels[language]?.[english] || english;
  }
}

updateShellLanguage();
window.addEventListener('storage', event => {
  if (event.key === LANGUAGE_STORAGE_KEY || event.key === 'iqcloud:preferences:v1') updateShellLanguage();
});

function PlatformSupport() {
  const [pathname, setPathname] = useState(window.location.pathname);
  useEffect(() => {
    const sync = () => setPathname(window.location.pathname);
    window.addEventListener('babiesiq:platform-route', sync);
    return () => window.removeEventListener('babiesiq:platform-route', sync);
  }, []);
  return <SupportLauncher pathname={pathname} />;
}

createRoot(document.getElementById('platform-support-root')).render(<PlatformSupport />);
