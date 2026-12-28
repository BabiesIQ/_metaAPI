import { adminRoute } from './admin-routes.js';
export const WEB_ORIGIN = 'https://babiesiq.tech';
export const CLOUD_SITE = WEB_ORIGIN + '/cloud';
export const LEGACY_CLOUD_HOST = 'cloud.babiesiq.tech';

const cloudPages = new Set([
  '/login', '/auth/complete', '/signup', '/forgot-password', '/reset-password', '/verify-email',
  '/security', '/notifications', '/settings', '/pricing', '/currency', '/configure',
  '/dashboard/instances/new', '/dashboard/checkout', '/dashboard/networking/ports', '/domains',
  '/instances/new', '/create-instance', '/create-server', '/dashboard/create-instance',
  '/dashboard/create-server', '/dashboard/new', '/docs', '/rewards', '/affiliate', '/leaderboard',
  '/docs/invite-user', '/docs/-invite-user', '/docs/rewards-api', '/docs/developer-api',
  '/terms', '/privacy', '/cookie-policy', '/dashboard', '/dashboard/rewards', '/dashboard/wallet',
  '/instances', '/admin', '/admin/login',
]);

const musicPages = new Set([
  '/pricing', '/docs', '/contact', '/privacy', '/terms', '/refund', '/sitemap', '/login',
  '/signin', '/banned', '/signup', '/forgot-password', '/reset-password', '/auth/verify-otp',
  '/auth/create-password', '/auth/password-success', '/auth/callback', '/panel/dashboard',
  '/panel/api-keys', '/panel/usage', '/panel/billing', '/panel/invoices', '/panel/notifications',
  '/panel/profile-settings', '/connect/telegram', '/admin/login', '/admin/dashboard',
  '/admin/users', '/admin/support', '/admin/admins', '/admin/announcements', '/admin/domains',
]);

const musicAliases = new Map([
  ['/verify-otp', '/auth/verify-otp'],
  ['/telegram-connect', '/connect/telegram'],
]);

const legacyMusic = /^\/(?:docs|pricing|contact|privacy|terms|refund|sitemap|panel|auth|signin|signup|login|forgot-password|reset-password|verify-otp|admin|banned|connect|telegram-connect)(?:\/|$)/i;
const legacyCloud = /^\/(?:dashboard|settings|configure|instances|domains|create-instance|create-server|rewards|affiliate|leaderboard|security|notifications|hosting|verify-email|currency|cookie-policy)(?:\/|$)/i;
const legacyCloudPages = new Set(['/auth/complete', '/docs/invite-user', '/docs/-invite-user', '/docs/rewards-api', '/docs/developer-api']);
const cloudGuides = /^\/hosting\/[a-z0-9-]+$/i;
const cloudDomain = /^\/domains\/([^/]+)$/i;
const cloudPassword = /^\/dashboard\/instances\/([^/]+)\/reset-password$/i;
const musicAdminDetail = /^\/admin\/(users|support)\/([^/]+)$/i;

export function normalizeCloudReferral(value) {
  const code = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return /^[a-f0-9]{32}$/.test(code) ? code : '';
}

export function serviceOf(pathname) {
  const segment = pathname.split('/')[1] ?? '';
  let service;
  try {
    service = decodeURIComponent(segment).toLowerCase();
  } catch {
    return '';
  }
  return service === 'cloud' || service === 'music' ? service : '';
}

export function canonicalServicePath(service, path) {
  const route = path.replace(/\/+$/, '');
  if (!route) return '/' + service + '/';
  const lower = route.toLowerCase();
  if (service === 'cloud') {
    if (cloudPages.has(lower) || cloudGuides.test(route)) return '/cloud' + lower;
    const domain = cloudDomain.exec(route);
    if (domain) return '/cloud/domains/' + domain[1];
    const password = cloudPassword.exec(route);
    if (password) return '/cloud/dashboard/instances/' + password[1] + '/reset-password';
  } else {
    if (musicPages.has(lower)) return '/music' + lower;
    const alias = musicAliases.get(lower);
    if (alias) return '/music' + alias;
    const detail = musicAdminDetail.exec(route);
    if (detail) return '/music/admin/' + detail[1].toLowerCase() + '/' + detail[2];
  }
  // Asset filenames and unrecognized route segments retain their original case.
  return '/' + service + path;
}

export function resolvePlatformRoute(pathname, search, fromLegacyCloud = false) {
  const admin = adminRoute(pathname, search);
  if (admin) return { pathname: admin.pathname, search: admin.search };
  const service = serviceOf(pathname);
  const suffix = service ? pathname.slice(pathname.split('/')[1].length + 1) : pathname;
  const route = suffix.replace(/\/+$/, '').toLowerCase() || '/';
  const refPath = /^\/ref(?:\/([^/]+))?\/?$/i.exec(suffix);
  if (service !== 'music' && (refPath || route === '/' || route === '/signup')) {
    const params = new URLSearchParams(search);
    const ref = normalizeCloudReferral(params.get('ref'));
    if (ref) return { pathname: '/cloud/signup', search };
    if (refPath) {
      const code = normalizeCloudReferral(refPath[1] || params.get('signup'));
      if (code) params.set('ref', code);
      return { pathname: '/cloud/signup', search: code ? '?' + params.toString() : search };
    }
  }

  const cloudAlias = legacyCloud.test(pathname) || legacyCloudPages.has(route);
  const destination = service || (fromLegacyCloud || cloudAlias ? 'cloud' : legacyMusic.test(pathname) ? 'music' : '');
  return { pathname: destination ? canonicalServicePath(destination, suffix) : pathname, search };
}
