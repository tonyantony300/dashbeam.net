import { defineRouting } from 'next-intl/routing';

/**
 * Pure routing config. Deliberately free of any React/navigation imports so the
 * edge middleware bundle stays small — `createNavigation` lives in ./navigation.
 * Importing it here drags the react-server navigation graph (and, through
 * getRequestConfig, every message catalog) into middleware. See ./navigation.js.
 */
export const routing = defineRouting({
  locales: ['en', 'ru', 'th', 'de', 'fr', 'ja', 'zh', 'ko', 'it'],
  defaultLocale: 'en',
  localePrefix: 'always',
  localeDetection: true,
  // hreflang is emitted in <head> by pageAlternates() (src/lib/seo.js). The
  // middleware's Link header duplicated it and pointed x-default at the
  // unprefixed URL, which 307s to /en — Ahrefs flagged all 90 pages for it.
  alternateLinks: false
});
