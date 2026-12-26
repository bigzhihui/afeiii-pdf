import { isIndexable } from './index-policy.mjs';
import { languageNames } from '../src/js/i18n/language-names.js';
import { englishHelp } from './en-tool-help.mjs';
import { chineseHelp } from './zh-tool-help.mjs';
import {
  hasLocalizedRoute,
  informationPages as AFEIII_PAGES,
  localizePageHref,
  translationKeyForFile,
} from '../src/js/i18n/page-routes.js';
import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, '../dist');
const LOCALES_DIR = path.resolve(__dirname, '../public/locales');
const SITE_URL = (process.env.SITE_URL || 'https://www.bentopdf.com').replace(
  /\/+$/,
  ''
);
const BASE_PATH = (process.env.BASE_URL || '/').replace(/\/$/, '');
const BRAND_NAME = process.env.VITE_BRAND_NAME || 'BentoPDF';

const languages = fs.readdirSync(LOCALES_DIR).filter((file) => {
  return fs.statSync(path.join(LOCALES_DIR, file)).isDirectory();
});

function localizeAfeiiiPage(document, page, lang) {
  // These full-height editors have no standard footer.
  if (page === 'pdf-workflow' || page === 'pdf-multi-tool') {
    const bar = document.querySelector('[data-simple-nav]');
    const switcher = bar?.querySelector('#simple-mode-language-switcher');
    if (switcher && !bar.querySelector('[data-editor-links]')) {
      const zh = lang === 'zh';
      const links = document.createElement('div');
      links.dataset.editorLinks = '';
      links.className =
        'flex flex-wrap justify-center gap-x-3 text-xs text-indigo-300';
      for (const [label, href] of [
        [zh ? '隐私' : lang === 'ar' ? 'الخصوصية' : 'Privacy', '/privacy'],
        [zh ? '联系' : 'Contact', zh ? '/zh/contact' : '/contact'],
        [zh ? '源码' : 'Source', 'https://github.com/bigzhihui/afeiii-pdf'],
      ]) {
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        links.append(link);
      }
      switcher.before(links);
    }
  }
  if (!AFEIII_PAGES.has(page)) return;
  const contentLang = hasLocalizedRoute(page, lang) ? lang : 'en';
  const sections = [...document.querySelectorAll('[data-afeiii-lang]')];
  const selected = sections.find(
    (section) => section.getAttribute('data-afeiii-lang') === contentLang
  );
  if (!selected) throw new Error(`Missing ${contentLang} content for ${page}`);
  document.title = selected.getAttribute('data-afeiii-title') || document.title;
  const description = selected.getAttribute('data-afeiii-description');
  for (const selector of [
    'meta[name="description"]',
    'meta[property="og:description"]',
  ]) {
    const meta = document.querySelector(selector);
    if (meta && description) meta.content = description;
  }
  const socialTitle = document.querySelector('meta[property="og:title"]');
  if (socialTitle) socialTitle.content = document.title;
  for (const section of sections) {
    if (section !== selected) section.remove();
  }
  selected.removeAttribute('data-afeiii-lang');
  selected.removeAttribute('data-afeiii-title');
  selected.removeAttribute('data-afeiii-description');
}

function loadAllTranslations() {
  const translations = {};
  for (const lang of languages) {
    if (lang === 'en') continue;
    const commonPath = path.join(LOCALES_DIR, `${lang}/common.json`);
    const toolsPath = path.join(LOCALES_DIR, `${lang}/tools.json`);
    translations[lang] = {
      common: fs.existsSync(commonPath)
        ? JSON.parse(fs.readFileSync(commonPath, 'utf-8'))
        : {},
      tools: fs.existsSync(toolsPath)
        ? JSON.parse(fs.readFileSync(toolsPath, 'utf-8'))
        : {},
    };
  }
  return translations;
}

function loadEnglishTools() {
  const toolsPath = path.join(LOCALES_DIR, 'en/tools.json');
  if (!fs.existsSync(toolsPath)) return {};
  return JSON.parse(fs.readFileSync(toolsPath, 'utf-8'));
}

const ENGLISH_TOOLS = loadEnglishTools();
const ENGLISH_COMMON = JSON.parse(
  fs.readFileSync(path.join(LOCALES_DIR, 'en/common.json'), 'utf8')
);

