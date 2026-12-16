import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  devanagari as tanstackDevanagari,
  inter as tanstackInter,
} from "../../tanstack/components/font";
import { devanagari, inter } from "./font";

const HERE = dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = join(HERE, "../../tanstack/fonts");

describe("bundled local fonts", () => {
  it("exports matching className, variable and style tokens for web and TanStack", () => {
    expect(inter).toEqual({
      className: "vibe-font-inter",
      variable: "vibe-font-inter-variable",
      style: { fontFamily: "'Inter', 'Inter Fallback'", fontStyle: "normal" },
    });
    expect(devanagari).toEqual({
      className: "vibe-font-devanagari",
      variable: "vibe-font-devanagari-variable",
      style: {
        fontFamily: "'Noto Sans Devanagari', 'Noto Sans Devanagari Fallback'",
        fontStyle: "normal",
      },
    });
    expect(tanstackInter).toEqual(inter);
    expect(tanstackDevanagari).toEqual(devanagari);
  });

  it("has no next/font/google or remote Google Fonts dependency in web font modules", () => {
    const webFontSource = readFileSync(join(HERE, "font.ts"), "utf8");
    const tanstackFontSource = readFileSync(
      join(HERE, "../../tanstack/components/font.ts"),
      "utf8",
    );
    const webGlobalCssSource = readFileSync(
      join(HERE, "../global-css.ts"),
      "utf8",
    );

    for (const source of [webFontSource, tanstackFontSource]) {
      expect(source).not.toContain("next/font/google");
      expect(source).not.toContain("fonts.googleapis.com");
      expect(source).not.toContain("fonts.gstatic.com");
    }
    expect(webGlobalCssSource).toContain("../tanstack/fonts/fonts.css");
  });

  it("bundles all referenced Inter and Noto Sans Devanagari woff2 subsets, fallback metrics and OFL license", () => {
    const fontsCss = readFileSync(join(FONTS_DIR, "fonts.css"), "utf8");
    expect(fontsCss).not.toContain("fonts.googleapis.com");
    expect(fontsCss).not.toContain("fonts.gstatic.com");

    const woff2Matches = [...fontsCss.matchAll(/url\("\.\/([^"]+\.woff2)"\)/g)];
    const woff2Files = woff2Matches.map((match) => match[1]);
    expect(woff2Files).toEqual([
      "inter-cyrillic-ext.woff2",
      "inter-cyrillic.woff2",
      "inter-greek-ext.woff2",
      "inter-greek.woff2",
      "inter-vietnamese.woff2",
      "inter-latin-ext.woff2",
      "inter-latin.woff2",
      "noto-sans-devanagari-devanagari.woff2",
      "noto-sans-devanagari-latin-ext.woff2",
      "noto-sans-devanagari-latin.woff2",
    ]);

    for (const file of woff2Files) {
      const bytes = readFileSync(join(FONTS_DIR, file));
      expect(bytes.subarray(0, 4).toString("ascii"), file).toBe("wOF2");
    }

    expect(fontsCss).toContain("font-weight: 100 900;");
    expect(fontsCss).toContain("font-display: swap;");
    expect(fontsCss).toContain('font-family: "Inter Fallback";');
    expect(fontsCss).toContain("ascent-override: 90.44%;");
    expect(fontsCss).toContain("size-adjust: 107.12%;");
    expect(fontsCss).toContain('font-family: "Noto Sans Devanagari Fallback";');
    expect(fontsCss).toContain("ascent-override: 84.27%;");
    expect(fontsCss).toContain("size-adjust: 106.33%;");
    expect(fontsCss).toContain(`.${inter.className}`);
    expect(fontsCss).toContain(`.${inter.variable}`);
    expect(fontsCss).toContain(`.${devanagari.className}`);
    expect(fontsCss).toContain(`.${devanagari.variable}`);

    const license = readFileSync(join(FONTS_DIR, "OFL.txt"), "utf8");
    expect(license).toContain("SIL OPEN FONT LICENSE Version 1.1");
    expect(license).toContain("The Inter Project Authors");
    expect(license).toContain("The Noto Project Authors");
  });
});
