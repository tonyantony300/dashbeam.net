"use client";

import { useState } from "react";
import { DESKTOP_VERSION } from "@/constants/downloads";
import { cn } from "@/lib/utils";
import s from "./mocks.module.css";

/*
  Drawn copies of the DashBeam app, used as product shots in place of
  screenshots. They are pictures: hidden from assistive tech (the section copy
  carries the meaning), and their interface labels stay in English like the
  app's own UI in a screenshot would.
*/

const SAMPLE_FILE = "wedding-film-final.mov";
const SAMPLE_SIZE_GB = 18.4;
export const SAMPLE_TICKET =
  "blobaba3k7izs2bomdrckxzhx2dbe6ftr32jugkxnce43zbirpxhtpjliajpnb2hi4d";

function FilmIcon() {
  return (
    <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <rect height="16" rx="2.5" width="18" x="3" y="4" />
      <path d="M7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4" />
    </svg>
  );
}

export function UploadIcon() {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M12 15V4m-4.5 4.5L12 4l4.5 4.5M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
    </svg>
  );
}

export function DeviceIcon({ kind }) {
  const paths = {
    phone: (
      <>
        <rect height="19" rx="2" width="11" x="6.5" y="2.5" />
        <path d="M11 18.5h2" />
      </>
    ),
    desktop: (
      <>
        <rect height="12" rx="1" width="18" x="3" y="4" />
        <path d="M9 20h6m-3-4v4" />
      </>
    ),
    laptop: (
      <>
        <rect height="11" rx="1" width="16" x="4" y="5" />
        <path d="M2 19h20" />
      </>
    ),
  };
  return (
    <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      {paths[kind]}
    </svg>
  );
}

function Seg({ active }) {
  return (
    <div className={s.seg}>
      <span className={active === "send" ? s.on : undefined}>Send</span>
      <span className={active === "receive" ? s.on : undefined}>Receive</span>
    </div>
  );
}

function FileRow({ progress, status, name = SAMPLE_FILE, short = false }) {
  const pct = Math.round(progress * 100);
  return (
    <div className={s.file}>
      <div className={s.fileTop}>
        <span className={s.fileIcon}>
          <FilmIcon />
        </span>
        <div className="min-w-0">
          <div className={s.fileName}>{short ? "wedding-film…" : name}</div>
          <div className={s.fileSize}>
            {short
              ? `${SAMPLE_SIZE_GB} GB`
              : `${(SAMPLE_SIZE_GB * progress).toFixed(1)} of ${SAMPLE_SIZE_GB} GB`}
          </div>
        </div>
      </div>
      <div className={s.track}>
        <i className={s.fill} style={{ width: `${pct}%` }} />
      </div>
      {status ? (
        <div className={s.status}>
          {status}
          <span>{pct}%</span>
        </div>
      ) : null}
    </div>
  );
}

/** The desktop app mid-transfer (or finished, at progress 1). */
export function DesktopApp({ className, mode = "send", progress = 1, style }) {
  const done = progress >= 1;
  return (
    <div aria-hidden="true" className={cn(s.app, className)} style={style}>
      <div className={s.bar}>
        <i />
        <i />
        <i />
        <span className={s.barTitle}>DashBeam</span>
      </div>
      <div className={s.body}>
        <Seg active={mode} />
        <p className={s.title}>{mode === "send" ? "Send" : "Receive"}</p>
        {mode === "send" ? (
          <p className={s.sub}>
            Share files or folders via encrypted peer-to-peer connections.
          </p>
        ) : null}
        <FileRow
          progress={progress}
          status={
            done ? (
              <span className={s.ok}>Verified · BLAKE3</span>
            ) : (
              <span>Sending directly to Pixel 8</span>
            )
          }
        />
        {mode === "send" ? (
          <div className={s.btns}>
            <span>Browse File</span>
            <span>Browse Folder</span>
          </div>
        ) : null}
      </div>
      {mode === "send" ? (
        <div className={s.foot}>
          <span>v{DESKTOP_VERSION}</span>
          <span>Settings</span>
        </div>
      ) : null}
    </div>
  );
}

/** The Android app, either receiving a transfer or idle on the send screen. */
export function PhoneApp({
  className,
  mode = "receive",
  progress = 1,
  cropped = false,
  style,
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative", s.phone, cropped && s.cropped, className)}
      style={style}
    >
      <Seg active={mode === "receive" ? "receive" : "send"} />
      <p className={s.title}>{mode === "receive" ? "Receive" : mode === "sent" ? "Sent" : "Send"}</p>
      {mode === "idle" ? (
        <div className={s.drop} style={{ padding: "3.6em 0.8em" }}>
          <UploadIcon />
          or browse to select files or folders
        </div>
      ) : (
        <>
          <FileRow progress={progress} short />
          {mode === "receive" ? (
            <p className={s.saved} style={{ opacity: progress >= 1 ? 1 : 0 }}>
              Saved to Downloads
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

/** Desktop window cut off at the bottom of a tile. */
export function MiniDesktop() {
  return (
    <div aria-hidden="true" className={s.mini}>
      <div className={s.bar}>
        <i />
        <i />
        <i />
      </div>
      <div className={s.body}>
        <Seg active="send" />
        <div className={s.drop}>
          <UploadIcon />
          <b>Drag &amp; drop</b>
          or browse to select files or folders
        </div>
      </div>
    </div>
  );
}

/** Android phone cut off at the bottom of a tile. */
export function MiniPhone() {
  return (
    <div
      aria-hidden="true"
      className={cn("relative", s.phone, s.cropped)}
      style={{ width: "58%", fontSize: 9, padding: "26px 9px 0", aspectRatio: "9 / 14" }}
    >
      <Seg active="send" />
      <div className={s.drop}>
        <UploadIcon />
        or browse to select files or folders
      </div>
      <span className={s.full}>Browse File</span>
      <span className={s.full}>Browse Folder</span>
    </div>
  );
}

/** Browser window with the web app's drop zone, cut off at the bottom. */
export function MiniBrowser({ url }) {
  return (
    <div aria-hidden="true" className={s.mini}>
      <div className={s.bar}>
        <i />
        <i />
        <i />
        <span className={s.addr}>{url}</span>
      </div>
      <div className={s.body}>
        <div className={s.drop}>
          <UploadIcon />
          <b>Drag &amp; drop</b>
          or browse
        </div>
      </div>
    </div>
  );
}

/** A terminal running the CLI, with a working Copy button for the command. */
export function Terminal({ command, copyLabel = "Copy", copiedLabel = "Copied" }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard refused (permissions, insecure context): nothing to undo.
    }
  }

  return (
    <div className={s.term}>
      <div className={s.cmd}>
        <span>
          <span aria-hidden="true" className={s.prompt}>
            ❯{" "}
          </span>
          <code>{command}</code>
        </span>
        <button className={s.copy} onClick={copy} type="button">
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <div aria-hidden="true">
        <div className={s.dim}>imported demo.gif, 736.28 KiB</div>
        <div className={s.dim}>to get this data, use</div>
        <div>sendme receive blobaba3k7iz…</div>
      </div>
    </div>
  );
}

export { s as mockStyles };
