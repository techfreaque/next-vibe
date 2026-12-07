/**
 * TanStack Start fonts: same faces, class roles and font stacks as the
 * Next.js `next/font/google` build (`src/vibe/ui/web/components/font.ts`).
 *
 * `../fonts/fonts.css` (linked from the TanStack root route) holds Google's
 * Inter and Noto Sans Devanagari subsets plus the metric-matched fallbacks.
 * `className` sets the body font, `variable` declares `--font-inter` /
 * `--font-devanagari` on <html> for the `--font-sans` stack in globals.css.
 */
export const inter = {
  className: "vibe-font-inter",
  variable: "vibe-font-inter-variable",
  style: { fontFamily: "'Inter', 'Inter Fallback'", fontStyle: "normal" },
};

/**
 * Hindi glyphs. Inter has no Devanagari, so `--font-sans` lists this face
 * right after Inter; its unicode-range keeps it off pages without Hindi text.
 */
export const devanagari = {
  className: "vibe-font-devanagari",
  variable: "vibe-font-devanagari-variable",
  style: {
    fontFamily: "'Noto Sans Devanagari', 'Noto Sans Devanagari Fallback'",
    fontStyle: "normal",
  },
};
