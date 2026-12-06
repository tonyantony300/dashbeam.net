"use client";

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { WEB_APP_URL } from "@/constants/downloads";
import { PrimaryDownloadButton } from "@/components/DownloadButtons";
import { HeroShot } from "@/components/HeroSection";
import { Button } from "@/components/ui/button";

/** The last sheet before the footer: the promise once more, and the two ways in. */
export default function FinalCta() {
  const f = useTranslations("footer");
  const t = useTranslations();

  return (
    <section className="sheet scroll-mt-28" id="get-started">
      <div className="grid items-center gap-10 py-2 md:py-6 lg:grid-cols-2">
        <div>
          <h2 className="max-w-[16ch] text-balance font-heading text-[36px] font-medium leading-[1.04] tracking-[-0.04em] md:text-[52px] lg:text-[60px]">
            {f.rich("headline", { br: () => " " })}
          </h2>
          <p className="mt-5 max-w-[44ch] font-sans text-[17px] leading-normal text-muted-foreground md:text-lg">
            {t("taglineFooter.quote")}
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <PrimaryDownloadButton />
            <Button
              render={
                <a href={WEB_APP_URL} rel="noopener noreferrer" target="_blank" />
              }
              size="cta-lg"
              variant="outline"
            >
              {t("hero.sendNow")}
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
        <HeroShot finished />
      </div>
    </section>
  );
}
