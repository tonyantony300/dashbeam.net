"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { ChevronsUpDown } from "lucide-react";
import {
  detectPlatform,
  getDownloadOptions,
  getPrimaryDownloadOption,
} from "@/constants/downloads";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  Menu,
  MenuLinkItem,
  MenuPopup,
  MenuTrigger,
} from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { tx } from "@/lib/tx";

/**
 * Link element for a download option: release files open in a new tab, while
 * options that point at a Downloads page section (Linux) stay in-site and keep
 * the current locale prefix.
 */
function optionLink(option) {
  return option.internal ? (
    <Link href={option.url} />
  ) : (
    <a href={option.url} rel="noopener noreferrer" target="_blank" />
  );
}

// The platform never changes during a visit, so there is nothing to subscribe to.
const noSubscription = () => () => {};
const detectedPlatformKey = () => {
  const { os, arch } = detectPlatform();
  return `${os}:${arch}`;
};
// The server (and the first client render) assume a Mac, so hydration matches.
const serverPlatformKey = () => "mac:x64";

/** The visitor's OS: the Mac default on the server, the real one in the browser. */
function usePrimaryDownload(t) {
  const key = useSyncExternalStore(
    noSubscription,
    detectedPlatformKey,
    serverPlatformKey,
  );
  const [os, arch] = key.split(":");
  return getPrimaryDownloadOption(t, os, arch);
}

function OsIcon({ option, size = 16 }) {
  return (
    <Image
      alt=""
      className={
        option.keepIconColor
          ? "shrink-0"
          : // The icons are black glyphs: white on the ink button in light
            // mode, left black on the light button in dark mode.
            "shrink-0 brightness-0 invert dark:invert-0"
      }
      height={size}
      src={option.icon}
      width={size}
    />
  );
}

/**
 * The main download control: the detected platform as one solid button, with
 * every other build behind the chevron. One black rectangle, split by a
 * hairline.
 */
export function DownloadSplitButton({ className }) {
  const t = useTranslations();
  const primary = usePrimaryDownload(t);
  const options = getDownloadOptions(t);

  return (
    <div className={cn("flex w-full bg-primary sm:w-auto", className)}>
      <Button
        className="h-13 flex-1 border-transparent bg-transparent px-5 text-base text-primary-foreground hover:bg-primary-foreground/10 sm:h-13 sm:flex-initial sm:text-base"
        render={optionLink(primary)}
        variant="ghost"
      >
        <OsIcon option={primary} />
        {primary.formats ? (
          <span className="flex flex-col items-start leading-tight">
            <span>{primary.label}</span>
            <span className="text-xs font-normal opacity-60">
              {primary.formats}
            </span>
          </span>
        ) : (
          <span>{primary.label}</span>
        )}
      </Button>

      <Menu>
        <MenuTrigger
          render={
            <Button
              aria-label={tx(t, "hero.moreDownloadOptions", "More download options")}
              className="h-13 shrink-0 border-transparent border-s-primary-foreground/20 bg-transparent px-3.5 text-primary-foreground hover:bg-primary-foreground/10 sm:h-13"
              variant="ghost"
            />
          }
        >
          <ChevronsUpDown aria-hidden="true" className="size-4 opacity-70" />
        </MenuTrigger>
        <MenuPopup align="end" className="min-w-[280px] lg:min-w-[360px]">
          {options.map((option) => (
            <MenuLinkItem
              className="justify-between py-2.5"
              key={option.id}
              render={optionLink(option)}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Image
                  alt=""
                  className={
                    option.keepIconColor ? "shrink-0" : "shrink-0 dark:invert"
                  }
                  height={18}
                  src={option.icon}
                  width={18}
                />
                <span className="truncate font-sans">{option.label}</span>
              </span>
              <span className="ms-2 shrink-0 font-mono text-xs text-muted-foreground">
                {option.size ?? option.formats}
              </span>
            </MenuLinkItem>
          ))}
        </MenuPopup>
      </Menu>
    </div>
  );
}

/** A single download button for the detected platform, no menu. */
export function PrimaryDownloadButton({ className, size = "cta-lg" }) {
  const t = useTranslations();
  const primary = usePrimaryDownload(t);

  return (
    <Button className={className} render={optionLink(primary)} size={size}>
      <OsIcon option={primary} />
      {primary.label}
    </Button>
  );
}