// TODO@ALAM: Let users build only a single language
function buildUrl(langPrefix, pagePath) {
  const parts = [SITE_URL];
  if (BASE_PATH && BASE_PATH !== '') parts.push(BASE_PATH.replace(/^\//, ''));
  if (langPrefix) parts.push(langPrefix);
  if (pagePath) parts.push(pagePath.replace(/^\//, ''));
  const url = parts.filter(Boolean).join('/').replace(/\/+$/, '') || SITE_URL;
  return langPrefix && !pagePath ? `${url}/` : url;
}

// Use the same approved alternate set in every language, including English.
// The UI can still switch to an unlisted translation.
function applyIndexPolicy(document, slug, lang, translatedLangs) {
  document
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((node) => node.remove());
  const approved = translatedLangs.filter((l) => isIndexable(l, slug));
  if (!approved.includes(lang)) {
    if (slug !== '404' && slug !== 'wasm-settings') {
      document
        .querySelectorAll('meta[name="robots"]')
        .forEach((node) => node.remove());
      const robots = document.createElement('meta');
      robots.name = 'robots';
      robots.content = 'noindex, follow';
      document.head.appendChild(robots);
    }
    return;
  }
  for (const alternate of [...approved, 'x-default']) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = alternate;
    link.href = buildUrl(
      ['en', 'x-default'].includes(alternate) ? '' : alternate,
      slug === 'index' ? '' : slug
    );
    document.head.appendChild(link);
  }
  if (slug === 'index') renderHomeLanguages(document, lang, approved);
}

// The interactive switcher reuses these links when JavaScript starts.
function renderHomeLanguages(document, lang, approved) {
  const host = document.getElementById('simple-mode-language-switcher');
  if (!host) return;
  const menu = document.createElement('details');
  menu.className = 'relative';
  const summary = document.createElement('summary');
  summary.className = 'cursor-pointer text-sm text-gray-200';
  summary.textContent = languageNames[lang];
  const list = document.createElement('div');
  list.className =
    'absolute right-0 mt-2 max-h-64 overflow-y-auto bg-gray-800 rounded-lg shadow-xl';
  for (const code of approved) {
    const link = document.createElement('a');
    link.href = buildUrl(code === 'en' ? '' : code, '');
    link.hreflang = code;
    link.lang = code;
    link.className = 'block px-4 py-2 text-sm text-gray-200 hover:bg-gray-700';
    link.textContent = languageNames[code];
    list.append(link);
  }
  menu.append(summary, list);
  host.replaceChildren(menu);
}

function resolveTranslation(langResources, key) {
  let namespace = 'common';
  let keyPath = key;
  const colonIndex = key.indexOf(':');
  if (colonIndex !== -1) {
    namespace = key.slice(0, colonIndex);
    keyPath = key.slice(colonIndex + 1);
  }
  let node = langResources[namespace];
  for (const segment of keyPath.split('.')) {
    if (node == null || typeof node !== 'object') return null;
    node = node[segment];
  }
  return typeof node === 'string' && node ? node : null;
}

function applyServerTranslations(document, langResources) {
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.getAttribute('data-i18n');
    if (!key) return;
    const translation = resolveTranslation(langResources, key);
    if (translation) element.textContent = translation;
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
    const key = element.getAttribute('data-i18n-placeholder');
    if (!key) return;
    const translation = resolveTranslation(langResources, key);
    if (translation) element.setAttribute('placeholder', translation);
  });

  document.querySelectorAll('[data-i18n-title]').forEach((element) => {
    const key = element.getAttribute('data-i18n-title');
    if (!key) return;
    const translation = resolveTranslation(langResources, key);
    if (translation) element.setAttribute('title', translation);
  });

  document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
    const key = element.getAttribute('data-i18n-aria-label');
    const translation = key && resolveTranslation(langResources, key);
    if (translation) element.setAttribute('aria-label', translation);
  });
}

function stepHeadings(document) {
  return [
    ...document
      .querySelector('[data-i18n="howItWorks.title"]')
      .parentElement.querySelectorAll('h3'),
  ];
}

