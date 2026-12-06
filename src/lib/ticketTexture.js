/**
 * The page-margin texture: faint characters from DashBeam's ticket alphabet
 * (base32, the same characters a share code like "blobaba3k7iz..." is made
 * of), laid out in drifting bands of density.
 *
 * Seeded, so the same seed always draws the same field: the texture doesn't
 * reshuffle on every resize, and the server/client output would match if it
 * were ever rendered on the server.
 */
const ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";

/** Width of one 11px Geist Mono character, used to turn pixels into columns. */
export const TEXTURE_CHAR_WIDTH = 6.62;
/** Line height of the texture, in px. */
export const TEXTURE_LINE_HEIGHT = 11.55;

export function ticketTexture(cols, lines, seed, mirror = false) {
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };

  let out = "";
  for (let y = 0; y < lines; y += 1) {
    // Slow vertical bands, so the field reads as clusters rather than noise.
    const band = Math.max(
      0,
      0.45 + 0.55 * Math.sin(y / 23 + seed) * Math.cos(y / 61 - seed * 0.3),
    );
    let line = "";
    for (let x = 0; x < cols; x += 1) {
      const xx = mirror ? cols - x : x;
      const density =
        band * (0.35 + 0.65 * Math.max(0, Math.sin(xx / 5.5 + y / 17 + seed)));
      const r = random();
      if (r < density * 0.9) line += ALPHABET[Math.floor(random() * 32)];
      else if (r < density * 1.1) line += "·";
      else line += " ";
    }
    out += `${line}\n`;
  }
  return out;
}
