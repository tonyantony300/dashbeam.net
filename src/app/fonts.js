import { Geist_Mono, Hanken_Grotesk } from "next/font/google";

/*
 * Declared once and shared by the root layout and the global 404: next/font
 * fails the build when the same family is declared in two modules.
 */

// Stand-in for General Sans (Fontshare), which needs self-hosted files: same
// family of geometric grotesks, set at 500 with tight tracking.
export const sans = Hanken_Grotesk({
  variable: "--ff-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

// Only for real data: tickets, commands, timestamps, and the margin texture.
export const mono = Geist_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});