// Keep editorial text in the static page, not in the runtime locale bundle.
// Remove the generic fallback keys so browser startup cannot overwrite it.
function applyToolHelp(document, slug, { steps, faq }, tools) {
  const headings = stepHeadings(document);
  const items = [...document.querySelectorAll('.faq-list details')];
  if (faq && !tools && items.length > faq.length) {
    for (const extra of items.splice(faq.length)) extra.remove();
  }
  if (
    headings.length !== steps.length ||
    (faq && items.length !== faq.length)
  ) {
    throw new Error(`Instructions or FAQ no longer match ${slug}`);
  }
  function setText(node, value) {
    node.removeAttribute('data-i18n');
    node.textContent = value;
  }
  headings.forEach((heading, i) => {
    setText(heading, steps[i][0]);
    setText(heading.parentElement.querySelector('p'), steps[i][1]);
  });
  if (!faq) return;
  items.forEach((item, i) => {
    const [question, answer, target] = faq[i];
    const summary = item.querySelector('summary');
    const icon = summary.querySelector('[data-lucide]');
    setText(summary, question);
    if (icon) summary.append(icon);
    const paragraph = item.querySelector('.faq-d-a');
    setText(paragraph, answer);
    if (!target) return;
    const link = document.createElement('a');
    link.className = 'text-indigo-300 underline';
    if (target === 'guide') {
      link.href =
        'https://afeiii.com/guides/merge-compress-pdf/' +
        (slug === 'compress-pdf' ? '#compress' : '#merge');
      link.textContent = '查看样例和实测步骤';
    } else {
      link.href = '/' + target;
      link.textContent = tools[translationKeyForFile(target)].name;
    }
    paragraph.append(' ', link);
  });
  if (!tools) return;
  const related = document.querySelector(
    '[data-i18n="relatedTools.title"]'
  ).parentElement;
  for (const link of related.querySelectorAll('a[href]')) {
    const target = link
      .getAttribute('href')
      .split('/')
      .pop()
      .replace(/\.html$/, '');
    const entry = tools[translationKeyForFile(target)];
    if (!entry) continue;
    setText(link.querySelector('h3'), entry.name);
    setText(link.querySelector('p'), entry.subtitle);
  }
}

function insertFieldTest(document, slug, example) {
  document.querySelector('[data-field-test]')?.remove();
  for (const meta of document.querySelectorAll(
    'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"], meta[property="twitter:description"]'
  ))
    meta.content = example.description;
  const how = document.querySelector('[data-i18n="howItWorks.title"]');
  const files = [example.sample, example.output];
  if (example.extra) files.push(example.extra);
  if (example.graphic) files.push(example.graphic);
  if (slug === 'extract-tables') files.push('review.pdf');
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  const section = element(
    'section',
    'max-w-4xl mx-auto px-4 mb-8 text-gray-300 leading-relaxed'
  );
  section.setAttribute('data-field-test', '');
  const downloads = element('div', 'flex flex-wrap gap-4 mb-4');
  const labels = [
    'Sample',
    'Result',
    slug === 'extract-tables'
      ? 'No-table sample'
      : example.extraLabel || 'Comparison',
    'Image sample',
  ];
  files.forEach((file, i) => {
    const link = element(
      'a',
      'text-indigo-300 underline',
      `${labels[i]} (${file})`
    );
    link.setAttribute('href', '/field-tests/' + file);
    link.setAttribute('download', '');
    downloads.append(link);
  });
  const figure = element('figure', 'mb-4');
  const image = element('img', 'max-w-full h-auto rounded-lg mb-2');
  image.setAttribute('loading', 'lazy');
  image.src = '/field-tests/' + slug + '.png';
  image.width = example.width;
  image.height = example.height;
  image.alt = example.caption;
  figure.append(image, element('figcaption', 'text-sm', example.caption));
  section.append(
    element('h2', 'text-xl font-bold text-white mb-4', example.heading),
    element(
      'p',
      'mb-4',
      'Download the fictional example and our browser result.'
    ),
    downloads,
    figure,
    element('p', 'mb-4', example.result),
    element('h3', 'font-semibold text-white mb-2', example.error),
    element('p', '', example.solution)
  );
  how.parentElement.after(section);
}

function setEnglishRelated(document, targets) {
  const grid = document.querySelector(
    '[data-i18n="relatedTools.title"]'
  ).nextElementSibling;
  grid.className = 'flex flex-wrap gap-4';
  grid.replaceChildren(
    ...targets.map((target) => {
      const link = document.createElement('a');
      link.href = '/' + target;
      link.className = 'text-indigo-300 underline';
      link.textContent = resolveToolName(
        translationKeyForFile(target),
        ENGLISH_TOOLS
      );
      if (!link.textContent)
        throw new Error('Missing related tool name for ' + target);
      return link;
    })
  );
}

