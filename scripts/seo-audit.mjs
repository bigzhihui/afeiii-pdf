import { indexableFiles, isIndexable } from './index-policy.mjs';
import {
  hasLocalizedRoute,
  informationPages as AFEIII_PAGES,
  localizePageHref,
} from '../src/js/i18n/page-routes.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, '../dist');
const VERIFICATION_DIR = path.resolve(__dirname, '../site-verification');
const LOCALES_DIR = path.resolve(__dirname, '../public/locales');
const SITE_URL = (process.env.SITE_URL || 'https://www.bentopdf.com').replace(
  /\/+$/,
  ''
);
const BASE_PATH = (process.env.BASE_URL || '/').replace(/\/$/, '');
const HOST = new URL(SITE_URL).hostname;

const SYSTEM_PAGES = new Set(['404.html', 'wasm-settings.html']);
const SKIP_DIRS = new Set([
  'assets',
  'docs',
  'pdfjs-viewer',
  'pdfjs-annotation-viewer',
]);
const EXCLUDED_PAGES = new Set(
  `${process.env.DISABLE_TOOLS || ''},${process.env.EXCLUDE_PAGES || ''}`
    .split(',')
    .map((page) => page.trim())
    .filter((page) => page && !AFEIII_PAGES.has(page))
);
const SITEMAP_FORBIDDEN_PATTERNS = [/\/404(\b|\/)/, /index\.html(?:$|\?)/];
const SITEMAP_MAX_URLS = 50000;

const failures = [];
const warnings = [];

function fail(rule, detail) {
  failures.push({ rule, detail });
}

function warn(rule, detail) {
  warnings.push({ rule, detail });
}

function listDistHtml() {
  const files = [];
  function walk(dir, prefix = '') {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir)) {
      const full = path.join(dir, entry);
      const rel = path.posix.join(prefix, entry);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        if (
          SKIP_DIRS.has(entry) ||
          EXCLUDED_PAGES.has(entry) ||
          entry.startsWith('.')
        )
          continue;
        walk(full, rel);
      } else if (
        entry.endsWith('.html') &&
        !EXCLUDED_PAGES.has(entry.slice(0, -5))
      ) {
        const verificationSource = path.join(VERIFICATION_DIR, entry);
        if (
          prefix === '' &&
          /^baidu_verify_(?:codeva-)?[a-zA-Z0-9]+\.html$/.test(entry) &&
          fs.existsSync(verificationSource)
        ) {
          if (
            !fs.readFileSync(full).equals(fs.readFileSync(verificationSource))
          ) {
            fail(
              'site-verification',
              `${rel}: verification response was modified`
            );
          }
          continue;
        }
        files.push({ full, rel });
      }
    }
  }
  walk(DIST_DIR);
  return files;
}

function findOne(html, regex) {
  const m = html.match(regex);
  return m ? m[1] : null;
}

function findAll(html, regex) {
  const out = [];
  let m;
  while ((m = regex.exec(html)) !== null) out.push(m[1]);
  return out;
}

const LOCALE_DIRS = new Set(
  fs
    .readdirSync(LOCALES_DIR)
    .filter((d) => fs.statSync(path.join(LOCALES_DIR, d)).isDirectory())
);

const toolsByLang = {};
for (const lang of LOCALE_DIRS) {
  const toolsPath = path.join(LOCALES_DIR, lang, 'tools.json');
  toolsByLang[lang] = fs.existsSync(toolsPath)
    ? JSON.parse(fs.readFileSync(toolsPath, 'utf-8'))
    : {};
}

