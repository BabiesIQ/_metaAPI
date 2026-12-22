import { LEGACY_CLOUD_HOST, resolvePlatformRoute, serviceOf } from "./platform-routes.js";

(() => {
  const origin = window.location.origin;
  const services = { cloud: 'BabiesIQ Cloud', music: 'BabiesIQ Music API' };
  const href = url => url.pathname + url.search + url.hash;
  function platformURL(value) {
    const url = new URL(value, origin);
    const legacy = url.protocol === 'https:' && url.host === LEGACY_CLOUD_HOST &&
      !url.username && !url.password;
    if (url.origin !== origin && !legacy) return null;
    const route = resolvePlatformRoute(url.pathname, url.search, legacy);
    const destination = new URL(origin);
    destination.pathname = route.pathname;
    destination.search = route.search;
    destination.hash = url.hash;
    return destination;
  }
  const message = (target, type, details = {}) => {
    target.postMessage({ channel: 'babiesiq-platform', type, ...details }, origin);
  };
  const isMessage = event => event.origin === origin && event.data?.channel === 'babiesiq-platform';

  function platformLink(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || link.target && link.target !== '_self') return;
    const url = platformURL(link.href);
    if (!url) return;
    if (url.pathname !== '/' && (!serviceOf(url.pathname) || /\.[^/]+$/.test(url.pathname))) return;
    return url;
  }

  function runFrame() {
    const service = document.documentElement.dataset.platformService;
    let ready = false;
    let current = href(window.location);
    new MutationObserver(records => {
      for (const { target } of records) {
        target.dataset.authAnimate = target.dataset.authMode;
      }
      // The switch link is near the end of long signup forms. Start the
      // new screen at the top so the transition is visible on small screens.
      if (window.matchMedia('(max-width: 760px)').matches) window.scrollTo(0, 0);
    }).observe(document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-auth-mode'],
    });
    // The outer shell owns browser Back and Forward. Keep the frame's URL in
    // sync for the app without making a second browser-history entry.
    const replace = window.history.replaceState.bind(window.history);
    function commit(state, title, url, replaceOuter) {
      const destination = url == null ? null : platformURL(new URL(url, window.location.href));
      replace(state, title, destination?.href ?? url);
      const next = href(window.location);
      if (current === next) return;
      current = next;
      if (ready) message(window.parent, 'route', { href: current, replace: replaceOuter });
    }
    window.history.pushState = (state, title, url) => commit(state, title, url, false);
    window.history.replaceState = (state, title, url) => commit(state, title, url, true);

    function open(path, replace = false) {
      window.dispatchEvent(new CustomEvent('babiesiq:navigate', { detail: { href: path, replace } }));
    }
    window.addEventListener('babiesiq:router-ready', () => {
      if (ready) return;
      ready = true;
      message(window.parent, 'ready', { href: current });
    });
    window.addEventListener('babiesiq:service-unavailable', () => {
      message(window.parent, 'unavailable', { href: current });
    });
    window.addEventListener('message', event => {
      if (!isMessage(event) || event.source !== window.parent || event.data.type !== 'open') return;
      const url = platformURL(event.data.href);
      if (url && serviceOf(url.pathname) === service) open(href(url), true);
    });
    document.addEventListener('click', event => {
      const url = platformLink(event);
      if (!url) return;
      const next = href(url);
      const destination = serviceOf(url.pathname);
      if (destination !== service) {
        event.preventDefault();
        message(window.parent, 'switch', { href: next });
      } else if (ready) {
        event.preventDefault();
        if (next === current) return;
        if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) {
          window.history.pushState(window.history.state, '', next);
          document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView();
        } else {
          // App links already handled by their router arrive here prevented.
          // Plain same-service anchors also use the app router.
          open(next);
        }
      }
    });
  }

  function runShell() {
    const home = document.getElementById('platform-home');
    const freeQuota = home.querySelector('[data-music-free-quota]');
    const container = document.getElementById('platform-services');
    const loading = container.querySelector('.platform-loading');
    const error = container.querySelector('.platform-service-error');
    const errorTitle = error.querySelector('h1');
    const errorMessage = error.querySelector('p');
    const liveMusic = error.querySelector('a');
    const navLinks = document.querySelectorAll('.hub-header .links a');
    const favicon = document.querySelector('link[rel="icon"]');
    const frames = new Map();
    let active = '';
    let lastPath = '';
    let quotaRequested = false;

    async function loadFreeQuota() {
      if (!freeQuota || quotaRequested) return;
      quotaRequested = true;
      try {
        const response = await fetch('https://api.babiesiq.tech/api/v1/plans');
        if (!response.ok) return;
        const { data } = await response.json();
        const limit = Array.isArray(data) ? data.find(plan => plan.name === 'free')?.limit : null;
        if (Number.isInteger(limit) && limit > 0) {
          freeQuota.textContent = new Intl.NumberFormat(document.documentElement.lang).format(limit);
        }
      } catch {
        // The displayed default remains available if plan data cannot be loaded.
      }
    }

    function notifyRoute() {
      if (lastPath === window.location.pathname) return;
      lastPath = window.location.pathname;
      window.dispatchEvent(new Event('babiesiq:platform-route'));
    }

    function mount(service, path) {
      const frame = document.createElement('iframe');
      frame.className = 'platform-service-frame';
      frame.title = services[service];
      frame.hidden = true;
      frame.src = path;
      const entry = { frame, current: path, pending: '', status: 'loading', timer: 0 };
      entry.timer = window.setTimeout(() => {
        entry.status = 'timeout';
        if (service === active) paint();
      }, 18000);
      frames.set(service, entry);
      container.append(frame);
      return entry;
    }

    function paint() {
      notifyRoute();
      home.hidden = Boolean(active);
      if (!active) void loadFreeQuota();
      container.hidden = !active;
      const status = frames.get(active)?.status;
      loading.hidden = status !== 'loading';
      error.hidden = status !== 'timeout' && status !== 'unavailable';
      if (!error.hidden) {
        errorTitle.textContent = services[active] + ' is unavailable';
        errorMessage.textContent = status === 'unavailable'
          ? 'BabiesIQ could not verify this preview hostname. You can retry or open the live Music API.'
          : 'This service took too long to start. Please try again.';
        liveMusic.hidden = active !== 'music';
      }
      document.title = active ? services[active] : 'BabiesIQ | Cloud & Music API';
      favicon.href = active === 'music' ? '/music/favicon.svg' : '/cloud/babiesiq-cloud-logo.svg';
      for (const [service, entry] of frames) entry.frame.hidden = service !== active || entry.status !== 'ready';
      for (const link of navLinks) {
        if (serviceOf(new URL(link.href).pathname) === active) {
          link.setAttribute('aria-current', active ? 'location' : 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }

    function show(path, push = false) {
      const url = platformURL(path);
      if (!url) return;
      path = href(url);
      const service = serviceOf(url.pathname);
      if (href(window.location) !== path) {
        if (push) window.history.pushState(null, '', path);
        else window.history.replaceState(null, '', path);
      }
      if (service !== active) window.scrollTo(0, 0);
      active = service;
      if (service) {
        const entry = frames.get(service) ?? mount(service, path);
        entry.pending = entry.current === path ? '' : path;
        if (entry.pending && entry.status === 'ready') message(entry.frame.contentWindow, 'open', { href: path });
      }
      paint();
    }

    window.addEventListener('message', event => {
      if (!isMessage(event)) return;
      const source = [...frames].find(([, entry]) => entry.frame.contentWindow === event.source);
      if (!source || typeof event.data.href !== 'string') return;
      const [service, entry] = source;
      const url = platformURL(event.data.href);
      if (!url) return;
      const path = href(url);
      if (event.data.type === 'switch' && service === active) {
        if (url.pathname === '/' || serviceOf(url.pathname)) show(path, true);
        return;
      }
      if (serviceOf(url.pathname) !== service) return;
      if (event.data.type === 'unavailable') {
        clearTimeout(entry.timer);
        entry.status = 'unavailable';
        entry.pending = '';
        if (active === service) paint();
      } else if (event.data.type === 'ready') {
        clearTimeout(entry.timer);
        entry.status = 'ready';
        entry.current = path;
        if (entry.pending && path !== entry.pending) {
          message(entry.frame.contentWindow, 'open', { href: entry.pending });
        } else {
          entry.pending = '';
          if (active === service && path !== href(window.location)) window.history.replaceState(null, '', path);
        }
        paint();
      } else if (event.data.type === 'route') {
        entry.current = path;
        if (active !== service) return;
        const initiatedByShell = Boolean(entry.pending);
        if (initiatedByShell && path !== entry.pending && !event.data.replace) return;
        entry.pending = '';
        if (path !== href(window.location)) {
          if (initiatedByShell || event.data.replace) window.history.replaceState(null, '', path);
          else window.history.pushState(null, '', path);
        }
        notifyRoute();
      }
    });
    document.addEventListener('click', event => {
      const url = platformLink(event);
      if (!url) return;
      event.preventDefault();
      show(href(url), true);
    });
    error.querySelector('button').addEventListener('click', () => {
      const entry = frames.get(active);
      if (!entry) return;
      clearTimeout(entry.timer);
      entry.frame.remove();
      frames.delete(active);
      show(href(window.location));
    });
    window.addEventListener('popstate', () => show(href(window.location)));
    show(href(window.location));
    const preload = () => {
      for (const service of Object.keys(services)) {
        if (!frames.has(service)) mount(service, `/${service}/`);
      }
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(preload, { timeout: 1200 });
    else window.setTimeout(preload, 300);
  }

  if (window.parent === window) runShell();
  else runFrame();
})();