function localizeHelpStructuredData(document, entry) {
  const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
  for (const script of document.querySelectorAll(
    'script[type="application/ld+json"]'
  )) {
    const data = JSON.parse(script.textContent);
    if (data['@type'] === 'FAQPage') {
      data.mainEntity = [...document.querySelectorAll('.faq-list .faq-d')].map(
        (item) => ({
          '@type': 'Question',
          name: text(item.querySelector('.faq-d-q')),
          acceptedAnswer: {
            '@type': 'Answer',
            text: text(item.querySelector('.faq-d-a')),
          },
        })
      );
    } else if (data['@type'] === 'HowTo') {
      data.name = entry.name;
      data.description = entry.subtitle;
      data.step = stepHeadings(document).map((heading, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: text(heading),
        text: text(heading.parentElement.querySelector('p')),
      }));
    } else if (data['@type'] === 'SoftwareApplication') {
      data.name = entry.name;
      data.description = entry.subtitle;
    } else continue;
    script.textContent = JSON.stringify(data, null, 2);
  }
}

function applyHomepageMetadata(document, common) {
  if (!document.getElementById('tools-header')) return;
  const title = `${BRAND_NAME} - ${common.afeiiiIntro?.pageTitle || common.simpleMode.title}`;
  const description =
    common.afeiiiIntro?.tasks || ENGLISH_COMMON.afeiiiIntro.tasks;
  document.title = title;
  document.documentElement.setAttribute('data-bentopdf-home-metadata', '');
  for (const selector of [
    'meta[name="title"]',
    'meta[property="og:title"]',
    'meta[name="twitter:title"]',
  ]) {
    const meta = document.querySelector(selector);
    if (meta) meta.content = title;
  }
  for (const selector of [
    'meta[name="description"]',
    'meta[property="og:description"]',
    'meta[name="twitter:description"]',
  ]) {
    const meta = document.querySelector(selector);
    if (meta) meta.content = description;
  }
}

const ORGANIZATION_LD_MARKER = 'data-bentopdf-organization';

function injectOrganizationLd(document) {
  // A branded deployment is a site, not BentoPDF's organization.
  if (BRAND_NAME !== 'BentoPDF') return;
  if (document.querySelector(`script[${ORGANIZATION_LD_MARKER}]`)) return;
  const existing = document.querySelectorAll(
    'script[type="application/ld+json"]'
  );
  for (const node of existing) {
    try {
      const parsed = JSON.parse(node.textContent || '');
      if (parsed && parsed['@type'] === 'Organization') return;
    } catch {
      continue;
    }
  }
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'BentoPDF',
    url: SITE_URL,
    logo: `${SITE_URL}/images/favicon.svg`,
    sameAs: [
      'https://github.com/alam00000/bentopdf',
      'https://x.com/BentoPDF',
      'https://www.linkedin.com/company/bentopdf/',
      'https://www.instagram.com/thebentopdf/',
    ],
  };
  const script = document.createElement('script');
  script.setAttribute('type', 'application/ld+json');
  script.setAttribute(ORGANIZATION_LD_MARKER, '');
  script.textContent = JSON.stringify(data, null, 2);
  document.body.appendChild(script);
}

const BREADCRUMB_MARKER = 'data-bentopdf-breadcrumb';
function buildLocalHomeHref(lang) {
  const langSegment = lang === 'en' ? '/' : `/${lang}/`;
  return `${BASE_PATH}${langSegment}`.replace(/\/+/g, '/');
}

function removeStaticBreadcrumbLd(document) {
  for (const script of document.querySelectorAll(
    `script[type="application/ld+json"]:not([${BREADCRUMB_MARKER}])`
  )) {
    try {
      const parsed = JSON.parse(script.textContent || '');
      if (parsed && parsed['@type'] === 'BreadcrumbList') script.remove();
    } catch {
      continue;
    }
  }
}

