import localFont from "next/font/local";

/*
 * Declared once and shared by the root layout and the global 404: next/font
 * fails the build when the same family is declared in two modules.
 *
 * Self-hosted from src/fonts (OFL, licenses alongside) so the build never
 * fetches from Google. Each file is the upstream google/fonts variable TTF,
 * with the weight axis clamped to the weights we use and compressed to woff2;
 * see src/fonts/README.md to regenerate.
 */

// Stand-in for General Sans (Fontshare): same family of geometric grotesks,
// set at 500 with tight tracking.
export const sans = localFont({
  src: "../fonts/HankenGrotesk-wght400-600.woff2",
  variable: "--ff-sans",
  weight: "400 600",
  style: "normal",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

// Only for real data: tickets, commands, timestamps, and the margin texture.
export const mono = localFont({
  src: "../fonts/GeistMono-wght400-500.woff2",
  variable: "--ff-mono",
  weight: "400 500",
  style: "normal",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});
