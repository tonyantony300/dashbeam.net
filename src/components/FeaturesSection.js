"use client";

import { useTranslations } from "next-intl";
import { Section, SectionOpener } from "@/components/Section";
import { tx } from "@/lib/tx";

const ITEM_FALLBACKS = {
  anyFileAnySize: {
    title: "Any File, Any Size.",
    description:
      "Send files or whole folders of any size, verified end-to-end with BLAKE3 integrity checks.",
  },
  multiGigabit: {
    title: "Multi-Gigabit Speeds.",
    description:
      "Saturates fast local and remote connections for lightning-quick transfers.",
  },
  resumableMultiPeer: {
    title: "Resumable & Multi-Peer.",
    description:
      "Interrupted transfers pick up where they left off, and one send can reach many peers at once.",
  },
  previewHistory: {
    title: "Preview & History.",
    description:
      "See what's inside before you download, and keep a local log of every transfer.",
  },
  dialByKey: {
    title: "Dial by Key.",
    description: "Connect using a device's identity, not its IP address.",
  },
  roaming: {
    title: "Roaming.",
    description:
      "Switch Wi-Fi, cellular, or networks mid-transfer without dropping the connection.",
  },
  selfHostRelays: {
    title: "Self-Host Relays.",
    description:
      "Run your own relay for unthrottled remote transfers (Settings → Infra).",
  },
  advancedDebugMode: {
    title: "Advanced Debug Mode.",
    description:
      "Opt-in diagnostics show exactly what's happening under the hood.",
  },
  lightweightFree: {
    title: "Lightweight & Free.",
    description: "Small installs, open source, and no limits.",
  },
};

const GROUP_FALLBACKS = {
  performance: "Performance",
  connectivity: "Connectivity",
  other: "Other",
};

// Grouped into three ruled columns rather than one flat grid: reads as a spec
// sheet instead of a wall of claims. Nearby / Paired devices / Code-Link-QR are deliberately left out -
// Ways to Send already carries those in depth.
const FEATURE_GROUPS = [
  {
    key: "performance",
    items: [
      { key: "anyFileAnySize" },
      { key: "multiGigabit" },
      { key: "resumableMultiPeer" },
    ],
  },
  {
    key: "connectivity",
    items: [
      { key: "dialByKey" },
      { key: "roaming" },
      { key: "selfHostRelays" },
    ],
  },
  {
    key: "other",
    items: [
      { key: "previewHistory" },
      { key: "advancedDebugMode" },
      { key: "lightweightFree" },
    ],
  },
];

export default function FeaturesSection() {
  const t = useTranslations("features");

  return (
    <Section id="features-section">
      <SectionOpener
        deck={tx(
          t,
          "deck",
          "No accounts, no quotas, no ceiling. These are the guarantees behind every transfer.",
        )}
        title={tx(t, "title", `${t("titleLine1")} ${t("titleLine2")}`)}
      />

      <div className="grid gap-4 md:grid-cols-3">
        {FEATURE_GROUPS.map((group) => (
          <div className="border border-border" key={group.key}>
            <p className="cap flex items-center gap-2.5 border-b border-border bg-muted px-[18px] py-3.5 text-muted-foreground">
              <span aria-hidden="true" className="marker" />
              {tx(t, `groups.${group.key}.label`, GROUP_FALLBACKS[group.key])}
            </p>
            {group.items.map(({ key }, index) => (
              <div
                className={index > 0 ? "border-t border-border p-[18px]" : "p-[18px]"}
                key={key}
              >
                <h3 className="font-sans text-lg font-medium leading-snug tracking-[-0.02em]">
                  {tx(t, `items.${key}.title`, ITEM_FALLBACKS[key].title)}
                </h3>
                <p className="mt-1.5 font-sans text-[14.5px] leading-relaxed text-muted-foreground">
                  {tx(t, `items.${key}.description`, ITEM_FALLBACKS[key].description)}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Section>
  );
}
