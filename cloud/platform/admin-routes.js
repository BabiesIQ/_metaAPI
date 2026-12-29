// The portal and Cloud dashboard use Cloud's bundle. Music retains its own
// client-side routes and permissions under the same top-level /admin path.
export function adminRoute(pathname, search = '') {
  const match = /^\/(?:(cloud|music)\/)?admin(?:\/(.*))?$/i.exec(pathname);
  if (!match) return null;
  const source = match[1]?.toLowerCase();
  const path = (match[2] || '').replace(/\/+$/, '');
  const detail = /^(users|support)\/([a-z0-9_-]+)$/i.exec(path);
  if (source !== 'cloud' && (detail || /^(dashboard|users|support|admins|announcements|domains)$/i.test(path))) {
    const page = detail ? detail[1].toLowerCase() + '/' + detail[2] : path.toLowerCase();
    return { pathname: '/admin/' + page, search, app: 'music' };
  }
  if (path.toLowerCase() === 'reset') return { pathname: '/admin/reset', search: '', app: 'cloud' };
  if (path.toLowerCase() === 'cloud') return { pathname: '/admin/cloud', search: '', app: 'cloud' };
  const music = source === 'music' || (!source && new URLSearchParams(search).get('panel') === 'music');
  return { pathname: '/admin', search: music ? '?panel=music' : '', app: 'cloud' };
}
