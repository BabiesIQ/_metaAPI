import { adminRoute } from '../cloud/platform/admin-routes.js';
import { spawn } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEGACY_CLOUD_HOST, WEB_ORIGIN, resolvePlatformRoute, serviceOf } from '../cloud/platform/platform-routes.js';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, 'dist-platform');
const mode = process.argv[2];
const port = Number(process.env.PORT || 4173);
const listenHost = process.env.HOST || '0.0.0.0';
const publicHost = process.env.PLATFORM_PUBLIC_HOST;
const legacyCloudHost = (process.env.PLATFORM_LEGACY_CLOUD_HOST || LEGACY_CLOUD_HOST).toLowerCase();
const apps = {
  cloud: { directory: join(root, 'cloud') },
  music: { directory: root },
};
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.py': 'text/plain; charset=utf-8',
};

function build(service, { directory }) {
  return new Promise((resolveBuild, reject) => {
    const processBuild = spawn(process.execPath, [
      join(directory, 'node_modules/vite/bin/vite.js'),
      'build', '--base', `/${service}/`, '--outDir', join(output, service), '--emptyOutDir',
    ], {
      cwd: directory,
      stdio: 'inherit',
      env: {
        ...process.env,
        IQCLOUD_PLATFORM_BUILD: service === 'cloud' ? '1' : '0',
        BABIESIQ_PLATFORM_BUILD: service === 'music' ? '1' : '0',
      },
    });
    processBuild.once('error', reject);
    processBuild.once('exit', code => {
      if (code === 0) resolveBuild();
      else reject(new Error(`Build failed for ${service}`));
    });
  });
}

function appDocument(html, service) {
  return html.replace(/<html(?=\s|>)/i, `<html data-platform-service="${service}"`)
    .replace(/<head>/i, '<head><script src="/platform-theme.js"></script><script type="module" src="/platform-navigation.js"></script>')
    .replace('</head>', '<link rel="stylesheet" href="/platform.css"><script defer src="/platform-spotlight.js"></script></head>');
}

const platformFiles = {
  '/': 'index.html',
  '/platform.css': 'platform.css',
  '/platform-navigation.js': 'platform-navigation.js',
  '/platform-routes.js': 'platform-routes.js',
  '/admin-routes.js': 'admin-routes.js',
  '/platform-theme.js': 'platform-theme.js',
  '/platform-spotlight.js': 'platform-spotlight.js',
};

let shellAssets = '';

async function sendPlatform(response, request, name) {
  const body = await readFile(join(apps.cloud.directory, 'platform', name), 'utf8');
  const document = name === 'index.html'
    ? body.replace('<!-- shared shell assets -->', shellAssets)
      .replace('<html lang="en">', mode === '--preview' ? '<html lang="en" data-platform-preview>' : '<html lang="en">')
    : body;
  send(response, request, 200, types[extname(name)], document);
}

const missing = new Set(['ENOENT', 'EISDIR', 'ENOTDIR']);
async function fileOrMissing(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (missing.has(error.code)) return null;
    throw error;
  }
}

function send(response, request, status, type, body) {
  response.writeHead(status, {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    ...(!publicHost && { 'X-Robots-Tag': 'noindex' }),
    'Cache-Control': 'no-store',
  });
  response.end(request.method === 'HEAD' ? undefined : body);
}

const previewAnnouncements = /^\/api\/v1\/announcements(?:\/[1-9][0-9]{0,18}(?:\/react)?)?$/;

async function forwardPreviewAnnouncement(request, response, path) {
  const reaction = path.endsWith('/react');
  const allowed = reaction ? 'POST' : 'GET';
  if (request.method !== allowed) {
    response.writeHead(405, { Allow: allowed }).end();
    return;
  }

  let body;
  const headers = { 'X-Requested-With': 'XMLHttpRequest' };
  if (reaction) {
    if (request.headers['content-type'] !== 'application/json' || request.headers['sec-fetch-site'] === 'cross-site') {
      send(response, request, 415, types['.json'], '{"error":"Expected a same-origin JSON reaction"}');
      return;
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > 1024) {
        request.resume();
        send(response, request, 413, types['.json'], '{"error":"Reaction payload is too large"}');
        return;
      }
      chunks.push(chunk);
    }
    body = Buffer.concat(chunks);
    headers['Content-Type'] = 'application/json';
  }
  try {
    const upstream = await fetch(new URL(path, 'https://api.babiesiq.tech'), {
      method: allowed, headers, body, redirect: 'error', signal: AbortSignal.timeout(6000),
    });
    send(response, request, upstream.status, types['.json'], await upstream.text());
  } catch {
    send(response, request, 502, types['.json'], '{"error":"Announcements are unavailable"}');
  }
}

