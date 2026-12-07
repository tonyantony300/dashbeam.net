"use client";

import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { proSurveyUrl, SHOW_PRO_SURVEY } from "@/constants/proSurvey";
import { cn } from "@/lib/utils";
import { tx } from "@/lib/tx";

/**
 * Compact DashBeam Pro survey cell that sits under the Downloads page's
 * download buttons. Its button is an outline control so it never competes
 * with the solid download CTA. Turned off with SHOW_PRO_SURVEY.
 */
export default function ProSurveyCallout({ className = "" }) {
  const t = useTranslations("proSurvey");

  if (!SHOW_PRO_SURVEY) return null;

  return (
    <aside
      aria-labelledby="pro-survey-title"
      className={cn(
        "flex flex-col items-start gap-4 border border-border bg-card p-5 font-sans",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="cap flex items-center gap-2.5 text-muted-foreground">
          <span aria-hidden="true" className="marker" />
          {tx(t, "popupEyebrow", "Planned")}
        </p>
        <h2
          className="mt-3 text-lg font-medium leading-snug tracking-[-0.02em] text-foreground"
          id="pro-survey-title"
        >
          {t("calloutTitle")}
        </h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
          {t("calloutBody")}
        </p>
      </div>

      <Button
        aria-label={t("calloutCtaLabel")}
        className="w-full sm:w-auto"
        render={
          <a
            href={proSurveyUrl("downloads")}
            rel="noopener noreferrer"
            target="_blank"
          />
        }
        size="cta"
        variant="outline"
      >
        {t("calloutCta")}
        <ArrowUpRight aria-hidden="true" />
      </Button>
    </aside>
  );
}
