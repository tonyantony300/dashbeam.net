import { getTranslations } from "next-intl/server";
import { DESKTOP_VERSION, PLAY_STORE_URL } from "@/constants/downloads";
import {
  BRAND_FORMER_NAMES,
  BRAND_NAME,
  GITHUB_REPO_URL,
  GITHUB_REPO_URL_LEGACY,
  PRESS_LINKS,
  SITE_URL,
  absoluteUrl,
} from "@/lib/seo";

/** Homepage-only FAQ schema; FAQPage markup must match visible page content */
export async function HomeFaqStructuredData({ locale }) {
  const t = await getTranslations({ locale, namespace: "faq" });

  const faqKeys = [
    "faq1",
    "faq2",
    "faq3",
    "faq4",
    "faq5",
    "faq6",
    "faq7",
    "faq8",
    "faq9",
  ];

  // JSON-LD requires plain strings; strip rich-text tags like <link>/<compareLink>
  const getFaqAnswerText = (key) =>
    t.raw(`items.${key}.answer`).replace(/<\/?[^>]+>/g, "");

  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqKeys.map((key) => ({
      "@type": "Question",
      name: t(`items.${key}.question`),
      acceptedAnswer: {
        "@type": "Answer",
        text: getFaqAnswerText(key),
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
    />
  );
}

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export default async function StructuredData({ locale }) {
  const tMeta = await getTranslations({ locale, namespace: "meta" });

  // Only properties schema.org defines for SoftwareApplication: Ahrefs flagged
  // `codeRepository` (SoftwareSourceCode-only) and `browserRequirements`
  // (WebApplication-only) on every page. The repo stays reachable via sameAs.
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#software`,
    publisher: { "@id": ORGANIZATION_ID },
    name: BRAND_NAME,
    alternateName: BRAND_FORMER_NAMES,
    disambiguatingDescription:
      "Formerly known as AltSendme. Same open-source peer-to-peer file transfer app; official site is https://dashbeam.net.",
    applicationCategory: "FileTransferApplication",
    operatingSystem: ["Windows", "macOS", "Linux", "Android", "Web"],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description: tMeta("description"),
    featureList: [
      "Peer-to-peer file transfer over the internet",
      "No account required",
      "End-to-end encryption (QUIC + TLS 1.3)",
      "Unlimited file size and transfers",
      "Cross-platform (Windows, macOS, Linux, Android, Web)",
      "NAT hole punching with encrypted relay fallback",
      "Verified streaming (BLAKE3)",
      "Resumable downloads",
      "CLI compatible with Iroh sendme",
      "Open source (AGPL-3.0)",
      "Built on Iroh networking stack",
    ],
    softwareVersion: DESKTOP_VERSION,
    releaseNotes:
      "Cross-platform peer-to-peer file transfer for desktop, Android, web, and CLI",
    license: "https://www.gnu.org/licenses/agpl-3.0.html",
    author: {
      "@type": "Person",
      name: "tonyantony300",
      url: "https://github.com/tonyantony300",
    },
    url: SITE_URL,
    downloadUrl: absoluteUrl("en", "downloads"),
    installUrl: PLAY_STORE_URL,
    isAccessibleForFree: true,
    softwareHelp: "https://www.iroh.computer/docs/faq",
    applicationSubCategory: "File Sharing",
    sameAs: [
      GITHUB_REPO_URL,
      PLAY_STORE_URL,
      GITHUB_REPO_URL_LEGACY,
      PRESS_LINKS.softpediaMac,
      PRESS_LINKS.softpediaLinux,
      PRESS_LINKS.softpediaWindows,
      PRESS_LINKS.neowin,
      PRESS_LINKS.xda,
      PRESS_LINKS.devto,
      PRESS_LINKS.sourceforge,
      PRESS_LINKS.hnSendme,
      PRESS_LINKS.hnWormhole,
    ],
    screenshot: `${SITE_URL}/og-image.jpg`,
    keywords:
      "peer-to-peer file transfer, P2P file sharing, Blip alternative, LocalSend alternative, end-to-end encrypted, open source, iroh, sendme",
    inLanguage: ["en", "fr", "th", "de", "zh", "ja", "ru", "ko", "it"],
    softwareRequirements:
      "Windows 10+, macOS 10.13+, Linux, Android 8+, or modern browser",
    permissions: "File system access for sending and receiving files",
  };

  const webSiteStructuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: BRAND_NAME,
    alternateName: [
      ...BRAND_FORMER_NAMES,
      "DashBeam - Peer-to-peer file transfer",
    ],
    description:
      "Official website for DashBeam, formerly AltSendme. Peer-to-peer file transfer.",
    url: SITE_URL,
    inLanguage: locale,
    publisher: { "@id": ORGANIZATION_ID },
  };

  // Replaces the old Brand node (whose `slogan` held the rename notice) with
  // the Organization + logo Google uses for knowledge panels and site names.
  const organizationStructuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: BRAND_NAME,
    alternateName: BRAND_FORMER_NAMES,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/web-app-manifest-512x512.png`,
      width: 512,
      height: 512,
    },
    slogan: "Send files of any size, device to device.",
    founder: {
      "@type": "Person",
      name: "tonyantony300",
      url: "https://github.com/tonyantony300",
    },
    sameAs: [GITHUB_REPO_URL, PLAY_STORE_URL, GITHUB_REPO_URL_LEGACY],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webSiteStructuredData),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationStructuredData),
        }}
      />
    </>
  );
}
