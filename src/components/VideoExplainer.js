"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Play } from "lucide-react";
import { Section, SectionOpener } from "@/components/Section";
import { cn } from "@/lib/utils";
import { tx } from "@/lib/tx";
import poster from "../../public/video/alex-hitt-dashbeam-explainer-poster.jpg";

const VIDEO_ID = "K6tHvd79cIw";
const VIDEO_TITLE =
  "DashBeam GitHub Overview: Iroh P2P File Transfers Across Networks";
const VIDEO_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}`;
const VIDEO_DURATION_S = 349;
const VIDEO_UPLOAD_DATE = "2026-10-23T09:15:15-07:00";
const CREATOR_NAME = "Alex Hitt";
const CREATOR_URL = "https://www.youtube.com/@alexander-hitt";
// youtube-nocookie keeps YouTube from setting tracking cookies until the
// visitor actually plays the video.
const EMBED_ORIGIN = "https://www.youtube-nocookie.com";

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = String(Math.floor(seconds % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

/**
 * Alex Hitt's independent walkthrough, shown as a click-to-load facade so the
 * landing page pays nothing for YouTube (no scripts, no cookies, no requests)
 * until someone presses play. The chapters double as a written summary for
 * visitors who never press play, and jump the player to that moment for those
 * who do. Player commands go over the embed's postMessage API, which avoids
 * loading YouTube's iframe_api script.
 */
export default function VideoExplainer() {
  const t = useTranslations("videoExplainer");
  const iframeRef = useRef(null);
  const playerRef = useRef(null);
  // null = facade showing; a number = the second the player should open at.
  const [startAt, setStartAt] = useState(null);
  const [currentTime, setCurrentTime] = useState(null);

  const chapters = [
    {
      time: 18,
      title: tx(t, "chapter1.title", "No cloud, no size cap"),
      description: tx(
        t,
        "chapter1.description",
        "Device to device. Nothing ever sits on a server.",
      ),
    },
    {
      time: 74,
      title: tx(t, "chapter2.title", "Finds devices on your Wi-Fi"),
      description: tx(
        t,
        "chapter2.description",
        "Nearby devices just appear. No codes to copy.",
      ),
    },
    {
      time: 98,
      title: tx(t, "chapter3.title", "Every chunk is verified"),
      description: tx(
        t,
        "chapter3.description",
        "BLAKE3 checks every piece, so nothing arrives corrupted.",
      ),
    },
    {
      time: 142,
      title: tx(t, "chapter4.title", "Works across the internet"),
      description: tx(
        t,
        "chapter4.description",
        "Send a link or QR. An encrypted relay gets past firewalls.",
      ),
    },
    {
      time: 162,
      title: tx(t, "chapter5.title", "Switch networks mid-transfer"),
      description: tx(
        t,
        "chapter5.description",
        "Go from Wi-Fi to 5G and the transfer keeps going.",
      ),
    },
    {
      time: 221,
      title: tx(t, "chapter6.title", "Your own devices skip the prompt"),
      description: tx(
        t,
        "chapter6.description",
        "Pair once. After that, files land straight in a folder.",
      ),
    },
  ];

  const isPlaying = startAt !== null;
  const activeIndex =
    isPlaying && currentTime !== null
      ? chapters.findLastIndex((c) => c.time <= currentTime)
      : -1;

  const postToPlayer = useCallback((payload) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify(payload),
      EMBED_ORIGIN,
    );
  }, []);

  // Once the player is up, ask it to stream its state back so the current
  // chapter can follow playback.
  const handleIframeLoad = useCallback(() => {
    postToPlayer({ event: "listening", id: VIDEO_ID });
  }, [postToPlayer]);

  useEffect(() => {
    if (!isPlaying) return undefined;

    function onMessage(event) {
      if (event.origin !== EMBED_ORIGIN) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      let data;
      try {
        data = typeof event.data === "string" ? JSON.parse(event.data) : null;
      } catch {
        return;
      }
      const time = data?.info?.currentTime;
      if (typeof time === "number") setCurrentTime(time);
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [isPlaying]);

  function playFrom(seconds) {
    // On phones the chapters sit below the player, so a tap further down the
    // list would otherwise start a video the visitor can't see.
    const player = playerRef.current;
    if (player) {
      const { top, bottom } = player.getBoundingClientRect();
      if (top < 0 || bottom > window.innerHeight) {
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        player.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "center",
        });
      }
    }

    if (!isPlaying) {
      setStartAt(seconds);
      setCurrentTime(seconds);
      return;
    }
    postToPlayer({ event: "command", func: "seekTo", args: [seconds, true] });
    postToPlayer({ event: "command", func: "playVideo", args: [] });
    setCurrentTime(seconds);
  }

  const embedSrc = isPlaying
    ? `${EMBED_ORIGIN}/embed/${VIDEO_ID}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&start=${startAt}`
    : null;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: VIDEO_TITLE,
    description: tx(
      t,
      "deck",
      "An independent walkthrough of how DashBeam moves files peer-to-peer.",
    ),
    thumbnailUrl: `https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`,
    uploadDate: VIDEO_UPLOAD_DATE,
    duration: `PT${Math.floor(VIDEO_DURATION_S / 60)}M${VIDEO_DURATION_S % 60}S`,
    contentUrl: VIDEO_URL,
    embedUrl: `https://www.youtube.com/embed/${VIDEO_ID}`,
    author: { "@type": "Person", name: CREATOR_NAME, url: CREATOR_URL },
    hasPart: chapters.map((c, i) => ({
      "@type": "Clip",
      name: c.title,
      startOffset: c.time,
      endOffset: chapters[i + 1]?.time ?? VIDEO_DURATION_S,
      url: `${VIDEO_URL}&t=${c.time}`,
    })),
  };

  return (
    <Section id="video-explainer-section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <SectionOpener
        deck={tx(
          t,
          "deck",
          "An independent walkthrough of what happens under the hood.",
        )}
        eyebrow={tx(t, "eyebrow", "Explained in 6 minutes")}
        title={tx(t, "title", "How DashBeam moves files without the cloud")}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[8fr_4fr]">
        <div>
          <div
            ref={playerRef}
            className="relative aspect-video w-full overflow-hidden border border-border bg-surface-inverse"
          >
            {isPlaying ? (
              <iframe
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
                onLoad={handleIframeLoad}
                ref={iframeRef}
                referrerPolicy="strict-origin-when-cross-origin"
                src={embedSrc}
                title={`${VIDEO_TITLE}, ${CREATOR_NAME}`}
              />
            ) : (
              <button
                aria-label={`${tx(t, "play", "Play video")}: ${VIDEO_TITLE}, ${CREATOR_NAME}`}
                className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring"
                onClick={() => playFrom(0)}
                type="button"
              >
                {/* A frame from the video (the cross-continent transfer) rather
                  than its YouTube thumbnail, whose oversized wordmark repeated
                  the section heading right above it. */}
                <Image
                  alt=""
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1024px) 840px, calc(100vw - 40px)"
                  src={poster}
                />
                {/* Always ink on the photo, in both themes. */}
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 inline-flex h-13 -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 bg-[#0a0a0a] px-5 font-sans text-base font-medium text-white transition-colors group-hover:bg-[#27272a]"
                >
                  <Play className="size-3.5 fill-current" strokeWidth={0} />
                  {tx(t, "play", "Play video")}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 left-3 bg-[#0a0a0a]/75 px-2 py-1 font-mono text-xs tabular-nums text-white md:bottom-4 md:left-4"
                >
                  {formatTime(VIDEO_DURATION_S)} · {CREATOR_NAME}
                </span>
              </button>
            )}
          </div>

          <p className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1 font-sans text-sm text-muted-foreground">
            <span>
              {tx(t, "creditPrefix", "Video by")}{" "}
              <a
                className="text-foreground underline decoration-sheet-line underline-offset-[3px] hover:decoration-foreground"
                href={CREATOR_URL}
                rel="noopener noreferrer"
                target="_blank"
              >
                {CREATOR_NAME}
              </a>
            </span>
            <a
              className="inline-flex items-center gap-1 text-foreground underline decoration-sheet-line underline-offset-[3px] hover:decoration-foreground"
              href={VIDEO_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              {tx(t, "watchOnYoutube", "Watch on YouTube")}
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
          </p>
        </div>

        <ol className="border border-border">
          {chapters.map((chapter, i) => {
            const active = i === activeIndex;
            return (
              <li className={i > 0 ? "border-t border-border" : ""} key={chapter.time}>
                <button
                  aria-current={active ? "true" : undefined}
                  aria-label={`${tx(t, "playFrom", "Play from")} ${formatTime(chapter.time)}: ${chapter.title}`}
                  className={cn(
                    "grid w-full grid-cols-[3rem_1fr] gap-x-2.5 gap-y-0.5 px-4 py-3.5 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                    active && "bg-muted",
                  )}
                  onClick={() => playFrom(chapter.time)}
                  type="button"
                >
                  <span
                    className={cn(
                      "font-mono text-[12.5px] leading-6 tabular-nums",
                      active ? "text-copper" : "text-muted-foreground",
                    )}
                  >
                    {formatTime(chapter.time)}
                  </span>
                  <span className="font-sans text-[15px] font-medium leading-6 tracking-[-0.01em]">
                    {chapter.title}
                  </span>
                  <span className="col-start-2 font-sans text-[13.5px] leading-normal text-muted-foreground">
                    {chapter.description}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}
