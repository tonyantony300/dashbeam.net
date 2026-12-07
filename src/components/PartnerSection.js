"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Section, SectionOpener } from "@/components/Section";
import { Button } from "@/components/ui/button";
import { tx } from "@/lib/tx";

const TESTMU_URL = "https://www.lambdatest.com/";
const VERCEL_URL = "https://vercel.com/open-source-program";
const ANTHROPIC_URL = "https://www.anthropic.com/";
const SPONSORS_URL = "https://github.com/sponsors/tonyantony300";

/** Small label set in the top corner of a partner cell. */
function CellLabel({ children }) {
  return (
    <span className="cap flex items-center gap-2.5 text-muted-foreground">
      <span aria-hidden="true" className="marker" />
      {children}
    </span>
  );
}

const CELL =
  "group relative flex flex-col border border-border bg-card p-5 transition-colors hover:border-sheet-line md:p-6";

export default function PartnerSection() {
  const t = useTranslations("partners");

  return (
    <Section id="partners-section">
      <SectionOpener
        deck={tx(
          t,
          "deck",
          "Tools and teams helping keep DashBeam free and open source.",
        )}
        title={t("title")}
      />

      <div className="grid gap-4 lg:grid-cols-12">
        {/* The testing partner gets the large cell: every release is checked
            across platforms on their grid. */}
        <a
          className={`${CELL} min-h-[260px] lg:col-span-7 lg:row-span-2 lg:min-h-[400px]`}
          href={TESTMU_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          <CellLabel>
            {tx(t, "testmuRole", "Cross-platform testing partner")}
          </CellLabel>
          <div className="flex flex-1 items-center justify-center py-10">
            <Image
              alt={t("testmuAlt")}
              className="h-auto w-[min(78%,420px)] dark:hidden"
              height={82}
              src="/assets/sponsors/testmu-dark.svg"
              width={260}
            />
            <Image
              alt=""
              className="hidden h-auto w-[min(78%,420px)] dark:block"
              height={82}
              src="/assets/sponsors/testmu-light.svg"
              width={260}
            />
          </div>
          <ArrowUpRight
            aria-hidden="true"
            className="absolute right-5 top-5 size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:right-6 md:top-6"
          />
        </a>

        <a
          className={`${CELL} min-h-[190px] lg:col-span-5`}
          href={VERCEL_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          <CellLabel>{tx(t, "developmentRole", "Development partner")}</CellLabel>
          <div className="flex flex-1 items-center justify-center py-8">
            <Image
              alt={tx(t, "vercelAlt", "Vercel OSS Program")}
              className="h-auto w-[min(80%,300px)] dark:invert"
              height={24}
              src="/assets/sponsors/vercel-oss.svg"
              width={240}
            />
          </div>
          <ArrowUpRight
            aria-hidden="true"
            className="absolute right-5 top-5 size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:right-6 md:top-6"
          />
        </a>

        <a
          className={`${CELL} min-h-[190px] lg:col-span-5`}
          href={ANTHROPIC_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          <CellLabel>{tx(t, "developmentRole", "Development partner")}</CellLabel>
          {/* TODO(revamp-3.0): swap this typeset placeholder for the official
              Anthropic / Claude logo file once it's added to
              public/assets/sponsors. */}
          <div className="flex flex-1 flex-col items-center justify-center gap-1.5 py-8 text-center">
            <span className="font-sans text-[28px] font-semibold tracking-[-0.03em] md:text-[32px]">
              Anthropic
            </span>
            <span className="font-sans text-sm text-muted-foreground">
              {tx(t, "anthropicProgram", "Claude for Open Source")}
            </span>
          </div>
          <ArrowUpRight
            aria-hidden="true"
            className="absolute right-5 top-5 size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:right-6 md:top-6"
          />
        </a>
      </div>

      <div className="mt-4 grid gap-4 border border-border bg-muted p-5 md:grid-cols-[1fr_auto] md:items-center md:p-6">
        <div>
          <h3 className="font-sans text-lg font-medium tracking-[-0.02em]">
            {t("ctaTitle")}
          </h3>
          <p className="mt-1.5 max-w-[60ch] font-sans text-[15px] leading-relaxed text-muted-foreground">
            {t("ctaDescription")}
          </p>
        </div>
        <Button
          className="justify-self-start"
          render={
            <a href={SPONSORS_URL} rel="noopener noreferrer" target="_blank" />
          }
          size="cta"
        >
          {t("ctaButton")}
          <ArrowUpRight aria-hidden="true" />
        </Button>
      </div>
    </Section>
  );
}
