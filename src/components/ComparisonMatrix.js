"use client";

import { cn } from "@/lib/utils";

export const STATUS = {
  yes: "yes",
  no: "no",
  partial: "partial",
  limited: "limited",
  lanOnly: "lanOnly",
};

const TABLE_CELL_TEXT =
  "font-sans text-xs leading-relaxed text-muted-foreground sm:text-sm";
const TABLE_HEADER_TEXT =
  "font-sans text-xs font-semibold leading-snug text-foreground sm:text-sm";

/**
 * The answer as a word with a small square in front of it, the same marker
 * used across the site: filled for yes (copper in the highlighted column),
 * hollow for no, copper for anything in between (LAN only, partial, limited).
 */
function StatusMark({ status, highlighted }) {
  if (status === STATUS.yes) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "size-[7px] shrink-0",
          highlighted ? "bg-copper" : "bg-foreground",
        )}
      />
    );
  }
  if (status === STATUS.no) {
    return (
      <span
        aria-hidden="true"
        className="size-[7px] shrink-0 border border-muted-foreground/70"
      />
    );
  }
  return <span aria-hidden="true" className="size-[7px] shrink-0 bg-copper/55" />;
}

function StatusCell({
  status,
  label,
  detail = null,
  align = "center",
  highlighted = false,
}) {
  const isEnd = align === "end";
  const tone =
    status === STATUS.yes
      ? "text-foreground"
      : status === STATUS.no
        ? "text-muted-foreground"
        : "text-copper";

  return (
    <div className={cn("flex flex-col gap-1", isEnd ? "items-end" : "items-center")}>
      <span
        className={cn(
          "inline-flex items-center gap-2 font-sans text-xs font-medium sm:text-sm",
          tone,
        )}
      >
        <StatusMark highlighted={highlighted} status={status} />
        {label}
      </span>
      {detail ? (
        <span className={cn(TABLE_CELL_TEXT, isEnd ? "text-right" : "text-center")}>
          {detail}
        </span>
      ) : null}
    </div>
  );
}

function TextCell({ label, align = "center" }) {
  const textAlign = align === "end" ? "text-right" : "text-center";

  return (
    <span className={`block ${textAlign} ${TABLE_CELL_TEXT}`}>{label}</span>
  );
}

function renderCell(cell, { align = "center", highlighted = false } = {}) {
  if (cell.kind === "status") {
    return (
      <StatusCell
        align={align}
        detail={cell.detail}
        highlighted={highlighted}
        label={cell.label}
        status={cell.status}
      />
    );
  }

  return <TextCell label={cell.label} align={align} />;
}

export function status(statusKey, label, { compact = false, detail = null } = {}) {
  return { kind: "status", status: statusKey, label, compact, detail };
}

export function text(label) {
  return { kind: "text", label };
}

