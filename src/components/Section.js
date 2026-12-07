import { cn } from "@/lib/utils";

/**
 * One framed sheet: a bordered box of the shared page width, 32px below the
 * previous one (see the `sheet` utility in globals.css). Every band of every
 * page is one of these, which is what gives the site its stacked, spec-sheet
 * rhythm.
 */
export function Section({
  children,
  className = "",
  containerClassName = "",
  id,
}) {
  return (
    <section
      className={cn("sheet scroll-mt-28", className)}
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
}) {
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
          className="inline-flex items-center bg-muted px-2.5 py-1.5 font-sans text-[13.5px] leading-none text-secondary-foreground"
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
          className="max-w-[58ch] font-sans text-[17px] leading-relaxed text-muted-foreground md:text-lg"
        >
          {deck}
        </p>
      ) : null}
    </div>
  );
}
