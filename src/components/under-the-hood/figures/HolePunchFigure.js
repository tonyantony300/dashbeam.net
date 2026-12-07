"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FigureCaption,
  FigureChrome,
  ScrollFigure,
  FigureControls,
  FigureToggle,
} from "@/components/under-the-hood/ArticleParts";

const CAPS = [
  "Two machines, each behind a router doing address translation. From the outside neither has a reachable address. Neither can dial the other.",
  "Both dial out to a relay – an outbound connection their routers are happy to allow. The transfer starts here. Bytes are already moving.",
  "Each side collects the addresses it might be reachable at: local interfaces, and what the relay reports seeing.",
  "The relay coordinates a moment. Both machines fire a packet at the other’s candidate addresses at the same time. Each router notes an outbound conversation and starts expecting a reply.",
];

/** Layers fade between steps; reduced-motion users get the instant swap. */
const FADE = "transition-opacity duration-300 motion-reduce:transition-none";

export default function HolePunchFigure() {
  const [step, setStep] = useState(0);
  const [strict, setStrict] = useState(false);

  const lastCap = strict
    ? "Strict routers assign a fresh outside port per destination, so the address each side was aiming at is already wrong. No direct path – and the transfer carries on over the relay, slower, uninterrupted."
    : "The replies arrive into holes each router now believes it opened itself. Neither router thinks it accepted an inbound connection. Both did. Traffic moves to the direct path and the relay steps back.";

  const caption = step < 4 ? CAPS[step] : lastCap;
  const relayOp = step >= 1 ? (step >= 4 && !strict ? 0.3 : 1) : 0.12;

  return (
    <FigureChrome
      hint={`Step ${step + 1} of 5`}
      note="Set both routers strict and watch the direct connection fail – then watch the transfer carry on anyway."
      number="3"
      title="Punching through"
    >
      <ScrollFigure center>
        <svg
          aria-label="Hole punching walkthrough"
          className="block h-auto w-full min-w-[480px] font-mono"
          role="img"
          viewBox="0 0 760 280"
        >
          <g className={FADE} style={{ opacity: relayOp }}>
            <path
              d="M115 120 L330 62 M645 120 L430 62"
              fill="none"
              stroke="var(--copper)"
              strokeWidth="2"
            />
            <text
              fill="var(--copper)"
              fontSize="12"
              textAnchor="middle"
              x="380"
              y="100"
            >
              data is already flowing here
            </text>
          </g>
          <g className={FADE} style={{ opacity: step >= 2 ? 1 : 0 }}>
            <text
              fill="var(--muted-foreground)"
              fontSize="11.5"
              textAnchor="middle"
              x="115"
              y="205"
            >
              candidate addrs · 3
            </text>
            <text
              fill="var(--muted-foreground)"
              fontSize="11.5"
              textAnchor="middle"
              x="645"
              y="205"
            >
              candidate addrs · 2
            </text>
          </g>
          <g className={FADE} style={{ opacity: step === 3 ? 1 : 0 }}>
            <path
              d="M170 140 L330 140 M590 140 L430 140"
              fill="none"
              stroke="var(--copper)"
              strokeDasharray="5 5"
              strokeWidth="2"
            />
            <path
              d="M330 140 l-9 -5 v10 z M430 140 l9 -5 v10 z"
              fill="var(--copper)"
            />
            <text
              fill="var(--copper)"
              fontSize="12"
              textAnchor="middle"
              x="380"
              y="132"
            >
              both send, at once
            </text>
          </g>
          <g className={FADE} style={{ opacity: step >= 4 && !strict ? 1 : 0 }}>
            <path
              d="M170 140 L590 140"
              fill="none"
              stroke="var(--copper)"
              strokeWidth="3"
            />
            <rect fill="var(--card)" height="22" width="140" x="310" y="129" />
            <text
              fill="var(--copper)"
              fontSize="12.5"
              textAnchor="middle"
              x="380"
              y="144"
            >
              direct path open
            </text>
          </g>
          <g className={FADE} style={{ opacity: step >= 4 && strict ? 1 : 0 }}>
            <path
              d="M170 140 L590 140"
              fill="none"
              stroke="var(--sheet-line)"
              strokeDasharray="4 6"
              strokeWidth="2"
            />
            <path
              d="M368 128 l24 24 M392 128 l-24 24"
              stroke="var(--muted-foreground)"
              strokeWidth="2"
            />
            <text
              fill="var(--muted-foreground)"
              fontSize="12"
              textAnchor="middle"
              x="380"
              y="174"
            >
              no direct path – the relay stays
            </text>
          </g>
          <g fill="var(--card)" stroke="var(--muted-foreground)">
            <rect
              fill="var(--muted)"
              height="44"
              stroke="var(--foreground)"
              width="100"
              x="330"
              y="36"
            />
            <rect height="40" width="110" x="60" y="120" />
            <rect height="40" width="110" x="590" y="120" />
            <rect
              height="42"
              stroke="var(--foreground)"
              width="140"
              x="45"
              y="220"
            />
            <rect
              height="42"
              stroke="var(--foreground)"
              width="140"
              x="575"
              y="220"
            />
            <path
              d="M115 160 L115 220 M645 160 L645 220"
              fill="none"
              stroke="var(--sheet-line)"
            />
          </g>
          <g fill="var(--foreground)" fontSize="12.5" textAnchor="middle">
            <text x="380" y="62">
              RELAY
            </text>
            <text x="115" y="144">
              router A
            </text>
            <text x="645" y="144">
              router B
            </text>
            <text x="115" y="245">
              your machine
            </text>
            <text x="645" y="245">
              their machine
            </text>
          </g>
        </svg>
      </ScrollFigure>
      <FigureCaption className="min-h-[4.5em]">{caption}</FigureCaption>
      <FigureControls>
        <Button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          size="sm"
          type="button"
          variant="outline"
        >
          <ArrowLeft aria-hidden="true" />
          Back
        </Button>
        <Button
          onClick={() => setStep((s) => (s >= 4 ? 0 : s + 1))}
          size="sm"
          type="button"
        >
          {step >= 4 ? (
            "Start over"
          ) : (
            <>
              Next
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
        <span className="sm:ms-3">
          <FigureToggle checked={strict} onChange={() => setStrict((v) => !v)}>
            Both routers at their strictest
          </FigureToggle>
        </span>
      </FigureControls>
    </FigureChrome>
  );
}
