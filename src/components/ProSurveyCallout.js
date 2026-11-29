"use client";

import { Sparkle } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { proSurveyUrl, SHOW_PRO_SURVEY } from "@/constants/proSurvey";

/**
 * Compact DashBeam Pro survey card that sits under the Downloads page's
 * download buttons. Its button is an outline control so it never competes
 * with the solid download CTAs. Turned off with SHOW_PRO_SURVEY.
 */
export default function ProSurveyCallout({ className = "" }) {
  const t = useTranslations("proSurvey");

  if (!SHOW_PRO_SURVEY) return null;

  return (
    <Card
      className={`flex-col gap-4 border-brand-brown/30 bg-card/85 p-4 font-sans backdrop-blur-md sm:p-5 md:flex-row md:items-center md:gap-6 ${className}`}
      render={<aside aria-labelledby="pro-survey-title" />}
    >
      <div className="min-w-0 flex-1">
        <h2
          className="flex items-center gap-2 text-base font-semibold tracking-[-0.01em] text-foreground"
          id="pro-survey-title"
        >
          <Sparkle
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-brown"
            weight="fill"
          />
          {t("calloutTitle")}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {t("calloutBody")}
        </p>
      </div>

      <Button
        aria-label={t("calloutCtaLabel")}
        className="group w-full shrink-0 font-semibold sm:w-auto md:self-center"
        render={
          <a
            href={proSurveyUrl("downloads")}
            rel="noopener noreferrer"
            target="_blank"
          />
        }
        size="lg"
        variant="outline"
      >
        {t("calloutCta")}
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
        >
          →
        </span>
      </Button>
    </Card>
  );
}
