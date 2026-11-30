import { absoluteUrl, languageAlternates, siteRoutes } from "@/lib/seo";
import routeDates from "@/lib/routeDates.json";

/**
 * `lastModified` comes from a committed map rather than `new Date()`: stamping
 * every build made all 90 URLs claim they changed today, which teaches crawlers
 * to ignore the signal outright. Regenerate with `node scripts/update-route-dates.mjs`.
 *
 * `changeFrequency` and `priority` are deliberately absent — Google ignores both.
 */
export default function sitemap() {
  return siteRoutes().flatMap(({ path: route, locales }) => {
    const languages = languageAlternates(route, locales);
    const lastModified = routeDates[route];

    return locales.map((locale) => ({
      url: absoluteUrl(locale, route),
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages },
    }));
  });
}
