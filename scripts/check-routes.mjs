import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const CONFIG_PATH = path.join(ROOT_DIR, 'astro.config.mjs');

/**
 * Read `base` from astro.config.mjs without executing the full Astro config.
 * Returns a normalized path like "/DS-ExplainPython" or "" if unset.
 */
function readBasePath() {
  if (!fs.existsSync(CONFIG_PATH)) return '';
  const source = fs.readFileSync(CONFIG_PATH, 'utf8');
  const match = source.match(/^\s*base\s*:\s*['"]([^'"]+)['"]/m);
  if (!match) return '';
  const trimmed = match[1].trim().replace(/\/+$/, '');
  return trimmed === '' ? '' : trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

/**
 * Recursively collect all HTML files under a directory.
 */
function findHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findHtmlFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

/**
 * Resolve a URL pathname under `base` to a file inside dist/.
 */
function resolveDistFile(pathname, base) {
  const decoded = decodeURIComponent(pathname.split('#')[0].split('?')[0]);
  let rel = decoded;

  if (base) {
    if (decoded === base || decoded === `${base}/`) {
      rel = '/';
    } else if (decoded.startsWith(`${base}/`)) {
      rel = decoded.slice(base.length);
    } else {
      return null;
    }
  }

  const candidate = path.normalize(path.join(DIST_DIR, rel));
  if (!candidate.startsWith(DIST_DIR)) return null;

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }
  const indexCandidate = path.join(candidate, 'index.html');
  if (fs.existsSync(indexCandidate) && fs.statSync(indexCandidate).isFile()) {
    return indexCandidate;
  }
  return null;
}

/**
 * Extract unique internal href values from an HTML file.
 */
function extractInternalLinks(html) {
  const links = new Set();
  for (const match of html.matchAll(/<a[^>]+href="([^"]+)"/g)) {
    const href = match[1];
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('javascript:')
    ) {
      continue;
    }
    links.add(href);
  }
  return [...links];
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('[check-routes] dist/ not found. Run "npm run build" first.');
    process.exit(1);
  }

  const base = readBasePath();
  const htmlFiles = findHtmlFiles(DIST_DIR).filter(
    (file) => path.basename(file) !== '404.html',
  );

  const server = http.createServer((req, res) => {
    const file = resolveDistFile(req.url ?? '/', base);
    if (!file) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    fs.createReadStream(file).pipe(res);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const origin = `http://127.0.0.1:${address.port}`;

  const urlsToCheck = new Set();

  for (const file of htmlFiles) {
    const rel = path.relative(DIST_DIR, file).split(path.sep).join('/');
    const routePath =
      rel === 'index.html'
        ? `${base}/`
        : `${base}/${rel.replace(/index\.html$/, '')}`;
    const pageUrl = new URL(routePath, origin);
    urlsToCheck.add(pageUrl.pathname);

    const html = fs.readFileSync(file, 'utf8');
    for (const href of extractInternalLinks(html)) {
      const resolved = new URL(href, pageUrl);
      urlsToCheck.add(resolved.pathname);
    }
  }

  let failures = 0;
  for (const pathname of [...urlsToCheck].sort()) {
    const res = await fetch(`${origin}${pathname}`);
    const status = res.status;
    console.log(`${status}  ${pathname}`);
    if (status !== 200) failures += 1;
  }

  await new Promise((resolve) => server.close(resolve));

  if (failures > 0) {
    console.error(`[check-routes] FAILED: ${failures} route(s) did not return HTTP 200.`);
    process.exit(1);
  }

  console.log(
    `[check-routes] OK: ${urlsToCheck.size} route(s) and internal link(s) returned HTTP 200 (base: "${base || '/'}").`,
  );
}

main().catch((err) => {
  console.error('[check-routes] Unexpected error:', err);
  process.exit(1);
});
