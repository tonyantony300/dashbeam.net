/**
 * Data for the "DashBeam vs <rival>" pages served at /[locale]/compare/[rival].
 *
 * The four original compare pages (localsend, blip, wormhole, pairdrop) are
 * hand-written components with static route folders, which take precedence
 * over the dynamic segment. Everything added since lives here instead, so a new
 * rival is one entry below plus its copy — not nine edits across the codebase.
 *
 * Copy lives in locales/*.json:
 *   rivals.shared.rows.<key>  row label        ("Size limit")
 *   rivals.shared.us.<key>    DashBeam's cell  (identical on every page)
 *   rivals.<slug>.them.<key>  the rival's cell
 *   rivals.<slug>.*           title, lead, when-lists, FAQs, meta
 *
 * `locales` is where the page is published. Only add a locale once every
 * `rivals.<slug>` key is translated in it: the page, its sitemap entries and
 * its hreflang set are all generated from this list, and the language
 * switchers fall back to /compare for locales that aren't on it.
 *
 * `us` / `them` give a row an icon. "yes" (green) is always the outcome a
 * person sending a file wants, whichever column it lands in; rows without them
 * render as plain text.
 *
 * `checked` is when the rival's limits were last verified against the
 * rival's own pages. They change (WeTransfer has cut its free tier before); the
 * date is printed on the page so a stale number is visibly stale.
 *
 * Keep this module's imports to ./matchups.js (itself import-free): it's read
 * by server pages, client components and scripts/update-route-dates.mjs
 * (which parses `slug:` lines as text and never imports it).
 */

import { getMatchup } from "./matchups";

export const RIVALS = [
  {
    slug: "wetransfer",
    kind: "cloud",
    locales: ["en", "ru", "th", "it", "zh"],
    checked: "2026-11-30",
    rows: [
      { key: "route" },
      { key: "sizeLimit", us: "yes", them: "no" },
      { key: "availability", us: "partial", them: "partial" },
      { key: "serverCopy", us: "yes", them: "no" },
      { key: "senderOnline", us: "partial", them: "yes" },
      { key: "encryption", us: "yes", them: "partial" },
      { key: "openSource", us: "yes", them: "no" },
      { key: "cost" },
    ],
    faqCount: 5,
    related: ["google-drive", "dropbox", "email-attachment-limit"],
  },
  {
    slug: "google-drive",
    kind: "cloud",
    locales: ["en", "ru", "th", "it", "zh"],
    checked: "2026-11-30",
    rows: [
      { key: "route" },
      { key: "sizeLimit", us: "yes", them: "partial" },
      { key: "account", us: "yes", them: "no" },
      { key: "serverCopy", us: "yes", them: "no" },
      { key: "senderOnline", us: "partial", them: "yes" },
      { key: "encryption", us: "yes", them: "partial" },
      { key: "openSource", us: "yes", them: "no" },
      { key: "cost" },
    ],
    faqCount: 5,
    related: ["dropbox", "wetransfer", "email-attachment-limit"],
  },
  {
    slug: "dropbox",
    kind: "cloud",
    locales: ["en", "ru", "th", "it", "zh"],
    checked: "2026-11-30",
    rows: [
      { key: "route" },
      { key: "sizeLimit", us: "yes", them: "no" },
      { key: "account", us: "yes", them: "no" },
      { key: "serverCopy", us: "yes", them: "no" },
      { key: "senderOnline", us: "partial", them: "yes" },
      { key: "encryption", us: "yes", them: "partial" },
      { key: "openSource", us: "yes", them: "no" },
      { key: "cost" },
    ],
    faqCount: 5,
    related: ["google-drive", "wetransfer", "telegram"],
  },
  {
    slug: "airdrop",
    kind: "transfer",
    locales: ["en", "ru", "th", "it", "zh"],
    checked: "2026-11-30",
    rows: [
      { key: "platforms", us: "yes", them: "partial" },
      { key: "distance", us: "yes", them: "no" },
      { key: "sizeLimit", us: "yes", them: "yes" },
      { key: "serverCopy", us: "yes", them: "yes" },
      { key: "encryption", us: "yes", them: "yes" },
      { key: "openSource", us: "yes", them: "no" },
      { key: "cost" },
    ],
    faqCount: 5,
    related: ["telegram", "google-drive", "wetransfer"],
  },
  {
    slug: "email-attachment-limit",
    kind: "limit",
    locales: ["en", "ru", "th", "it", "zh"],
    checked: "2026-11-30",
    rows: [
      { key: "route" },
      { key: "sizeLimit", us: "yes", them: "no" },
      { key: "serverCopy", us: "yes", them: "no" },
      { key: "senderOnline", us: "partial", them: "yes" },
      { key: "encryption", us: "yes", them: "partial" },
    ],
    faqCount: 5,
    related: ["wetransfer", "google-drive", "dropbox"],
  },
  {
    slug: "telegram",
    kind: "messenger",
    locales: ["en", "ru", "th", "it", "zh"],
    checked: "2026-11-30",
    rows: [
      { key: "route" },
      { key: "sizeLimit", us: "yes", them: "partial" },
      { key: "account", us: "yes", them: "no" },
      { key: "serverCopy", us: "yes", them: "no" },
      { key: "senderOnline", us: "partial", them: "yes" },
      { key: "encryption", us: "yes", them: "partial" },
      { key: "openSource", us: "yes", them: "partial" },
    ],
    faqCount: 5,
    related: ["email-attachment-limit", "wetransfer", "airdrop"],
  },
];

const BY_SLUG = new Map(RIVALS.map((rival) => [rival.slug, rival]));

export function getRival(slug) {
  return BY_SLUG.get(slug) ?? null;
}

/** Rivals published in `locale`, in declaration order. */
export function rivalsForLocale(locale) {
  return RIVALS.filter((rival) => rival.locales.includes(locale));
}

/**
 * The path to send someone to when they switch language on `pathname`.
 * A rival page that isn't published in `locale` would 404, so land them on the
 * compare hub instead; every other path is unchanged.
 */
export function pathForLocale(pathname, locale) {
  const match = /^\/compare\/([^/]+)\/?$/.exec(pathname ?? "");
  const page = match ? (getRival(match[1]) ?? getMatchup(match[1])) : null;
  if (page && !page.locales.includes(locale)) return "/compare";
  return pathname;
}