function injectToolBreadcrumb(document, lang, toolName, toolUrl) {
  const h1 = document.querySelector('h1[data-i18n^="tools:"]');
  if (!h1) return;
  if (document.querySelector(`[${BREADCRUMB_MARKER}]`)) return;
  removeStaticBreadcrumbLd(document);

  const homeUrl = buildUrl(lang === 'en' ? '' : lang, '');

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Breadcrumb');
  nav.setAttribute(BREADCRUMB_MARKER, '');
  nav.className = 'text-sm text-gray-400 mb-4';

  const homeLink = document.createElement('a');
  homeLink.href = buildLocalHomeHref(lang);
  homeLink.className = 'hover:text-indigo-300';
  homeLink.textContent = BRAND_NAME;

  const sep = document.createElement('span');
  sep.setAttribute('aria-hidden', 'true');
  sep.className = 'mx-2';
  sep.textContent = '›';

  const current = document.createElement('span');
  current.className = 'text-gray-300';
  current.setAttribute('aria-current', 'page');
  current.textContent = toolName;

  nav.appendChild(homeLink);
  nav.appendChild(sep);
  nav.appendChild(current);

  h1.parentNode.insertBefore(nav, h1);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: BRAND_NAME,
        item: homeUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: toolName,
        item: toolUrl,
      },
    ],
  };

  const script = document.createElement('script');
  script.setAttribute('type', 'application/ld+json');
  script.setAttribute(BREADCRUMB_MARKER, '');
  script.textContent = JSON.stringify(ld, null, 2);
  document.body.appendChild(script);
}

function resolveToolName(translationKey, langTools) {
  const langEntry = langTools && langTools[translationKey];
  if (langEntry && langEntry.name) return langEntry.name;
  const enEntry = ENGLISH_TOOLS[translationKey];
  return enEntry && enEntry.name ? enEntry.name : null;
}

export function translatedLangsForFile(slug, translations) {
  return languages.filter((lang) =>
    hasLocalizedRoute(slug, lang, translations[lang]?.tools)
  );
}

// Measure source coverage separately from canonical routing. A translated
// tool card does not mean the instructions or answers have been localized.
export function helpGaps(document, resources) {
  const missing = new Set();
  const steps = document.querySelector(
    '[data-i18n="howItWorks.title"]'
  )?.parentElement;
  const faq = document.querySelector('.faq-list');
  for (const [label, root] of [
    ['steps', steps],
    ['faq', faq],
  ]) {
    if (!root) continue;
    const walker = document.createTreeWalker(root, 4); // SHOW_TEXT
    while (walker.nextNode()) {
      const text = walker.currentNode;
      if (!/[a-z]/i.test(text.nodeValue)) continue;
      const key = text.parentElement
        .closest('[data-i18n]')
        ?.getAttribute('data-i18n');
      if (
        !key &&
        document.documentElement.lang === 'zh' &&
        /[\u4e00-\u9fff]/.test(text.nodeValue)
      )
        continue;
      const value = key && resolveTranslation(resources, key);
      if (!value?.trim() || value.trim() === text.nodeValue.trim()) {
        missing.add(label);
        break;
      }
    }
  }
  return [...missing];
}

