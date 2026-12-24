import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('direct Pages invocation cannot restore a retired tool with stale hosting settings', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'pdf-pages-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of [
    'src/js/utils',
    'scripts',
    'cloudflare',
    'public/locales/zh',
    'dist/zh',
    'dist/assets',
  ])
    mkdirSync(join(root, dir), { recursive: true });
  for (const file of [
    'src/js/utils/wasm-provider.ts',
    'scripts/cloudflare-pages.mjs',
    'cloudflare/pages-config.json',
  ])
    copyFileSync(file, join(root, file));
  writeFileSync(
    join(root, 'security-headers.conf'),
    'add_header X-Content-Type-Options "nosniff" always;\n'
  );
  const files = [
    'remove-restrictions.html',
    'zh/remove-restrictions.html',
    'assets/remove-restrictions-abcd.js',
    'word-to-pdf.html',
  ];
  for (const file of files) writeFileSync(join(root, 'dist', file), 'stub');
  const redirects = join(root, 'dist/_redirects');
  writeFileSync(redirects, '/verify /file 200\n');
  const home = join(root, 'dist/index.html');
  writeFileSync(
    home,
    '<a href="/remove-restrictions"><h3>Old tool</h3></a><a href="/merge-pdf">Merge</a>'
  );
  execFileSync(process.execPath, ['scripts/cloudflare-pages.mjs'], {
    cwd: root,
    env: { PATH: process.env.PATH, DISABLE_TOOLS: 'word-to-pdf' },
  });
  for (const file of files)
    assert.equal(existsSync(join(root, 'dist', file)), false, file);
  assert.deepEqual(readFileSync(redirects, 'utf8').trim().split(/\r?\n/), [
    '/verify /file 200',
    '/remove-restrictions / 302',
    '/zh/remove-restrictions /zh/ 302',
  ]);
  assert.equal(readFileSync(home, 'utf8'), '<a href="/merge-pdf">Merge</a>');
});
