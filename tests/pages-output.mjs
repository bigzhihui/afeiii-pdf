import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

test('Pages contains no retired tool pages, compressed copies, scripts or links', () => {
  const files = readdirSync('dist', { recursive: true });
  assert.ok(files.includes('index.html'));
  assert.ok(files.includes('change-permissions.html'));
  const retired =
    /(^|[\\/])remove-restrictions(?:[.]html|-[\w-]+[.]js|[\\/]|$)/;
  assert.deepEqual(
    files.filter((file) => retired.test(file)),
    []
  );
  for (const file of files.filter(
    (name) => name.endsWith('.html') || name === 'sitemap.xml'
  )) {
    const contents = readFileSync('dist/' + file, 'utf8');
    assert.doesNotMatch(
      contents,
      /(?:href=["']|<loc>)[^"'<>]*remove-restrictions/i,
      file
    );
  }
});

test('Chinese home titles identify different localized tasks', () => {
  for (const [locale, tasks] of [
    ['zh', '合并、拆分与压缩'],
    ['zh-TW', '合併、分割與壓縮'],
  ]) {
    const html = readFileSync('dist/' + locale + '/index.html', 'utf8');
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(title.includes(tasks), title);
    assert.ok(html.includes('name="title" content="' + title + '"'));
  }
});
