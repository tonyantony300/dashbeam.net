import Link from "next/link";
import NotFoundSheet from "@/components/NotFoundSheet";
import { mono, sans } from "./fonts";
import "./globals.css";

/**
 * Static 404 for URLs that match no route at all (the root layout lives under
 * [locale], so there is no layout to compose one from). It is prerendered, so
 * a crawler hitting dead URLs costs no function time. English only: there is
 * no locale to go by here.
 */

export const metadata = {
  title: "Page not found | DashBeam",
  robots: { index: false },
};

// Matches next-themes (class attribute, system default) before first paint.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={`${sans.variable} ${mono.variable} pb-8`}>
        <header className="sheet mt-3! flex h-16 items-center py-0! md:h-[72px]">
          <Link
            className="flex items-center gap-2.5 font-sans text-lg font-semibold tracking-[-0.03em]"
            href="/"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" className="size-6 md:size-[26px]" height={26} src="/Altsendmelogo.png" width={26} />
            DashBeam
          </Link>
        </header>
        <NotFoundSheet
          downloadsHref="/en/downloads"
          downloadsLabel="Download DashBeam"
          eyebrow="404"
          homeHref="/"
          homeLabel="Go to the home page"
          lead="This page doesn't exist or has moved. Check the address, or start again from the home page."
          title="Page not found"
        />
      </body>
    </html>
  );
}
