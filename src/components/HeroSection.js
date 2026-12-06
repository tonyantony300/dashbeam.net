"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { WEB_APP_URL } from "@/constants/downloads";
import GithubIcon from "@/components/GithubIcon";
import ProSurveyBadge from "@/components/ProSurveyBadge";
import { DownloadSplitButton } from "@/components/DownloadButtons";
import { DesktopApp, PhoneApp } from "@/components/mocks/AppMocks";
import { Button } from "@/components/ui/button";
import { GITHUB_REPO_URL, PRESS_LINKS } from "@/lib/seo";
import { tx } from "@/lib/tx";

/**
 * Where the app has been covered, in three groups so each label stays true:
 * written coverage, a YouTube review, and a curated list it was accepted into.
 * Names are brands and stay untranslated.
 */
const COVERAGE_GROUPS = [
  {
    key: "press",
    labelKey: "footer.asSeenIn",
    fallback: "As seen in",
    items: [
      { name: "XDA Developers", url: PRESS_LINKS.xda },
      { name: "Korben", url: PRESS_LINKS.korben },
      { name: "Habr", url: PRESS_LINKS.habr },
      { name: "電腦王阿達", url: PRESS_LINKS.kocpc },
      { name: "Neowin", url: PRESS_LINKS.neowin },
      { name: "Softpedia", url: PRESS_LINKS.softpediaMac },
      { name: "LinuxLinks", url: PRESS_LINKS.linuxlinks },
      { name: "DEV Community", url: PRESS_LINKS.devto },
    ],
  },
  {
    key: "youtube",
    labelKey: "hero.coverage.youtube",
    fallback: "On YouTube",
    items: [{ name: "Tech Talk", url: PRESS_LINKS.techTalkYoutube }],
  },
  {
    key: "lists",
    labelKey: "hero.coverage.listedIn",
    fallback: "Listed in",
    items: [{ name: "awesome-selfhosted", url: PRESS_LINKS.awesomeSelfhosted }],
  },
];

const TRANSFER_MS = 4200;
const TRANSFER_DELAY_MS = 600;

/**
 * Plays one transfer when the hero mounts: 0 to 100% with an ease-in-out, then
 * holds on the finished state. With reduced motion it starts finished.
 */
function useTransferProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame = requestAnimationFrame(() => setProgress(1));
      return () => cancelAnimationFrame(frame);
    }
    const start = performance.now() + TRANSFER_DELAY_MS;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / TRANSFER_MS));
      setProgress(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return progress;
}

/** The product shot: the desktop app sending, the phone receiving. */
export function HeroShot({ progress = 1, finished = false }) {
  return (
    <div className="relative aspect-[1.12] text-[clamp(10px,1.05vw,14px)]">
      <DesktopApp
        className="absolute left-0 top-[6%] w-[76%]"
        mode={finished ? "receive" : "send"}
        progress={progress}
      />
      <PhoneApp
        className="absolute bottom-0 right-0 w-[31%] text-[clamp(8px,0.8vw,11.5px)]"
        mode={finished ? "sent" : "receive"}
        progress={progress}
      />
    </div>
  );
}

export default function HeroSection() {
  const t = useTranslations();
  const progress = useTransferProgress();

  return (
    <section className="sheet scroll-mt-28 pb-0">
      <div className="grid items-center gap-12 pb-10 pt-4 md:pb-14 md:pt-10 lg:grid-cols-2 lg:gap-10 lg:pt-14">
        <div className="flex flex-col items-start">
          <ProSurveyBadge className="mb-4" />

          <a
            className="inline-flex items-center gap-2 bg-muted px-2.5 py-1.5 font-sans text-sm text-secondary-foreground transition-colors hover:bg-secondary"
            href={GITHUB_REPO_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            <GithubIcon className="shrink-0" size={15} />
            {t("common.openSourceAgpl")}
          </a>

          <h1 className="mt-6 max-w-[15ch] text-balance font-heading text-[42px] font-medium leading-[1.02] tracking-[-0.042em] md:mt-7 md:text-[64px] xl:text-[76px]">
            {t("hero.title")}
          </h1>

          <p className="mt-6 max-w-[46ch] font-sans text-[17px] leading-normal text-muted-foreground md:text-xl">
            {t("hero.description")}
          </p>
          <p className="mt-2.5 font-sans text-[15px] text-muted-foreground/80">
            {t("hero.airdropQuote")}
          </p>

          <div className="mt-8 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row md:mt-9">
            <DownloadSplitButton />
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

        <HeroShot progress={progress} />
      </div>

      {/* Runs edge to edge inside the sheet, like a ruled footer row. */}
      <div className="-mx-[clamp(20px,3.2vw,46px)] flex flex-wrap items-baseline gap-x-12 gap-y-5 border-t border-border px-[clamp(20px,3.2vw,46px)] py-6">
        {COVERAGE_GROUPS.map((group) => (
          <div className="flex flex-wrap items-baseline gap-x-7 gap-y-3" key={group.key}>
            <span className="cap text-muted-foreground/80">
              {tx(t, group.labelKey, group.fallback)}
            </span>
            {group.items.map((item) => (
              <a
                className="font-sans text-lg font-semibold tracking-[-0.035em] text-muted-foreground/70 transition-colors hover:text-foreground md:text-xl"
                href={item.url}
                key={item.name}
                rel="noopener noreferrer"
                target="_blank"
              >
                {item.name}
              </a>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
