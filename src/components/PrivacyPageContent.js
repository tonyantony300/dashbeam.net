"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import {
  PRIVACY_LAST_UPDATED,
  PRIVACY_SOURCE_URL,
  privacyPolicy,
} from "@/content/privacyPolicy";
import { GITHUB_REPO_URL } from "@/lib/seo";
import { tx } from "@/lib/tx";
import PageHero from "@/components/PageHero";
import { Section } from "@/components/Section";

/* The legal copy reads as a document: one ~65ch column, ruled between
   sections. The policy text itself is the English original (it mirrors
   PRIVACY.md), so the inline link phrases below stay in English with it. */
const PROSE = "max-w-[65ch]";
const BODY =
  "font-sans text-[15px] leading-[1.7] text-muted-foreground md:text-base";
const LINK =
  "font-medium text-foreground underline decoration-muted-foreground/60 underline-offset-[3px] transition-colors hover:decoration-foreground";

function ExternalLink({ href, children }) {
  return (
    <a className={LINK} href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  );
}

function BulletList({ items, labeled = false }) {
  return (
    <ul className={`mt-4 flex flex-col gap-3 ${BODY}`}>
      {items.map((item) => {
        const key = labeled ? item.label : item;
        return (
          <li key={key} className="flex gap-3">
            <span aria-hidden="true" className="marker mt-[0.62em]" />
            <span>
              {labeled ? (
                <>
                  <strong className="font-semibold text-foreground">
                    {item.label}
                  </strong>
                  : {item.text}
                </>
              ) : (
                item
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function NumberedList({ items }) {
  return (
    <ol
      className={`mt-4 flex list-decimal flex-col gap-3 pl-5 marker:font-medium marker:text-foreground ${BODY}`}
    >
      {items.map((item) => (
        <li key={item.label} className="pl-1">
          <strong className="font-semibold text-foreground">
            {item.label}
          </strong>
          : {item.text}
        </li>
      ))}
    </ol>
  );
}

function SectionBody({ section }) {
  return (
    <>
      {section.paragraphs?.map((p) => (
        <p key={p} className={`mt-4 ${BODY}`}>
          {p}
        </p>
      ))}

      {section.bullets && <BulletList items={section.bullets} labeled />}
      {section.numbered && <NumberedList items={section.numbered} />}
      {section.plainBullets && <BulletList items={section.plainBullets} />}

      {section.subsections?.map((sub) => (
        <div key={sub.title} className="mt-10">
          <h3 className="font-sans text-lg font-medium tracking-[-0.02em] text-foreground md:text-xl">
            {sub.title}
          </h3>
          {sub.paragraphs?.map((p) => (
            <p key={p} className={`mt-3 ${BODY}`}>
              {p}
            </p>
          ))}
          {sub.bullets && <BulletList items={sub.bullets} />}
          {sub.subheadings?.map((block) => (
            <div key={block.heading} className="mt-6">
              <h4 className="font-sans text-[15px] font-semibold text-foreground md:text-base">
                {block.heading}
              </h4>
              <BulletList items={block.bullets} />
            </div>
          ))}
        </div>
      ))}

      {section.paragraphsAfter?.map((p) => (
        <p key={p} className={`mt-4 ${BODY}`}>
          {p}
        </p>
      ))}

      {section.id === "open-source" && (
        <p className={`mt-4 ${BODY}`}>
          Source:{" "}
          <ExternalLink href={GITHUB_REPO_URL}>
            {GITHUB_REPO_URL.replace("https://", "")}
          </ExternalLink>
        </p>
      )}

      {section.id === "contact" && (
        <p className={`mt-4 ${BODY}`}>
          <ExternalLink href={`${GITHUB_REPO_URL}/issues`}>
            GitHub issues
          </ExternalLink>
          {" · "}
          <Link className={LINK} href="/contact">
            Contact form
          </Link>
        </p>
      )}

      {section.id === "how-it-works" && (
        <p className={`mt-4 ${BODY}`}>
          Learn more about{" "}
          <ExternalLink href="https://www.iroh.computer">Iroh</ExternalLink>.
        </p>
      )}

      {section.id === "third-party" && (
        <p className={`mt-4 ${BODY}`}>
          See also{" "}
          <ExternalLink href="https://www.iroh.computer">
            iroh.computer
          </ExternalLink>
          .
        </p>
      )}
    </>
  );
}

/* Tracks which section is being read, for the contents column. A section
   counts as current once its heading has passed the top band of the window
   (under the sticky header). */
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!nodes.length || typeof IntersectionObserver === "undefined") return;

    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible.set(entry.target.id, entry.isIntersecting);
        }
        const first = ids.find((id) => visible.get(id));
        if (first) setActive(first);
      },
      { rootMargin: "-120px 0px -55% 0px" },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

const SECTION_IDS = privacyPolicy.sections.map((section) => section.id);

function Contents({ active, label }) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-col">
        {privacyPolicy.sections.map((section) => {
          const isActive = section.id === active;
          return (
            <li key={section.id}>
              <a
                aria-current={isActive ? "location" : undefined}
                className={`flex items-start gap-2.5 py-1.5 font-sans text-sm leading-snug transition-colors ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                href={`#${section.id}`}
              >
                <span
                  aria-hidden="true"
                  className={`marker mt-[0.45em] ${isActive ? "" : "opacity-0"}`}
                />
                {section.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function PrivacyPageContent() {
  const t = useTranslations("privacyPage");
  const active = useActiveSection(SECTION_IDS);
  const contentsLabel = tx(t, "contents", "On this page");

  return (
    <>
      <PageHero
        lead={privacyPolicy.intro}
        meta={t("lastUpdated", { date: PRIVACY_LAST_UPDATED })}
        title={t("title")}
      />

      <Section>
        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <p className="cap mb-4 flex items-center gap-2.5 text-muted-foreground">
                {contentsLabel}
              </p>
              <Contents active={active} label={contentsLabel} />
            </div>
          </aside>

          <details className="group border border-border lg:hidden">
            <summary className="cap flex cursor-pointer list-none items-center justify-between px-4 py-4 text-muted-foreground [&::-webkit-details-marker]:hidden">
              {contentsLabel}
              <span
                aria-hidden="true"
                className="font-sans text-base leading-none text-foreground group-open:hidden"
              >
                +
              </span>
              <span
                aria-hidden="true"
                className="hidden font-sans text-base leading-none text-foreground group-open:inline"
              >
                -
              </span>
            </summary>
            <div className="border-t border-border px-4 py-3">
              <Contents active={active} label={contentsLabel} />
            </div>
          </details>

          <div className={PROSE}>
            {privacyPolicy.sections.map((section, index) => (
              <article
                key={section.id}
                id={section.id}
                className={`scroll-mt-28 ${
                  index > 0
                    ? "mt-12 border-t border-border pt-12 md:mt-14 md:pt-14"
                    : ""
                }`}
              >
                <h2 className="font-sans text-2xl font-medium tracking-[-0.03em] text-foreground md:text-[28px] md:leading-tight">
                  {section.title}
                </h2>
                <SectionBody section={section} />
              </article>
            ))}

            <p className="mt-14 border-t border-border pt-8 font-sans text-sm leading-relaxed text-muted-foreground">
              {t("sourceNote")}{" "}
              <a
                className={`${LINK} inline-flex items-center gap-1`}
                href={PRIVACY_SOURCE_URL}
                rel="noopener noreferrer"
                target="_blank"
              >
                {t("sourceLink")}
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
