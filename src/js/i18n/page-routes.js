// These filenames differ from the tool IDs used by the UI and locale files.
const keys = new Map([
  ['index', 'home'],
  ['404', 'notFound'],
  ['bookmark', 'editBookmarks'],
  ['combine-single-page', 'combineToSinglePage'],
  ['edit-pdf', 'pdfEditor'],
  ['form-creator', 'createPdfForm'],
  ['form-filler', 'pdfFormFiller'],
  ['organize-pdf', 'duplicateOrganize'],
  ['overlay-pdf', 'pdfOverlay'],
  ['pdf-layers', 'pdfOcg'],
  ['pdf-to-zip', 'pdfsToZip'],
  ['text-color', 'changeTextColor'],
  ['txt-to-pdf', 'textToPdf'],
  // English collection, not the editor tool.
  ['pdf-editor', null],
]);

export const informationPages = new Set([
  'about',
  'contact',
  'faq',
  'privacy',
  'terms',
]);

export function translationKeyForFile(slug) {
  return keys.has(slug)
    ? keys.get(slug)
    : slug.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

// Route availability is distinct from help/FAQ translation coverage.
export function hasLocalizedRoute(slug, lang, tools) {
  if (lang === 'en' || slug === 'index') return true;
  if (slug === 'wasm-settings') return Boolean(tools?.wasmSettings);
  if (informationPages.has(slug))
    return lang === 'zh' || (lang === 'ar' && slug === 'privacy');
  const key = translationKeyForFile(slug);
  const entry = key && tools?.[key];
  return [entry?.name, entry?.subtitle].every(
    (value) => typeof value === 'string' && value.trim().length > 0
  );
}

// Only rewrite single-page routes. Leave assets, other sites and explicit
// language switches alone. Preserve query strings and fragments verbatim.
export function localizePageHref(href, lang, tools, base, languages) {
  if (href.startsWith('//')) return href;
  const path =
    base && href.startsWith(base + '/') ? href.slice(base.length) : href;
  if (!path || /^[?#]/.test(path)) return href;
  const pathname = path.split(/[?#]/, 1)[0];
  const suffix = path.slice(pathname.length);
  let slug = pathname.replace(/^\//, '').replace(/\.html$/, '');
  if (slug.startsWith(lang + '/')) slug = slug.slice(lang.length + 1);
  if (!/^[a-z0-9-]*$/.test(slug)) return href;
  if (slug === 'blog' || slug === 'docs' || languages.includes(slug))
    return href;
  const page = slug || 'index';
  const localized = lang !== 'en' && hasLocalizedRoute(page, lang, tools);
  return (
    base +
    (localized ? '/' + lang : '') +
    '/' +
    (page === 'index' ? '' : page) +
    suffix
  );
}
