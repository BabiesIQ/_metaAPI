import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, 'dist-platform');
const mode = process.argv[2];
const port = Number(process.env.PORT || 4173);
const listenHost = process.env.HOST || '0.0.0.0';
const publicHost = process.env.PLATFORM_PUBLIC_HOST;
const legacyCloudHost = process.env.PLATFORM_LEGACY_CLOUD_HOST;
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
      env: { ...process.env, IQCLOUD_PLATFORM_BUILD: service === 'cloud' ? '1' : '0' },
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
    .replace(/<head>/i, '<head><script src="/platform-theme.js"></script><script src="/platform-navigation.js"></script>')
    .replace('</head>', '<link rel="stylesheet" href="/platform.css"><script defer src="/platform-spotlight.js"></script></head>');
}

const platformFiles = {
  '/': 'index.html',
  '/platform.css': 'platform.css',
  '/platform-navigation.js': 'platform-navigation.js',
  '/platform-theme.js': 'platform-theme.js',
  '/platform-spotlight.js': 'platform-spotlight.js',
};

let supportAssets = '';

async function sendPlatform(response, request, name) {
  const body = await readFile(join(apps.cloud.directory, 'platform', name), 'utf8');
  send(response, request, 200, types[extname(name)], name === 'index.html'
    ? body.replace('<!-- shared support assets -->', supportAssets)
    : body);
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

const legacyMusic = /^\/(?:docs|pricing|contact|privacy|terms|refund|sitemap|panel|auth|signin|signup|login|forgot-password|reset-password|verify-otp|admin|banned|telegram-connect)(?:\/|$)/;

async function handle(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const url = new URL(request.url, 'http://localhost');
  if (publicHost && legacyCloudHost && request.headers.host === legacyCloudHost) {
    const destination = new URL(`https://${publicHost}`);
    destination.pathname = '/cloud' + url.pathname;
    destination.search = url.search;
    response.writeHead(307, { Location: destination.href, 'Cache-Control': 'no-store' }).end();
    return;
  }
  const pathname = decodeURIComponent(url.pathname);
  if (pathname === '/health') {
    send(response, request, 200, types['.json'], JSON.stringify({ status: 'ok' }));
    return;
  }
  const [, service, ...rest] = pathname.split('/');
  if (Object.hasOwn(apps, service)) {
    if (pathname === `/${service}`) {
      response.writeHead(308, { Location: `/${service}/${url.search}` }).end();
      return;
    }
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
  if (legacyMusic.test(pathname)) {
    response.writeHead(307, { Location: '/music' + url.pathname + url.search }).end();
    return;
  }
  send(response, request, 404, types['.txt'], 'Page not found');
}

if (mode === '--build' || mode === '--preview') {
  const builds = await Promise.allSettled(Object.entries(apps).map(([service, app]) => build(service, app)));
  for (const result of builds) {
    if (result.status === 'rejected') throw result.reason;
  }
}

if (mode !== '--build') {
  const supportDocument = await readFile(join(output, 'cloud/platform/support.html'), 'utf8');
  supportAssets = supportDocument.match(/<head>([\s\S]*?)<\/head>/i)?.[1];
  if (!supportAssets) throw new Error('Shared support assets were not built');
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
