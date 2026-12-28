import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolvePlatformRoute } from '../platform/platform-routes.js';
import { cloudSitemap, seoForPath } from '../src/seo/catalog.js';

test('every static Cloud and Music route accepts mixed casing', async () => {
  const routeSources = [
    ['cloud', new URL('../src/App.jsx', import.meta.url), /<Route path="([^:*"]+)"/g],
    ['music', new URL('../../src/App.tsx', import.meta.url), /path: "([^:$*"]+)"/g],
  ];
  for (const [service, file, pattern] of routeSources) {
    const paths = Array.from((await readFile(file, 'utf8')).matchAll(pattern), match => match[1]);
    assert.ok(paths.length > 25, service);
    for (const path of paths) {
      if (path.startsWith('/admin')) continue;
      const canonical = '/' + service + path;
      const result = resolvePlatformRoute(canonical.toUpperCase(), '?state=AbC%2B%2f&empty=');
      assert.deepEqual(result, { pathname: canonical, search: '?state=AbC%2B%2f&empty=' }, canonical);
    }
  }
});

test('static segments normalize while asset names and runtime identifiers retain their case', () => {
  const cases = [
    ['/CLOUD', '/cloud/'],
    ['/Cloud/Docs/', '/cloud/docs'],
    ['/Cloud/Hosting/Linux-VPS-Hosting', '/cloud/hosting/linux-vps-hosting'],
    ['/Cloud/Domains/AbC', '/cloud/domains/AbC'],
    ['/Cloud/DASHBOARD/INSTANCES/AbC/RESET-PASSWORD', '/cloud/dashboard/instances/AbC/reset-password'],
    ['/Music/ADMIN/Users/UserAbC', '/admin/users/UserAbC'],
    ['/Music/ADMIN/Support/TicketAbC', '/admin/support/TicketAbC'],
    ['/Cloud/assets/Mixed-File.js', '/cloud/assets/Mixed-File.js'],
    ['/Cloud/Unknown/A', '/cloud/Unknown/A'],
    ['/API/v1/Login', '/API/v1/Login'],
    ['/unknown', '/unknown'],
    ['/CONNECT/Telegram', '/music/connect/telegram'],
    ['/AUTH/Complete', '/cloud/auth/complete'],
    ['/Signup', '/music/signup'],
  ];
  for (const [input, canonical] of cases) {
    assert.equal(resolvePlatformRoute(input, '').pathname, canonical, input);
  }
});

test('current and legacy referrals arrive at Cloud signup with their code', () => {
  const code = '0123456789abcdef0123456789abcdef';
  const query = '?ref='+code+'&next=%2FDASHBOARD%2FREWARDS';
  for (const path of ['/', '/CLOUD', '/CLOUD/SIGNUP', '/Signup', '/Ref']) {
    assert.deepEqual(resolvePlatformRoute(path, query), { pathname: '/cloud/signup', search: query }, path);
  }
  assert.deepEqual(resolvePlatformRoute('/Ref/'+code, ''), { pathname: '/cloud/signup', search: '?ref='+code });
  assert.deepEqual(resolvePlatformRoute('/Ref', '?signup'), { pathname: '/cloud/signup', search: '?signup' });
  const oldQuery = '?signup='+code+'&source=copy';
  const old = resolvePlatformRoute('/Ref', oldQuery);
  assert.equal(old.pathname, '/cloud/signup');
  assert.equal(new URLSearchParams(old.search).get('ref'), code);
  assert.equal(new URLSearchParams(old.search).get('source'), 'copy');
  assert.deepEqual(resolvePlatformRoute('/Signup', query, true), { pathname: '/cloud/signup', search: query });
  assert.equal(resolvePlatformRoute('/CLOUD/Settings', '', true).pathname, '/cloud/settings');
  assert.equal(resolvePlatformRoute('/RESET-PASSWORD', '?token=AbC%2F', true).pathname, '/cloud/reset-password');
  assert.equal(resolvePlatformRoute('/Music/Signup', query).pathname, '/music/signup');
});

test('Cloud SEO metadata and sitemap publish combined website URLs', () => {
  assert.equal(seoForPath('/').canonical, 'https://babiesiq.tech/cloud/');
  assert.equal(seoForPath('/docs').canonical, 'https://babiesiq.tech/cloud/docs');
  assert.match(cloudSitemap(), /<loc>https:\/\/babiesiq\.tech\/cloud\/docs<\/loc>/);
});
