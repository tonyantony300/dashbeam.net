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
const NEON_URL = "https://neon.com/";
const CODEX_URL = "https://developers.openai.com/community/codex-for-oss";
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

function PartnerCell({ href, label, className, children }) {
  return (
    <a
      className={`${CELL} ${className}`}
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      <CellLabel>{label}</CellLabel>
      <div className="flex flex-1 flex-col items-center justify-center gap-1.5 py-6 text-center md:py-8">
        {children}
      </div>
      <ArrowUpRight
        aria-hidden="true"
        className="absolute right-5 top-5 size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:right-6 md:top-6"
      />
    </a>
  );
}

/** Logo with dark-text (light theme) and light-text (dark theme) files. */
function ThemedLogo({ name, alt, width, height, className }) {
  return (
    <>
      <Image
        alt={alt}
        className={`h-auto dark:hidden ${className}`}
        height={height}
        src={`/assets/sponsors/${name}-dark.svg`}
        width={width}
      />
      <Image
        alt=""
        className={`hidden h-auto dark:block ${className}`}
        height={height}
        src={`/assets/sponsors/${name}-light.svg`}
        width={width}
      />
    </>
  );
}

/** Wordmark set in type, for programs without a published badge. */
function TypesetLogo({ name, program }) {
  return (
    <>
      <span className="font-sans text-[24px] font-semibold tracking-[-0.03em] md:text-[26px]">
        {name}
      </span>
      <span className="font-sans text-sm text-muted-foreground">{program}</span>
    </>
  );
}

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

      {/* Two tiers: lead partners (testing, sponsor) share equal large cells;
          program partners sit below in equal smaller cells. One column on
          phones, lead tier first. */}
      <div className="grid gap-4 md:grid-cols-2">
        <PartnerCell
          className="min-h-[220px] md:min-h-[320px]"
          href={TESTMU_URL}
          label={tx(t, "testmuRole", "Cross-platform testing partner")}
        >
          <ThemedLogo
            alt={t("testmuAlt")}
            className="w-[min(78%,340px)]"
            height={82}
            name="testmu"
            width={260}
          />
        </PartnerCell>

        <PartnerCell
          className="min-h-[220px] md:min-h-[320px]"
          href={NEON_URL}
          label={tx(t, "neonRole", "Open source partner")}
        >
          <ThemedLogo
            alt={tx(t, "neonAlt", "Neon")}
            className="w-[min(58%,250px)]"
            height={64}
            name="neon"
            width={157}
          />
        </PartnerCell>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <PartnerCell
          className="min-h-[150px] md:min-h-[180px]"
          href={VERCEL_URL}
          label={tx(t, "developmentRole", "Development partner")}
        >
          <Image
            alt={tx(t, "vercelAlt", "Vercel OSS Program")}
            className="h-auto w-[min(85%,250px)] dark:invert"
            height={24}
            src="/assets/sponsors/vercel-oss.svg"
            width={240}
          />
        </PartnerCell>

        {/* TODO(revamp-3.0): swap this typeset placeholder for the official
            Anthropic / Claude logo file once it's added to
            public/assets/sponsors. */}
        <PartnerCell
          className="min-h-[150px] md:min-h-[180px]"
          href={ANTHROPIC_URL}
          label={tx(t, "developmentRole", "Development partner")}
        >
          <TypesetLogo
            name="Anthropic"
            program={tx(t, "anthropicProgram", "Claude for Open Source")}
          />
        </PartnerCell>

        {/* OpenAI publishes no badge for this program, so it is typeset like
            the Anthropic cell. */}
        <PartnerCell
          className="min-h-[150px] md:min-h-[180px]"
          href={CODEX_URL}
          label={tx(t, "developmentRole", "Development partner")}
        >
          <TypesetLogo
            name="OpenAI"
            program={tx(t, "codexProgram", "Codex for Open Source")}
          />
        </PartnerCell>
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
