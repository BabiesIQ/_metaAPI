(() => {
  const key = 'babiesiq:platform-theme';
  const channel = 'babiesiq-platform-theme';
  const root = document.documentElement;
  const isShell = window.parent === window;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const isTheme = value => ['dark', 'light', 'system'].includes(value);

  function preferredTheme() {
    try {
      const saved = localStorage.getItem(key);
      if (isTheme(saved)) return saved;
      const cloud = JSON.parse(localStorage.getItem('iqcloud:preferences:v1') || '{}')?.theme;
      if (isTheme(cloud)) return cloud;
      const music = localStorage.getItem('babiesiq-theme');
      if (isTheme(music)) return music;
    } catch {}
    return 'dark';
  }

  let mode = preferredTheme();
  if (!isShell) {
    try {
      const inherited = window.parent.document.documentElement.dataset.platformTheme;
      if (isTheme(inherited)) mode = inherited;
    } catch {}
  }

  function apply() {
    const dark = mode === 'dark' || (mode === 'system' && systemTheme.matches);
    root.dataset.platformTheme = mode;
    root.dataset.theme = dark ? 'dark' : 'light';
    root.classList.remove('midnight');
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    const button = document.getElementById('platform-theme-toggle');
    if (button) {
      const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', label);
      button.title = label;
    }
    window.dispatchEvent(new Event('babiesiq:theme-changed'));
  }

  function save(next, persist = true) {
    mode = next;
    if (persist) {
      try { localStorage.setItem(key, mode); } catch {}
    }
    apply();
    for (const frame of document.querySelectorAll('.platform-service-frame')) {
      frame.contentWindow?.postMessage({ channel, mode }, window.location.origin);
    }
  }

  apply();
  systemTheme.addEventListener('change', () => {
    if (mode === 'system') apply();
  });

  window.addEventListener('message', event => {
    if (event.origin !== window.location.origin || event.data?.channel !== channel || !isTheme(event.data.mode)) return;
    if (isShell) {
      const allowed = [...document.querySelectorAll('.platform-service-frame')]
        .some(frame => frame.contentWindow === event.source);
      if (allowed) save(event.data.mode);
    } else if (event.source === window.parent) {
      mode = event.data.mode;
      apply();
    }
  });

  if (isShell) {
    document.addEventListener('DOMContentLoaded', () => {
      apply();
      document.getElementById('platform-theme-toggle')?.addEventListener('click', () => {
        save(root.classList.contains('dark') ? 'light' : 'dark');
      });
    });
    window.addEventListener('storage', event => {
      if (event.key === key && isTheme(event.newValue)) save(event.newValue, false);
    });
  } else {
    window.addEventListener('babiesiq:theme-request', ({ detail }) => {
      if (isTheme(detail)) window.parent.postMessage({ channel, mode: detail }, window.location.origin);
    });
  }
})();
