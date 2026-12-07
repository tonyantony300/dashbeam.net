"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUpRight,
  Check,
  ChevronsUpDown,
  Copy,
} from "lucide-react";
import DonateCard from "@/components/DonateCard";
import PageHero from "@/components/PageHero";
import ProSurveyCallout from "@/components/ProSurveyCallout";
import { Section } from "@/components/Section";
import { CropMarks } from "@/components/AnySizeSection";
import { MiniDesktop, MiniPhone } from "@/components/mocks/AppMocks";
import {
  ANDROID_VERSION,
  DESKTOP_VERSION,
  desktopPlatformGroups,
  detectPlatform,
  getAlternateDownloadsForOs,
  getDownloadHref,
  getPrimaryDownload,
  getPrimaryDownloadUrl,
  mobilePlatformGroups,
  WEB_APP_URL,
} from "@/constants/downloads";
import { Button } from "@/components/ui/button";
import {
  Menu,
  MenuLinkItem,
  MenuPopup,
  MenuTrigger,
} from "@/components/ui/menu";

/** Monochrome platform glyphs shown beside each row's name. */
const PLATFORM_ICONS = {
  mac: "/applelogo.svg",
  windows: "/windows.svg",
  linux: "/linuxlogo.svg",
  android: "/androidlogo.svg",
};

// The platform never changes during a visit, so there is nothing to subscribe
// to. Same pattern as DownloadButtons: the server (and the first client
// render) assume a Mac so hydration matches, then the real OS takes over.
const noSubscription = () => () => {};
const detectedPlatformKey = () => {
  const { os, arch } = detectPlatform();
  return `${os}:${arch}`;
};
const serverPlatformKey = () => "mac:x64";

function useDetectedPlatform() {
  const key = useSyncExternalStore(
    noSubscription,
    detectedPlatformKey,
    serverPlatformKey,
  );
  const [os, arch] = key.split(":");
  return { os, arch };
}

/** Name cell on the left of a row, with the platform's glyph when it has one. */
function RowLabel({ children, icon }) {
  return (
    <div className="flex items-center gap-2.5 px-5 pt-5 sm:border-e sm:border-border sm:py-5">
      {icon ? (
        <Image
          alt=""
          className="size-4 shrink-0 dark:invert"
          height={16}
          src={icon}
          width={16}
        />
      ) : null}
      <h3 className="font-sans text-base font-medium tracking-[-0.01em] text-foreground">
        {children}
      </h3>
    </div>
  );
}

const ROW =
  "grid border-t border-border sm:grid-cols-[11rem_1fr]";
const ROW_BODY = "min-w-0 px-5 pb-5 pt-3 sm:py-5";