/** Mobile: stacked feature cards. Desktop: scrollable table with sticky labels. */
export default function ComparisonMatrix({
  columns,
  rows,
  sections,
  highlightColumnIndex = 0,
}) {
  const tableRows = sections
    ? sections.flatMap((section) => [
        { kind: "section", title: section.title },
        ...section.rows,
      ])
    : rows;

  return (
    <>
      {/* Mobile / tablet stacked cards */}
      <div className="space-y-3 lg:hidden">
        {tableRows.map((row) => {
          if (row.kind === "section") {
            return (
              <p
                key={row.title}
                className="pt-2 font-sans text-sm font-semibold uppercase tracking-[0.12em] text-table-accent sm:text-base"
              >
                {row.title}
              </p>
            );
          }

          return (
            <article
              key={row.feature}
              className={`rounded-card border border-border p-4 sm:p-5 ${
                row.highlighted ? "bg-table-surface-highlight" : "bg-table-surface"
              }`}
            >
              {row.feature ? (
                <h3
                  className={`font-sans text-base font-semibold sm:text-lg ${
                    row.highlighted ? "text-table-accent" : "text-foreground"
                  }`}
                >
                  {row.feature}
                </h3>
              ) : null}
              <ul className={row.feature ? "mt-4" : ""}>
                {columns.map((col, colIndex) => {
                  const cell = row.values[colIndex];
                  const isHighlighted = colIndex === highlightColumnIndex;

                  return (
                    <li
                      key={`${row.feature}-${col}`}
                      className={`grid grid-cols-[minmax(0,1fr)_minmax(5.5rem,9.5rem)] items-center gap-x-4 px-2 py-3 ${
                        colIndex > 0 ? "border-t border-border" : ""
                      } ${isHighlighted ? "rounded-md bg-table-surface-highlight" : ""}`}
                    >
                      <span
                        className={`min-w-0 font-sans text-sm ${
                          isHighlighted
                            ? "font-semibold text-table-accent"
                            : "font-medium text-foreground"
                        }`}
                      >
                        {col}
                      </span>
                      <div className="flex justify-end">
                        {renderCell(cell, { align: "end", highlighted: isHighlighted })}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="hidden lg:block">
        <div className="overflow-x-auto rounded-card border border-border bg-table-surface">
          <table className="w-full min-w-[1040px] border-collapse">
            <thead>
              <tr className="border-b border-border bg-table-header">
                <th
                  className={`sticky left-0 z-30 w-48 min-w-48 border-r border-border bg-table-header px-5 py-4 text-left ${TABLE_HEADER_TEXT}`}
                >
                  {/* feature column */}
                </th>
                {columns.map((col, index) => (
                  <th
                    key={col}
                    className={`min-w-[9.5rem] border-r border-border px-5 py-4 text-center last:border-r-0 ${TABLE_HEADER_TEXT} ${
                      index === highlightColumnIndex
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(() => {
                let dataRowIndex = 0;

                return tableRows.map((row) => {
                  if (row.kind === "section") {
                    return (
                      <tr key={row.title} className="border-b border-border">
                        <th
                          colSpan={columns.length + 1}
                          scope="colgroup"
                          className="sticky left-0 bg-table-header px-5 py-3 text-left font-sans text-xs font-semibold uppercase tracking-[0.12em] text-table-accent sm:text-sm"
                        >
                          {row.title}
                        </th>
                      </tr>
                    );
                  }

                  const zebra = dataRowIndex % 2 === 1 && !row.highlighted;
                  dataRowIndex += 1;

                  return (
                    <tr
                      key={row.feature}
                      className={`border-b border-border last:border-b-0 ${
                        row.highlighted
                          ? "bg-table-surface-highlight"
                          : zebra
                            ? "bg-table-surface-alt"
                            : ""
                      }`}
                    >
                      <th
                        scope="row"
                        className={`sticky left-0 z-20 w-48 min-w-48 border-r border-border px-5 py-4 text-center align-middle ${TABLE_HEADER_TEXT} ${
                          row.highlighted
                            ? "bg-table-surface-highlight text-table-accent"
                            : zebra
                              ? "bg-table-surface-alt text-foreground"
                              : "bg-table-surface text-foreground"
                        }`}
                      >
                        {row.feature}
                      </th>
                      {row.values.map((cell, cellIndex) => {
                        const highlighted = cellIndex === highlightColumnIndex;
                        const stickyBg = row.highlighted
                          ? "bg-table-surface-highlight"
                          : zebra
                            ? "bg-table-surface-alt"
                            : "bg-table-surface";

                        return (
                          <td
                            key={`${row.feature}-${cellIndex}`}
                            className={`min-w-[9.5rem] border-r border-border px-5 py-4 text-center align-middle last:border-r-0 ${
                              highlighted ? "bg-table-surface-highlight/80" : stickyBg
                            }`}
                          >
                            {renderCell(cell, { highlighted })}
                          </td>
                        );
                      })}
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
