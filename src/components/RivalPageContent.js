"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import PageHero from "@/components/PageHero";
import { Section, SectionOpener } from "@/components/Section";
import { Button } from "@/components/ui/button";
import ComparisonMatrix, { status, text } from "@/components/ComparisonMatrix";
import {
  DeepDiveIndex,
  FaqList,
  PageShell,
  WhenList,
} from "@/components/ComparePageContent";
import { WEB_APP_URL } from "@/constants/downloads";

/**
 * A row cell: icon + text when the data gives a status, else plain text.
 * ComparisonMatrix only draws the icon in compact mode, with the visible text
 * as `detail`; `label` is the short status word screen readers hear first.
 */
function cell(statusKey, value, statusWord) {
  return statusKey
    ? status(statusKey, statusWord(statusKey), { compact: true, detail: value })
    : text(value);
}

/**
 * Template for every data-driven "DashBeam vs <rival>" page. The structure —
 * which rows, which icons, how many FAQs, what to cross-link — comes from the
 * entry in src/content/rivals.js; the words from `rivals.<slug>` and
 * `rivals.shared`.
 *
 * Order follows the question a visitor arrives with: what's the difference
 * (table), which should I use (two honest lists — the rival's column first),
 * then try it, then the leftover questions.
 */
export default function RivalPageContent({ slug, rows, faqs, related, checked }) {
  const t = useTranslations(`rivals.${slug}`);
  const r = useTranslations("rivals");
  const shared = useTranslations("rivals.shared");
  const hub = useTranslations("comparePage.hub");
  const format = useFormatter();
  // "yes" | "no" | "partial" — the same words the hub table uses.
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
        tone="inverse"
      />

      <Section>
        <SectionOpener
          eyebrow={shared("eyebrowTable")}
          title={t("tableTitle")}
        />
        <ComparisonMatrix columns={columns} rows={tableRows} />
        <p className="mt-4 font-sans text-xs leading-relaxed text-muted-foreground md:text-sm">
          {shared("checkedNote", { date: checkedDate, name: t("name") })}
        </p>
      </Section>

      <Section>
        <SectionOpener eyebrow={shared("eyebrowWhen")} title={t("whenTitle")} />
        <div className="grid gap-4 md:grid-cols-2">
          <WhenList
            items={[t("whenThem1"), t("whenThem2"), t("whenThem3")]}
            title={shared("whenThemTitle", { name: t("name") })}
          />
          <WhenList
            highlighted
            items={[t("whenUs1"), t("whenUs2"), t("whenUs3")]}
            title={shared("whenUsTitle")}
          />
        </div>
      </Section>

      <Section>
        <SectionOpener
          deck={shared("ctaDeck")}
          eyebrow={shared("ctaEyebrow")}
          title={shared("ctaTitle")}
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            className="h-12 border-transparent bg-brand-brown px-5 font-sans font-semibold text-primary-foreground shadow-card hover:opacity-90 sm:h-11 dark:text-neutral-900"
            render={
              <a href={WEB_APP_URL} rel="noopener noreferrer" target="_blank" />
            }
            size="xl"
          >
            {shared("ctaWeb")}
          </Button>
          <Button
            className="h-12 px-5 font-sans font-semibold sm:h-11"
            render={<Link href="/downloads" />}
            size="xl"
            variant="outline"
          >
            {shared("ctaDownload")}
          </Button>
        </div>
      </Section>

      <Section>
        <SectionOpener eyebrow={shared("eyebrowFaq")} title={t("faqTitle")} />
        <FaqList items={faqs} />
      </Section>

      {relatedItems.length > 0 ? (
        <Section>
          <SectionOpener
            eyebrow={shared("relatedEyebrow")}
            title={shared("relatedTitle")}
          />
          <DeepDiveIndex items={relatedItems} />
        </Section>
      ) : null}
    </PageShell>
  );
}
