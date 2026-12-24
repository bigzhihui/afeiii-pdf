// @vitest-environment node
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { JSDOM } from 'jsdom';

let processFileForLanguage;
let translatedLangsForFile;
let helpGaps;
let updateEnglishFile;
const temporaryRoots = [];
const locales = resolve('public/locales');
const load = (lang, namespace) =>
  JSON.parse(readFileSync(join(locales, lang, `${namespace}.json`), 'utf8'));

beforeAll(async () => {
  vi.stubEnv('SITE_URL', 'https://pdf.afeiii.com');
  vi.stubEnv('BASE_URL', '/');
  vi.stubEnv('VITE_BRAND_NAME', '十三月 PDF 工具');
  ({
    processFileForLanguage,
    updateEnglishFile,
    translatedLangsForFile,
    helpGaps,
  } = await import('../../scripts/generate-i18n-pages.mjs'));
});

afterAll(() => vi.unstubAllEnvs());

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) {
    expect(dirname(resolve(root))).toBe(resolve(tmpdir()));
    expect(basename(root)).toMatch(/^afeiii-home-localization-/);
    rmSync(root, { recursive: true, force: true });
  }
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'afeiii-home-localization-'));
  temporaryRoots.push(root);
  const catalog = readFileSync('src/partials/tool-links-static.html', 'utf8');
  const html = `<html lang="en"><head><title>PDF Tools</title>
    <meta name="title" content="PDF Tools">
    <meta name="description" content="English fallback">
    <link rel="canonical" href="https://pdf.afeiii.com"></head><body>
    <div id="simple-mode-language-switcher"></div>
    <div id="tools-header"><h1 data-i18n="simpleMode.title">PDF Tools</h1></div>
    <p data-i18n="afeiiiIntro.tasks">Choose a PDF tool by task.</p>
    <p data-i18n="afeiiiIntro.privacy">Most file processing runs in your browser.</p>
    <div id="tool-grid">${catalog}</div></body></html>`;
  return { root, html };
}

describe('generated homepage language', () => {
  it('only emits tool translation keys present in the English catalog', () => {
    const dom = new JSDOM(
      readFileSync('src/partials/tool-links-static.html', 'utf8')
    );
    try {
      const tools = load('en', 'tools');
      for (const element of dom.window.document.querySelectorAll(
        '[data-i18n^="tools:"]'
      )) {
        const key = element.getAttribute('data-i18n').slice('tools:'.length);
        const value = key
          .split('.')
          .reduce((node, part) => node?.[part], tools);
        expect(value, key).toBeTypeOf('string');
      }
    } finally {
      dom.window.close();
    }
  });

  it.each([
    ['zh', '合并 PDF', '热门工具'],
    ['ar', 'دمج PDF', 'الأدوات الشائعة'],
    ['be', "Аб'яднаць PDF", 'Папулярныя інструменты'],
    ['da', 'Flet PDF', 'Populære værktøjer'],
  ])(
    'renders %s tool names and descriptions without JavaScript',
    (lang, name, category) => {
      const { root, html } = fixture();
      processFileForLanguage(
        html,
        'index.html',
        lang,
        {
          [lang]: { common: load(lang, 'common'), tools: load(lang, 'tools') },
        },
        root,
        ['en', lang]
      );
      const dom = new JSDOM(readFileSync(join(root, 'index.html'), 'utf8'));
      try {
        const document = dom.window.document;
        expect(document.documentElement.lang).toBe(lang);
        expect(
          document.querySelector(`a[href="/${lang}/merge-pdf"] h3`).textContent
        ).toBe(name);
        expect(document.querySelector('#tool-grid h2').textContent).toBe(
          category
        );
        expect(
          document.querySelector(`a[href="/${lang}/merge-pdf"] p`).textContent
        ).not.toBe('Combine multiple PDFs into one file. Preserves Bookmarks.');
        expect(document.querySelector('meta[name="description"]').content).toBe(
          load(lang, 'common').afeiiiIntro.tasks
        );
        expect(document.title).toBe(
          lang === 'zh'
            ? '十三月 PDF 工具 - 在线合并、拆分与压缩 PDF'
            : `十三月 PDF 工具 - ${load(lang, 'common').simpleMode.title}`
        );
        expect(document.querySelector('link[rel="canonical"]').href).toBe(
          `https://pdf.afeiii.com/${lang}/`
        );
        const links = [
          ...document.querySelectorAll('#simple-mode-language-switcher a'),
        ];
        expect(links.map((a) => a.getAttribute('href'))).toEqual([
          'https://pdf.afeiii.com',
          'https://pdf.afeiii.com/' + lang + '/',
        ]);
        if (lang === 'ar') expect(document.documentElement.dir).toBe('rtl');
      } finally {
        dom.window.close();
      }
    }
  );

  it('keeps the English root metadata consistent with its declared language', () => {
    const { root, html } = fixture();
    const file = join(root, 'index.html');
    updateEnglishFile(file, html, ['en', 'zh']);
    const dom = new JSDOM(readFileSync(file, 'utf8'));
    try {
      const document = dom.window.document;
      expect(document.documentElement.lang).toBe('en');
      expect(document.title).toBe('十三月 PDF 工具 - PDF Tools');
      expect(document.querySelector('meta[name="description"]').content).toBe(
        load('en', 'common').afeiiiIntro.tasks
      );
    } finally {
      dom.window.close();
    }
  });

  it('provides translated introductions for every published language homepage', () => {
    for (const lang of readdirSync(locales)) {
      const common = load(lang, 'common');
      expect(common.afeiiiIntro?.tasks, lang).toBeTypeOf('string');
      expect(common.afeiiiIntro?.privacy, lang).toBeTypeOf('string');
      if (lang !== 'en') {
        expect(common.afeiiiIntro.tasks, lang).not.toBe(
          load('en', 'common').afeiiiIntro.tasks
        );
      }
    }
  });
});

