import '../css/styles.css';
import {
  initI18n,
  applyTranslations,
  injectLanguageSwitcher,
  supportedLanguages,
} from './i18n/index.js';
import { hasLocalizedRoute } from './i18n/page-routes.js';

void initI18n().then(() => {
  const slug = location.pathname.split('/').filter(Boolean).at(-1) || '';
  const page = slug.replace(/\.html$/, '');
  injectLanguageSwitcher(
    supportedLanguages.filter((lang) =>
      hasLocalizedRoute(page, lang, undefined)
    )
  );
  applyTranslations();
});
