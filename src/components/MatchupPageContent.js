"use client";

import { useFormatter, useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import PageHero from "@/components/PageHero";
import { Section, SectionOpener } from "@/components/Section";
import { Button } from "@/components/ui/button";
import ComparisonMatrix, { STATUS, status, text } from "@/components/ComparisonMatrix";
import {
  DeepDiveIndex,
  FaqList,
  PageShell,
  WhenGrid,
  WhenList,
} from "@/components/ComparePageContent";
import { WEB_APP_URL } from "@/constants/downloads";

/**
 * Blip vs LocalSend, with DashBeam as the third column. The two rivals come
 * first because that is the question the visitor typed; DashBeam's column is
 * highlighted as "the third option", not the headline.
 *
 * Facts match the compare hub table (src/lib/compareHubTable.js) so the site
 * never says two different things about the same product. Change both together.
 */
export default function BlipVsLocalsendContent({ checked }) {
  const t = useTranslations("comparePage.blipVsLocalsend");
  const s = useTranslations("comparePage.shared");
  const hub = useTranslations("comparePage.hub");
  const format = useFormatter();

  const yes = (detail) =>
    status(STATUS.yes, hub("yes"), { compact: true, detail: detail ?? null });
  const no = (detail) =>
    status(STATUS.no, hub("no"), { compact: true, detail: detail ?? null });

  const columns = [s("blip"), s("localsend"), s("altsendme")];
  const rows = [
    {
      feature: t("rows.reach"),
      values: [
        yes(t("blip.reach")),
        status(STATUS.lanOnly, hub("lanOnly"), { compact: true, detail: t("localsend.reach") }),
        yes(t("us.reach")),
      ],
    },
    {
      feature: t("rows.openSource"),
      values: [no(t("blip.openSource")), yes(t("localsend.openSource")), yes(t("us.openSource"))],
    },
    {
      feature: t("rows.account"),
      values: [no(t("blip.account")), yes(t("localsend.account")), yes(t("us.account"))],
    },
    {
      feature: t("rows.resume"),
      values: [yes(), no(t("localsend.resume")), yes()],
    },
    {
      feature: t("rows.size"),
      values: [yes(), yes(), yes()],
    },
    {
      feature: t("rows.folders"),
      values: [yes(), yes(), yes()],
    },
    {
      feature: t("rows.nearby"),
      values: [no(), yes(), yes()],
    },
    {
      feature: t("rows.platforms"),
      values: [
        text(t("blip.platforms")),
        text(t("localsend.platforms")),
        text(t("us.platforms")),
      ],
    },
    {
      feature: t("rows.catch"),
      highlighted: true,
      values: [text(t("blip.catch")), text(t("localsend.catch")), text(t("us.catch"))],
    },
  ];

  const faqs = Array.from({ length: 5 }, (_, i) => ({
    q: t(`faq${i + 1}q`),
    a: t(`faq${i + 1}a`),
  }));

  const related = [
    {
      href: "/compare/blip",
      name: s("blip"),
      title: hub("blipCardTitle"),
      desc: hub("blipCardDesc"),
    },
    {
      href: "/compare/localsend",
      name: s("localsend"),
      title: hub("localsendCardTitle"),
      desc: hub("localsendCardDesc"),
    },
    {
      href: "/compare",
      name: t("hubName"),
      title: t("hubTitle"),
      desc: t("hubDesc"),
    },
  ];

  const checkedDate = format.dateTime(new Date(`${checked}T00:00:00Z`), {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  return (
    <PageShell>
      <PageHero
        backHref="/compare"
        backLabel={s("backToCompare")}
        eyebrow={t("eyebrow")}
        lead={t("lead")}
        title={t("title")}
      />

      <Section>
        <SectionOpener deck={t("verdict")} title={t("verdictTitle")} />
      </Section>

      <Section>
        <SectionOpener title={t("tableTitle")} />
        <ComparisonMatrix columns={columns} highlightColumnIndex={2} rows={rows} />
        <p className="mt-4 flex max-w-[80ch] gap-2.5 font-sans text-[13px] leading-relaxed text-muted-foreground md:text-sm">
          <span aria-hidden="true" className="marker mt-[0.5em]" />
          <span>{t("checkedNote", { date: checkedDate })}</span>
        </p>
      </Section>

      <Section>
        <SectionOpener title={t("whenTitle")} />
        <WhenGrid>
          <WhenList
            items={[t("whenBlip1"), t("whenBlip2"), t("whenBlip3")]}
            title={t("whenBlipTitle")}
          />
          <WhenList
            items={[t("whenLocalsend1"), t("whenLocalsend2"), t("whenLocalsend3")]}
            title={t("whenLocalsendTitle")}
          />
        </WhenGrid>
      </Section>

      <Section>
        <div className="grid gap-10 py-2 md:py-6 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <h2 className="max-w-[18ch] text-balance font-heading text-[36px] font-medium leading-[1.04] tracking-[-0.04em] md:text-[52px]">
              {t("thirdTitle")}
            </h2>
            <p className="mt-5 max-w-[52ch] font-sans text-[17px] leading-normal text-muted-foreground md:text-lg">
              {t("thirdDeck")}
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              <Button
                render={<a href={WEB_APP_URL} rel="noopener noreferrer" target="_blank" />}
                size="cta-lg"
              >
                {t("ctaWeb")}
                <ArrowUpRight aria-hidden="true" />
              </Button>
              <Button render={<Link href="/downloads" />} size="cta-lg" variant="outline">
                {s("downloadCta")}
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </div>
          <WhenList
            highlighted
            items={[t("whenUs1"), t("whenUs2"), t("whenUs3")]}
            title={t("whenUsTitle")}
          />
        </div>
      </Section>

      <Section>
        <SectionOpener title={t("faqTitle")} />
        <FaqList items={faqs} />
      </Section>

      <Section>
        <SectionOpener title={t("relatedTitle")} />
        <DeepDiveIndex items={related} />
      </Section>
    </PageShell>
  );
}
