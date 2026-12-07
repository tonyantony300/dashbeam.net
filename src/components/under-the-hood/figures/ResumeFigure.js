"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  FigureCaption,
  FigureChrome,
  FigureControls,
} from "@/components/under-the-hood/ArticleParts";
import { cn } from "@/lib/utils";

const FILL = {
  held: "bg-copper border-copper",
  missing: "bg-muted border-border",
  bad: "bg-foreground border-foreground",
};

export default function ResumeFigure() {
  const [held, setHeld] = useState(18);
  const [bad, setBad] = useState(-1);
  const [running, setRunning] = useState(true);
  const [resumed, setResumed] = useState(false);

  const chunks = Array.from({ length: 28 }, (_, i) => {
    if (i === bad) {
      return {
        kind: "bad",
        title: `chunk ${i + 1} – failed verification against the root`,
      };
    }
    if (i < held) {
      return { kind: "held", title: `chunk ${i + 1} – held and verified` };
    }
    return { kind: "missing", title: `chunk ${i + 1} – not received` };
  });

  let caption =
    "A transfer in progress. Each chunk is checked against the root as it lands – not at the end.";
  if (bad >= 0) {
    caption = `Chunk ${bad + 1} didn’t match its leaf hash. The failure is localized to that chunk; everything before it is still trusted. It gets re-requested, and nothing else is thrown away.`;
  } else if (!running && !resumed) {
    caption =
      "Lid closed, network gone, app quit. The receiver still knows exactly which chunks it holds and has verified – that knowledge is just the tree.";
  } else if (resumed) {
    caption =
      "Back online. The receiver asks only for the chunks it doesn’t have. Nothing already arrived is re-sent, and nothing already arrived is taken on faith.";
  }

  const heldCount = bad >= 0 ? bad : held;
  const stateLabel =
    bad >= 0
      ? `chunk ${bad + 1} rejected`
      : running
        ? "receiving"
        : resumed
          ? "resumed"
          : "interrupted";

  return (
    <FigureChrome
      note="Corruption localizes to one leaf. A resume asks only for what’s missing."
      number="6"
      title="The same tree, under load"
    >
      <div className="flex h-[52px] items-stretch gap-[3px]">
        {chunks.map((c, i) => (
          <div
            className={cn(
              "flex-1 border transition-colors duration-300 motion-reduce:transition-none",
              FILL[c.kind],
            )}
            key={i}
            title={c.title}
          />
        ))}
      </div>
      <div className="mt-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1 font-mono text-[12px] text-muted-foreground tabular-nums">
        <span>{heldCount} of 28 chunks held and verified</span>
        <span className="text-foreground">{stateLabel}</span>
      </div>
      <FigureCaption className="min-h-[4.5em]">{caption}</FigureCaption>
      <FigureControls>
        <Button
          onClick={() => {
            setBad(11);
            setRunning(false);
            setResumed(false);
          }}
          size="sm"
          type="button"
          variant="outline"
        >
          Corrupt a chunk
        </Button>
        <Button
          onClick={() => {
            setBad(-1);
            setRunning(false);
            setResumed(false);
          }}
          size="sm"
          type="button"
          variant="outline"
        >
          Interrupt
        </Button>
        <Button
          onClick={() => {
            setHeld(28);
            setBad(-1);
            setRunning(false);
            setResumed(true);
          }}
          size="sm"
          type="button"
        >
          Resume
        </Button>
        <Button
          onClick={() => {
            setHeld(18);
            setBad(-1);
            setRunning(true);
            setResumed(false);
          }}
          size="sm"
          type="button"
          variant="ghost"
        >
          Reset
        </Button>
      </FigureControls>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-sans text-[12.5px] text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className={cn("size-3 border", FILL.held)} />
          held & verified
        </span>
        <span className="inline-flex items-center gap-2">
          <span className={cn("size-3 border", FILL.missing)} />
          not yet received
        </span>
        <span className="inline-flex items-center gap-2">
          <span className={cn("size-3 border", FILL.bad)} />
          failed verification
        </span>
      </div>
    </FigureChrome>
  );
}