/** A framed table: a muted header strip (title, version) over ruled rows. */
function PlatformTable({ children, className = "", id, title, version }) {
  return (
    <div className={`scroll-mt-28 border border-border ${className}`} id={id}>
      <div className="flex items-center justify-between gap-4 bg-muted px-5 py-3.5">
        <h2 className="flex items-center gap-2.5 font-sans text-lg font-medium tracking-[-0.02em] md:text-xl">
          <span aria-hidden="true" className="marker" />
          {title}
        </h2>
        {version ? (
          <span className="font-mono text-xs text-muted-foreground">
            {version}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function PlatformDownloadRow({ platformKey, links, store, t }) {
  return (
    // `id` gives each platform a stable anchor, e.g. /<locale>/downloads#linux
    // (the landing hero's Linux button links there).
    <div className={`${ROW} scroll-mt-28`} id={platformKey}>
      <RowLabel icon={PLATFORM_ICONS[platformKey]}>
        {t(`platforms.${platformKey}`)}
      </RowLabel>
      <div className={ROW_BODY}>
        {store && (
          <a
            className="mb-5 inline-flex w-fit transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href={store.href}
            rel="noopener noreferrer"
            target="_blank"
          >
            {/* Official badge artwork, so it keeps its own colours in both
                themes. 591×177 source, shown at ~48px tall. */}
            <img
              alt="Get it on Google Play"
              className="h-12 w-auto"
              decoding="async"
              height={48}
              loading="lazy"
              src={store.badge}
              width={160}
            />
          </a>
        )}
        <ul className="-my-2.5">
          {links.map((link) => (
            <li className="border-t border-border first:border-t-0" key={link.key}>
              <a
                className="group flex items-center justify-between gap-3 py-2.5 font-sans text-[15px] text-foreground transition-colors hover:text-copper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href={getDownloadHref(link)}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <ArrowDownToLine
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-copper"
                  />
                  <span>{t(`links.${link.key}`)}</span>
                </span>
                {link.size && (
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {link.size}
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CopyCommandButton({ copyText, copyLabel, copiedLabel }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access may be unavailable in some browsers.
    }
  };

  return (
    <button
      aria-label={copied ? copiedLabel : copyLabel}
      className="grid w-11 shrink-0 place-items-center border-s border-border text-foreground transition-colors hover:bg-card focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      onClick={handleCopy}
      type="button"
    >
      {copied ? (
        <Check aria-hidden="true" className="size-4 text-copper" />
      ) : (
        <Copy aria-hidden="true" className="size-4" />
      )}
    </button>
  );
}

function CliCommandLine({ command, copyText, copyLabel, copiedLabel }) {
  return (
    <div className="flex items-stretch border border-border bg-muted">
      <code className="block min-w-0 flex-1 break-all px-3.5 py-3 font-mono text-[13px] leading-relaxed text-foreground">
        {command}
      </code>
      <CopyCommandButton
        copiedLabel={copiedLabel}
        copyLabel={copyLabel}
        copyText={copyText}
      />
    </div>
  );
}

function CliDownloadRow({ label, intro, commands, copyLabel, copiedLabel, icon }) {
  return (
    <div className={ROW}>
      <RowLabel icon={icon}>{label}</RowLabel>
      <div className={ROW_BODY}>
        <p className="mb-3 font-sans text-[15px] text-muted-foreground">
          {intro}
        </p>
        <div className="flex flex-col gap-2">
          {commands.map((item) => (
            <CliCommandLine
              command={item.command}
              copiedLabel={copiedLabel}
              copyLabel={copyLabel}
              copyText={item.copyText}
              key={item.copyText}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CliNotesRow({ copyNote, runNote }) {
  return (
    <div className={ROW}>
      <div aria-hidden="true" className="hidden sm:block sm:border-e sm:border-border" />
      <div className="flex flex-col gap-1.5 px-5 py-5 font-sans text-[15px] text-muted-foreground">
        <p>{copyNote}</p>
        <p>{runNote}</p>
      </div>
    </div>
  );
}

/** Desktop window and phone, cut off at the bottom of a muted frame. */
function HeroArt() {
  return (
    <div className="relative h-[300px] w-full overflow-hidden border border-border bg-muted">
      <CropMarks />
      <div className="absolute bottom-0 left-[9%] w-[64%]">
        <MiniDesktop />
      </div>
      <div className="absolute bottom-0 right-[4%] flex w-[38%] justify-end">
        <MiniPhone />
      </div>
    </div>
  );
}

/** The detected OS's installer as one solid button, its other builds behind the chevron. */
function PrimaryDownloadSplit({ t, tHero }) {
  const { os, arch } = useDetectedPlatform();
  const primary = getPrimaryDownload(os, arch);
  const alternateDownloads = getAlternateDownloadsForOs(os, arch);
  const primaryUrl = getPrimaryDownloadUrl(os, arch);

  return (
    <div className="flex w-full bg-primary sm:w-auto">
      <Button
        className="h-13 flex-1 border-transparent bg-transparent px-5 text-base text-primary-foreground hover:bg-primary-foreground/10 sm:h-13 sm:flex-initial sm:text-base"
        render={<a href={primaryUrl} rel="noopener noreferrer" target="_blank" />}
        variant="ghost"
      >
        {/* Black glyph: white on the ink button in light mode, left black on
            the light button in dark mode. */}
        <Image
          alt=""
          className="size-4 shrink-0 brightness-0 invert dark:invert-0"
          height={16}
          src={primary.icon}
          width={16}
        />
        <span className="flex flex-col items-start leading-tight">
          <span>{tHero(primary.heroTranslationKey.replace(/^hero\./, ""))}</span>
          {(primary.size ?? primary.formats) ? (
            <span className="font-mono text-[11px] font-normal opacity-60">
              {primary.size ?? primary.formats}
            </span>
          ) : null}
        </span>
      </Button>

      {alternateDownloads.length > 0 && (
        <Menu>
          <MenuTrigger
            render={
              <Button
                aria-label={t("moreFormats")}
                className="h-13 shrink-0 border-transparent border-s-primary-foreground/20 bg-transparent px-3.5 text-primary-foreground hover:bg-primary-foreground/10 sm:h-13"
                variant="ghost"
              />
            }
          >
            <ChevronsUpDown aria-hidden="true" className="size-4 opacity-70" />
          </MenuTrigger>
          <MenuPopup align="end" className="min-w-[280px]">
            {alternateDownloads.map((link) => (
              <MenuLinkItem
                className="justify-between py-2.5"
                href={link.href}
                key={link.key}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="truncate font-sans">
                  {t(`links.${link.key}`)}
                </span>
                {link.size && (
                  <span className="ms-2 shrink-0 font-mono text-xs text-muted-foreground">
                    {link.size}
                  </span>
                )}
              </MenuLinkItem>
            ))}
          </MenuPopup>
        </Menu>
      )}
    </div>
  );
}

export default function DownloadsPageContent() {
  const t = useTranslations("downloadsPage");
  const tHero = useTranslations("hero");

  const scrollToPlatforms = () => {
    document
      .getElementById("other-platforms")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // "100K+ Downloads | Available in 24 Languages | Free": every locale uses
  // the same separator, so each fact gets a marker instead of a pipe.
  const stats = t("statsLine")
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);

  const copyLabel = t("cli.copyCommand");
  const copiedLabel = t("cli.copied");

  return (
    <div className="w-full font-sans">
      <PageHero
        actions={
          <>
            <PrimaryDownloadSplit t={t} tHero={tHero} />
            <Button
              render={
                <a href={WEB_APP_URL} rel="noopener noreferrer" target="_blank" />
              }
              size="cta-lg"
              variant="outline"
            >
              {t("tryOnWeb")}
              <ArrowUpRight aria-hidden="true" />
            </Button>
            {/* Tertiary: it only scrolls further down this page. */}
            <Button
              className="hover:bg-muted"
              onClick={scrollToPlatforms}
              size="cta-lg"
              variant="ghost"
            >
              {t("otherPlatforms")}
              <ArrowDown aria-hidden="true" />
            </Button>
          </>
        }
        art={<HeroArt />}
        artClassName="hidden lg:flex"
        meta={
          <span className="flex flex-wrap gap-x-5 gap-y-1.5">
            {stats.map((stat) => (
              <span className="inline-flex items-center gap-2" key={stat}>
                <span aria-hidden="true" className="marker" />
                {stat}
              </span>
            ))}
          </span>
        }
        title={`${t("titleLine1")} ${t("titleLine2")}`}
      >
        <ProSurveyCallout className="mt-8 w-full max-w-[680px]" />
      </PageHero>

      <Section id="other-platforms">
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <PlatformTable
            id="download-desktop"
            title={t("desktop")}
            version={`v${DESKTOP_VERSION}`}
          >
            {desktopPlatformGroups.map((group) => (
              <PlatformDownloadRow
                key={group.key}
                links={group.links}
                platformKey={group.key}
                t={t}
              />
            ))}
            <CliDownloadRow
              commands={[
                {
                  command: "scoop bucket add extras",
                  copyText: "scoop bucket add extras",
                },
                {
                  command: "scoop install extras/altsendme",
                  copyText: "scoop install extras/altsendme",
                },
              ]}
              copiedLabel={copiedLabel}
              copyLabel={copyLabel}
              icon={PLATFORM_ICONS.windows}
              intro={t("scoopIntro")}
              label={t("scoopLabel")}
            />
          </PlatformTable>

          <PlatformTable
            className="self-start"
            id="download-android"
            title={t("mobile")}
            version={ANDROID_VERSION}
          >
            {mobilePlatformGroups.map((group) => (
              <PlatformDownloadRow
                key={group.key}
                links={group.links}
                platformKey={group.key}
                store={group.store}
                t={t}
              />
            ))}
          </PlatformTable>

          <PlatformTable
            className="lg:col-span-2"
            id="download-cli"
            title={t("cli.title")}
          >
            <CliDownloadRow
              commands={[
                {
                  command: "$ curl -fsSL https://iroh.computer/sendme.sh | sh",
                  copyText: "curl -fsSL https://iroh.computer/sendme.sh | sh",
                },
              ]}
              copiedLabel={copiedLabel}
              copyLabel={copyLabel}
              intro={t("cli.bashIntro")}
              label={t("cli.platforms.bash")}
            />
            <CliDownloadRow
              commands={[
                {
                  command: "$ iwr https://www.iroh.computer/sendme.ps1 -useb | iex",
                  copyText: "iwr https://www.iroh.computer/sendme.ps1 -useb | iex",
                },
              ]}
              copiedLabel={copiedLabel}
              copyLabel={copyLabel}
              intro={t("cli.powershellIntro")}
              label={t("cli.platforms.powershell")}
            />
            <CliNotesRow copyNote={t("cli.copyNote")} runNote={t("cli.runNote")} />
          </PlatformTable>
        </div>
      </Section>

      <DonateCard />
    </div>
  );
}
