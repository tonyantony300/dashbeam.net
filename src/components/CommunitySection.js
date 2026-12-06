"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import GithubIcon from "@/components/GithubIcon";
import { Section, SectionOpener } from "@/components/Section";
import { Button } from "@/components/ui/button";
import { DONATE_OPTIONS } from "@/components/donateOptions";
import { LANGUAGES } from "@/constants/languages";
import { GITHUB_REPO_URL, GITHUB_STAR_COUNT } from "@/lib/seo";
import { tx } from "@/lib/tx";

const DISCORD_URL = "https://discord.gg/xwb7z22Eve";

const AVATAR_IMAGES = [
  "/dp-one.png",
  "/dp-two.png",
  "/dp-three.jpeg",
  "/dp-four.jpeg",
  "/dp-five.png",
  "/dp-six.png",
];

function DiscordIcon({ className }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

/**
 * Who builds it and how to back it: the statement, three plain facts in small
 * cells, then the two ways in (talk to us, fund us) side by side.
 */
export default function CommunitySection() {
  const t = useTranslations("community");
  const d = useTranslations("downloadsPage.donate");

  const stats = [
    { value: GITHUB_STAR_COUNT, label: tx(t, "stats.stars", "GitHub stars") },
    { value: "AGPL-3.0", label: t("subtitle") },
    { value: String(LANGUAGES.length), label: tx(t, "stats.languages", "Languages") },
  ];

  return (
    <Section id="community-section">
      <SectionOpener deck={t("description")} title={t("title")} />

      <ul className="-mt-2 flex flex-wrap justify-center gap-3 md:-mt-4">
        {stats.map((stat) => (
          <li className="min-w-[150px] border border-border px-6 py-4 text-center" key={stat.label}>
            <p className="font-sans text-[26px] font-medium leading-tight tracking-[-0.03em]">
              {stat.value}
            </p>
            <p className="font-sans text-[13.5px] text-muted-foreground">{stat.label}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-4 border border-border p-6 md:p-7">
          <h3 className="font-sans text-xl font-medium tracking-[-0.025em]">
            {t("cardTitle")}
          </h3>
          <div className="flex items-center">
            {AVATAR_IMAGES.map((src, index) => (
              <Image
                alt=""
                className={`size-9 rounded-full border-2 border-card object-cover ${index > 0 ? "-ml-2" : ""}`}
                height={36}
                key={src}
                src={src}
                width={36}
              />
            ))}
            <span className="ml-3 font-sans text-sm text-muted-foreground">
              {t("othersCount")}
            </span>
          </div>
          <p className="font-sans text-[15px] leading-relaxed text-muted-foreground">
            {t("cardDescription")}
          </p>
          <p className="font-sans text-[15px] leading-relaxed text-muted-foreground">
            {t("cardDescription2")}
          </p>
          <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
            <Button
              render={
                <a href={DISCORD_URL} rel="noopener noreferrer" target="_blank" />
              }
              size="cta"
            >
              <DiscordIcon className="size-4" />
              {t("discordButton")}
            </Button>
            <Button
              render={
                <a href={GITHUB_REPO_URL} rel="noopener noreferrer" target="_blank" />
              }
              size="cta"
              variant="outline"
            >
              <GithubIcon className="shrink-0" size={16} />
              {t("githubStars")}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-4 border border-border p-6 md:p-7" id="support">
          <h3 className="font-sans text-xl font-medium tracking-[-0.025em]">
            {d("title")}
          </h3>
          <span className="inline-flex items-center gap-2 self-start bg-muted px-2.5 py-1.5 font-sans text-[13px] text-secondary-foreground">
            <span aria-hidden="true" className="marker" />
            {d("badge")}
          </span>
          <p className="font-sans text-[15px] leading-relaxed text-muted-foreground">
            {d("description")}
          </p>
          <p className="font-sans text-[15px] font-medium">{d("keepsAlive")}</p>
          <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
            {DONATE_OPTIONS.map(({ id, label, href, Icon, iconSize }) => (
              <Button
                key={id}
                render={<a href={href} rel="noopener noreferrer" target="_blank" />}
                size="cta"
                variant="outline"
              >
                <Icon aria-hidden="true" size={iconSize} />
                {label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
