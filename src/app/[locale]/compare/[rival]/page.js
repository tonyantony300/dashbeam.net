import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import RivalPageContent from "@/components/RivalPageContent";
import { RIVALS, getRival } from "@/content/rivals";
import {
  BRAND_NAME,
  OG_LOCALE_MAP,
  SITE_URL,
  absoluteUrl,
  pageAlternates,
} from "@/lib/seo";

/**
 * Data-driven "DashBeam vs <rival>" pages. The rival list, table rows and the
 * locales each page is published in live in src/content/rivals.js; the copy in
 * `rivals.<slug>` in the locale catalogues. The hand-written compare pages
 * (localsend, blip, wormhole, pairdrop) are static sibling folders and win over
 * this segment.
 */

// Only the (locale, rival) pairs below exist; anything else is a 404 rather
// than an on-demand render of a page with missing translations.
export const dynamicParams = false;

// Every rival is declared for every locale, and resolve() 404s the pairs that
// aren't published. Returning only the published rivals per locale would be
// the obvious shape, but Next 16.2 silently prerenders nothing at all for this
// segment if *any* parent locale yields an empty list — which is the normal
// state for a page that hasn't been translated yet.
export function generateStaticParams() {
  return RIVALS.map((rival) => ({ rival: rival.slug }));
}

function resolve(locale, slug) {
  const rival = getRival(slug);
  if (!rival || !rival.locales.includes(locale)) notFound();
  return rival;
}

export async function generateMetadata({ params }) {
  const { locale, rival: slug } = await params;
  const rival = resolve(locale, slug);
  const t = await getTranslations({ locale, namespace: `rivals.${slug}` });
  const path = `compare/${slug}`;
  // The compare layout sets a plain title, which resets the root layout's
  // "%s | DashBeam" template for everything beneath it — so add it here.
  const title = `${t("metaTitle")} | ${BRAND_NAME}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: title },
    description: t("metaDescription"),
    openGraph: {
      type: "website",
      locale: OG_LOCALE_MAP[locale] || "en_US",
      url: absoluteUrl(locale, path),
      siteName: BRAND_NAME,
      title,
      description: t("metaDescription"),
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: `${BRAND_NAME} vs ${t("name")}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: t("metaDescription"),
      images: ["/og-image.jpg"],
      creator: "@tonyantony300",
    },
    alternates: pageAlternates(locale, path, rival.locales),
  };
}

function RivalJsonLd({ faqs, breadcrumbs }) {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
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

export default async function RivalPage({ params }) {
  const { locale, rival: slug } = await params;
  const rival = resolve(locale, slug);
  const t = await getTranslations({ locale, namespace: `rivals.${slug}` });
  const tFooter = await getTranslations({ locale, namespace: "footer" });

  const faqs = Array.from({ length: rival.faqCount }, (_, i) => ({
    q: t(`faq${i + 1}q`),
    a: t(`faq${i + 1}a`),
  }));

  const breadcrumbs = [
    { name: BRAND_NAME, url: absoluteUrl(locale) },
    { name: tFooter("compare"), url: absoluteUrl(locale, "compare") },
    { name: t("title"), url: absoluteUrl(locale, `compare/${slug}`) },
  ];

  // Only cross-link rivals that exist in this locale.
  const related = rival.related.filter(
    (other) => getRival(other)?.locales.includes(locale),
  );

  return (
    <>
      <RivalJsonLd breadcrumbs={breadcrumbs} faqs={faqs} />
      <RivalPageContent
        checked={rival.checked}
        faqs={faqs}
        related={related}
        rows={rival.rows}
        slug={slug}
      />
    </>
  );
}