export function processFileForLanguage(
  originalContent,
  file,
  lang,
  translations,
  langDir,
  translatedLangs
) {
  const filenameNoExt = file.replace('.html', '');
  const translationKey = translationKeyForFile(filenameNoExt);
  const isTranslated = translatedLangs.includes(lang);

  const { tools } = translations[lang];
  const dom = new JSDOM(originalContent);
  const document = dom.window.document;

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  localizeAfeiiiPage(document, filenameNoExt, lang);

  const useChineseHelp =
    lang === 'zh' && isTranslated && Object.hasOwn(chineseHelp, filenameNoExt);
  if (useChineseHelp)
    applyToolHelp(document, filenameNoExt, chineseHelp[filenameNoExt], tools);
  const gaps =
    isTranslated && translationKey && tools[translationKey]
      ? helpGaps(document, translations[lang])
      : [];
  applyServerTranslations(document, translations[lang]);
  if (
    useChineseHelp ||
    (['mergePdf', 'compressPdf'].includes(translationKey) &&
      tools[translationKey]?.help)
  ) {
    localizeHelpStructuredData(document, tools[translationKey]);
  }

  let title = null;
  let description = null;

  if (isTranslated && translationKey && tools[translationKey]) {
    title =
      tools[translationKey].pageTitle ||
      (tools[translationKey].name
        ? `${tools[translationKey].name} - BentoPDF`
        : null);
    description = tools[translationKey].subtitle;
  }

  if (title) {
    document.title = title;
    const pageTitle = document.querySelector('meta[name="title"]');
    if (useChineseHelp && pageTitle) pageTitle.content = title;
    const metaTitle = document.querySelector('meta[property="og:title"]');
    if (metaTitle) metaTitle.content = title;
    const metaTwitterTitle = document.querySelector(
      'meta[name="twitter:title"]'
    );
    if (metaTwitterTitle) metaTwitterTitle.content = title;
  }

  if (description) {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = description;
    const metaOgDesc = document.querySelector(
      'meta[property="og:description"]'
    );
    if (metaOgDesc) metaOgDesc.content = description;
    const metaTwitterDesc = document.querySelector(
      'meta[name="twitter:description"]'
    );
    if (metaTwitterDesc) metaTwitterDesc.content = description;
  }

  if (filenameNoExt === 'index') {
    applyHomepageMetadata(document, translations[lang].common);
  }

  applyIndexPolicy(document, filenameNoExt, lang, translatedLangs);
  const pagePath = filenameNoExt === 'index' ? '' : filenameNoExt;
  const englishUrl = buildUrl('', pagePath);
  const localizedUrl = buildUrl(lang, pagePath);
  const canonicalUrl = isTranslated ? localizedUrl : englishUrl;
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = canonicalUrl;
  const twitterUrl = document.querySelector('meta[name="twitter:url"]');
  if (twitterUrl) twitterUrl.content = canonicalUrl;

  injectOrganizationLd(document);

  const localizedToolName = resolveToolName(translationKey, tools);
  if (localizedToolName) {
    injectToolBreadcrumb(document, lang, localizedToolName, canonicalUrl);
  }

  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    const target = localizePageHref(href, lang, tools, BASE_PATH, languages);
    if (href !== target) link.setAttribute('href', target);
  }

  // Preserve every related tool, putting fully localized suggestions first.
  const related = document.querySelector(
    '[data-i18n="relatedTools.title"]'
  )?.parentElement;
  for (const card of related?.querySelectorAll('a[href]') || []) {
    const target = card.getAttribute('href').split('/').pop();
    if (!isIndexable(lang, target)) card.parentElement.append(card);
  }

  const result = dom.serialize();

  dom.window.close();

  fs.writeFileSync(path.join(langDir, file), result);
  return gaps;
}

// Collections have English URLs only. Keep the links outside the grid:
// the homepage rebuilds its cards after loading the user preferences.
function addDirectoryLinks(document, slug) {
  const grid = document.getElementById(
    slug === 'index' ? 'tool-grid' : 'tools-grid'
  );
  const related = document.querySelector('[data-i18n="relatedTools.title"]');
  if (!grid && !related) return;
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Browse PDF tools');
  nav.className = 'my-6 flex flex-wrap justify-center gap-4 text-sm';
  const destinations = [
    ['tools', 'All tools'],
    ['pdf-converter', 'Convert PDF'],
    ['pdf-editor', 'Edit PDF'],
    ['pdf-merge-split', 'Merge and split'],
    ['pdf-security', 'PDF security'],
  ];
  for (const [page, label] of destinations) {
    if (page === slug) continue;
    const link = document.createElement('a');
    link.href = BASE_PATH + '/' + page;
    link.textContent = label;
    link.className = 'text-indigo-300 underline';
    nav.append(link);
  }
  if (grid) grid.before(nav);
  else related.parentElement.append(nav);
}

