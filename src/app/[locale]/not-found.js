import { getLocale, getTranslations } from "next-intl/server";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFoundSheet from "@/components/NotFoundSheet";
import { localePath } from "@/lib/seo";

/**
 * Shown when a page inside a locale calls notFound(), e.g. a rival comparison
 * that isn't published in this language. URLs that match no route at all get
 * app/global-not-found.js instead.
 */
export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations("notFound");

  return (
    <>
      <Header />
      <NotFoundSheet
        downloadsHref={localePath(locale, "downloads")}
        downloadsLabel={t("downloads")}
        eyebrow={t("eyebrow")}
        homeHref={localePath(locale)}
        homeLabel={t("home")}
        lead={t("lead")}
        title={t("title")}
      />
      <Footer />
    </>
  );
}
