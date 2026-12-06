"use client";

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { WEB_APP_URL } from "@/constants/downloads";
import { PhoneApp } from "@/components/mocks/AppMocks";
import { Button } from "@/components/ui/button";
import { tx } from "@/lib/tx";

/** Five-pixel squares in each corner of a frame, like crop marks on a print. */
export function CropMarks() {
  return (
    <span aria-hidden="true">
      <span className="absolute left-1.5 top-1.5 size-[5px] bg-secondary-foreground" />
      <span className="absolute right-1.5 top-1.5 size-[5px] bg-secondary-foreground" />
      <span className="absolute bottom-1.5 left-1.5 size-[5px] bg-secondary-foreground" />
      <span className="absolute bottom-1.5 right-1.5 size-[5px] bg-secondary-foreground" />
    </span>
  );
}

/**
 * The core promise, set beside the phone app: no upload step, so no size cap
 * and nothing stored. Followed by the three guarantees that back it up.
 */
export default function AnySizeSection() {
  const t = useTranslations("hero");

  const facts = [
    {
      title: tx(t, "features.fast.title", "Fast"),
      description: tx(
        t,
        "features.fast.description",
        "DashBeam can saturate a 4Gbps connection.",
      ),
    },
    {
      title: tx(t, "features.resumable.title", "Resumable fetching"),
      description: tx(
        t,
        "features.resumable.description",
        "Interrupted downloads pick up where they left off.",
      ),
    },
    {
      title: tx(t, "features.integrity.title", "Integrity checks"),
      description: tx(
        t,
        "features.integrity.description",
        "Data is automatically verified for correctness on both send and receive.",
      ),
    },
  ];

  return (
    <section className="sheet scroll-mt-28" id="any-size-section">
      <div className="grid items-center gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
        <div className="relative flex min-h-[380px] items-end justify-center overflow-hidden border border-border bg-frame px-6 pt-12 md:min-h-[440px]">
          <CropMarks />
          <PhoneApp className="w-[min(240px,62%)] text-[11px]" cropped mode="idle" />
        </div>

        <div>
          <h2 className="max-w-[16ch] text-balance font-heading text-[32px] font-medium leading-[1.06] tracking-[-0.035em] md:text-[44px] lg:text-[48px]">
            {tx(t, "features.free.title", "Free, for files & folders of any size")}
          </h2>
          <p className="mt-5 max-w-[54ch] font-sans text-[17px] leading-normal text-muted-foreground md:text-lg">
            {tx(
              t,
              "features.free.description",
              "DashBeam works by connecting sender and receiver directly, so there's no need to upload to a server, which means your transfers are truly private.",
            )}
          </p>

          <ul className="mt-8 grid gap-2.5 sm:grid-cols-3">
            {facts.map((fact) => (
              <li className="border border-border p-4" key={fact.title}>
                <p className="flex items-center gap-2.5 font-sans font-medium tracking-[-0.015em]">
                  <span aria-hidden="true" className="marker" />
                  {fact.title}
                </p>
                <p className="mt-1.5 font-sans text-sm leading-relaxed text-muted-foreground">
                  {fact.description}
                </p>
              </li>
            ))}
          </ul>

          <Button
            className="mt-8"
            render={
              <a href={WEB_APP_URL} rel="noopener noreferrer" target="_blank" />
            }
            size="cta"
          >
            {t("sendNow")}
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
