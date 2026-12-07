import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/Section";
import { cn } from "@/lib/utils";

/**
 * The opening sheet of every page that isn't the landing page.
 *
 * It is set like the landing hero: an optional back link, an optional grey
 * chip, a headline on the same scale as the landing page and the section
 * titles (60px on desktop), a lead paragraph, and an optional row of actions.
 * Pass `art` to put a picture in a right-hand column on wide screens, and
 * `artClassName` to style or hide that column (e.g. "hidden lg:flex").
 */
export default function PageHero({
  actions,
  art,
  artClassName = "",
  backHref,
  backLabel,
  children,
  className = "",
  eyebrow,
  id,
  lead,
  meta,
  title,
}) {
  const copy = (
    <div className="flex flex-col items-start">
      {backHref ? (
        <Link
          className="cap mb-6 inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
          href={backHref}
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          {backLabel}
        </Link>
      ) : null}

      {eyebrow ? (
        <p className="mb-4 inline-flex items-center gap-2 bg-muted px-2.5 py-1.5 font-sans text-sm text-secondary-foreground">
          {eyebrow}
        </p>
      ) : null}

      <h1 className="max-w-[20ch] text-balance font-heading text-[clamp(36px,10.6vw,52px)] font-medium leading-[1.04] tracking-[-0.04em] md:text-[52px] lg:text-[60px]">
        {title}
      </h1>

      {meta ? (
        <p className="mt-4 font-sans text-sm text-muted-foreground">{meta}</p>
      ) : null}

      {lead ? (
        <p className="mt-5 max-w-[58ch] font-sans text-[17px] leading-relaxed text-muted-foreground md:text-lg">
          {lead}
        </p>
      ) : null}

      {actions ? (
        <div className="mt-8 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap">
          {actions}
        </div>
      ) : null}

      {children}
    </div>
  );

  return (
    <Section className={cn("py-[clamp(32px,5vw,72px)]!", className)} id={id}>
      {art ? (
        <div className="grid items-center gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
          {copy}
          <div
            className={cn(
              "relative mx-auto flex w-full max-w-md items-center justify-center lg:max-w-none",
              artClassName,
            )}
          >
            {art}
          </div>
        </div>
      ) : (
        copy
      )}
    </Section>
  );
}
