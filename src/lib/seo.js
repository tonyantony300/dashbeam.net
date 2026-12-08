import { routing } from "@/i18n/routing";
import { RIVALS } from "@/content/rivals";
import { MATCHUPS } from "@/content/matchups";

export const SITE_URL = "https://dashbeam.net";

export const BRAND_NAME = "DashBeam";
/**
 * Spellings of the former name that differ in more than case: the product name,
 * the repo/domain slug, and the spaced form people search for (FAQ 9 uses it).
 * Casing variants like "Altsendme" stay out: Google normalises case, and listing
 * them reads as keyword stuffing.
 */
export const BRAND_FORMER_NAMES = ["AltSendme", "alt-sendme", "Alt Send Me"];
export const GITHUB_REPO_URL = "https://github.com/tonyantony300/dashbeam";
export const DISCORD_URL = "https://discord.gg/xwb7z22Eve";
/** Shown as social proof in the header — bump this when the repo crosses a round number. */
export const GITHUB_STAR_COUNT = "10.5K";
/** Languages the app itself ships in (not the website's locales). */
export const APP_LANGUAGE_COUNT = 24;
export const GITHUB_REPO_URL_LEGACY =
  "https://github.com/tonyantony300/alt-sendme";

export const OG_LOCALE_MAP = {
  en: "en_US",
  ru: "ru_RU",
  th: "th_TH",
  de: "de_DE",
  fr: "fr_FR",
  ja: "ja_JP",
  zh: "zh_CN",
  ko: "ko_KR",
  it: "it_IT",
};

/** Path segments after the locale, e.g. '' | 'downloads' | 'compare/localsend' */
export function localePath(locale, path = "") {
  const normalized = path.replace(/^\/+|\/+$/g, "");
  return normalized ? `/${locale}/${normalized}` : `/${locale}`;
}

export function absoluteUrl(locale, path = "") {
  return `${SITE_URL}${localePath(locale, path)}`;
}

/**
 * hreflang map for the locales a page is published in, plus x-default →
 * English (or the first published locale for a page that has no English).
 */
export function languageAlternates(path = "", locales = routing.locales) {
  const languages = {};
  for (const locale of locales) {
    languages[locale] = absoluteUrl(locale, path);
  }
  languages["x-default"] = absoluteUrl(
    locales.includes("en") ? "en" : locales[0],
    path,
  );
  return languages;
}

export function pageAlternates(locale, path = "", locales = routing.locales) {
  return {
    canonical: absoluteUrl(locale, path),
    languages: languageAlternates(path, locales),
  };
}

export const SITE_ROUTES = [
  "",
  "downloads",
  "under-the-hood",
  "contact",
  "privacy",
  "compare",
  "compare/localsend",
  "compare/blip",
  "compare/wormhole",
  "compare/pairdrop",
];

/**
 * Every published route with the locales it exists in: the SITE_ROUTES pages
 * in all locales, plus each data-driven rival page in the locales listed for it
 * in src/content/rivals.js.
 */
export function siteRoutes() {
  return [
    ...SITE_ROUTES.map((path) => ({ path, locales: routing.locales })),
    ...RIVALS.map((rival) => ({
      path: `compare/${rival.slug}`,
      locales: rival.locales,
    })),
    ...MATCHUPS.map((matchup) => ({
      path: `compare/${matchup.slug}`,
      locales: matchup.locales,
    })),
  ];
}

export const PRESS_LINKS = {
  softpediaMac:
    "https://mac.softpedia.com/get/Internet-Utilities/AltSendme.shtml",
  softpediaLinux:
    "https://linux.softpedia.com/get/Communications/Filesharing/AltSendme-104966.shtml",
  softpediaWindows:
    "https://www.softpedia.com/get/Internet/File-Sharing/AltSendme.shtml",
  neowin: "https://www.neowin.net/software/altsendme-041/",
  xda: "https://www.xda-developers.com/i-swapped-dropbox-for-this-self-hosted-alternative/",
  devto:
    "https://dev.to/githubopensource/altsendme-the-secure-serverless-way-to-share-files-directly-51dg",
  sourceforge: "https://sourceforge.net/projects/altsendme.mirror/",
  korben:
    "https://korben.info/altsendme-transfert-fichiers-p2p-open-source.html",
  habr: "https://habr.com/ru/articles/966794/",
  kocpc: "https://www.kocpc.com.tw/archives/661110",
  linuxlinks: "https://www.linuxlinks.com/altsendme-send-files-folders/",
  techTalkYoutube: "https://www.youtube.com/watch?v=q5xtbFEZ91k",
  awesomeSelfhosted:
    "https://github.com/awesome-selfhosted/awesome-selfhosted#file-transfer---peer-to-peer-filesharing",
  hnSendme: "https://news.ycombinator.com/item?id=47935026",
  hnWormhole: "https://news.ycombinator.com/item?id=46032371",
};
