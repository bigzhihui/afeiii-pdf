import { describe, expect, it } from 'vitest';
import { localizePageHref } from '../js/i18n/page-routes.js';
import i18next, { rewriteLinks } from '../js/i18n/i18n';
import zh from '../../public/locales/zh/tools.json';
import pl from '../../public/locales/pl/tools.json';

describe('localized links', () => {
  it.each([
    ['/edit-pdf.html?q=a/b#one', '/zh/edit-pdf?q=a/b#one'],
    ['/zh/bookmark', '/zh/bookmark'],
    ['/zh/compress-pdf-to-1mb#upload', '/compress-pdf-to-1mb#upload'],
    ['index.html#tools', '/zh/#tools'],
    ['/wasm-settings', '/zh/wasm-settings'],
    ['/faq', '/zh/faq'],
    ['/ar/merge-pdf', '/ar/merge-pdf'],
    ['#upload', '#upload'],
    ['/assets/a.js', '/assets/a.js'],
    ['https://afeiii.com/', 'https://afeiii.com/'],
    ['//example.com/x', '//example.com/x'],
  ])(
    'handles %s without changing the URL on a second rewrite',
    (href, expected) => {
      const rewrite = (url: string) =>
        localizePageHref(url, 'zh', zh, '', ['en', 'zh', 'ar']);
      expect(rewrite(href)).toBe(expected);
      expect(rewrite(expected)).toBe(expected);
    }
  );

  it('retains a base path on localized and fallback links', () => {
    const rewrite = (url: string) =>
      localizePageHref(url, 'pl', pl, '/app', ['en', 'pl']);
    expect(rewrite('/app/edit-pdf.html')).toBe('/app/pl/edit-pdf');
    expect(rewrite('/app/pl/unlock-pdf')).toBe('/app/unlock-pdf');
    expect(rewrite('/app/privacy')).toBe('/app/privacy');
  });

  it('keeps dynamic homepage cards consistent with pre-rendered links', async () => {
    const original = location.href;
    try {
      history.replaceState(null, '', '/zh/');
      await i18next.init({ lng: 'zh', resources: { zh: { tools: zh } } });
      document.body.innerHTML =
        '<a href="/edit-pdf.html">Edit</a><a href="/pdf-editor">More</a>';
      rewriteLinks();
      expect([...document.links].map((a) => a.getAttribute('href'))).toEqual([
        '/zh/edit-pdf',
        '/pdf-editor',
      ]);
    } finally {
      document.body.replaceChildren();
      history.replaceState(null, '', original);
    }
  });
});