function expectedCanonicalForFile(rel) {
  const parts = rel.split('/');
  const fileName = parts.pop();
  const baseName = fileName.replace(/\.html$/, '');
  const slug = baseName === 'index' ? '' : baseName;
  const segments = [SITE_URL];
  if (BASE_PATH) segments.push(BASE_PATH.replace(/^\//, ''));
  for (const dir of parts) {
    if (dir === 'blog') {
      segments.push(dir);
    } else if (LOCALE_DIRS.has(dir)) {
      if (hasLocalizedRoute(baseName, dir, toolsByLang[dir]))
        segments.push(dir);
    }
  }
  if (slug) segments.push(slug);
  return segments.join('/').replace(/\/+$/, '') || SITE_URL;
}

// Blog pages, when explicitly enabled outside the Pages build, are generated separately.
function expectedIndex(file) {
  const [dir] = file.rel.split('/');
  if (dir === 'blog') return true;
  const lang = LOCALE_DIRS.has(dir) ? dir : 'en';
  return isIndexable(lang, path.basename(file.rel, '.html'));
}

function auditHtml(file, knownSlugs) {
  const html = fs.readFileSync(file.full, 'utf-8');
  const isLocalized = file.rel.split('/').some((seg) => LOCALE_DIRS.has(seg));

  if (/<div\b[^>]*\bid=["']tool-grid["'][^>]*>\s*<\/div>/i.test(html)) {
    fail(
      'tool-links',
      `${file.rel}: empty tool grid leaves discovery dependent on JavaScript`
    );
  }

  if (isLocalized) {
    const lang = file.rel.split('/')[0];
    const internal = findAll(html, /<a\b[^>]*\shref=["']([^"']+)["']/g);
    for (const href of new Set(internal)) {
      const expected = localizePageHref(
        href,
        lang,
        toolsByLang[lang],
        BASE_PATH,
        [...LOCALE_DIRS]
      );
      if (href !== expected) {
        fail(
          'localized-link',
          `${file.rel}: ${href} should link to ${expected}`
        );
      }
    }
  }

  if (!isLocalized && /[—–]/.test(html)) {
    fail(
      'em-dash',
      `${file.rel}: contains an em or en dash (house style forbids them)`
    );
  }

  if (!isLocalized) {
    const internal = findAll(html, /<a[^>]+href=["'](\/[^"'#?]*)["']/g);
    for (const href of internal) {
      const clean = href.replace(/\/$/, '');
      if (clean === '') continue;
      const seg = clean.slice(1);
      if (seg.includes('/')) continue;
      if (LOCALE_DIRS.has(seg) || seg === 'blog' || seg === 'docs') continue;
      if (!knownSlugs.has(seg)) {
        fail(
          'dead-link',
          `${file.rel}: links to "${href}" but no such page exists in dist`
        );
      }
    }
  }
  const titles = findAll(html, /<title[^>]*>[\s\S]*?<\/title>/g);
  if (titles.length === 0) {
    fail('title', `${file.rel}: no <title>`);
  } else if (titles.length > 1) {
    fail('title', `${file.rel}: ${titles.length} <title> tags (expected 1)`);
  }

  const canonicals = findAll(
    html,
    /<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/g
  );
  if (canonicals.length === 0) {
    fail('canonical', `${file.rel}: missing <link rel="canonical">`);
  } else if (canonicals.length > 1) {
    fail(
      'canonical',
      `${file.rel}: ${canonicals.length} canonical tags (expected 1)`
    );
  } else {
    const actual = canonicals[0];
    if (file.rel !== '404.html' && actual.endsWith('.html')) {
      fail(
        'canonical',
        `${file.rel}: canonical "${actual}" still ends in .html`
      );
    }
    try {
      const url = new URL(actual);
      if (url.hostname !== HOST) {
        warn(
          'canonical',
          `${file.rel}: canonical host "${url.hostname}" != expected "${HOST}"`
        );
      }
    } catch {
      fail(
        'canonical',
        `${file.rel}: canonical "${actual}" is not a valid URL`
      );
    }
    if (file.rel !== '404.html') {
      const expected = expectedCanonicalForFile(file.rel);
      if (actual.replace(/\/+$/, '') !== expected.replace(/\/+$/, '')) {
        fail(
          'canonical',
          `${file.rel}: canonical "${actual}" != expected "${expected}"`
        );
      }
    }
  }

  const indexed = expectedIndex(file);
  const directives = findAll(
    html,
    /<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']([^"']*)["']/gi
  );
  const noindex = directives.some((value) => /\b(noindex|none)\b/i.test(value));
  if (directives.length > 1) {
    fail('robots', file.rel + ': multiple robots directives');
  }
  if (indexed && noindex) {
    fail('robots', file.rel + ': noindex on approved page');
  } else if (!indexed && SYSTEM_PAGES.has(path.basename(file.rel))) {
    if (!noindex) fail('robots', file.rel + ': expected noindex');
  } else if (!indexed && !/^noindex,\s*follow$/i.test(directives[0] || '')) {
    fail('robots', file.rel + ': expected noindex, follow');
  }

  const emptyI18n = html.match(/<span[^>]*data-i18n="[^"]+"[^>]*><\/span>/g);
  if (emptyI18n && emptyI18n.length > 0) {
    fail(
      'data-i18n',
      `${file.rel}: ${emptyI18n.length} empty data-i18n spans (e.g. ${emptyI18n[0].slice(0, 80)})`
    );
  }

  const aggregateRating = html.includes('"aggregateRating"');
  if (aggregateRating) {
    fail('aggregateRating', `${file.rel}: contains aggregateRating JSON-LD`);
  }

  const hreflangTags = [
    ...html.matchAll(
      /<link[^>]+rel=["']alternate["'][^>]*hreflang=["'][^"']+["'][^>]*>/g
    ),
  ].map((m) => m[0]);
  if (!file.rel.startsWith('blog/')) {
    const slug = path.basename(file.rel, '.html');
    const expected = new Map();
    if (indexed) {
      for (const lang of LOCALE_DIRS) {
        if (!isIndexable(lang, slug)) continue;
        const prefix = lang === 'en' ? '' : '/' + lang;
        const suffix = slug === 'index' ? (prefix ? '/' : '') : '/' + slug;
        expected.set(lang, SITE_URL + BASE_PATH + prefix + suffix);
      }
      expected.set('x-default', expected.get('en'));
    }
    for (const tag of hreflangTags) {
      const lang = findOne(tag, /\bhreflang=["']([^"']+)["']/);
      const href = findOne(tag, /\bhref=["']([^"']+)["']/);
      if (!expected.has(lang) || expected.get(lang) !== href) {
        fail(
          'hreflang',
          file.rel + ': unexpected alternate ' + lang + ' ' + href
        );
      }
      expected.delete(lang);
    }
    if (expected.size)
      fail(
        'hreflang',
        file.rel + ': missing ' + [...expected.keys()].join(', ')
      );
  }

  const descriptions = findAll(
    html,
    /<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/g
  );
  if (descriptions.length > 1) {
    fail(
      'description',
      `${file.rel}: ${descriptions.length} meta description tags (expected 1)`
    );
  }
  for (const desc of descriptions) {
    if (desc.includes('★')) {
      fail('description', `${file.rel}: meta description contains "★"`);
    }
  }

  const isTopLevel = !file.rel.includes('/');
  if (isTopLevel) {
    const socialImages = findAll(
      html,
      /<meta[^>]+(?:property=["']og:image["']|name=["']twitter:image["'])[^>]*content=["']([^"']+)["']/g
    );
    for (const image of socialImages) {
      let pathname;
      try {
        pathname = image.startsWith('http') ? new URL(image).pathname : image;
      } catch {
        continue;
      }
      if (
        pathname.startsWith('/images/') &&
        !fs.existsSync(path.join(DIST_DIR, pathname.replace(/^\//, '')))
      ) {
        fail(
          'social-image',
          `${file.rel}: og/twitter image "${pathname}" does not exist in dist`
        );
      }
    }

    if (html.includes('faq-d') && !html.includes('"FAQPage"')) {
      fail(
        'faq-schema',
        `${file.rel}: visible FAQ section without FAQPage JSON-LD`
      );
    }

    const internalHtmlLinks = findAll(
      html,
      /<a[^>]+href=["'](\/?[a-z0-9][a-z0-9-]*\.html)["']/g
    );
    for (const href of internalHtmlLinks) {
      fail(
        'internal-link',
        `${file.rel}: internal link "${href}" should be extensionless`
      );
    }
  }
}

function auditSitemap(files) {
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    fail('sitemap', 'dist/sitemap.xml not found');
    return;
  }
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  const locs = findAll(xml, /<loc>([^<]+)<\/loc>/g);

  if (locs.length === 0) fail('sitemap', 'sitemap has no <loc> entries');
  if (locs.length > SITEMAP_MAX_URLS) {
    fail(
      'sitemap',
      `sitemap has ${locs.length} URLs (max ${SITEMAP_MAX_URLS}); split into a sitemap index`
    );
  }

  const seen = new Set();
  for (const loc of locs) {
    if (seen.has(loc)) {
      fail('sitemap', `sitemap has duplicate <loc>: ${loc}`);
    }
    seen.add(loc);

    for (const pattern of SITEMAP_FORBIDDEN_PATTERNS) {
      if (pattern.test(loc)) {
        fail('sitemap', `sitemap contains forbidden URL: ${loc}`);
      }
    }

    try {
      const url = new URL(loc);
      if (url.hostname !== HOST) {
        fail(
          'sitemap',
          `sitemap URL host "${url.hostname}" != expected "${HOST}" (${loc})`
        );
      }
    } catch {
      fail('sitemap', `sitemap URL is not valid: ${loc}`);
    }
  }

  const expected = new Set();
  for (const file of files) {
    if (!expectedIndex(file)) continue;
    const url =
      expectedCanonicalForFile(file.rel) +
      (file.rel.endsWith('/index.html') ? '/' : '');
    expected.add(url);
    if (!seen.has(url)) {
      fail(
        'sitemap-coverage',
        file.rel + ': canonical URL missing from sitemap: ' + url
      );
    }
  }
  for (const url of seen) {
    if (!expected.has(url)) fail('sitemap', 'URL outside index policy: ' + url);
  }
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error(`SEO audit: dist not found at ${DIST_DIR}`);
    process.exit(1);
  }

  // Check the actual output even when EXCLUDE_PAGES hides this directory
  // from the normal page walk.
  if (HOST === 'pdf.afeiii.com' && fs.existsSync(path.join(DIST_DIR, 'blog'))) {
    fail('index-coverage', 'Upstream blog is outside the PDF index policy');
  }
  const files = listDistHtml();
  if (files.length === 0) {
    fail('audit', 'no HTML files found in dist/');
  }

  // Excluded pages still exist before deployment preparation removes them.
  // Check links against actual files, independently of the pages being audited.
  const knownSlugs = new Set(
    fs
      .readdirSync(DIST_DIR, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
      .map((entry) => entry.name.replace(/\.html$/, ''))
  );
  const rendered = new Set(files.map((file) => file.rel));
  for (const rel of indexableFiles()) {
    if (!rendered.has(rel)) {
      fail('index-coverage', 'Missing approved page: ' + rel);
    }
  }
  for (const file of files) auditHtml(file, knownSlugs);
  auditSitemap(files);

  const total = failures.length + warnings.length;
  if (total === 0) {
    console.log(`SEO audit: ${files.length} HTML files passed, sitemap clean.`);
    return;
  }

  if (warnings.length) {
    console.warn(`\nSEO audit warnings (${warnings.length}):`);
    for (const { rule, detail } of warnings.slice(0, 50)) {
      console.warn(`  [${rule}] ${detail}`);
    }
    if (warnings.length > 50) {
      console.warn(`  ... and ${warnings.length - 50} more warnings`);
    }
  }

  if (failures.length) {
    console.error(`\nSEO audit failures (${failures.length}):`);
    for (const { rule, detail } of failures.slice(0, 100)) {
      console.error(`  [${rule}] ${detail}`);
    }
    if (failures.length > 100) {
      console.error(`  ... and ${failures.length - 100} more failures`);
    }
    process.exit(1);
  }
}

main();
