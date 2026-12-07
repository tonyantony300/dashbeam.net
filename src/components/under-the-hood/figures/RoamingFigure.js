"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FigureCaption,
  FigureChrome,
  ScrollFigure,
  FigureControls,
} from "@/components/under-the-hood/ArticleParts";

const CAPS = [
  "A transfer is running over the phone’s home Wi-Fi. A relay connection is open alongside it, as it always is.",
  "The phone leaves the house. A monitor notices the interfaces and routing table have changed.",
  "Probes go out to relays to learn the new public addresses and how far away each relay is.",
  "A small signed message crosses the relay to the desktop: here’s where I am now. Data is still flowing over that same relay.",
  "The desktop updates its address book. Same key, new addresses – nothing about the connection’s identity changed.",
  "The new path validates and traffic moves onto it. The progress bar never registered any of this.",
];

const NETS = [
  "home Wi-Fi",
  "home Wi-Fi",
  "switching…",
  "cellular",
  "cellular",
  "cellular",
];

/** Layers fade between steps; reduced-motion users get the instant swap. */
const FADE = "transition-opacity duration-300 motion-reduce:transition-none";

export default function RoamingFigure() {
  const [step, setStep] = useState(0);
  const pct = 34 + step * 8;

  return (
    <FigureChrome
      hint={`Step ${step + 1} of 6`}
      note="Try to break it. Notice what doesn’t happen."
      number="5"
      title="Move the machine"
    >
      <ScrollFigure center>
        <svg
          aria-label="Network roaming walkthrough"
          className="block h-auto w-full min-w-[480px] font-mono"
          role="img"
          viewBox="0 0 760 250"
        >
          <g
            className={FADE}
            style={{ opacity: step <= 1 ? 1 : step <= 3 ? 0.3 : 0.1 }}
          >
            <path
              d="M180 100 C 300 30, 460 30, 580 100"
              fill="none"
              stroke="var(--copper)"
              strokeWidth="2.5"
            />
            <text
              fill="var(--copper)"
              fontSize="12"
              textAnchor="middle"
              x="380"
              y="40"
            >
              path A – home Wi-Fi
            </text>
          </g>
          <g
            className={FADE}
            style={{ opacity: step >= 5 ? 1 : step >= 3 ? 0.45 : 0.08 }}
          >
            <path
              d="M180 140 C 300 215, 460 215, 580 140"
              fill="none"
              stroke="var(--copper)"
              strokeDasharray={step >= 5 ? "0" : "6 6"}
              strokeWidth="2.5"
            />
            <text
              fill="var(--copper)"
              fontSize="12"
              textAnchor="middle"
              x="380"
              y="216"
            >
              path B – cellular
            </text>
          </g>
          <g
            className={FADE}
            style={{ opacity: step >= 1 && step <= 4 ? 1 : 0.35 }}
          >
            <path
              d="M180 118 L330 118 M430 118 L580 118"
              fill="none"
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
              strokeWidth="1.5"
            />
            <rect
              fill="var(--muted)"
              height="32"
              stroke="var(--foreground)"
              width="100"
              x="330"
              y="102"
            />
            <text
              fill="var(--foreground)"
              fontSize="12.5"
              textAnchor="middle"
              x="380"
              y="122.5"
            >
              RELAY
            </text>
          </g>
          <g fill="var(--card)" stroke="var(--foreground)">
            <rect height="60" width="120" x="60" y="88" />
            <rect height="60" width="120" x="580" y="88" />
          </g>
          <g fontSize="12.5" textAnchor="middle">
            <text fill="var(--foreground)" x="120" y="114">
              your phone
            </text>
            <text
              fill="var(--muted-foreground)"
              fontSize="11.5"
              x="120"
              y="132"
            >
              {NETS[step]}
            </text>
            <text fill="var(--foreground)" x="640" y="122.5">
              their desktop
            </text>
          </g>
        </svg>
      </ScrollFigure>
      <div className="mt-5">
        <div className="mb-2 flex justify-between font-mono text-[12px] text-muted-foreground tabular-nums">
          <span>transfer</span>
          <span>
            <span className="text-foreground">{pct}%</span> – never stalls
          </span>
        </div>
        <div className="h-1.5 overflow-hidden bg-muted">
          <div
            className="h-full bg-copper transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <FigureCaption className="min-h-[4.5em]">{CAPS[step]}</FigureCaption>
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
          onClick={() => setStep((s) => (s >= 5 ? 0 : s + 1))}
          size="sm"
          type="button"
        >
          {step >= 5 ? (
            "Start over"
          ) : (
            <>
              Next
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
      </FigureControls>
    </FigureChrome>
  );
}