async function handle(request, response) {
  const url = new URL(request.url, 'http://localhost');
  if (mode === '--preview' && previewAnnouncements.test(url.pathname)) {
    await forwardPreviewAnnouncement(request, response, url.pathname);
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const fromLegacyCloud = request.headers.host?.split(':', 1)[0].toLowerCase() === legacyCloudHost;
  const canonical = resolvePlatformRoute(url.pathname, url.search, fromLegacyCloud);
  if (fromLegacyCloud) {
    const destination = new URL(publicHost ? 'https://' + publicHost : WEB_ORIGIN);
    destination.pathname = canonical.pathname;
    destination.search = canonical.search;
    response.writeHead(307, { Location: destination.href, 'Cache-Control': 'no-store' }).end();
    return;
  }
  if (canonical.pathname !== url.pathname || canonical.search !== url.search) {
    const currentService = serviceOf(url.pathname);
    const sameService = currentService && currentService === serviceOf(canonical.pathname);
    const status = sameService && canonical.search === url.search && canonical.pathname !== '/cloud/signup' ? 308 : 307;
    response.writeHead(status, { Location: canonical.pathname + canonical.search, 'Cache-Control': 'no-store' }).end();
    return;
  }
  const admin = adminRoute(url.pathname, url.search);
  if (admin) {
    if (admin.pathname !== url.pathname || admin.search !== url.search) {
      response.writeHead(307, { Location: admin.pathname + admin.search, 'Cache-Control': 'no-store' }).end();
      return;
    }
    response.setHeader('X-Robots-Tag', 'noindex, nofollow');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Content-Security-Policy', "frame-ancestors 'none'; form-action 'self'; base-uri 'self'");
    response.setHeader('Referrer-Policy', 'no-referrer');
    const html = await readFile(join(output, admin.app, 'index.html'), 'utf8');
    send(response, request, 200, types['.html'], html.replace(/<title>.*?<\/title>/i, '<title>BabiesIQ Admin</title>'));
    return;
  }
  const pathname = decodeURIComponent(url.pathname);
  if (pathname === '/health') {
    send(response, request, 200, types['.json'], JSON.stringify({ status: 'ok' }));
    return;
  }
  const [, service, ...rest] = pathname.split('/');
  if (Object.hasOwn(apps, service)) {
    const directory = join(output, service);
    const file = resolve(directory, rest.join('/'));
    if (file.startsWith(directory + sep) && !file.includes('\0')) {
      const body = await fileOrMissing(file);
      if (body) {
        send(response, request, 200, types[extname(file)] || 'application/octet-stream', body);
        return;
      }
    }
    if (!extname(pathname) && !pathname.startsWith(`/${service}/assets/`)) {
      response.setHeader('Vary', 'Sec-Fetch-Dest');
      if (request.headers['sec-fetch-dest'] === 'iframe') {
        const html = await readFile(join(directory, 'index.html'), 'utf8');
        send(response, request, 200, types['.html'], appDocument(html, service));
      } else {
        await sendPlatform(response, request, 'index.html');
      }
      return;
    }
  }
  if (Object.hasOwn(platformFiles, pathname)) {
    await sendPlatform(response, request, platformFiles[pathname]);
    return;
  }
  send(response, request, 404, types['.txt'], 'Page not found');
}

if (mode === '--build' || mode === '--preview') {
  const builds = await Promise.allSettled(Object.entries(apps).map(([service, app]) => build(service, app)));
  for (const result of builds) {
    if (result.status === 'rejected') throw result.reason;
  }
  const { cloudSitemap } = await import('../cloud/src/seo/catalog.js');
  await writeFile(join(output, 'cloud', 'sitemap.xml'), cloudSitemap());
}

if (mode !== '--build') {
  const sharedPages = ['cloud/platform/support.html', 'music/platform-announcements.html'];
  const manifests = await Promise.all(sharedPages.map(async page => {
    const html = await readFile(join(output, page), 'utf8');
    const assets = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1];
    if (!assets) throw new Error(`Shared assets were not built for ${page}`);
    return assets;
  }));
  shellAssets = manifests.join('\n');
  const server = createServer((request, response) => {
    handle(request, response).catch(error => {
      if (error instanceof URIError) {
        send(response, request, 400, types['.txt'], 'Invalid URL');
        return;
      }
      console.error(error);
      send(response, request, 500, types['.txt'], 'Could not load this page');
    });
  });
  await new Promise((ready, reject) => {
    server.once('error', reject);
    server.listen(port, listenHost, ready);
  });
  console.log(`BabiesIQ listening on http://${listenHost}:${port}/`);
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close());
  }
}
