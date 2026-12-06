"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { DONATE_OPTIONS } from "@/components/donateOptions";
import { BRAND_NAME, GITHUB_REPO_URL } from "@/lib/seo";
import GithubIcon from "@/components/GithubIcon";
import {
  TEXTURE_CHAR_WIDTH,
  ticketTexture,
} from "@/lib/ticketTexture";
import { rivalsForLocale } from "@/content/rivals";

/** How many data-driven rival pages join the hand-written ones in the footer. */
const FOOTER_RIVAL_COUNT = 3;

const FOOTER_NAV_GROUPS = [
  {
    heading: "groupProduct",
    links: [
      { key: "howItWorks", href: "/under-the-hood" },
      { key: "downloads", href: "/downloads" },
      { key: "compare", href: "/compare" },
    ],
  },
  {
    heading: "groupCompare",
    links: [
      { key: "compareLocalsend", href: "/compare/localsend" },
      { key: "compareBlip", href: "/compare/blip" },
      { key: "compareWormhole", href: "/compare/wormhole" },
      { key: "comparePairdrop", href: "/compare/pairdrop" },
    ],
  },
  {
    heading: "groupCommunity",
    links: [
      { key: "sourceCode", href: GITHUB_REPO_URL, external: true },
      { key: "discord", href: "https://discord.gg/xwb7z22Eve", external: true },
      { key: "contactUs", href: "/contact" },
    ],
  },
  {
    heading: "groupSupport",
    // Same three platforms, same order, as everywhere else on the site.
    links: DONATE_OPTIONS.map(({ id, label, href }) => ({
      key: id,
      label,
      href,
      external: true,
    })),
  },
];

const NAV_LINK_CLASS =
  "text-muted-foreground transition-colors duration-200 hover:text-foreground";

/** Eight lines of the ticket-alphabet texture, run along the foot of the sheet. */
function TextureBand() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let lastCols = 0;
    const draw = () => {
      const cols = Math.ceil(el.clientWidth / TEXTURE_CHAR_WIDTH) + 2;
      if (cols === lastCols) return;
      lastCols = cols;
      el.textContent = ticketTexture(cols, 8, 29);
    };
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="-mx-[clamp(20px,3.2vw,46px)] mt-6 h-[92px] select-none overflow-hidden whitespace-pre font-mono text-[11px] leading-[11.55px] text-texture"
      ref={ref}
    />
  );
}

/**
 * `showHeadline` is off on the home page, where the closing sheet above
 * already carries the same headline.
 */
export default function Footer({ showHeadline = true }) {
  const t = useTranslations("footer");
  const r = useTranslations("rivals");
  const locale = useLocale();

  // The first few rival pages published in this locale, labelled "vs <name>"
  // like the hand-written compare links above them.
  const rivalLinks = rivalsForLocale(locale)
    .slice(0, FOOTER_RIVAL_COUNT)
    .map((rival) => ({
      key: `rival-${rival.slug}`,
      label: r("shared.eyebrow", { name: r(`${rival.slug}.name`) }),
      href: `/compare/${rival.slug}`,
    }));
  const navGroups = FOOTER_NAV_GROUPS.map((group) =>
    group.heading === "groupCompare"
      ? { ...group, links: [...group.links, ...rivalLinks] }
      : group,
  );

  return (
    <footer className="sheet mb-8 overflow-hidden pb-0">
      {showHeadline ? (
        <h2 className="mb-12 max-w-[18ch] text-balance font-heading text-[30px] font-medium leading-[1.06] tracking-[-0.035em] md:mb-16 md:text-[44px]">
          {t.rich("headline", { br: () => " " })}
        </h2>
      ) : null}

      <div className="grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex flex-col items-start gap-3.5 lg:col-span-1">
          <Link className="inline-flex items-center gap-2.5" href="/">
            <Image alt="" height={26} src="/Altsendmelogo.png" width={26} />
            <span className="font-sans text-[19px] font-semibold tracking-[-0.03em]">
              {BRAND_NAME}
            </span>
          </Link>
          <p className="font-sans text-sm text-muted-foreground">
            {t("builtOn")}{" "}
            <a
              className="text-foreground underline decoration-sheet-line underline-offset-[3px] hover:decoration-foreground"
              href="https://www.iroh.computer"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t("iroh")}
            </a>
          </p>
          <p className="max-w-[34ch] font-sans text-[13.5px] text-muted-foreground/80">
            {t("formerlyKnownAs")}
          </p>
          <div className="flex gap-1.5">
            <a
              aria-label={t("sourceCode")}
              className="grid size-[34px] place-items-center border border-border text-muted-foreground transition-colors hover:border-sheet-line hover:text-foreground"
              href={GITHUB_REPO_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <GithubIcon size={15} />
            </a>
            <a
              aria-label={t("discord")}
              className="grid size-[34px] place-items-center border border-border text-muted-foreground transition-colors hover:border-sheet-line hover:text-foreground"
              href="https://discord.gg/xwb7z22Eve"
              rel="noopener noreferrer"
              target="_blank"
            >
              <svg aria-hidden="true" className="size-[15px]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.5 19.5 0 0 0-4.9 1.5C.6 9.1-.3 13.6.2 18.1a19.7 19.7 0 0 0 6 3l1.3-2a12.8 12.8 0 0 1-2-1l.5-.4a14 14 0 0 0 12 0l.5.4-2 1 1.3 2a19.6 19.6 0 0 0 6-3c.5-5.2-.9-9.7-3.5-13.7ZM8 15.4c-1.2 0-2.1-1.1-2.1-2.4S6.8 10.6 8 10.6s2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Zm8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Z" />
              </svg>
            </a>
          </div>
        </div>

        {navGroups.map((group) => (
          <nav aria-label={t(group.heading)} key={group.heading}>
            <h3 className="cap text-foreground">{t(group.heading)}</h3>
            <ul className="mt-4 flex flex-col gap-2.5 font-sans text-[14.5px]">
              {group.links.map(({ key, label, href, external }) => (
                <li key={key}>
                  {external ? (
                    <a
                      className={NAV_LINK_CLASS}
                      href={href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {label ?? t(key)}
                    </a>
                  ) : (
                    <Link className={NAV_LINK_CLASS} href={href}>
                      {label ?? t(key)}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap justify-between gap-x-6 gap-y-2.5 border-t border-border pt-5 font-sans text-[13px] text-muted-foreground/80">
        <span>{t("license")}</span>
        <Link className="transition-colors hover:text-foreground" href="/privacy">
          {t("privacy")}
        </Link>
        <span>
          {t("websiteBy")}{" "}
          <a
            className="transition-colors hover:text-foreground"
            href="https://www.linkedin.com/in/shravankumarps/"
            rel="noopener noreferrer"
            target="_blank"
          >
            {t("designer")}
          </a>
        </span>
      </div>

      <TextureBand />
    </footer>
  );
}
