"use client";

import { useEffect, useRef } from "react";
import {
  TEXTURE_CHAR_WIDTH,
  TEXTURE_LINE_HEIGHT,
  ticketTexture,
} from "@/lib/ticketTexture";

/** Below this gutter width (px) the texture is skipped: it would only be a sliver. */
const MIN_GUTTER = 20;

/**
 * Fills the left and right page margins, outside the framed sheets, with the
 * ticket-alphabet texture. Purely decorative: hidden from assistive tech,
 * ignores the pointer, and drawn on the client after layout so it costs the
 * server nothing.
 */
export default function MarginTexture() {
  const leftRef = useRef(null);
  const rightRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    let lastKey = "";

    const draw = () => {
      const left = leftRef.current;
      const right = rightRef.current;
      const sheet = document.querySelector(".sheet");
      if (!left || !right || !sheet) return;

      const gutter = Math.floor(sheet.getBoundingClientRect().left - 8);
      const lines = Math.ceil(
        document.documentElement.scrollHeight / TEXTURE_LINE_HEIGHT,
      );
      const key = `${gutter}:${lines}`;
      if (key === lastKey) return;
      lastKey = key;

      if (gutter < MIN_GUTTER) {
        left.textContent = "";
        right.textContent = "";
        return;
      }
      const cols = Math.floor(gutter / TEXTURE_CHAR_WIDTH);
      left.style.width = `${gutter}px`;
      right.style.width = `${gutter}px`;
      left.textContent = ticketTexture(cols, lines, 7);
      right.textContent = ticketTexture(cols, lines, 13, true);
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };

    // Page height changes (accordions, "view more", late images) as well as
    // the window width, so watch the body rather than only resize events.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    document.fonts?.ready.then(schedule);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="margin-texture left-0" ref={leftRef} />
      <div
        aria-hidden="true"
        className="margin-texture right-0 text-right"
        ref={rightRef}
      />
    </>
  );
}
