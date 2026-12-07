"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import BuyMeACoffeeIcon from "@/components/BuyMeACoffeeIcon";
import GithubIcon from "@/components/GithubIcon";
import KofiIcon from "@/components/KofiIcon";
import { CropMarks } from "@/components/AnySizeSection";
import { Section } from "@/components/Section";
import { DONATE_LINKS } from "@/constants/downloads";
import { Button } from "@/components/ui/button";

const TIP =
  "inline-flex h-12 items-center justify-center gap-2.5 px-5 font-sans text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** The support sheet at the foot of the Downloads page. */
export default function DonateCard({ className = "" }) {
  const t = useTranslations("downloadsPage");

  return (
    <Section className={className} id="support">
      <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-stretch md:gap-10">
        <div className="min-w-0">
          <p className="cap flex items-center gap-2.5 text-muted-foreground">
            <span aria-hidden="true" className="marker" />
            {t("donate.badge")}
          </p>
          <h2 className="mt-5 max-w-[18ch] text-balance font-heading text-[34px] font-medium leading-[1.06] tracking-[-0.04em] md:text-[48px]">
            {t("donate.title")}
          </h2>
          <p className="mt-4 max-w-[58ch] font-sans text-[17px] leading-relaxed text-muted-foreground">
            {t("donate.description")}
          </p>
          <p className="mt-3 font-sans text-[17px] font-medium text-foreground">
            {t("donate.keepsAlive")}
          </p>

          <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {/* Ko-fi's coral sits on the icon rather than the button: text on
                that coral doesn't pass contrast. */}
            <a
              className={`${TIP} border border-sheet-line bg-card text-foreground hover:border-muted-foreground`}
              href={DONATE_LINKS.kofi}
              rel="noopener noreferrer"
              target="_blank"
            >
              <KofiIcon className="shrink-0" size={20} />
              Ko-fi
              <ArrowUpRight aria-hidden="true" className="size-4 opacity-60" />
            </a>
            {/* Buy Me a Coffee keeps its own yellow, as in the survey popup. */}
            <a
              className={`${TIP} bg-[#ffdd00] text-[#0a0a0a] hover:bg-[#ffd000]`}
              href={DONATE_LINKS.buyMeACoffee}
              rel="noopener noreferrer"
              target="_blank"
            >
              <BuyMeACoffeeIcon className="shrink-0" size={18} />
              {t("donate.buyMeACoffee")}
              <ArrowUpRight aria-hidden="true" className="size-4 opacity-60" />
            </a>
            <Button
              render={
                <a
                  href={DONATE_LINKS.githubSponsors}
                  rel="noopener noreferrer"
                  target="_blank"
                />
              }
              size="cta"
            >
              <GithubIcon className="shrink-0" size={16} />
              {t("donate.githubSponsors")}
              <ArrowUpRight aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="relative aspect-square w-full max-w-[320px] overflow-hidden border border-border md:aspect-auto md:min-h-[280px] md:w-[280px] md:max-w-none lg:w-[340px]">
          {/* Line art on paper: it fills the frame like a photograph, and is
              inverted in dark mode rather than glaring as a light block. */}
          <Image
            alt=""
            aria-hidden="true"
            className="object-cover dark:invert"
            fill
            sizes="(min-width: 1024px) 340px, (min-width: 768px) 280px, 320px"
            src="/assets/sponsors/donate.webp"
          />
          <CropMarks />
        </div>
      </div>
    </Section>
  );
}
