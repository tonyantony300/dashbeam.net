import { cn } from "@/lib/utils";

/**
 * Every page opener on the site — the `PageHero` bands, the /downloads
 * photograph, the /contact card — stands to the same height, so moving between
 * pages doesn't shift where the first fold lands. It's a floor rather than a
 * fixed height: a long title in a translated locale is still allowed to push
 * the band taller.
 */
export const PAGE_OPENER_MIN_H =
  "min-h-[380px] md:min-h-[420px] lg:min-h-[460px]";

/**
 * One framed sheet: a bordered box of the shared page width, 32px below the
 * previous one (see the `sheet` utility in globals.css). Every band of every
 * page is one of these, which is what gives the site its stacked, spec-sheet
 * rhythm.
 *
 * `tone="inverse"` is a dark sheet. Inner pages use it for their openers and
 * set light text inside, so it has to stay dark rather than turn white.
 */
export function Section({
  children,
  className = "",
  containerClassName = "",
  id,
  tone = "default",
}) {
  const isInverse = tone === "inverse";

  return (
    <section
      className={cn(
        "sheet scroll-mt-28",
        isInverse &&
          "border-surface-inverse bg-surface-inverse text-surface-inverse-foreground",
        className,
      )}
      id={id}
    >
      <div className={cn("relative w-full", containerClassName)}>
        {children}
      </div>
    </section>
  );
}

/**
 * A section opens with a large centred title, an optional deck under it, and
 * an optional eyebrow set as a small grey chip above (used only where it says
 * something, like a running time). `align="left"` is for openers that sit in a
 * column, such as beside a list.
 */
export function SectionOpener({
  align = "center",
  className = "",
  deck,
  eyebrow,
  title,
  tone = "default",
}) {
  const isInverse = tone === "inverse";
  const isCenter = align === "center";

  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-4 md:mb-14",
        isCenter && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "inline-flex items-center px-2.5 py-1.5 font-sans text-[13.5px] leading-none",
            isInverse
              ? "bg-surface-inverse-border text-surface-inverse-foreground"
              : "bg-muted text-secondary-foreground",
          )}
        >
          {eyebrow}
        </p>
      ) : null}

      <h2
        className={cn(
          "text-balance whitespace-pre-line font-heading text-[34px] font-medium leading-[1.06] tracking-[-0.04em] md:text-[48px] lg:text-[60px]",
          isCenter ? "max-w-[22ch]" : "max-w-[18ch]",
        )}
      >
        {title}
      </h2>

      {deck ? (
        <p
          className={cn(
            "max-w-[58ch] font-sans text-[17px] leading-relaxed md:text-lg",
            isInverse ? "text-surface-inverse-muted" : "text-muted-foreground",
          )}
        >
          {deck}
        </p>
      ) : null}
    </div>
  );
}
