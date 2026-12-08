import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import BlipVsLocalsendContent from "@/components/MatchupPageContent";
import { getMatchup } from "@/content/matchups";
import { BRAND_NAME, SITE_URL, absoluteUrl } from "@/lib/seo";

const SLUG = "blip-vs-localsend";

/**
 * Article + BreadcrumbList rather than FAQPage: FAQ rich results were retired
 * in May 2026, while datePublished/dateModified still tell crawlers (and AI
 * search) how fresh the comparison is.
 */
function MatchupJsonLd({ locale, headline, description, published, modified, breadcrumbs }) {
  const url = absoluteUrl(locale, `compare/${SLUG}`);
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline,
      description,
      inLanguage: locale,
      mainEntityOfPage: url,
      url,
      datePublished: published,
      dateModified: modified,
      image: `${SITE_URL}/og-image.jpg`,
      author: { "@type": "Person", name: "Tony Antony", url: "https://github.com/tonyantony300" },
      publisher: { "@type": "Organization", name: BRAND_NAME, url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default async function BlipVsLocalsendPage({ params }) {
  const { locale } = await params;
  const matchup = getMatchup(SLUG);
  if (!matchup.locales.includes(locale)) notFound();

  const t = await getTranslations({ locale, namespace: `comparePage.${matchup.namespace}` });
  const tFooter = await getTranslations({ locale, namespace: "footer" });

  const breadcrumbs = [
    { name: BRAND_NAME, url: absoluteUrl(locale) },
    { name: tFooter("compare"), url: absoluteUrl(locale, "compare") },
    { name: t("title"), url: absoluteUrl(locale, `compare/${SLUG}`) },
  ];

  return (
    <>
      <MatchupJsonLd
        breadcrumbs={breadcrumbs}
        description={t("metaDescription")}
        headline={t("title")}
        locale={locale}
        modified={matchup.checked}
        published={matchup.published}
      />
      <BlipVsLocalsendContent checked={matchup.checked} />
    </>
  );
}
