"use client";

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { WEB_APP_URL } from "@/constants/downloads";
import GithubIcon from "@/components/GithubIcon";
import HeroGlobe from "@/components/HeroGlobe";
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

/**
 * The product shot: the desktop app sending, the phone receiving. Used by the
 * final CTA and the compare pages (the home hero shows the globe). The mocks
 * are sized in em, so their type scales with the shot's own width (cqw), not
 * the viewport's: the desktop window then always fits inside the box instead
 * of spilling into whatever sits below it.
 */
export function HeroShot({ progress = 1, finished = false }) {
  return (
    <div className="@container relative aspect-[1.12]">
      <DesktopApp
        className="absolute left-0 top-[6%] w-[76%] text-[2.6cqw]"
        mode={finished ? "receive" : "send"}
        progress={progress}
      />
      <PhoneApp
        className="absolute bottom-0 right-0 w-[31%] text-[2cqw]"
        mode={finished ? "sent" : "receive"}
        progress={progress}
      />
    </div>
  );
}

export default function HeroSection() {
  const t = useTranslations();

  // Sits the usual sheet gap below the header, like every other sheet. Phones
  // get tight vertical spacing inside so the download buttons land above the
  // fold; from tablets up it takes the normal sheet padding, since a
  // three-line 52-60px headline in a cramped box reads smaller than the
  // section titles that share its size.
  return (
    <section className="sheet scroll-mt-28 pb-0 pt-[clamp(18px,2vw,28px)]! md:pt-[clamp(20px,3.2vw,46px)]!">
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

          <h1 className="mt-4 max-w-[18ch] text-balance font-heading text-[clamp(36px,10.6vw,52px)] font-medium leading-[1.04] tracking-[-0.04em] md:mt-6 md:text-[52px] md:leading-[1.06] lg:text-[60px]">
            {t("hero.title")}
          </h1>

          {/* Phones keep the copy tight; from tablets up the large headline
              needs more air under it, or the block reads as one mass. */}
          <p className="mt-4 max-w-[46ch] font-sans text-[17px] leading-normal text-muted-foreground md:mt-6 md:text-lg lg:mt-8">
            {t("hero.description")}
          </p>
          <p className="mt-2.5 font-sans text-[15px] text-muted-foreground/80 md:mt-3.5">
            {t("hero.airdropQuote")}
          </p>

          <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row md:mt-8 lg:mt-9">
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
          <HeroGlobe />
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
