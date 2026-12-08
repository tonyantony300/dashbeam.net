/**
 * "<rival> vs <rival>" pages, served at /[locale]/compare/<slug>.
 *
 * Search Console showed people comparing two rivals with each other ("blip vs
 * localsend", "localsend vs blip", "blip or localsend") far more often than
 * either rival against DashBeam. These pages answer that question honestly and
 * then say where DashBeam fits.
 *
 * Each page is a hand-written route folder (it wins over the [rival] segment)
 * with copy in `comparePage.<namespace>`. `locales` is where it is published:
 * the page 404s elsewhere, and the sitemap, hreflang and language switchers
 * follow this list, like `locales` in ./rivals.js.
 *
 * `checked` is when the rivals' facts were last verified; it is printed on the
 * page and used as dateModified in the structured data.
 *
 * Keep this module free of imports: scripts/update-route-dates.mjs parses the
 * `slug:` lines.
 */
export const MATCHUPS = [
  {
    slug: "blip-vs-localsend",
    namespace: "blipVsLocalsend",
    locales: ["en"],
    published: "2026-12-08",
    checked: "2026-12-08",
  },
];

const BY_SLUG = new Map(MATCHUPS.map((matchup) => [matchup.slug, matchup]));

export function getMatchup(slug) {
  return BY_SLUG.get(slug) ?? null;
}

/** Matchups published in `locale`, in declaration order. */
export function matchupsForLocale(locale) {
  return MATCHUPS.filter((matchup) => matchup.locales.includes(locale));
}
