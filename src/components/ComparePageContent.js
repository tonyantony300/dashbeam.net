"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FinalCta from "@/components/FinalCta";
import PageHero from "@/components/PageHero";
import { Section, SectionOpener } from "@/components/Section";
import ComparisonMatrix, {
  STATUS,
  status,
  text,
} from "@/components/ComparisonMatrix";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buildCompareHubTable } from "@/lib/compareHubTable";
import {
  buildLocalsendFaqs,
  buildWormholeFaqs,
  buildPairdropFaqs,
} from "@/constants/compareFaqs";
import { cn } from "@/lib/utils";
import { tx } from "@/lib/tx";
import { rivalsForLocale } from "@/content/rivals";
import { matchupsForLocale } from "@/content/matchups";

/**
 * Header, a stack of sheets, footer. With `finalCta` the page closes on the
 * landing page's last sheet, and the footer drops its headline so the promise
 * isn't printed twice in a row.
 */
export function PageShell({ children, finalCta = false }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex w-full flex-1 flex-col font-sans">
        {children}
        {finalCta ? <FinalCta /> : null}
      </main>
      <Footer showHeadline={!finalCta} />
    </div>
  );
}

/**
 * One side of the "which one should I use" verdict: a titled cell whose
 * reasons are ruled rows. DashBeam's side is the highlighted one, with a muted
 * header strip and copper markers; the rival's markers are ink, the same
 * pairing the comparison table uses.
 */
