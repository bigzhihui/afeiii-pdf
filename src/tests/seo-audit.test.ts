import { afterEach, describe, expect, it } from 'vitest';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const temporaryRoots: string[] = [];

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) {
    expect(dirname(resolve(root))).toBe(resolve(tmpdir()));
    expect(basename(root)).toMatch(/^afeiii-seo-audit-/);
    rmSync(root, { recursive: true, force: true });
  }
});

function fixture(
  targetExists: boolean,
  body = '<a href="/word-to-pdf">Word to PDF</a>',
  localized?: 'covered' | 'missing',
  localizedBody = '工具',
  paused?: 'valid' | 'leaked' | 'listed' | 'alternate',
  missingPage = false,
  includeBlog = false
) {
  const root = mkdtempSync(join(tmpdir(), 'afeiii-seo-audit-'));
  temporaryRoots.push(root);
  mkdirSync(join(root, 'scripts'));
  mkdirSync(join(root, 'dist'));
  if (includeBlog) {
    mkdirSync(join(root, 'dist/blog'));
    writeFileSync(join(root, 'dist/blog/index.html'), '<html></html>');
  }
  mkdirSync(join(root, 'src/js/i18n'), { recursive: true });
  copyFileSync(
    join(process.cwd(), 'src/js/i18n/page-routes.js'),
    join(root, 'src/js/i18n/page-routes.js')
  );
  writeFileSync(join(root, 'package.json'), '{"type":"module"}');
  mkdirSync(join(root, 'public/locales/en'), { recursive: true });
  copyFileSync(
    join(process.cwd(), 'scripts/seo-audit.mjs'),
    join(root, 'scripts/seo-audit.mjs')
  );
  // Model only the URLs approved for this miniature site.
  const approved = ['index.html'];
  if (localized) approved.push('zh/index.html');
  if (missingPage) approved.push('tools.html');
  writeFileSync(
    join(root, 'scripts/index-policy.mjs'),
    'export const indexableFiles = () => ' +
      JSON.stringify(approved) +
      "; export const isIndexable = (lang, slug) => indexableFiles().includes((lang === 'en' ? '' : lang + '/') + slug + '.html');"
  );
  const alternates =
    '<link rel="alternate" hreflang="en" href="https://pdf.afeiii.com">' +
    '<link rel="alternate" hreflang="x-default" href="https://pdf.afeiii.com">' +
    (localized
      ? '<link rel="alternate" hreflang="zh" href="https://pdf.afeiii.com/zh/">'
      : '');
  writeFileSync(join(root, 'public/locales/en/tools.json'), '{}');
  writeFileSync(
    join(root, 'dist/index.html'),
    `<html><head><title>PDF tools</title>${alternates}<link rel="canonical" href="https://pdf.afeiii.com"></head><body>${body}</body></html>`
  );
  writeFileSync(
    join(root, 'dist/sitemap.xml'),
    '<urlset><url><loc>https://pdf.afeiii.com</loc></url></urlset>'
  );
  if (targetExists) {
    // This page is excluded from its own SEO audit, but remains a real link target.
    writeFileSync(join(root, 'dist/word-to-pdf.html'), '<html></html>');
  }
  if (localized) {
    mkdirSync(join(root, 'dist/zh'));
    mkdirSync(join(root, 'public/locales/zh'), { recursive: true });
    writeFileSync(
      join(root, 'public/locales/zh/tools.json'),
      JSON.stringify({ rotatePdf: { name: '旋转 PDF', subtitle: '旋转页面' } })
    );
    if (paused) {
      const robots = paused === 'leaked' ? 'index, follow' : 'noindex, follow';
      const extra = paused === 'alternate' ? alternates : '';
      writeFileSync(
        join(root, 'dist/zh/rotate-pdf.html'),
        `<html><head><title>旋转 PDF</title><link rel="canonical" href="https://pdf.afeiii.com/zh/rotate-pdf"><meta name="robots" content="${robots}">${extra}</head><body>旋转</body></html>`
      );
    }
    writeFileSync(
      join(root, 'dist/zh/index.html'),
      `<html><head><title>工具</title>${alternates}<link rel="canonical" href="https://pdf.afeiii.com/zh/"></head><body>${localizedBody}</body></html>`
    );
    if (localized === 'covered') {
      writeFileSync(
        join(root, 'dist/sitemap.xml'),
        '<urlset><url><loc>https://pdf.afeiii.com</loc></url><url><loc>https://pdf.afeiii.com/zh/</loc></url>' +
          (paused === 'listed'
            ? '<url><loc>https://pdf.afeiii.com/zh/rotate-pdf</loc></url>'
            : '') +
          '</urlset>'
      );
    }
  }
  return spawnSync(process.execPath, [join(root, 'scripts/seo-audit.mjs')], {
    encoding: 'utf8',
    env: {
      ...process.env,
      SITE_URL: 'https://pdf.afeiii.com',
      BASE_URL: '/',
      DISABLE_TOOLS: 'word-to-pdf',
      EXCLUDE_PAGES: '',
    },
  });
}

describe('SEO audit deployment phases', () => {
  it('rejects the upstream blog when the host overrides EXCLUDE_PAGES', () => {
    const result = fixture(
      true,
      'PDF tools',
      'covered',
      '工具',
      undefined,
      false,
      true
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('[index-coverage] Upstream blog');
  });

  it('rejects a policy page missing from both dist and sitemap', () => {
    const result = fixture(
      true,
      'PDF tools',
      'covered',
      '工具',
      undefined,
      true
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('[index-coverage]');
    expect(result.stderr).toContain('tools.html');
  });

  it('permits working localized links to paused pages outside the sitemap', () => {
    const result = fixture(
      true,
      'PDF tools',
      'covered',
      '<a href="/zh/rotate-pdf">旋转</a>',
      'valid'
    );
    expect(result.status, result.stderr).toBe(0);
  });

  it.each([
    ['leaked', '[robots]'],
    ['listed', '[sitemap]'],
    ['alternate', '[hreflang]'],
  ] as const)('rejects a paused page with %s metadata', (mode, rule) => {
    const result = fixture(true, 'PDF tools', 'covered', '工具', mode);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(rule);
    expect(result.stderr).toContain('rotate-pdf');
  });

  it('rejects links to an English-only topic under a language prefix', () => {
    const result = fixture(
      true,
      'PDF tools',
      'covered',
      '<a href="/zh/pdf-editor">Editor</a>'
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('[localized-link]');
  });

  it('rejects a localized canonical URL omitted from sitemap', () => {
    const result = fixture(true, 'PDF tools', 'missing');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('[sitemap-coverage]');
    expect(result.stderr).toContain('https://pdf.afeiii.com/zh/');
  });

  it('accepts independent language URLs without XML hreflang duplication', () => {
    const result = fixture(true, 'PDF tools', 'covered');
    expect(result.status, result.stderr).toBe(0);
  });

  it('rejects an empty homepage tool grid that requires JavaScript for discovery', () => {
    const result = fixture(true, '<div class="grid" id="tool-grid"></div>');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('[tool-links]');
  });

  it('accepts a homepage with static links inside its tool grid', () => {
    const result = fixture(
      true,
      '<div id="tool-grid"><a href="/word-to-pdf">Word to PDF</a></div>'
    );
    expect(result.status, result.stderr).toBe(0);
  });

  it('accepts links to excluded files before deployment preparation', () => {
    const result = fixture(true);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain('1 HTML files passed');
  });

  it('rejects leftover links after an excluded file has been removed', () => {
    const result = fixture(false);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('[dead-link]');
    expect(result.stderr).toContain('/word-to-pdf');
  });
});
