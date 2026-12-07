"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Section, SectionOpener } from "@/components/Section";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { tx } from "@/lib/tx";

const FAQ_KEYS = [
  "faq1",
  "faq2",
  "faq3",
  "faq4",
  "faq5",
  "faq6",
  "faq7",
  "faq8",
  "faq9",
];
// Even, so the two-column grid closes on a full row.
const INITIAL_VISIBLE_COUNT = 6;

export default function HomeFAQ() {
  const t = useTranslations("faq");
  const [showAll, setShowAll] = useState(false);

  const compareHrefForKey = (key) => {
    if (key === "faq7") return "/compare/localsend";
    if (key === "faq8") return "/compare/blip";
    return "/compare";
  };

  const renderAnswer = (key) => {
    if (key === "faq1") {
      return t.rich(`items.${key}.answer`, {
        link: (chunks) => (
          <a
            className="text-foreground underline decoration-sheet-line underline-offset-[3px] hover:decoration-foreground"
            href="https://www.iroh.computer/docs/faq"
            rel="noopener noreferrer"
            target="_blank"
          >
            {chunks}
          </a>
        ),
      });
    }
    if (key === "faq5" || key === "faq7" || key === "faq8") {
      return t.rich(`items.${key}.answer`, {
        compareLink: (chunks) => (
          <Link
            className="text-foreground underline decoration-sheet-line underline-offset-[3px] hover:decoration-foreground"
            href={compareHrefForKey(key)}
          >
            {chunks}
          </Link>
        ),
      });
    }
    return t(`items.${key}.answer`);
  };

  const visibleKeys = showAll
    ? FAQ_KEYS
    : FAQ_KEYS.slice(0, INITIAL_VISIBLE_COUNT);
  const hasHiddenItems = FAQ_KEYS.length > INITIAL_VISIBLE_COUNT;

  return (
    <Section id="faq-section">
      <SectionOpener
        deck={tx(
          t,
          "deck",
          "How transfers work, what they cost, and what leaves your machine.",
        )}
        title={t("title")}
      />

      <Accordion className="grid items-start gap-2.5 md:grid-cols-2" multiple>
        {visibleKeys.map((key) => (
          <AccordionItem
            className="border border-border bg-card transition-colors last:border-b data-[panel-open]:bg-muted"
            key={key}
            value={key}
          >
            <AccordionTrigger className="px-5 py-5 font-sans text-base font-medium tracking-[-0.01em] hover:bg-muted focus-visible:ring-offset-0">
              {t(`items.${key}.question`)}
            </AccordionTrigger>
            <AccordionPanel className="px-5 pb-5 font-sans text-[15px] leading-[1.7] text-muted-foreground">
              {renderAnswer(key)}
            </AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="mt-2.5 grid gap-2.5 sm:grid-cols-[1fr_auto]">
        <p className="flex min-h-13 items-center border border-border px-5 font-sans text-[15px] text-muted-foreground">
          {tx(t, "stillStuck", "Still stuck? Contact us")}
        </p>
        <Button render={<Link href="/contact" />} size="cta-lg">
          {tx(t, "contactUs", "Contact Us")}
          <ArrowUpRight aria-hidden="true" />
        </Button>
      </div>

      {hasHiddenItems && (
        <div className="mt-9 flex justify-center">
          <Button onClick={() => setShowAll((prev) => !prev)} size="cta">
            {showAll ? t("viewFewer") : t("viewMore")}
            {showAll ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
          </Button>
        </div>
      )}
    </Section>
  );
}