export function WhenList({ title, items, highlighted }) {
  return (
    <div className="flex flex-col border border-border bg-card">
      <div
        className={cn(
          "flex items-center gap-2.5 border-b border-border px-5 py-4 md:px-6",
          highlighted && "bg-muted",
        )}
      >
        <h3 className="font-sans text-lg font-medium tracking-[-0.02em] text-foreground md:text-xl">
          {title}
        </h3>
      </div>
      <ul className="px-5 md:px-6">
        {items.map((item) => (
          <li
            className="flex gap-3.5 border-t border-border py-4 font-sans text-[15px] leading-relaxed text-muted-foreground first:border-t-0"
            key={item}
          >
            <span
              aria-hidden="true"
              className={cn(
                "mt-[9px]",
                highlighted ? "marker" : "size-[7px] shrink-0 bg-foreground",
              )}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The two verdict cells side by side: the rival first, DashBeam second. */
export function WhenGrid({ children }) {
  return <div className="grid gap-2.5 md:grid-cols-2">{children}</div>;
}

/**
 * Questions as an accordion of ruled cells, set like the landing page FAQ.
 * Closed answers stay in the page (hidden until found), so find-in-page and
 * crawlers still reach them. An odd last question spans both columns so the
 * grid closes on a full row.
 */
export function FaqList({ items }) {
  return (
    <Accordion className="grid items-start gap-2.5 md:grid-cols-2" multiple>
      {items.map((item) => (
        <AccordionItem
          className="border border-border bg-card transition-colors last:border-b data-[panel-open]:bg-muted md:[&:last-child:nth-child(odd)]:col-span-2"
          key={item.q}
          value={item.q}
        >
          <AccordionTrigger className="px-5 py-5 font-sans text-base font-medium tracking-[-0.01em] hover:bg-muted focus-visible:ring-offset-0">
            {item.q}
          </AccordionTrigger>
          <AccordionPanel
            className="px-5 pb-5 font-sans text-[15px] leading-[1.7] text-muted-foreground"
            hiddenUntilFound
          >
            {item.a}
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

/**
 * The one-on-one pages, as an index rather than a card grid.
 *
 * Ruled rows, because the section above them is a table and these are the
 * same comparison read one rival at a time. The headline is the rival's name
 * alone: "DashBeam vs" over and over was repetition doing no work, and the
 * sheet already says what the comparison is.
 */
export function DeepDiveIndex({ items }) {
  const s = useTranslations("comparePage.shared");
  const vs = tx(s, "vs", "vs");

  return (
    <ul className="border-t border-border">
      {items.map((item) => (
        <li className="border-b border-border" key={item.href}>
          <Link
            aria-label={item.title}
            className="group grid grid-cols-1 gap-y-2 py-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card md:grid-cols-[minmax(0,17rem)_1fr_auto] md:items-baseline md:gap-x-10 md:py-7"
            href={item.href}
          >
            {/* The name track is sized for the longest rival ("Magic
                Wormhole") so the descriptions all start on one line. */}
            <h3 className="font-heading text-[26px] font-medium leading-[1.05] tracking-[-0.03em] text-foreground md:text-[30px]">
              <span className="mr-2 font-sans text-base font-normal tracking-normal text-muted-foreground">
                {vs}
              </span>
              {item.name}
            </h3>
            <p className="max-w-[60ch] font-sans text-[15px] leading-relaxed text-muted-foreground transition-colors group-hover:text-foreground">
              {item.desc}
            </p>
            <ArrowRight
              aria-hidden="true"
              className="hidden size-[18px] self-center text-muted-foreground transition-[transform,color] duration-200 group-hover:text-copper motion-safe:group-hover:translate-x-1 md:block"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The body every hand-built "DashBeam vs <rival>" page shares: opener, the
 * side-by-side table, the two verdict cells, the questions, then the landing
 * page's closing sheet.
 */
function HeadToHeadPage({ name, t, s, columns, rows, them, faqs }) {
  return (
    <PageShell finalCta>
      <PageHero
        backHref="/compare"
        backLabel={s("backToCompare")}
        eyebrow={name}
        lead={t("lead")}
        title={t("title")}
      />

      <Section>
        <SectionOpener title={t("tableTitle")} />
        <ComparisonMatrix columns={columns} rows={rows} />
      </Section>

      <Section>
        <SectionOpener title={t("whenTitle")} />
        <WhenGrid>
          <WhenList items={them.items} title={them.title} />
          <WhenList
            highlighted
            items={[
              t("whenAltsendme1"),
              t("whenAltsendme2"),
              t("whenAltsendme3"),
            ]}
            title={t("whenAltsendmeTitle")}
          />
        </WhenGrid>
      </Section>

      <Section>
        <SectionOpener title={t("faqTitle")} />
        <FaqList items={faqs} />
      </Section>
    </PageShell>
  );
}

export function CompareHubContent() {
  const t = useTranslations("comparePage.hub");
  const s = useTranslations("comparePage.shared");
  const r = useTranslations("rivals");
  const m = useTranslations("comparePage");
  const locale = useLocale();
  const { columns, sections } = buildCompareHubTable(t, s);

  const alternatives = rivalsForLocale(locale).map((rival) => ({
    href: `/compare/${rival.slug}`,
    name: r(`${rival.slug}.name`),
    title: r(`${rival.slug}.title`),
    desc: r(`${rival.slug}.cardDesc`),
  }));

  const deepDives = [
    {
      href: "/compare/localsend",
      name: s("localsend"),
      title: t("localsendCardTitle"),
      desc: t("localsendCardDesc"),
    },
    {
      href: "/compare/blip",
      name: s("blip"),
      title: t("blipCardTitle"),
      desc: t("blipCardDesc"),
    },
    {
      href: "/compare/wormhole",
      name: s("wormhole"),
      title: t("wormholeCardTitle"),
      desc: t("wormholeCardDesc"),
    },
    {
      href: "/compare/pairdrop",
      name: s("pairdrop"),
      title: t("pairdropCardTitle"),
      desc: t("pairdropCardDesc"),
    },
    // Rival-vs-rival pages, only where they're published (their copy only
    // exists in those locales).
    ...matchupsForLocale(locale).map((matchup) => ({
      href: `/compare/${matchup.slug}`,
      name: m(`${matchup.namespace}.eyebrow`),
      title: m(`${matchup.namespace}.title`),
      desc: m(`${matchup.namespace}.verdict`),
    })),
  ];

  return (
    <PageShell finalCta>
      {/* The table opens the page in the hero's own sheet: a second
          title-and-deck sheet straight after the hero read as a repeat. */}
      <PageHero lead={t("lead")} title={t("title")}>
        <div className="mt-10 w-full md:mt-14">
          {/* Not shown, but keeps the heading outline h1 > h2 > h3 for
              screen readers now that the visible opener is gone. */}
          <h2 className="sr-only">{t("tableTitle")}</h2>
          <ComparisonMatrix
            columns={columns}
            highlightColumnIndex={0}
            sections={sections}
          />
        </div>
      </PageHero>

      <Section>
        <SectionOpener
          deck={tx(
            t,
            "deepDivesDeck",
            "Every row above, argued out one rival at a time: where each tool wins, and where it stops.",
          )}
          eyebrow={tx(t, "deepDivesEyebrow", "Head to head")}
          title={t("deepDives")}
        />
        <DeepDiveIndex items={deepDives} />
      </Section>

      {alternatives.length > 0 ? (
        <Section>
          <SectionOpener
            deck={r("shared.hubDeck")}
            eyebrow={r("shared.hubEyebrow")}
            title={r("shared.hubTitle")}
          />
          <DeepDiveIndex items={alternatives} />
        </Section>
      ) : null}
    </PageShell>
  );
}

export function CompareLocalSendContent() {
  const t = useTranslations("comparePage.localsend");
  const s = useTranslations("comparePage.shared");
  const tHub = useTranslations("comparePage.hub");

  const columns = [s("altsendme"), s("localsend")];
  const rows = [
    {
      feature: s("network"),
      values: [text(s("internet")), text(s("lan"))],
    },
    {
      feature: s("speed"),
      values: [text(s("speedGigabit")), text(s("speedLan"))],
    },
    {
      feature: s("cli"),
      values: [text(s("cliYes")), text(s("cliNo"))],
    },
    {
      feature: s("license"),
      values: [text(s("agpl")), text(s("foss"))],
    },
    {
      feature: s("cost"),
      values: [text(s("free")), text(s("free"))],
    },
    {
      feature: s("encryption"),
      values: [text(s("quic")), text(s("httpsLocal"))],
    },
    {
      feature: s("discovery"),
      values: [text(s("tickets")), text(s("nearby"))],
    },
    {
      feature: s("stack"),
      values: [text(s("iroh")), text("Local HTTPS")],
    },
    {
      feature: tHub("table.resumable"),
      values: [
        status(STATUS.yes, tHub("yes")),
        status(STATUS.partial, tHub("partial")),
      ],
    },
    {
      feature: tHub("table.platforms"),
      values: [
        status(STATUS.yes, tHub("yes")),
        status(STATUS.yes, tHub("yes")),
      ],
    },
  ];

  const faqs = buildLocalsendFaqs(t);

  return (
    <HeadToHeadPage
      columns={columns}
      faqs={faqs}
      name={s("localsend")}
      rows={rows}
      s={s}
      t={t}
      them={{
        items: [
            t("whenLocalsend1"),
            t("whenLocalsend2"),
            t("whenLocalsend3"),
          ],
        title: t("whenLocalsendTitle"),
      }}
    />
  );
}

export function CompareBlipContent() {
  const t = useTranslations("comparePage.blip");
  const s = useTranslations("comparePage.shared");
  const tHub = useTranslations("comparePage.hub");

  const columns = [s("altsendme"), s("blip")];
  const rows = [
    {
      feature: s("license"),
      values: [text(s("agpl")), text(s("proprietary"))],
    },
    {
      feature: s("cost"),
      values: [text(s("free")), text(s("freemium"))],
    },
    {
      feature: s("network"),
      values: [text(s("internet")), text(s("internet"))],
    },
    {
      feature: s("speed"),
      values: [text(s("speedGigabit")), text(s("speedTypical"))],
    },
    {
      feature: s("cli"),
      values: [text(s("cliYes")), text(s("cliNo"))],
    },
    {
      feature: s("encryption"),
      values: [text(s("quic")), status(STATUS.partial, tHub("partial"))],
    },
    {
      feature: s("discovery"),
      values: [text(s("tickets")), status(STATUS.partial, tHub("partial"))],
    },
    {
      feature: tHub("table.noAccount"),
      values: [
        status(STATUS.yes, tHub("yes")),
        status(STATUS.partial, tHub("partial")),
      ],
    },
    {
      feature: tHub("table.unlimitedSize"),
      values: [
        status(STATUS.yes, tHub("yes")),
        status(STATUS.yes, tHub("yes")),
      ],
    },
    {
      feature: tHub("table.openSource"),
      values: [status(STATUS.yes, tHub("yes")), status(STATUS.no, tHub("no"))],
    },
  ];

  const faqs = [
    { q: t("faq1q"), a: t("faq1a") },
    { q: t("faq2q"), a: t("faq2a") },
    { q: t("faq3q"), a: t("faq3a") },
  ];

  return (
    <HeadToHeadPage
      columns={columns}
      faqs={faqs}
      name={s("blip")}
      rows={rows}
      s={s}
      t={t}
      them={{
        items: [t("whenBlip1"), t("whenBlip2")],
        title: t("whenBlipTitle"),
      }}
    />
  );
}

export function CompareWormholeContent() {
  const t = useTranslations("comparePage.wormhole");
  const s = useTranslations("comparePage.shared");
  const tHub = useTranslations("comparePage.hub");

  const columns = [s("altsendme"), s("wormhole")];
  const rows = [
    {
      feature: s("network"),
      values: [text(s("internet")), text(s("internet"))],
    },
    {
      feature: s("speed"),
      values: [text(s("speedGigabit")), text(s("speedDirect"))],
    },
    {
      feature: s("cli"),
      values: [text(s("cliYes")), text(s("cliYes"))],
    },
    {
      feature: s("license"),
      values: [text(s("agpl")), text(s("foss"))],
    },
    {
      feature: s("cost"),
      values: [text(s("free")), text(s("free"))],
    },
    {
      feature: s("encryption"),
      values: [text(s("quic")), text(s("encryptedTcp"))],
    },
    {
      feature: s("discovery"),
      values: [text(s("tickets")), text(s("shortCodes"))],
    },
    {
      feature: s("stack"),
      values: [text(s("iroh")), text(tHub("table.protocolWormhole"))],
    },
    {
      feature: tHub("table.resumable"),
      values: [status(STATUS.yes, tHub("yes")), status(STATUS.no, tHub("no"))],
    },
    {
      feature: tHub("table.platforms"),
      values: [
        text(tHub("table.platformsAltsendme")),
        text(tHub("table.platformsWormhole")),
      ],
    },
  ];

  const faqs = buildWormholeFaqs(t);

  return (
    <HeadToHeadPage
      columns={columns}
      faqs={faqs}
      name={s("wormhole")}
      rows={rows}
      s={s}
      t={t}
      them={{
        items: [
            t("whenWormhole1"),
            t("whenWormhole2"),
            t("whenWormhole3"),
          ],
        title: t("whenWormholeTitle"),
      }}
    />
  );
}

export function ComparePairdropContent() {
  const t = useTranslations("comparePage.pairdrop");
  const s = useTranslations("comparePage.shared");
  const tHub = useTranslations("comparePage.hub");

  const columns = [s("altsendme"), s("pairdrop")];
  const rows = [
    {
      feature: s("network"),
      values: [text(s("internet")), text(s("internet"))],
    },
    {
      feature: s("speed"),
      values: [text(s("speedGigabit")), text(s("speedBrowser"))],
    },
    {
      feature: s("cli"),
      values: [text(s("cliYes")), status(STATUS.partial, tHub("partial"))],
    },
    {
      feature: s("license"),
      values: [text(s("agpl")), text(s("foss"))],
    },
    {
      feature: s("cost"),
      values: [text(s("free")), text(s("free"))],
    },
    {
      feature: s("encryption"),
      values: [text(s("quic")), text(s("webrtcStack"))],
    },
    {
      feature: s("discovery"),
      values: [text(s("tickets")), text(s("pagePairing"))],
    },
    {
      feature: s("stack"),
      values: [text(s("iroh")), text(tHub("table.protocolPairdrop"))],
    },
    {
      feature: tHub("table.resumable"),
      values: [status(STATUS.yes, tHub("yes")), status(STATUS.no, tHub("no"))],
    },
    {
      feature: tHub("table.unlimitedSize"),
      values: [
        status(STATUS.yes, tHub("yes")),
        status(STATUS.partial, tHub("table.sizePairdrop")),
      ],
    },
    {
      feature: tHub("table.platforms"),
      values: [
        text(tHub("table.platformsAltsendme")),
        text(tHub("table.platformsPairdrop")),
      ],
    },
  ];

  const faqs = buildPairdropFaqs(t);

  return (
    <HeadToHeadPage
      columns={columns}
      faqs={faqs}
      name={s("pairdrop")}
      rows={rows}
      s={s}
      t={t}
      them={{
        items: [
            t("whenPairdrop1"),
            t("whenPairdrop2"),
            t("whenPairdrop3"),
          ],
        title: t("whenPairdropTitle"),
      }}
    />
  );
}
