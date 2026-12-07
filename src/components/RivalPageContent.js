"use client";

import { useFormatter, useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import PageHero from "@/components/PageHero";
import { HeroShot } from "@/components/HeroSection";
import { Section, SectionOpener } from "@/components/Section";
import { Button } from "@/components/ui/button";
import ComparisonMatrix, { status, text } from "@/components/ComparisonMatrix";
import {
  DeepDiveIndex,
  FaqList,
  PageShell,
  WhenGrid,
  WhenList,
} from "@/components/ComparePageContent";
import { WEB_APP_URL } from "@/constants/downloads";

/**
 * A row cell: a status marker, its word and the text when the data gives a
 * status, else plain text. The visible text goes in `detail`; `label` is the
 * short status word ("Yes", "Partial") printed beside the marker.
 */
function cell(statusKey, value, statusWord) {
  return statusKey
    ? status(statusKey, statusWord(statusKey), { compact: true, detail: value })
    : text(value);
}

/**
 * Template for every data-driven "DashBeam vs <rival>" page. The structure
 * (which rows, which markers, how many FAQs, what to cross-link) comes from
 * the entry in src/content/rivals.js; the words from `rivals.<slug>` and
 * `rivals.shared`.
 *
 * Order follows the question a visitor arrives with: what's the difference
 * (table), which should I use (two honest lists, the rival's column first),
 * then try it, then the leftover questions. The "try it" sheet is set like the
 * landing page's closing sheet, but keeps its own rival-page copy, so the page
 * doesn't also end on <FinalCta /> and the footer keeps its headline.
 */
export default function RivalPageContent({ slug, rows, faqs, related, checked }) {
  const t = useTranslations(`rivals.${slug}`);
  const r = useTranslations("rivals");
  const shared = useTranslations("rivals.shared");
  const hub = useTranslations("comparePage.hub");
  const format = useFormatter();
  // "yes" | "no" | "partial": the same words the hub table uses.
  const statusWord = (key) => hub(key);

  const columns = [shared("us.name"), t("name")];
  const tableRows = rows.map((row) => ({
    feature: shared(`rows.${row.key}`),
    values: [
      cell(row.us, shared(`us.${row.key}`), statusWord),
      cell(row.them, t(`them.${row.key}`), statusWord),
    ],
  }));

  const relatedItems = related.map((other) => ({
    href: `/compare/${other}`,
    name: r(`${other}.name`),
    title: r(`${other}.title`),
    desc: r(`${other}.cardDesc`),
  }));

  const checkedDate = format.dateTime(new Date(`${checked}T00:00:00Z`), {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  return (
    <PageShell>
      <PageHero
        backHref="/compare"
        backLabel={shared("backToCompare")}
        eyebrow={shared("eyebrow", { name: t("name") })}
        lead={t("lead")}
        title={t("title")}
      />

      <Section>
        <SectionOpener title={t("tableTitle")} />
        <ComparisonMatrix columns={columns} rows={tableRows} />
        <p className="mt-4 flex max-w-[80ch] gap-2.5 font-sans text-[13px] leading-relaxed text-muted-foreground md:text-sm">
          <span aria-hidden="true" className="marker mt-[0.5em]" />
          <span>{shared("checkedNote", { date: checkedDate, name: t("name") })}</span>
        </p>
      </Section>

      <Section>
        <SectionOpener title={t("whenTitle")} />
        <WhenGrid>
          <WhenList
            items={[t("whenThem1"), t("whenThem2"), t("whenThem3")]}
            title={shared("whenThemTitle", { name: t("name") })}
          />
          <WhenList
            highlighted
            items={[t("whenUs1"), t("whenUs2"), t("whenUs3")]}
            title={shared("whenUsTitle")}
          />
        </WhenGrid>
      </Section>

      <Section>
        <div className="grid items-center gap-10 py-2 md:py-6 lg:grid-cols-2">
          <div>
            <h2 className="max-w-[16ch] text-balance font-heading text-[36px] font-medium leading-[1.04] tracking-[-0.04em] md:text-[52px] lg:text-[60px]">
              {shared("ctaTitle")}
            </h2>
            <p className="mt-5 max-w-[44ch] font-sans text-[17px] leading-normal text-muted-foreground md:text-lg">
              {shared("ctaDeck")}
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              <Button
                render={
                  <a href={WEB_APP_URL} rel="noopener noreferrer" target="_blank" />
                }
                size="cta-lg"
              >
                {shared("ctaWeb")}
                <ArrowUpRight aria-hidden="true" />
              </Button>
              <Button
                render={<Link href="/downloads" />}
                size="cta-lg"
                variant="outline"
              >
                {shared("ctaDownload")}
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </div>
          <HeroShot finished />
        </div>
      </Section>

      <Section>
        <SectionOpener title={t("faqTitle")} />
        <FaqList items={faqs} />
      </Section>

      {relatedItems.length > 0 ? (
        <Section>
          <SectionOpener title={shared("relatedTitle")} />
          <DeepDiveIndex items={relatedItems} />
        </Section>
      ) : null}
    </PageShell>
  );
}
