import { getTranslations } from "next-intl/server";
import { getMatchup } from "@/content/matchups";
import { BRAND_NAME, OG_LOCALE_MAP, SITE_URL, absoluteUrl, pageAlternates } from "@/lib/seo";

const SLUG = "blip-vs-localsend";
const PATH = `compare/${SLUG}`;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const matchup = getMatchup(SLUG);
  // Unpublished locales 404 in page.js; don't ask for copy that isn't there.
  if (!matchup.locales.includes(locale)) return {};
  const t = await getTranslations({ locale, namespace: `comparePage.${matchup.namespace}` });

  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: t("metaTitle") },
    description: t("metaDescription"),
    openGraph: {
      type: "article",
      locale: OG_LOCALE_MAP[locale] || "en_US",
      url: absoluteUrl(locale, PATH),
      siteName: BRAND_NAME,
      title: t("metaTitle"),
      description: t("metaDescription"),
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Blip vs LocalSend" }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("metaTitle"),
      description: t("metaDescription"),
      images: ["/og-image.jpg"],
      creator: "@tonyantony300",
    },
    alternates: pageAlternates(locale, PATH, matchup.locales),
  };
}

export default function BlipVsLocalsendLayout({ children }) {
  return children;
}
