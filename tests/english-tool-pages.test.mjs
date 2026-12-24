import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const slugs = [
  'add-attachments',
  'add-blank-page',
  'add-stamps',
  'alternate-merge',
  'background-color',
  'bmp-to-pdf',
  'bookmark',
  'cbz-to-pdf',
  'change-permissions',
  'combine-single-page',
  'compare-pdfs',
  'csv-to-pdf',
  'divide-pages',
  'edit-attachments',
  'edit-metadata',
  'epub-to-pdf',
  'extract-attachments',
  'fb2-to-pdf',
  'form-creator',
  'header-footer',
  'heic-to-pdf',
  'invert-colors',
  'jpg-to-pdf',
  'linearize-pdf',
  'markdown-to-pdf',
  'mobi-to-pdf',
  'n-up-pdf',
  'page-dimensions',
  'page-numbers',
  'pdf-booklet',
  'pdf-layers',
  'pdf-to-bmp',
  'pdf-to-greyscale',
  'pdf-to-json',
  'pdf-to-markdown',
  'pdf-to-pdfa',
  'pdf-to-svg',
  'pdf-to-tiff',
  'pdf-to-webp',
  'pdf-to-zip',
  'png-to-pdf',
  'posterize-pdf',
  'prepare-pdf-for-ai',
  'psd-to-pdf',
  'rasterize-pdf',
  'remove-blank-pages',
  'repair-pdf',
  'reverse-pages',
  'rotate-custom',
  'svg-to-pdf',
  'table-of-contents',
  'text-color',
  'tiff-to-pdf',
  'txt-to-pdf',
  'view-metadata',
  'webp-to-pdf',
  'xml-to-pdf',
  'xps-to-pdf',
];
const read = (path) => readFileSync(path, 'utf8');
const origin = 'https://pdf.afeiii.com/';
const urls = new Set(
  [...read('dist/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1]
  )
);
const text = (node) => node.textContent.trim().replace(/\s+/g, ' ');
const instructions = new Set();
const summaries = new Set();
const retired =
  /BentoPDF|bentopdf\.com|Advanced Features settings|from a CDN|unavailable on this site|click the button|Click the process button|Save your processed file instantly/i;

test('English task inventory and index coverage', () => {
  assert.equal(new Set(slugs).size, 58);
  assert.equal(urls.size, 159);
  for (const slug of slugs) assert.ok(urls.has(origin + slug), slug);
});
for (const slug of slugs)
  test(slug + ' publishes task instructions and relevant tools', () => {
    const dom = new JSDOM(read('dist/' + slug + '.html'));
    const d = dom.window.document;
    const q = (sel) => d.querySelector(sel);
    assert.equal(q('link[rel=canonical]').href, origin + slug);
    assert.match(q('meta[name=robots]').content, /^index, follow/);
    assert.equal(q('script[src*="adsbygoogle"], ins.adsbygoogle'), null);
    const section = q('[data-i18n="howItWorks.title"]').parentElement;
    const steps = [...section.querySelectorAll('h3')].map((heading, i) => {
      const p = heading.parentElement.querySelector('p');
      assert.ok(
        !heading.hasAttribute('data-i18n') && !p.hasAttribute('data-i18n'),
        slug
      );
      assert.ok(text(p).length > 35);
      return { name: text(heading), text: text(p), position: i + 1 };
    });
    assert.equal(steps.length, 3);
    assert.doesNotMatch(text(section), retired);
    assert.ok(!instructions.has(text(section)));
    instructions.add(text(section));
    const meta = q('meta[name=description]').content;
    assert.ok(meta.length >= 60 && !summaries.has(meta));
    summaries.add(meta);
    for (const tag of d.querySelectorAll(
      'meta[property="og:description"],meta[name="twitter:description"],meta[property="twitter:description"]'
    ))
      assert.equal(tag.content, meta);
    const schema = [
      ...d.querySelectorAll('script[type="application/ld+json"]'),
    ].map((x) => JSON.parse(x.textContent));
    const find = (type) => schema.filter((x) => x['@type'] === type);
    assert.equal(find('HowTo').length, 1);
    const [how] = find('HowTo');
    assert.deepEqual(
      how.step.map(({ name, text, position }) => ({ name, text, position })),
      steps
    );
    assert.equal(how.description, meta);
    const faq = [...d.querySelectorAll('.faq-list .faq-d')].map((x) => [
      text(x.querySelector('summary')),
      text(x.querySelector('.faq-d-a')),
    ]);
    assert.ok(faq.length >= 7);
    assert.equal(find('FAQPage').length, 1);
    assert.deepEqual(
      find('FAQPage')[0].mainEntity.map((x) => [x.name, x.acceptedAnswer.text]),
      faq
    );
    assert.doesNotMatch(
      JSON.stringify([meta, how, faq, find('SoftwareApplication')]),
      retired
    );
    const links = [
      ...q(
        '[data-i18n="relatedTools.title"]'
      ).nextElementSibling.querySelectorAll('a'),
    ];
    assert.equal(links.length, 2);
    assert.equal(new Set(links.map((a) => a.href)).size, links.length);
    for (const a of links) {
      assert.ok(
        text(a).length &&
          urls.has(origin + a.href.slice(1)) &&
          a.href !== '/' + slug,
        a.href
      );
      assert.ok(read('dist' + a.href + '.html').length);
    }
    if (slug === 'pdf-to-json')
      assert.ok(q('.faq-list a[href="/json-to-pdf"]'));
    if (slug === 'change-permissions')
      assert.match(text(section), /unencrypted PDF/);
    dom.window.close();
  });
test('image upload and progress messages match each format', () => {
  for (const type of ['png', 'webp']) {
    const code = read('src/js/logic/' + type + '-to-pdf-page.ts');
    assert.doesNotMatch(code, /JPG file|from JPGs/);
  }
});

test('form creator leaves the author to the document owner', () => {
  assert.doesNotMatch(
    read('src/js/logic/form-creator.ts'),
    /setAuthor\(['"]BentoPDF/
  );
});
