import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * The body of both 404 pages: the in-locale one (app/[locale]/not-found.js)
 * and the static global one for URLs that match no route at all
 * (app/global-not-found.js). It takes plain strings and full hrefs and uses
 * next/link, so it works without the next-intl provider.
 */
export default function NotFoundSheet({
  downloadsHref,
  downloadsLabel,
  eyebrow,
  homeHref,
  homeLabel,
  lead,
  title,
}) {
  return (
    <main className="sheet py-[clamp(48px,9vw,128px)]!">
      <p className="cap flex items-center gap-2.5 text-muted-foreground">
        <span aria-hidden="true" className="marker" />
        {eyebrow}
      </p>
      <h1 className="mt-5 max-w-[18ch] text-balance font-heading text-[clamp(36px,10.6vw,52px)] font-medium leading-[1.04] tracking-[-0.04em] md:text-[52px] lg:text-[60px]">
        {title}
      </h1>
      <p className="mt-5 max-w-[52ch] font-sans text-[17px] leading-relaxed text-muted-foreground md:text-lg">
        {lead}
      </p>
      <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
        <Link
          className="inline-flex h-12 items-center justify-center gap-2 border border-primary bg-primary px-[22px] font-sans text-[15.5px] font-medium text-primary-foreground transition-colors hover:bg-primary/86 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          href={homeHref}
        >
          {homeLabel}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <Link
          className="inline-flex h-12 items-center justify-center gap-2 border border-input bg-card px-[22px] font-sans text-[15.5px] font-medium text-foreground transition-colors hover:border-muted-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          href={downloadsHref}
        >
          {downloadsLabel}
        </Link>
      </div>
    </main>
  );
}
