"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Body copy, headings and quotes keep a reading measure; figures run wider. */
export const MEASURE_MAX = "max-w-[65ch]";

export function Measure({ as: Tag = "div", className, children, ...props }) {
  return (
    <Tag className={cn("w-full", MEASURE_MAX, className)} {...props}>
      {children}
    </Tag>
  );
}

/** Small uppercase label with the copper square in front of it. */
export function CellLabel({ children, className }) {
  return (
    <span
      className={cn(
        "cap flex items-center gap-2.5 text-muted-foreground",
        className,
      )}
    >
      <span aria-hidden="true" className="marker" />
      {children}
    </span>
  );
}

/** An outbound link: ink text, copper underline, the external-link arrow. */
export function ExtLink({ className, children, href }) {
  return (
    <a
      className={cn(
        "inline-flex items-baseline gap-0.5 text-foreground underline decoration-copper decoration-1 underline-offset-[3px] transition-colors hover:text-copper",
        className,
      )}
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
      <ArrowUpRight
        aria-hidden="true"
        className="size-3.5 shrink-0 self-center opacity-70"
      />
    </a>
  );
}

export function Prose({ className, children }) {
  return (
    <div
      className={cn(
        "w-full space-y-5 font-sans text-[17px] leading-[1.7] text-secondary-foreground md:text-[18px]",
        MEASURE_MAX,
        "[&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic",
        "[&_ol]:list-none [&_ol]:space-y-2.5 [&_ol]:[counter-reset:step] [&_li]:relative [&_li]:ps-9 [&_li]:[counter-increment:step]",
        "[&_li]:before:absolute [&_li]:before:start-0 [&_li]:before:top-[0.2em] [&_li]:before:font-mono [&_li]:before:text-[13px] [&_li]:before:text-copper [&_li]:before:content-[counter(step,decimal-leading-zero)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * One numbered section of the article. The id is the anchor the table of
 * contents points at; `scroll-mt` clears the sticky header.
 */
export function ArticleSection({ children, first, id, kicker, num, title }) {
  return (
    <section
      className={cn(
        "scroll-mt-24",
        first ? "pb-14 md:pb-20" : "border-t border-border py-14 md:py-20",
      )}
      id={id}
    >
      <header className="mb-8 max-w-[44rem] md:mb-10">
        <div className="mb-4 flex items-center gap-3">
          <span className="font-mono text-[13px] leading-none text-copper tabular-nums">
            {num}
          </span>
          <span aria-hidden="true" className="h-px w-6 bg-sheet-line" />
          <span className="cap text-muted-foreground">{kicker}</span>
        </div>
        <h2 className="text-balance font-heading text-[30px] font-medium leading-[1.08] tracking-[-0.035em] text-foreground md:text-[38px] lg:text-[42px]">
          {title}
        </h2>
      </header>
      <div className="flex flex-col gap-10">{children}</div>
    </section>
  );
}

export function PullQuote({ className, children, large }) {
  return (
    <blockquote
      className={cn(
        "relative w-full py-2 ps-6 text-left font-heading font-medium text-foreground",
        MEASURE_MAX,
        large
          ? "text-[26px] leading-[1.22] tracking-[-0.03em] md:text-[32px]"
          : "text-[21px] leading-[1.35] tracking-[-0.02em] md:text-[24px]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "marker absolute start-0",
          large
            ? "top-[calc(0.5rem+0.61em-3.5px)]"
            : "top-[calc(0.5rem+0.675em-3.5px)]",
        )}
      />
      {children}
    </blockquote>
  );
}

export function StraightAside({ children }) {
  return (
    <aside
      className={cn(
        "w-full border border-border bg-muted p-5 md:p-6",
        MEASURE_MAX,
      )}
    >
      <CellLabel className="mb-4">Worth being straight about</CellLabel>
      <div className="space-y-3 font-sans text-[15px] leading-[1.65] text-secondary-foreground">
        {children}
      </div>
    </aside>
  );
}

export function FigureChrome({ number, title, hint, children, note }) {
  return (
    <figure className="w-full border border-border bg-card">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-muted px-4 py-3 md:px-5">
        <CellLabel className="text-foreground">
          <span className="tabular-nums">Figure {number}</span>
        </CellLabel>
        <span className="font-sans text-[15px] font-medium tracking-[-0.01em] text-foreground md:text-base">
          {title}
        </span>
        {hint ? (
          <span className="ms-auto font-mono text-xs text-muted-foreground tabular-nums">
            {hint}
          </span>
        ) : null}
      </div>
      <div className="p-4 md:p-6">{children}</div>
      {note ? (
        <figcaption className="border-t border-border px-4 py-3 font-sans text-[13px] leading-relaxed text-muted-foreground md:px-5">
          {note}
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * Holds a wide SVG diagram. On phones the diagram keeps a readable size and
 * scrolls sideways instead of shrinking its labels to nothing; `center`
 * starts it scrolled to the middle (for symmetric drawings like the tree).
 */
export function ScrollFigure({ center, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (center && el && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    }
  }, [center]);

  return (
    <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0" ref={ref}>
      {children}
    </div>
  );
}

/** Two-line legend/caption under an interactive figure. */
export function FigureCaption({ children, className }) {
  return (
    <p
      className={cn(
        "mt-5 mb-0 max-w-[65ch] font-sans text-[15px] leading-relaxed text-secondary-foreground",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Row of controls under an interactive figure. */
export function FigureControls({ children, className }) {
  return (
    <div
      className={cn(
        "mt-5 flex flex-wrap items-center gap-2.5 border-t border-border pt-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** A square checkbox styled as part of the figure's control row. */
export function FigureToggle({ checked, children, onChange }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 font-sans text-sm text-foreground">
      <input
        checked={checked}
        className="peer sr-only"
        onChange={onChange}
        type="checkbox"
      />
      <span
        aria-hidden="true"
        className="flex size-4 shrink-0 items-center justify-center border border-input bg-card peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-background"
      >
        <span
          className={cn("size-2", checked ? "bg-copper" : "bg-transparent")}
        />
      </span>
      {children}
    </label>
  );
}

export function StatStrip({ items }) {
  return (
    <div className="grid w-full grid-cols-1 border-s border-t border-border sm:grid-cols-3">
      {items.map((item) => (
        <div
          className="border-e border-b border-border p-5 md:p-6"
          key={item.label}
        >
          <div className="font-mono text-[30px] leading-none tracking-[-0.04em] text-foreground tabular-nums md:text-[36px]">
            {item.value}
          </div>
          <div className="mt-3 font-sans text-[13.5px] leading-snug text-muted-foreground">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}

export const TOC = [
  { id: "fingerprint", num: "01", label: "The fingerprint" },
  { id: "names", num: "02", label: "Names, not addresses" },
  { id: "hole-punching", num: "03", label: "Speed & hole punching" },
  { id: "nearby", num: "04", label: "Nearby, on your Wi-Fi" },
  { id: "roaming", num: "05", label: "Roaming across networks" },
  { id: "resume", num: "06", label: "Resuming after sleep" },
  { id: "no-accounts", num: "07", label: "No accounts, no server" },
  { id: "pairing", num: "08", label: "Pairing your own devices" },
];
