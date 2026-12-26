import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { updateEnglishFile } from '../scripts/generate-i18n-pages.mjs';

test('all three privacy languages link to the shared notice', () => {
  assert.equal(
    read('privacy.html').split('https://afeiii.com/privacy/#advertising')
      .length - 1,
    3
  );
});

test('standalone PDF workspaces keep direct navigation', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'pdf-nav-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const slug of ['pdf-workflow', 'pdf-multi-tool']) {
    const file = join(dir, slug + '.html');
    updateEnglishFile(
      file,
      '<nav data-simple-nav="true"><div id="simple-mode-language-switcher"></div></nav>',
      ['en']
    );
    const html = read(file);
    for (const href of [
      '/privacy',
      '/contact',
      'https://github.com/bigzhihui/afeiii-pdf',
    ])
      assert.ok(html.includes('href="' + href + '"'), slug + href);
  }
});

test('retired tool is excluded from Pages and all index lists', async () => {
  const { indexableFiles } = await import('../scripts/index-policy.mjs');
  assert.ok(
    JSON.parse(read('cloudflare/pages-config.json'))
      .DISABLE_TOOLS.split(',')
      .includes('remove-restrictions')
  );
  assert.ok(
    ![...indexableFiles()].some((file) =>
      file.endsWith('remove-restrictions.html')
    )
  );
  for (const slug of ['unlock-pdf', 'change-permissions'])
    assert.doesNotMatch(
      read('src/pages/' + slug + '.html'),
      /remove-restrictions/
    );
});
test('permission settings cannot turn into decryption', () => {
  const code = read('src/js/logic/change-permissions-page.ts');
  assert.doesNotMatch(code, /--decrypt|--allow-insecure/);
  assert.match(code, /if \(!newOwnerPassword\)/);
  assert.match(code, /isEncrypted/);
});
test('English guides replace generic steps and supply matching structured answers', async (t) => {
  const { JSDOM } = await import('jsdom');
  const dir = mkdtempSync(join(tmpdir(), 'pdf-help-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const slug of [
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
    'change-permissions',
  ]) {
    const file = join(dir, slug + '.html');
    updateEnglishFile(file, read('src/pages/' + slug + '.html'), ['en']);
    const doc = new JSDOM(read(file)).window.document;
    const help = doc.querySelector(
      '[data-i18n="howItWorks.title"]'
    ).parentElement;
    assert.doesNotMatch(
      help.textContent,
      /Click the process button|Save your processed file instantly/
    );
    assert.ok(help.querySelectorAll('h3:not([data-i18n])').length >= 3, slug);
    const faq = [...doc.querySelectorAll('.faq-list details')];
    assert.doesNotMatch(
      help.textContent + faq.map((d) => d.textContent).join(''),
      /[–—]/,
      slug
    );
    assert.ok(
      faq.length >= 3 &&
        faq.every(
          (d) => d.querySelector('.faq-d-a').textContent.trim().length > 45
        )
    );
    const schema = [
      ...doc.querySelectorAll('script[type="application/ld+json"]'),
    ]
      .map((s) => JSON.parse(s.textContent))
      .find((o) => o['@type'] === 'FAQPage');
    assert.deepEqual(
      schema.mainEntity.map((e) => e.name),
      faq.map((d) => d.querySelector('summary').textContent.trim())
    );
  }
});

test('protected files are never directed to permission settings', () => {
  for (const lang of ['zh', 'en']) {
    const copy = JSON.parse(read('public/locales/' + lang + '/tools.json'));
    assert.doesNotMatch(
      copy.addPageLabels.protectedPdfMessage,
      /更改权限|change permissions/i
    );
    assert.ok(copy.changePermissions.ownerHint);
  }
  assert.doesNotMatch(
    read('src/js/logic/add-page-labels-page.ts'),
    /or Change Permissions/i
  );
});

test('one extraction control maps to one PDF flag', () => {
  const html = read('src/pages/change-permissions.html');
  assert.doesNotMatch(html, /allow-page-extraction|必须设置/);
  assert.match(html, /data-i18n="tools:changePermissions.copy"/);
  assert.equal(
    read('src/js/logic/change-permissions-page.ts').split('--extract=n').length,
    2
  );
});
