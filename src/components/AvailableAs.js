"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { WEB_APP_URL } from "@/constants/downloads";
import { Section, SectionOpener } from "@/components/Section";
import { CropMarks } from "@/components/AnySizeSection";
import {
  MiniBrowser,
  MiniDesktop,
  MiniPhone,
  Terminal,
} from "@/components/mocks/AppMocks";
import { tx } from "@/lib/tx";

const CLI_COMMAND = "sendme send demo.gif";

const PLATFORMS = [
  {
    key: "desktop",
    tag: "Windows · macOS · Linux",
    href: "/downloads#download-desktop",
    Picture: MiniDesktop,
  },
  {
    key: "android",
    tag: "Android",
    href: "/downloads#download-android",
    Picture: MiniPhone,
  },
  {
    key: "cli",
    tag: "Terminal",
    href: "/downloads#download-desktop",
    Picture: () => <Terminal command={CLI_COMMAND} />,
  },
  {
    key: "web",
    tag: "Browser",
    href: WEB_APP_URL,
    external: true,
    Picture: () => <MiniBrowser url={WEB_APP_URL.replace("https://", "")} />,
  },
];

export default function AvailableAs() {
  const t = useTranslations("availableAs");

  return (
    <Section id="platforms-section">
      <SectionOpener
        deck={tx(
          t,
          "deck",
          "Native apps, a terminal client, and a browser build, all speaking the same protocol.",
        )}
        title={`${t("titleLine1")} ${t("titleLine2")}`}
      />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PLATFORMS.map(({ key, tag, href, external, Picture }) => {
          const label = external ? t("openWeb") : t("download");
          const linkClass =
            "inline-flex items-center gap-1.5 font-sans text-sm font-medium transition-colors hover:text-copper after:absolute after:inset-0";
          const Arrow = external ? ArrowUpRight : ArrowRight;

          return (
            <li
              className="relative flex flex-col border border-border transition-colors hover:border-sheet-line"
              key={key}
            >
              {/* The pictures sit on the bottom edge of their frame, cut off
                  like a product shot that runs out of the photo. */}
              <div className="relative z-10 grid h-[250px] place-items-end justify-items-center overflow-hidden border-b border-border bg-frame px-5 pt-7">
                <CropMarks />
                <Picture />
              </div>
              <div className="flex flex-1 flex-col gap-2.5 p-5">
                <span className="cap self-start border border-border bg-muted px-[7px] py-[5px] text-[11px] text-muted-foreground">
                  {tx(t, `${key}.tag`, tag)}
                </span>
                <h3 className="font-sans text-xl font-medium tracking-[-0.025em]">
                  {t(`${key}.title`)}
                </h3>
                <p className="font-sans text-[14.5px] leading-relaxed text-muted-foreground">
                  {t(`${key}.description`)}
                </p>
                <p className="mt-auto pt-2">
                  {external ? (
                    <a
                      className={linkClass}
                      href={href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {label}
                      <Arrow aria-hidden="true" className="size-3.5" />
                    </a>
                  ) : (
                    <Link className={linkClass} href={href}>
                      {label}
                      <Arrow aria-hidden="true" className="size-3.5" />
                    </Link>
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
