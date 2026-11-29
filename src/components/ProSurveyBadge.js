"use client";

import { Sparkle } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { proSurveyUrl, SHOW_PRO_SURVEY } from "@/constants/proSurvey";

/**
 * Announcement pill above the landing hero headline, linking to the DashBeam
 * Pro survey. Turned off with SHOW_PRO_SURVEY.
 */
export default function ProSurveyBadge({ className = "" }) {
  const t = useTranslations("proSurvey");

  if (!SHOW_PRO_SURVEY) return null;

  return (
    <Badge
      // The visible text is shortened on narrow layouts, so the link's
      // accessible name always carries the full message.
      aria-label={t("badgeLabel")}
      className={`group h-auto max-w-full gap-2 whitespace-normal rounded-full border-brand-brown/45 bg-brand-tan/60 px-3.5 py-1.5 text-left font-sans text-[13px] font-medium leading-snug text-brand-brown backdrop-blur-md transition-colors sm:h-auto sm:text-[13px] md:text-sm [button&,a&]:hover:bg-brand-tan/85 dark:bg-brand-brown/15 dark:[button&,a&]:hover:bg-brand-brown/25 ${className}`}
      render={
        <a
          href={proSurveyUrl("hero")}
          rel="noopener noreferrer"
          target="_blank"
        />
      }
    >
      <Sparkle aria-hidden="true" className="size-3.5" weight="fill" />
      {/* Short text where the full line would wrap: phones, and the narrow
          text column beside the demo between lg and xl. */}
      <span className="sm:hidden lg:inline xl:hidden">{t("badgeShort")}</span>
      <span className="hidden sm:inline lg:hidden xl:inline">{t("badge")}</span>
      <span
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
      >
        →
      </span>
    </Badge>
  );
}
