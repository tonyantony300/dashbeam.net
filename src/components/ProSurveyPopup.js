"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, X } from "lucide-react";
import { proSurveyUrl, SHOW_PRO_SURVEY } from "@/constants/proSurvey";
import { Button } from "@/components/ui/button";
import { tx } from "@/lib/tx";

const STORAGE_KEY = "dashbeam:pro-survey-popup-closed-at";
const QUIET_PERIOD_MS = 14 * 24 * 60 * 60 * 1000;

function closedRecently() {
  try {
    const at = Number(window.localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(at) && Date.now() - at < QUIET_PERIOD_MS;
  } catch {
    return false;
  }
}

function markClosed() {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Storage blocked (private mode, etc.): it may show again next visit,
    // which is acceptable.
  }
}

/**
 * Asks about the planned paid version once someone has read to the end of the
 * page: it slides into the bottom-right corner when the footer comes into
 * view. It never takes focus, closes on one click or Esc, and stays away for
 * 14 days after it is closed or the survey is opened. It holds back while the
 * post-download thank-you card has that corner.
 */
export default function ProSurveyPopup() {
  const t = useTranslations("proSurvey");
  const tn = useTranslations("donationNudge");
  const [open, setOpen] = useState(false);

  const close = useCallback(() => {
    markClosed();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!SHOW_PRO_SURVEY || closedRecently()) return undefined;
    const footer = document.querySelector("footer");
    if (!footer) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        if (document.getElementById("donation-nudge-title")) return;
        observer.disconnect();
        setOpen(true);
      },
      { threshold: 0.15 },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    function onKey(event) {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  return (
    <aside
      aria-labelledby="pro-survey-popup-title"
      className="fixed inset-x-4 bottom-4 z-50 animate-[nudge-in_300ms_ease-out] motion-reduce:animate-none sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[360px]"
    >
      <div className="relative border border-sheet-line bg-card p-5 font-sans text-card-foreground shadow-card-lift">
        <button
          aria-label={tn("close")}
          className="absolute right-2.5 top-2.5 grid size-8 place-items-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          onClick={close}
          type="button"
        >
          <X aria-hidden="true" className="size-4" />
        </button>

        <p className="cap flex items-center gap-2.5 pr-8 text-muted-foreground">
          <span aria-hidden="true" className="marker" />
          {tx(t, "popupEyebrow", "Planned")}
        </p>
        <p
          className="mt-3 pr-6 text-lg font-medium leading-snug tracking-[-0.02em]"
          id="pro-survey-popup-title"
        >
          {tx(t, "popupTitle", "A paid version of DashBeam is planned")}
        </p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
          {tx(
            t,
            "popupBody",
            "Help us understand what you need. DashBeam itself stays free and open source.",
          )}
        </p>

        <Button
          aria-label={t("calloutCtaLabel")}
          className="mt-4 w-full"
          onClick={close}
          render={
            <a href={proSurveyUrl("popup")} rel="noopener noreferrer" target="_blank" />
          }
          size="cta"
        >
          {t("calloutCta")}
          <ArrowUpRight aria-hidden="true" />
        </Button>
      </div>
    </aside>
  );
}
