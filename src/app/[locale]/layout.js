import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Geist_Mono, Hanken_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { routing } from "@/i18n/routing";
import {
  BRAND_NAME,
  GITHUB_REPO_URL,
  OG_LOCALE_MAP,
  PRESS_LINKS,
  SITE_URL,
  absoluteUrl,
  pageAlternates,
} from "@/lib/seo";
import StructuredData from "./StructuredData";
import ThemeProvider from "@/components/ThemeProvider";
import DonationNudge from "@/components/DonationNudge";
import MarginTexture from "@/components/MarginTexture";
import "../globals.css";

// Stand-in for General Sans (Fontshare), which needs self-hosted files: same
// family of geometric grotesks, set at 500 with tight tracking.
const sans = Hanken_Grotesk({
  variable: "--ff-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

// Only for real data: tickets, commands, timestamps, and the margin texture.
const mono = Geist_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale });

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("meta.title"),
      template: `%s | ${BRAND_NAME}`,
    },
    description: t("meta.description"),
    authors: [
      { name: "tonyantony300", url: "https://github.com/tonyantony300" },
    ],
    creator: "tonyantony300",
    publisher: BRAND_NAME,
    other: {
      "github:repository": GITHUB_REPO_URL,
      "review:softpedia-mac": PRESS_LINKS.softpediaMac,
      "review:softpedia-linux": PRESS_LINKS.softpediaLinux,
      "review:neowin": PRESS_LINKS.neowin,
      "review:xda-developers": PRESS_LINKS.xda,
      "apple-mobile-web-app-capable": "yes",
      "apple-mobile-web-app-status-bar-style": "black-translucent",
      "format-detection": "telephone=no",
    },
    applicationName: BRAND_NAME,
    category: "File Transfer Software",
    classification: "Desktop Application",
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
    manifest: "/manifest.json",
    openGraph: {
      type: "website",
      locale: OG_LOCALE_MAP[locale] || "en_US",
      url: absoluteUrl(locale),
      siteName: BRAND_NAME,
      title: t("meta.title"),
      description: t("meta.description"),
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: `${BRAND_NAME} - Peer-to-peer file transfer application`,
        },
      ],
      seeAlso: GITHUB_REPO_URL,
    },
    twitter: {
      card: "summary_large_image",
      title: t("meta.title"),
      description: t("meta.description"),
      images: ["/og-image.jpg"],
      creator: "@tonyantony300",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: pageAlternates(locale),
  };
}

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;

  if (!routing.locales.includes(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages({ locale });

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body
        className={`${sans.variable} ${mono.variable}`}
      >
        <ThemeProvider>
          <NextIntlClientProvider messages={messages}>
            <StructuredData locale={locale} />
            <MarginTexture />
            {children}
            <DonationNudge />
            <Analytics />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
