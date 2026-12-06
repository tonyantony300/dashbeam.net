"use client";

import { useState } from "react";
import {
  CellLabel,
  FigureChrome,
  FigureControls,
  FigureToggle,
} from "@/components/under-the-hood/ArticleParts";
import { cn } from "@/lib/utils";

const MODES = ["everyone", "paired", "off"];

const DESC = {
  everyone: "Discoverable by name on the local network.",
  paired:
    "Announces its presence, but doesn’t hand its display name to strangers on the segment.",
  off: "No advertising at all. Can still see and send to others who are discoverable.",
};

function ModeSeg({ value, onChange, name }) {
  return (
    <div
      className="grid w-full grid-cols-3 border border-input"
      role="radiogroup"
    >
      {MODES.map((mode, i) => (
        <button
          aria-checked={value === mode}
          className={cn(
            "min-h-9 px-2 py-1.5 font-sans text-[13px] leading-tight transition-colors motion-reduce:transition-none focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-ring",
            i > 0 && "border-s border-input",
            value === mode
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          key={mode}
          onClick={() => onChange(mode)}
          role="radio"
          type="button"
        >
          {mode === "everyone"
            ? "Everyone"
            : mode === "paired"
              ? "Paired only"
              : "Off"}
          <span className="sr-only"> ({name})</span>
        </button>
      ))}
    </div>
  );
}

function seen(mode, name, blocked) {
  if (blocked) return "Empty – multicast doesn’t cross this network.";
  if (mode === "off") return "Empty.";
  if (mode === "paired")
    return "One unnamed DashBeam device. Send needs a code or a pairing.";
  return `${name} – ready to send.`;
}

function Device({ label, value, onChange, name }) {
  return (
    <div className="border border-border bg-card p-4 md:p-5">
      <div className="cap mb-3 text-muted-foreground">{label}</div>
      <ModeSeg name={name} onChange={onChange} value={value} />
      <p className="mt-3 mb-0 font-sans text-[14px] leading-relaxed text-secondary-foreground">
        {DESC[value]}
      </p>
    </div>
  );
}

export default function LocalNetworkFigure() {
  const [a, setA] = useState("everyone");
  const [b, setB] = useState("everyone");
  const [blocked, setBlocked] = useState(false);

  return (
    <FigureChrome
      hint="Set each side"
      note="Try “Paired only” on one side and notice what still gets through."
      number="4"
      title="Two devices, one network"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Device
          label="Your laptop"
          name="laptop discovery"
          onChange={setA}
          value={a}
        />
        <Device
          label="Their phone"
          name="phone discovery"
          onChange={setB}
          value={b}
        />
      </div>
      <div className="mt-4 grid grid-cols-1 border-s border-t border-border md:grid-cols-2">
        <div className="border-e border-b border-border bg-muted p-4 md:p-5">
          <CellLabel className="mb-2.5">Laptop’s Nearby list</CellLabel>
          <div
            aria-live="polite"
            className="font-sans text-[15px] text-foreground"
          >
            {seen(b, "Pixel 9", blocked)}
          </div>
        </div>
        <div className="border-e border-b border-border bg-muted p-4 md:p-5">
          <CellLabel className="mb-2.5">Phone’s Nearby list</CellLabel>
          <div
            aria-live="polite"
            className="font-sans text-[15px] text-foreground"
          >
            {seen(a, "Ada’s MacBook", blocked)}
          </div>
        </div>
      </div>
      <FigureControls className="gap-x-4 gap-y-2">
        <FigureToggle checked={blocked} onChange={() => setBlocked((v) => !v)}>
          Guest Wi-Fi blocks multicast
        </FigureToggle>
        <span className="font-sans text-[13px] text-muted-foreground">
          {blocked
            ? "Nearby is empty on both sides. Not broken – there’s no setting that fixes it. Use a ticket instead."
            : "Plenty of guest networks and VPNs do."}
        </span>
      </FigureControls>
    </FigureChrome>
  );
}
