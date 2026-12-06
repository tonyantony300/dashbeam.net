"use client";

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import ComparisonMatrix from "@/components/ComparisonMatrix";
import { buildCompareHubTable } from "@/lib/compareHubTable";
import { Section, SectionOpener } from "@/components/Section";
import { tx } from "@/lib/tx";

export default function CompareHubMatrixSection() {
  const t = useTranslations("comparePage.hub");
  const s = useTranslations("comparePage.shared");
  const { columns, sections } = buildCompareHubTable(t, s);

  return (
    <Section id="compare-section">
      <SectionOpener
        deck={tx(
          t,
          "tableDeck",
          "How DashBeam lines up against the other ways to move a file.",
        )}
        title={t("tableTitle")}
      />
      <ComparisonMatrix
        columns={columns}
        highlightColumnIndex={0}
        sections={sections}
      />
      <div className="mt-9 flex justify-center">
        <Button render={<Link href="/compare" />} size="cta">
          {s("backToCompare")}
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </Section>
  );
}
