"use client";

import { useState } from "react";
import {
  FigureCaption,
  FigureChrome,
  ScrollFigure,
} from "@/components/under-the-hood/ArticleParts";

function pathPoints(i) {
  const lc = 108 + 72 * i;
  const l1 = 144 + 144 * Math.floor(i / 2);
  const l2 = 216 + 288 * Math.floor(i / 4);
  return [
    [lc, 240],
    [l1, 194],
    [l1, 170],
    [l2, 134],
    [l2, 110],
    [360, 78],
  ]
    .map((p) => p.join(","))
    .join(" ");
}

const NODES = [
  [216, 122],
  [504, 122],
  [144, 182],
  [288, 182],
  [432, 182],
  [576, 182],
];

export default function HashTree() {
  const [leaf, setLeaf] = useState(3);

  return (
    <FigureChrome
      hint="Click any chunk"
      note="Notice how little of the tree has to change."
      number="1"
      title="The fingerprint tree"
    >
      <ScrollFigure center>
        <svg
          aria-label="Interactive hash tree. Click a leaf chunk to highlight the path to the root."
          className="block h-auto w-full min-w-[480px] font-mono"
          role="img"
          viewBox="0 0 720 304"
        >
          <g fill="none" stroke="var(--sheet-line)" strokeWidth="1">
            <path d="M108 240 L144 194 M180 240 L144 194 M252 240 L288 194 M324 240 L288 194 M396 240 L432 194 M468 240 L432 194 M540 240 L576 194 M612 240 L576 194" />
            <path d="M144 170 L216 134 M288 170 L216 134 M432 170 L504 134 M576 170 L504 134" />
            <path d="M216 110 L360 78 M504 110 L360 78" />
          </g>
          <polyline
            fill="none"
            points={pathPoints(leaf)}
            stroke="var(--copper)"
            strokeWidth="2"
          />
          <rect
            fill="var(--card)"
            height="30"
            stroke="var(--foreground)"
            width="104"
            x="308"
            y="48"
          />
          <g fill="var(--card)" stroke="var(--muted-foreground)">
            {NODES.map(([cx, cy]) => (
              <rect
                height="24"
                key={`${cx}-${cy}`}
                width="48"
                x={cx - 24}
                y={cy - 12}
              />
            ))}
          </g>
          <g
            fill="var(--muted-foreground)"
            fontSize="12"
            style={{ fontVariantNumeric: "tabular-nums" }}
            textAnchor="middle"
          >
            <text fill="var(--foreground)" fontSize="12.5" x="360" y="67.5">
              ROOT · 32 B
            </text>
            {NODES.map(([cx, cy]) => (
              <text key={`${cx}-${cy}`} x={cx} y={cy + 4}>
                hash
              </text>
            ))}
          </g>
          <g>
            {Array.from({ length: 8 }, (_, i) => (
              <rect
                aria-label={`Chunk ${i + 1}`}
                aria-pressed={leaf === i}
                className="cursor-pointer outline-none focus-visible:stroke-[var(--ring)]"
                fill={leaf === i ? "var(--copper-soft)" : "var(--muted)"}
                height="30"
                key={i}
                onClick={() => setLeaf(i)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setLeaf(i);
                  }
                }}
                role="button"
                stroke={leaf === i ? "var(--copper)" : "var(--sheet-line)"}
                strokeWidth={leaf === i ? 1.5 : 1}
                tabIndex={0}
                width="60"
                x={78 + 72 * i}
                y="240"
              />
            ))}
          </g>
          <g
            fill="var(--muted-foreground)"
            fontSize="11"
            pointerEvents="none"
            textAnchor="middle"
          >
            {Array.from({ length: 8 }, (_, i) => (
              <text
                fill={leaf === i ? "var(--foreground)" : undefined}
                key={i}
                x={108 + 72 * i}
                y="259"
              >
                {String(i + 1).padStart(2, "0")}
              </text>
            ))}
          </g>
          <text
            fill="var(--muted-foreground)"
            fontSize="12"
            textAnchor="middle"
            x="360"
            y="296"
          >
            chunks of the folder, in order
          </text>
        </svg>
      </ScrollFigure>
      <FigureCaption>
        Chunk <span className="font-mono text-foreground">{leaf + 1}</span>{" "}
        changed. Only 4 hashes on the path to the root are recomputed – the
        other 11 nodes are untouched, and the 32-byte value at the top is now a
        different address entirely.
      </FigureCaption>
    </FigureChrome>
  );
}