describe('localized tool routes', () => {
  const zh = { tools: load('zh', 'tools'), common: load('zh', 'common') };

  it('matches the name key declared by each tool heading, including nonstandard slugs', async () => {
    const { translationKeyForFile } = await import('../js/i18n/page-routes.js');
    const matched = [];
    for (const file of readdirSync('src/pages').filter((f) =>
      f.endsWith('.html')
    )) {
      const source = readFileSync(join('src/pages', file), 'utf8');
      const key = source.match(
        /<h1\b[^>]*data-i18n="tools:([^."]+)\.name"/
      )?.[1];
      if (!key) continue;
      expect(translationKeyForFile(basename(file, '.html')), file).toBe(key);
      matched.push(file);
    }
    expect(matched).toContain('edit-pdf.html');
    expect(matched).toContain('bookmark.html');
  });

  it.each([
    ['edit-pdf', '/zh/edit-pdf', 'PDF 编辑器'],
    ['pdf-editor', '/pdf-editor', 'English collection'],
  ])('separates %s metadata and alternate links', (slug, expected, title) => {
    const { root } = fixture();
    const languages = translatedLangsForFile(slug, { zh });
    const file = slug + '.html';
    const source =
      slug === 'edit-pdf'
        ? readFileSync(join('src/pages', file), 'utf8')
        : '<title>English collection</title>';
    const html =
      source +
      '<a class="probe" href="/edit-pdf">Edit</a><a class="probe" href="/pdf-editor">More</a>';
    processFileForLanguage(html, file, 'zh', { zh }, root, languages);
    const dom = new JSDOM(readFileSync(join(root, file), 'utf8'));
    try {
      const d = dom.window.document;
      expect(d.querySelector('link[rel="canonical"]').href).toBe(
        'https://pdf.afeiii.com' + expected
      );
      expect(d.title).toContain(title);
      expect(Boolean(d.querySelector('[hreflang="zh"]'))).toBe(
        slug === 'edit-pdf'
      );
      expect(
        [...d.querySelectorAll('.probe')].map((a) => a.getAttribute('href'))
      ).toEqual(['/zh/edit-pdf', '/pdf-editor']);
    } finally {
      dom.window.close();
    }
  });

  it.each([
    'merge-pdf',
    'compress-pdf',
    'split-pdf',
    'pdf-to-word',
    'image-to-pdf',
    'pdf-to-jpg',
    'edit-pdf',
    'ocr-pdf',
    'protect-pdf',
    'unlock-pdf',
  ])(
    'keeps Chinese help, controls and structured data in sync for %s',
    (slug) => {
      const { root } = fixture();
      const file = slug + '.html';
      // The build inserts the FAQ schema before generating the language variants.
      const source =
        readFileSync(join('src/pages', file), 'utf8') +
        '<script type="application/ld+json">{"@type":"FAQPage"}</script>';
      const gaps = processFileForLanguage(source, file, 'zh', { zh }, root, [
        'en',
        'zh',
      ]);
      expect(gaps).toEqual([]);
      const dom = new JSDOM(readFileSync(join(root, file), 'utf8'));
      try {
        const d = dom.window.document;
        const schemas = [
          ...d.querySelectorAll('script[type="application/ld+json"]'),
        ].map((node) => JSON.parse(node.textContent));
        const schema = (type) => schemas.find((s) => s['@type'] === type);
        const text = (node) => node.textContent.replace(/\s+/g, ' ').trim();
        const chinese = /[\u4e00-\u9fff]/;
        expect(d.querySelector('meta[name="title"]').content).toBe(d.title);
        expect(schema('SoftwareApplication').name).toBe(
          text(d.querySelector('h1'))
        );
        const steps = [
          ...d
            .querySelector('[data-i18n="howItWorks.title"]')
            .parentElement.querySelectorAll('h3'),
        ];
        expect(steps.length).toBeGreaterThanOrEqual(3);
        expect(schema('HowTo').step).toHaveLength(steps.length);
        steps.forEach((h, i) => {
          const p = h.parentElement.querySelector('p');
          expect(text(h)).toMatch(chinese);
          expect(text(p)).toMatch(chinese);
          expect(schema('HowTo').step[i]).toMatchObject({
            name: text(h),
            text: text(p),
          });
        });
        for (const id of ['loader-text', 'alert-title', 'alert-ok']) {
          expect(text(d.getElementById(id))).toMatch(chinese);
        }
        const faq = schema('FAQPage').mainEntity;
        expect(faq).toHaveLength(8);
        const items = [...d.querySelectorAll('.faq-list details')];
        expect(items).toHaveLength(8);
        items.forEach((item, i) => {
          const name = text(item.querySelector('summary'));
          const answer = text(item.querySelector('.faq-d-a'));
          expect(name).toMatch(chinese);
          expect(answer).toMatch(chinese);
          expect(item.querySelector('summary [data-lucide]')).toBeTruthy();
          expect(item.querySelector('[data-i18n]')).toBeNull();
          expect(faq[i]).toMatchObject({
            name,
            acceptedAnswer: { text: answer },
          });
        });
        for (const node of d.querySelectorAll('[data-i18n*=".ui."]')) {
          expect(text(node)).toMatch(chinese);
        }
        for (const input of d.querySelectorAll(
          '[data-i18n-placeholder*=".ui."]'
        )) {
          expect(input.placeholder).toMatch(chinese);
        }
        for (const link of d.querySelectorAll('.faq-list a[href^="/"]')) {
          expect(link.getAttribute('href')).toMatch(/^\/zh\//);
        }
      } finally {
        dom.window.close();
      }
    }
  );

  it('preserves interpolation variables in Chinese PDF status messages', () => {
    const en = load('en', 'tools');
    const variables = (s) => (s.match(/\{\{\w+\}\}/g) || []).sort();
    for (const key of [
      'mergePdf',
      'compressPdf',
      'splitPdf',
      'pdfToWord',
      'imageToPdf',
      'pdfEditor',
      'protectPdf',
      'unlockPdf',
    ]) {
      for (const [name, message] of Object.entries(en[key].messages)) {
        const translated = zh.tools[key].messages[name];
        expect(translated, key + '.' + name).toMatch(/[\u4e00-\u9fff]/);
        expect(variables(translated)).toEqual(variables(message));
      }
    }
  });

  it('keeps the reviewed set separate from the translated route catalog', async () => {
    const { indexableFiles, isIndexable } =
      await import('../../scripts/index-policy.mjs');
    const required = new Set(indexableFiles());
    expect(required.size).toBe(159);
    const pages = [
      ...new Set(
        [...readdirSync('.'), ...readdirSync('src/pages')]
          .filter((f) => f.endsWith('.html'))
          .map((f) => basename(f, '.html'))
      ),
    ];
    const counts = Object.fromEntries(
      readdirSync(locales).map((lang) => [
        lang,
        pages.filter((p) => {
          const approved = isIndexable(lang, p);
          const prefix = lang === 'en' ? '' : lang + '/';
          expect(required.has(prefix + p + '.html')).toBe(approved);
          return approved;
        }).length,
      ])
    );
    expect(counts).toMatchObject({ en: 121, zh: 16, ar: 3, 'zh-TW': 1, fr: 1 });
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(159);
    expect(isIndexable('en', 'new-tool')).toBe(false);
  });

  it('keeps unapproved translations usable without listing them as search alternatives', () => {
    const { root } = fixture();
    const fr = { tools: load('fr', 'tools'), common: load('fr', 'common') };
    const file = 'merge-pdf.html';
    const source = readFileSync(join('src/pages', file), 'utf8');
    const langs = ['en', 'zh', 'ar', 'fr'];
    for (const lang of ['en', 'zh', 'fr']) {
      if (lang === 'en') updateEnglishFile(join(root, file), source, langs);
      else processFileForLanguage(source, file, lang, { zh, fr }, root, langs);
      const dom = new JSDOM(readFileSync(join(root, file), 'utf8'));
      try {
        const d = dom.window.document;
        const prefix = lang === 'en' ? '' : '/' + lang;
        expect(d.querySelector('link[rel="canonical"]').href).toBe(
          'https://pdf.afeiii.com' + prefix + '/merge-pdf'
        );
        expect(
          [...d.querySelectorAll('link[hreflang]')].map((node) => node.hreflang)
        ).toEqual(lang === 'fr' ? [] : ['en', 'zh', 'ar', 'x-default']);
        if (lang === 'fr') {
          const robots = d.querySelectorAll('meta[name="robots"]');
          expect(robots).toHaveLength(1);
          expect(robots[0].content).toBe('noindex, follow');
          expect(d.querySelector('a[href="/fr/split-pdf"]')).toBeTruthy();
        } else {
          expect(
            d.querySelector('meta[name="robots"]')?.content || ''
          ).not.toMatch(/noindex/);
          if (lang === 'zh') {
            const related = d.querySelector(
              '[data-i18n="relatedTools.title"]'
            ).parentElement;
            expect(
              [...related.querySelectorAll('a')]
                .map((a) => a.getAttribute('href'))
                .slice(0, 2)
            ).toEqual(['/zh/split-pdf', '/zh/compress-pdf']);
          }
        }
      } finally {
        dom.window.close();
      }
    }
  });

  it('does not publish a locale with only a name or a blank subtitle', () => {
    for (const subtitle of [undefined, '  ']) {
      expect(
        translatedLangsForFile('bookmark', {
          zh: { tools: { editBookmarks: { name: '书签', subtitle } } },
        })
      ).toEqual(['en']);
    }
  });

  it('checks instructions and answers independently of translated tool cards', () => {
    const dom = new JSDOM(
      '<section><h2 data-i18n="howItWorks.title">How</h2><p data-i18n="step">Upload</p></section><div class="faq-list"><summary data-i18n="q">How?</summary><p>English answer</p></div>'
    );
    try {
      const d = dom.window.document;
      expect(helpGaps(d, zh)).toEqual(['steps', 'faq']);
      const resources = {
        common: {
          howItWorks: { title: '步骤' },
          step: '上传',
          q: '怎么做？',
          a: '答案',
        },
      };
      expect(helpGaps(d, resources)).toEqual(['faq']);
      d.querySelector('.faq-list p').setAttribute('data-i18n', 'a');
      expect(helpGaps(d, resources)).toEqual([]);
    } finally {
      dom.window.close();
    }
  });
});
