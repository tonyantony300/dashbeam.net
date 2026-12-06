"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FigureChrome,
  FigureControls,
} from "@/components/under-the-hood/ArticleParts";
import { cn } from "@/lib/utils";

export default function LookupFigure() {
  const [tampered, setTampered] = useState(false);

  return (
    <FigureChrome
      note="The lookup service can lie. It just can’t lie successfully."
      number="2"
      title="Name to location"
    >
      <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_32px_1.15fr]">
        <div className="border border-border bg-card p-4">
          <div className="cap mb-3 text-muted-foreground">
            The name you already have
          </div>
          <div className="break-all font-mono text-[13px] leading-relaxed text-foreground">
            k5ff3q7xr2m9wbt8ha0ncypelu6djz4svgo1ki2bxr7ad9mq3f
          </div>
          <div className="mt-3 font-sans text-[12.5px] text-muted-foreground">
            52 characters. A public key, not an address.
          </div>
        </div>
        <div
          aria-hidden="true"
          className="flex justify-center text-muted-foreground"
        >
          <ArrowDown className="size-4 md:hidden" />
          <ArrowRight className="hidden size-4 md:block" />
        </div>
        <div
          className={cn(
            "border p-4 transition-colors motion-reduce:transition-none",
            tampered ? "border-border bg-muted" : "border-copper bg-card",
          )}
        >
          <div className="cap mb-3 text-muted-foreground">
            The signed record that comes back
          </div>
          <div className="font-mono text-[12.5px] leading-[1.9] text-muted-foreground">
            <div>
              relay &nbsp;={" "}
              <span className="text-foreground">eu-west.relay.dashbeam</span>
            </div>
            <div>
              direct ={" "}
              <span className="text-foreground">198.51.100.7:41641</span>
            </div>
            <div>
              direct ={" "}
              <span className="text-foreground">[2001:db8::4a]:41641</span>
            </div>
            <div className="mt-1.5 border-t border-dashed border-border pt-1.5">
              sig &nbsp;&nbsp;={" "}
              <span className="break-all">
                {tampered
                  ? "ed25519:8c31…a0f2  (as delivered)"
                  : "ed25519:8c31…a0f2"}
              </span>
            </div>
          </div>
          <div
            aria-live="polite"
            className={cn(
              "mt-3 flex items-baseline gap-2.5 font-sans text-[13px] leading-snug",
              tampered ? "text-muted-foreground" : "text-foreground",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-[7px] shrink-0 translate-y-[-1px]",
                tampered ? "border border-muted-foreground/70" : "bg-copper",
              )}
            />
            {tampered
              ? "Signature does not match the name. Record discarded."
              : "Signature checks against the name you already had."}
          </div>
        </div>
      </div>
      <FigureControls>
        <Button
          onClick={() => setTampered((v) => !v)}
          size="sm"
          type="button"
          variant="outline"
        >
          {tampered ? "Undo the tamper" : "Flip one bit in the record"}
        </Button>
        <span className="font-sans text-[13px] text-muted-foreground">
          {tampered
            ? "The lookup service handed back a relay you didn’t ask for. Your device never even tries it."
            : "Nothing here has to be trusted – only available."}
        </span>
      </FigureControls>
    </FigureChrome>
  );
}