export function updateEnglishFile(filePath, originalContent, translatedLangs) {
  const filenameNoExt = path.basename(filePath, '.html');
  const dom = new JSDOM(originalContent);
  const document = dom.window.document;

  localizeAfeiiiPage(document, filenameNoExt, 'en');
  if (filenameNoExt === 'index') {
    applyServerTranslations(document, {
      common: ENGLISH_COMMON,
      tools: ENGLISH_TOOLS,
    });
    applyHomepageMetadata(document, ENGLISH_COMMON);
  }

  addDirectoryLinks(document, filenameNoExt);
  applyIndexPolicy(document, filenameNoExt, 'en', translatedLangs);
  const pagePath = filenameNoExt === 'index' ? '' : filenameNoExt;
  const canonicalUrl = buildUrl('', pagePath);

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = canonicalUrl;
  const twitterUrl = document.querySelector('meta[name="twitter:url"]');
  if (twitterUrl) twitterUrl.content = canonicalUrl;

  injectOrganizationLd(document);

  const enTranslationKey = translationKeyForFile(filenameNoExt);
  if (Object.hasOwn(englishHelp, filenameNoExt)) {
    applyToolHelp(document, filenameNoExt, englishHelp[filenameNoExt]);
    const {
      example,
      description,
      related = example?.related,
    } = englishHelp[filenameNoExt];
    if (example)
      insertFieldTest(document, filenameNoExt, { description, ...example });
    if (related) setEnglishRelated(document, related);
    if (description) {
      for (const meta of document.querySelectorAll(
        'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"], meta[property="twitter:description"]'
      ))
        meta.content = description;
    }
    // The raw HTML fixture and the enhanced Pages build share this path.
    if (
      ![
        ...document.querySelectorAll('script[type="application/ld+json"]'),
      ].some((script) => JSON.parse(script.textContent)['@type'] === 'FAQPage')
    ) {
      const schema = document.createElement('script');
      schema.type = 'application/ld+json';
      schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
      });
      document.head.append(schema);
    }
    const entry = ENGLISH_TOOLS[enTranslationKey];
    localizeHelpStructuredData(
      document,
      description ? { ...entry, subtitle: description } : entry
    );
  }
  const enToolName = resolveToolName(enTranslationKey, ENGLISH_TOOLS);
  if (enToolName) {
    injectToolBreadcrumb(document, 'en', enToolName, canonicalUrl);
  }

  const result = dom.serialize();

  dom.window.close();

  fs.writeFileSync(filePath, result);
}

async function generateI18nPages() {
  console.log('🌍 Generating i18n pages...');
  console.log(`   SITE_URL: ${SITE_URL}`);
  console.log(`   BASE_PATH: ${BASE_PATH || '/'}`);
  console.log(`   Languages: ${languages.length} (${languages.join(', ')})`);

  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ dist directory not found. Please run build first.');
    process.exit(1);
  }

  console.log('   Loading translations...');
  const translations = loadAllTranslations();

  const htmlFiles = fs
    .readdirSync(DIST_DIR)
    .filter((file) => file.endsWith('.html'));

  console.log(`   Processing ${htmlFiles.length} HTML files...`);

  for (const lang of languages) {
    if (lang === 'en') continue;
    const langDir = path.join(DIST_DIR, lang);
    if (!fs.existsSync(langDir)) {
      fs.mkdirSync(langDir, { recursive: true });
    }
  }

  let processed = 0;
  const incomplete = { steps: 0, faq: 0 };
  const excluded = new Set(
    [process.env.DISABLE_TOOLS, process.env.EXCLUDE_PAGES]
      .join(',')
      .split(',')
      .map((slug) => slug.trim() + '.html')
  );
  const total = htmlFiles.length * (languages.length - 1);

  for (const file of htmlFiles) {
    const filePath = path.join(DIST_DIR, file);
    const originalContent = fs.readFileSync(filePath, 'utf-8');
    const translatedLangs = translatedLangsForFile(
      file.replace('.html', ''),
      translations
    );

    for (const lang of languages) {
      if (lang === 'en') continue;

      const langDir = path.join(DIST_DIR, lang);

      const gaps = processFileForLanguage(
        originalContent,
        file,
        lang,
        translations,
        langDir,
        translatedLangs
      );

      if (gaps.length && !excluded.has(file)) {
        for (const part of gaps) incomplete[part]++;
        if (process.env.REPORT_I18N_GAPS === '1') {
          console.warn(`[i18n] ${lang}/${file}: ${gaps.join(', ')}`);
        }
      }
      processed++;
      if (processed % 10 === 0 || processed === total) {
        console.log(`   Progress: ${processed}/${total} pages`);
      }

      // Clean up JSDOM instances
      await new Promise((resolve) => setImmediate(resolve));
    }

    updateEnglishFile(filePath, originalContent, translatedLangs);
  }

  if (incomplete.steps || incomplete.faq) {
    console.warn(
      `[i18n] Possible English fallback: steps=${incomplete.steps}, faq=${incomplete.faq}. Set REPORT_I18N_GAPS=1 for paths.`
    );
  }
  console.log('✅ i18n pages generated successfully!');
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  generateI18nPages().catch((err) => {
    console.error('❌ i18n page generation failed:', err);
    process.exit(1);
  });
}
