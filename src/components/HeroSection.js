"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { WEB_APP_URL } from "@/constants/downloads";
import GithubIcon from "@/components/GithubIcon";
import { DownloadSplitButton } from "@/components/DownloadButtons";
import { DesktopApp, PhoneApp } from "@/components/mocks/AppMocks";
import { Button } from "@/components/ui/button";
import { GITHUB_REPO_URL, PRESS_LINKS } from "@/lib/seo";

/** Where the app has been covered. Names are brands and stay untranslated. */
const COVERAGE = [
  { name: "XDA Developers", url: PRESS_LINKS.xda },
  { name: "Korben", url: PRESS_LINKS.korben },
  { name: "Habr", url: PRESS_LINKS.habr },
  { name: "電腦王阿達", url: PRESS_LINKS.kocpc },
  { name: "Neowin", url: PRESS_LINKS.neowin },
  { name: "Softpedia", url: PRESS_LINKS.softpediaMac },
  { name: "LinuxLinks", url: PRESS_LINKS.linuxlinks },
  { name: "DEV Community", url: PRESS_LINKS.devto },
  { name: "Tech Talk", url: PRESS_LINKS.techTalkYoutube },
  { name: "awesome-selfhosted", url: PRESS_LINKS.awesomeSelfhosted },
];

/**
 * One copy of the names. The marquee renders it twice and slides by exactly
 * one copy's width, so the loop is seamless; spacing is padding on each item
 * (not a gap) so both copies measure the same.
 */
function CoverageList({ hidden = false }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-baseline motion-reduce:flex-wrap motion-reduce:gap-y-3"
    >
      {COVERAGE.map((item) => (
        <li className="shrink-0 pr-10 md:pr-12" key={item.name}>
          <a
            className="whitespace-nowrap font-sans text-lg font-semibold tracking-[-0.035em] text-muted-foreground/70 transition-colors hover:text-foreground md:text-xl"
            href={item.url}
            rel="noopener noreferrer"
            tabIndex={hidden ? -1 : undefined}
            target="_blank"
          >
            {item.name}
          </a>
        </li>
      ))}
    </ul>
  );
}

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

  // Sits closer to the header than other sheets, with tight vertical spacing,
  // so the download buttons land above the fold on laptops and tablets. The
  // headline uses the same scale as the section titles.
  return (
    <section className="sheet scroll-mt-28 mt-3! pb-0 pt-[clamp(18px,2vw,28px)]!">
      <div className="grid items-center gap-10 pb-10 md:pb-12 xl:grid-cols-[1.3fr_1fr] xl:gap-10">
        <div className="flex flex-col items-start">
          <a
            className="inline-flex items-center gap-2 bg-muted px-2.5 py-1.5 font-sans text-sm text-secondary-foreground transition-colors hover:bg-secondary"
            href={GITHUB_REPO_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            <GithubIcon className="shrink-0" size={15} />
            {t("common.openSourceAgpl")}
          </a>

          <h1 className="mt-4 max-w-[18ch] text-balance font-heading text-[clamp(36px,10.6vw,52px)] font-medium leading-[1.04] tracking-[-0.04em] md:text-[52px] lg:text-[60px]">
            {t("hero.title")}
          </h1>

          <p className="mt-4 max-w-[46ch] font-sans text-[17px] leading-normal text-muted-foreground md:text-lg">
            {t("hero.description")}
          </p>
          <p className="mt-2.5 font-sans text-[15px] text-muted-foreground/80">
            {t("hero.airdropQuote")}
          </p>

          <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row md:mt-7">
            <DownloadSplitButton />
            <Button
              render={
                <a
                  href={WEB_APP_URL}
                  rel="noopener noreferrer"
                  target="_blank"
                />
              }
              size="cta-lg"
              variant="outline"
            >
              {t("hero.sendNow")}
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[620px] xl:max-w-none">
          <HeroShot progress={progress} />
        </div>
      </div>

      {/* Runs edge to edge inside the sheet, like a ruled footer row. The
          names scroll on a loop, fading out at both edges, and stop while the
          pointer or keyboard focus is on them. */}
      <div className="-mx-[clamp(20px,3.2vw,46px)] flex items-baseline gap-6 border-t border-border py-6 pl-[clamp(20px,3.2vw,46px)] md:gap-10">
        <span className="cap shrink-0 text-muted-foreground/80">
          {t("footer.asSeenIn")}
        </span>
        <div className="group min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_92%,transparent)] motion-reduce:[mask-image:none]">
          <div className="flex w-max animate-[marquee_45s_linear_infinite] group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none">
            <CoverageList />
            <div className="contents motion-reduce:hidden">
              <CoverageList hidden />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
