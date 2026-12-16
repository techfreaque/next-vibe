/**
 * Web & TanStack bundled local fonts: Inter and Noto Sans Devanagari.
 *
 * `../../tanstack/fonts/fonts.css` (imported by `src/vibe/ui/web/global-css.ts`
 * for Next.js and linked from the TanStack root route) bundles the local woff2
 * subsets, unicode-ranges, weights (100 900) and metric-matched fallbacks with
 * no build-time or runtime Google Fonts network dependency.
 *
 * Apply `inter.variable` on <html>: `--font-sans` is declared on :root as
 * `var(--font-inter, "Inter Variable")` and resolves there. `className` sets
 * the body font, `variable` declares `--font-inter` / `--font-devanagari`.
 */
export const inter = {
  className: "vibe-font-inter",
  variable: "vibe-font-inter-variable",
  style: { fontFamily: "'Inter', 'Inter Fallback'", fontStyle: "normal" },
};

/**
 * Hindi glyphs. Inter has no Devanagari, so `--font-sans` lists this face
 * right after Inter. Its @font-face carries a Devanagari unicode-range, so
 * browsers fetch it only on pages that show Hindi text.
 */
export const devanagari = {
  className: "vibe-font-devanagari",
  variable: "vibe-font-devanagari-variable",
  style: {
    fontFamily: "'Noto Sans Devanagari', 'Noto Sans Devanagari Fallback'",
    fontStyle: "normal",
  },
};
