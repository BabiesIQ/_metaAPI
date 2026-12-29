import test from 'node:test';
import assert from 'node:assert/strict';
import { adminRoute } from '../platform/admin-routes.js';

test('one admin entry preserves separate dashboards and old bookmarks', () => {
  for (const path of ['/admin', '/ADMIN/', '/Admin/Login', '/cloud/admin', '/cloud/admin/login']) {
    assert.deepEqual(adminRoute(path, '?email=example'), { pathname: '/admin', search: '', app: 'cloud' });
  }
  assert.deepEqual(adminRoute('/music/admin/login'), { pathname: '/admin', search: '?panel=music', app: 'cloud' });
  assert.equal(adminRoute('/admin', '?panel=music').search, '?panel=music');
  assert.equal(adminRoute('/admin/cloud').app, 'cloud');
  for (const page of ['dashboard','users','users/42','support','support/XyZ','announcements','domains','admins']) {
    for (const prefix of ['', '/music']) {
      assert.deepEqual(adminRoute(prefix + '/admin/' + page), { pathname: '/admin/' + page, search: '', app: 'music' });
    }
  }
  assert.equal(adminRoute('/admin/https://example.org').pathname, '/admin');
  assert.equal(adminRoute('/administer'), null);
  assert.equal(adminRoute('/cloud/login'), null);
});

test('admin recovery keeps the URL fragment client-side and strips queries', () => {
  assert.deepEqual(adminRoute('/admin/reset', '?token=ignored'), { pathname: '/admin/reset', search: '', app: 'cloud' });
});
