"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Section, SectionOpener } from "@/components/Section";
import {
  DeviceIcon,
  SAMPLE_TICKET,
  mockStyles as s,
} from "@/components/mocks/AppMocks";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { tx } from "@/lib/tx";

/** A QR-like pattern for the ticket picture. Decorative: it encodes nothing. */
function makeQrCells() {
  let seed = 11;
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const inFinder = (x, y) =>
    (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
  const cells = [];
  for (let y = 0; y < 25; y += 1) {
    for (let x = 0; x < 25; x += 1) {
      if (!inFinder(x, y) && random() > 0.52) cells.push([x, y]);
    }
  }
  return cells;
}
const QR_CELLS = makeQrCells();
const QR_FINDERS = [
  [0, 0],
  [18, 0],
  [0, 18],
];

function NearbyPicture() {
  return (
    <div className={s.radar}>
      {[30, 58, 88].map((size) => (
        <span className={s.ring} key={size} style={{ width: `${size}%` }} />
      ))}
      <div className={s.me}>
        <Image alt="" height={40} src="/Altsendmelogo.png" width={40} />
        This MacBook
      </div>
      <div className={cn(s.device, s.picked)} style={{ left: "2%", top: "6%" }}>
        <DeviceIcon kind="phone" />
        Pixel 8
        <span className="marker" />
      </div>
      <div className={s.device} style={{ right: 0, top: "20%" }}>
        <DeviceIcon kind="desktop" />
        Studio PC
      </div>
      <div className={s.device} style={{ right: "6%", bottom: "24%" }}>
        <DeviceIcon kind="laptop" />
        ThinkPad
      </div>
      <div className={s.confirm}>
        Confirm on Pixel 8 <span className={s.code}>482 913</span>
      </div>
    </div>
  );
}

function PairedPicture() {
  const rows = [
    { kind: "phone", name: "Pixel 8", state: "Online, over the internet", on: true, send: "solid" },
    { kind: "desktop", name: "Studio PC", state: "Online, same network", on: true, send: "quiet" },
    { kind: "laptop", name: "ThinkPad", state: "Last seen 2 days ago", on: false },
  ];
  return (
    <div className={s.list}>
      <div className={cn(s.listHead, "cap text-muted-foreground")}>Paired devices</div>
      {rows.map((row) => (
        <div className={s.row} key={row.name}>
          <span className={s.rowIcon}>
            <DeviceIcon kind={row.kind} />
          </span>
          <div>
            <div className={s.rowName}>{row.name}</div>
            <div className={s.rowState}>
              <span className={cn(s.dot, !row.on && s.dotOff)} />
              {row.state}
            </div>
          </div>
          {row.send ? (
            <span className={cn(s.rowSend, row.send === "quiet" && s.rowSendQuiet)}>
              Send
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function TicketPicture() {
  return (
    <div className={s.ticket}>
      <div className={s.ticketTop}>
        <code className={s.ticketCode}>{SAMPLE_TICKET}</code>
        <span className={s.ticketCopy}>Copy</span>
      </div>
      <div className={s.qrRow}>
        <svg className={s.qr} shapeRendering="crispEdges" viewBox="0 0 25 25">
          {QR_CELLS.map(([x, y]) => (
            <rect fill="#0a0a0a" height="1" key={`${x}-${y}`} width="1" x={x} y={y} />
          ))}
          {QR_FINDERS.map(([x, y]) => (
            <g key={`f-${x}-${y}`}>
              <rect fill="#0a0a0a" height="7" width="7" x={x} y={y} />
              <rect fill="#fff" height="5" width="5" x={x + 1} y={y + 1} />
              <rect fill="#0a0a0a" height="3" width="3" x={x + 2} y={y + 2} />
            </g>
          ))}
        </svg>
        <p>
          <b>Scan, or open the link</b>
          Nothing to install on their side.
          <span className={s.url}>app.dashbeam.net/#blobaba3k7…</span>
        </p>
      </div>
    </div>
  );
}

const PICTURES = [NearbyPicture, PairedPicture, TicketPicture];

export default function WaysToSend() {
  const t = useTranslations("waysToSend");
  const [active, setActive] = useState(0);
  const tabRefs = useRef([]);
  const baseId = useId();

  // Three peers rather than a sequence: a visitor picks one of these, they
  // don't walk through all three. Nearby leads because it asks the least of
  // whoever is receiving, and the ticket comes last carrying the line that
  // does the most work on this page — the receiver installs nothing.
  const ways = [
    {
      tag: tx(t, "way1.tag", "Recommended"),
      title: tx(t, "way1.title", "Nearby devices"),
      description: tx(
        t,
        "way1.description",
        "On the same Wi-Fi, your devices just appear. Pick one, confirm a code the first time, and it’s already sending.",
      ),
    },
    {
      title: tx(t, "way2.title", "Paired devices"),
      description: tx(
        t,
        "way2.description",
        "Pair once with a short code and they stay paired. Works over the internet, not just the same network. After that it’s one click.",
      ),
    },
    {
      title: tx(t, "way3.title", "Ticket, link or QR"),
      description: tx(
        t,
        "way3.description",
        "For anyone else: a one-time link, code, or QR. They install nothing. It opens in their browser.",
      ),
    },
  ];

  function select(index, focus = false) {
    setActive(index);
    if (focus) tabRefs.current[index]?.focus();
  }

  function onKeyDown(event, index) {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      select((index + 1) % ways.length, true);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      select((index + ways.length - 1) % ways.length, true);
    }
  }

  const Picture = PICTURES[active];

  return (
    <Section id="ways-to-send-section">
      <SectionOpener
        deck={tx(
          t,
          "deck",
          "Three ways to send a file, and no account on either end.",
        )}
        title={tx(t, "sectionLabel", "Pick a device.\nOr send a link.").replace(
          "\n",
          " ",
        )}
      />

      <div className="grid gap-4 lg:grid-cols-[7fr_5fr]">
        <div className="flex flex-col border border-border">
          <div className="flex items-center justify-between gap-3 border-b border-border py-3 pl-4 pr-3">
            <span className="font-sans text-[15px] font-medium tracking-[-0.01em]">
              {ways[active].title}
            </span>
            <Button
              aria-label={ways[(active + 1) % ways.length].title}
              onClick={() => select((active + 1) % ways.length)}
              size="sm"
              variant="outline"
            >
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
          <div
            aria-labelledby={`${baseId}-tab-${active}`}
            className="grid min-h-[340px] flex-1 place-items-center p-5 md:min-h-[420px] md:p-8"
            id={`${baseId}-panel`}
            role="tabpanel"
          >
            <div
              aria-hidden="true"
              className="w-full max-w-[440px] motion-safe:animate-[sheet-fade_0.25s_ease-out]"
              key={active}
            >
              <Picture />
            </div>
          </div>
        </div>

        <div aria-label={tx(t, "eyebrow", "Ways to send")} className="flex flex-col border border-border" role="tablist" aria-orientation="vertical">
          {ways.map((way, index) => {
            const selected = index === active;
            return (
              <button
                aria-controls={`${baseId}-panel`}
                aria-selected={selected}
                className={cn(
                  "grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 p-5 text-left transition-colors hover:bg-muted",
                  index > 0 && "border-t border-border",
                  selected && "bg-muted",
                )}
                id={`${baseId}-tab-${index}`}
                key={way.title}
                onClick={() => select(index)}
                onKeyDown={(event) => onKeyDown(event, index)}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                role="tab"
                tabIndex={selected ? 0 : -1}
                type="button"
              >
                <span className="flex flex-wrap items-center gap-2.5 font-sans text-xl font-medium tracking-[-0.03em] md:text-[21px]">
                  {way.title}
                  {way.tag ? (
                    <span className="cap bg-copper-soft px-[7px] py-[5px] text-[11px] text-copper">
                      {way.tag}
                    </span>
                  ) : null}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "font-sans text-xl leading-none",
                    selected ? "text-foreground" : "text-muted-foreground/70",
                  )}
                >
                  {selected ? "−" : "+"}
                </span>
                <span
                  className={cn(
                    "col-span-2 grid transition-[grid-template-rows] duration-300",
                    selected ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <span className="overflow-hidden font-sans text-[15px] leading-relaxed text-muted-foreground">
                    {way.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
