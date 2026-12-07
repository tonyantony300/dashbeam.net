"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Heart, Menu as MenuIcon } from "lucide-react";
import GithubIcon from "@/components/GithubIcon";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle, { THEME_OPTIONS } from "@/components/ThemeToggle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuLinkItem,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { LANGUAGES } from "@/constants/languages";
import { pathForLocale } from "@/content/rivals";
import { DONATE_OPTIONS } from "@/components/donateOptions";
import { GITHUB_REPO_URL, GITHUB_STAR_COUNT } from "@/lib/seo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { key: "footer.howItWorks", href: "/under-the-hood" },
  { key: "footer.compare", href: "/compare" },
  { key: "footer.downloads", href: "/downloads" },
  { key: "footer.contactUs", href: "/contact" },
];

export default function Header() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  return (
    <>
      {/* z-50 matches the portal layer used by select/menu/tooltip popups.
          Anything higher paints the header over its own dropdowns, since
          those portal into the end of <body> and only win the tie on DOM
          order. It still clears every in-page layer (max z-40). Framed like
          the sheets below it, and pinned 12px from the top. */}
      <header className="sheet sticky top-3 z-50 mt-3 flex h-16 items-center py-0 md:h-[72px]">
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 xl:gap-6">
            {/* The language switcher rides with the brand name. Below lg it
                lives in the overflow menu instead. */}
            <div className="flex min-w-0 items-center gap-3">
              <Link
                className="inline-flex min-w-0 shrink items-center gap-2.5 transition-opacity hover:opacity-70"
                href="/"
              >
                <Image
                  alt=""
                  className="size-6 shrink-0 md:size-[26px]"
                  height={26}
                  priority
                  src="/Altsendmelogo.png"
                  width={26}
                />
                <span className="block truncate font-sans text-lg font-semibold tracking-[-0.03em] md:text-[19px]">
                  {t("common.logo")}
                </span>
              </Link>

              <div className="hidden shrink-0 lg:block">
                <LanguageSwitcher />
              </div>
            </div>

            {/* Below xl these live in the overflow menu instead: with the
                utility cluster beside them, translated labels (German, French,
                Russian) don't fit any narrower. */}
            <nav className="hidden items-center gap-5 xl:flex">
              {NAV_LINKS.map(({ key, href }) => (
                <Link
                  className="cap whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
                  href={href}
                  key={key}
                >
                  {t(key)}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 md:gap-2">
            {/* A quiet ghost control, not a filled button, so it never
                competes with "Get the app". It opens the three platforms
                rather than picking one for the visitor. */}
            <Menu>
              <MenuTrigger
                aria-label={t("common.donate")}
                className={cn(buttonVariants({
                  className:
                    "cap hidden h-10 gap-1.5 text-muted-foreground hover:text-foreground lg:inline-flex",
                  size: "sm",
                  variant: "ghost",
                }))}
              >
                <Heart
                  aria-hidden="true"
                  className="fill-[#e5484d] text-[#e5484d]"
                  size={14}
                />
                {/* Icon only until there's room for the word. */}
                <span aria-hidden="true" className="hidden 2xl:inline">
                  {t("common.donate")}
                </span>
              </MenuTrigger>
              <MenuPopup align="end" className="w-56 font-sans">
                {DONATE_OPTIONS.map(({ id, label, href, Icon, iconSize }) => (
                  <MenuLinkItem
                    key={id}
                    render={
                      <a
                        href={href}
                        rel="noopener noreferrer"
                        target="_blank"
                      />
                    }
                  >
                    <Icon aria-hidden="true" size={iconSize} />
                    {label}
                  </MenuLinkItem>
                ))}
              </MenuPopup>
            </Menu>

            <ThemeToggle className="hidden lg:inline-flex" compact />

            {/* Social proof stays visible at every width: it is the one piece
                of the utility cluster that earns its space on mobile. It sits
                after the donate and theme icons, right beside "Get the app". */}
            <a
              aria-label={t("header.starsAria", { count: GITHUB_STAR_COUNT })}
              className="inline-flex h-10 shrink-0 items-center gap-2.5 border border-sheet-line px-3 font-sans text-xs font-medium tracking-[0.04em] text-secondary-foreground transition-colors hover:border-muted-foreground"
              href={GITHUB_REPO_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <GithubIcon className="shrink-0" size={15} />
              <span aria-hidden="true" className="hidden h-3.5 w-px bg-sheet-line sm:block" />
              <span>★ {GITHUB_STAR_COUNT}</span>
            </a>

            {/* Hidden on phones so the brand name has room; Downloads is
                still one tap away in the overflow menu. */}
            <Button
              className="cap hidden h-10 px-[18px] sm:inline-flex sm:h-10"
              render={<Link href="/downloads" />}
            >
              {t("header.getApp")}
            </Button>

            <Menu>
              <MenuTrigger
                aria-label={t("header.menu")}
                className={cn(buttonVariants({
                  className: "size-10 border-sheet-line sm:size-10 xl:hidden",
                  variant: "outline",
                }))}
              >
                <MenuIcon aria-hidden="true" size={18} strokeWidth={2.25} />
              </MenuTrigger>
              <MenuPopup align="end" className="w-56 font-sans">
                <MenuGroup>
                  {NAV_LINKS.map(({ key, href }) => (
                    <MenuLinkItem key={key} render={<Link href={href} />}>
                      {t(key)}
                    </MenuLinkItem>
                  ))}
                </MenuGroup>

                <MenuSeparator />

                <MenuGroup>
                  <MenuGroupLabel className="flex items-center gap-1.5">
                    <Heart
                      aria-hidden="true"
                      className="fill-[#e5484d] text-[#e5484d]"
                      size={12}
                    />
                    {t("common.donate")}
                  </MenuGroupLabel>
                  {DONATE_OPTIONS.map(({ id, label, href, Icon, iconSize }) => (
                    <MenuLinkItem
                      key={id}
                      render={
                        <a
                          href={href}
                          rel="noopener noreferrer"
                          target="_blank"
                        />
                      }
                    >
                      <Icon aria-hidden="true" size={iconSize} />
                      {label}
                    </MenuLinkItem>
                  ))}
                </MenuGroup>

                <MenuSeparator />

                <MenuLinkItem
                  render={
                    <a
                      href={GITHUB_REPO_URL}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  }
                >
                  <GithubIcon size={16} />
                  {t("footer.sourceCode")}
                </MenuLinkItem>

                <MenuSeparator />

                <MenuGroup>
                  <MenuGroupLabel>{t("header.language")}</MenuGroupLabel>
                  <MenuRadioGroup
                    onValueChange={(value) => {
                      if (value && value !== locale) {
                        router.replace(pathForLocale(pathname, value), { locale: value });
                      }
                    }}
                    value={locale}
                  >
                    {LANGUAGES.map((language) => (
                      <MenuRadioItem key={language.code} value={language.code}>
                        <span className="flex items-center gap-2 whitespace-nowrap">
                          <span aria-hidden="true">{language.flag}</span>
                          {language.name}
                        </span>
                      </MenuRadioItem>
                    ))}
                  </MenuRadioGroup>
                </MenuGroup>

                <MenuSeparator />

                <MenuGroup>
                  <MenuGroupLabel>{t("header.theme")}</MenuGroupLabel>
                  <MenuRadioGroup
                    onValueChange={(value) => {
                      if (value) setTheme(value);
                    }}
                    value={theme ?? "system"}
                  >
                    {THEME_OPTIONS.map(({ value, label, Icon }) => (
                      <MenuRadioItem key={value} value={value}>
                        <span className="flex items-center gap-2">
                          <Icon aria-hidden="true" className="size-4" />
                          {label}
                        </span>
                      </MenuRadioItem>
                    ))}
                  </MenuRadioGroup>
                </MenuGroup>
              </MenuPopup>
            </Menu>
          </div>
        </div>
      </header>
    </>
  );
}
