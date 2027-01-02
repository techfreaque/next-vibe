/**
 * Embedded fonts of our PDFs. Text is shaped (Hindi reorders and joins its
 * letters), only the glyphs a document uses are embedded, and every piece of
 * text carries its characters, so that copying gives back what was written.
 */

import "server-only";

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { create, type Font, type Subset } from "fontkit";
import { coreEnv } from "next-vibe/core/env";

const FACES = {
  regular: "NotoSans-Regular",
  bold: "NotoSans-Bold",
  devanagariRegular: "NotoSansDevanagari-Regular",
  devanagariBold: "NotoSansDevanagari-Bold",
} as const;
type Face = keyof typeof FACES;

/** Fonts and colour profile, read from the source tree the server ships with. */
export function readPdfAsset(file: string): Buffer {
  return readFileSync(
    join(coreEnv.PROJECT_ROOT ?? process.cwd(), "src/finance/pdf/assets", file),
  );
}

const loaded = new Map<Face, Font>();
function loadFont(face: Face): Font {
  let font = loaded.get(face);
  if (!font) {
    const parsed = create(readPdfAsset(`${FACES[face]}.ttf`));
    // Our files hold one font each; the type also knows collections.
    font = "fonts" in parsed ? parsed.fonts[0] : parsed;
    loaded.set(face, font);
  }
  return font;
}

/** Vedic signs, Devanagari, its extension, and the two joiners it uses. */
const DEVANAGARI = /[\u0900-\u097F\u1CD0-\u1CFF\uA8E0-\uA8FF\u200C\u200D]/u;

interface TextRun {
  face: Face;
  text: string;
}

/**
 * The string in pieces of one font each. A character neither font has is
 * written "?": PDF/A forbids the missing-glyph box.
 */
function textRuns(text: string, bold: boolean): TextRun[] {
  const latin: Face = bold ? "bold" : "regular";
  const devanagari: Face = bold ? "devanagariBold" : "devanagariRegular";
  const runs: TextRun[] = [];
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    let face = DEVANAGARI.test(char) ? devanagari : latin;
    let written = char;
    if (!loadFont(face).hasGlyphForCodePoint(code)) {
      face = latin;
      if (!loadFont(face).hasGlyphForCodePoint(code)) {
        written = "?";
      }
    }
    const last = runs.at(-1);
    if (last?.face === face) {
      last.text += written;
    } else {
      runs.push({ face, text: written });
    }
  }
  return runs;
}

/** One line of text as the page shows it. */
export function cleanText(value: string): string {
  return value
    .normalize("NFC")
    .replaceAll(/[\t\r\n]+/gu, " ")
    .replaceAll(/\p{Cc}/gu, "");
}

export function textWidth(text: string, size: number, bold: boolean): number {
  let width = 0;
  for (const run of textRuns(cleanText(text), bold)) {
    const font = loadFont(run.face);
    width += (font.layout(run.text).advanceWidth / font.unitsPerEm) * size;
  }
  return width;
}

function utf16Hex(codePoints: string): string {
  let hex = "";
  for (let i = 0; i < codePoints.length; i++) {
    hex += codePoints.charCodeAt(i).toString(16).padStart(4, "0");
  }
  return hex.toUpperCase();
}

const glyphHex = (id: number): string =>
  id.toString(16).padStart(4, "0").toUpperCase();

interface UsedFace {
  resource: string;
  subset: Subset;
  /** Subset glyph id to its width (per 1000) and the characters it stands for. */
  glyphs: Map<number, { width: number; unicode: string }>;
}

/** The fonts of one document: collects the glyphs its text needs. */
export class PdfFonts {
  private readonly used = new Map<Face, UsedFace>();

  private face(face: Face): UsedFace {
    let used = this.used.get(face);
    if (!used) {
      used = {
        resource: `F${this.used.size + 1}`,
        subset: loadFont(face).createSubset(),
        glyphs: new Map(),
      };
      this.used.set(face, used);
    }
    return used;
  }

  /** Content stream operators that write the text at the baseline point. */
  write(
    text: string,
    x: number,
    y: number,
    size: number,
    bold: boolean,
    gray: number,
  ): string {
    const clean = cleanText(text);
    if (!clean) {
      return "";
    }
    const ops: string[] = [
      `/Span << /ActualText <FEFF${utf16Hex(clean)}> >> BDC`,
      `BT ${gray} g 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm`,
    ];
    for (const run of textRuns(clean, bold)) {
      const font = loadFont(run.face);
      const used = this.face(run.face);
      const scale = 1000 / font.unitsPerEm;
      const layout = font.layout(run.text);
      ops.push(`/${used.resource} ${size} Tf`);
      let parts: string[] = [];
      let rise = 0;
      /** How far the next glyph has to move, per 1000 of the size. */
      let shift = 0;
      const flush = (): void => {
        if (parts.length > 0) {
          ops.push(`[${parts.join("")}] TJ`);
          parts = [];
        }
      };
      for (const [index, glyph] of layout.glyphs.entries()) {
        const position = layout.positions[index];
        if (glyph.id === 0) {
          shift += position.xAdvance * scale;
          continue;
        }
        const id = used.subset.includeGlyph(glyph);
        const width = Math.round(glyph.advanceWidth * scale);
        if (!used.glyphs.has(id)) {
          used.glyphs.set(id, {
            width,
            unicode: String.fromCodePoint(...glyph.codePoints),
          });
        }
        if (position.yOffset !== rise) {
          flush();
          rise = position.yOffset;
          ops.push(`${((rise * size) / font.unitsPerEm).toFixed(3)} Ts`);
        }
        const move = shift + position.xOffset * scale;
        if (Math.abs(move) >= 0.5) {
          parts.push(String(-Math.round(move)));
        }
        parts.push(`<${glyphHex(id)}>`);
        shift = (position.xAdvance - position.xOffset) * scale - width;
      }
      if (Math.abs(shift) >= 0.5) {
        parts.push(String(-Math.round(shift)));
      }
      flush();
      if (rise !== 0) {
        ops.push("0 Ts");
      }
    }
    ops.push("ET", "EMC");
    return ops.join("\n");
  }

  /**
   * Adds the fonts the text used to the file and returns the entries of the
   * page resources.
   */
  embed(
    addDict: (dict: string) => number,
    addStream: (dict: string, data: Uint8Array) => number,
  ): string {
    const entries: string[] = [];
    for (const [face, used] of this.used) {
      const font = loadFont(face);
      const scale = 1000 / font.unitsPerEm;
      const program = used.subset.encode();
      const glyphs = [...used.glyphs].toSorted(([a], [b]) => a - b);
      const tag = [...createHash("sha256").update(program).digest()]
        .slice(0, 6)
        .map((byte) => String.fromCharCode(65 + (byte % 26)))
        .join("");
      const name = `${tag}+${FACES[face]}`;
      const file = addStream(`/Length1 ${program.length}`, program);
      const { minX, minY, maxX, maxY } = font.bbox;
      const descriptor = addDict(
        `<< /Type /FontDescriptor /FontName /${name} /Flags 4 /FontBBox [${[minX, minY, maxX, maxY].map((v) => Math.round(v * scale)).join(" ")}] /ItalicAngle 0 /Ascent ${Math.round(font.ascent * scale)} /Descent ${Math.round(font.descent * scale)} /CapHeight ${Math.round(font.capHeight * scale)} /StemV 80 /FontFile2 ${file} 0 R >>`,
      );
      const descendant = addDict(
        `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${descriptor} 0 R /CIDToGIDMap /Identity /W [${glyphs.map(([id, g]) => `${id} [${g.width}]`).join(" ")}] >>`,
      );
      const mapped = glyphs.filter(([, g]) => g.unicode);
      const blocks: string[] = [];
      // A block of a CMap holds at most 100 entries.
      for (let from = 0; from < mapped.length; from += 100) {
        const block = mapped.slice(from, from + 100);
        blocks.push(
          `${block.length} beginbfchar`,
          ...block.map(
            ([id, g]) => `<${glyphHex(id)}> <${utf16Hex(g.unicode)}>`,
          ),
          "endbfchar",
        );
      }
      const toUnicode = addStream(
        "",
        new TextEncoder().encode(
          [
            "/CIDInit /ProcSet findresource begin",
            "12 dict begin",
            "begincmap",
            "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def",
            "/CMapName /Adobe-Identity-UCS def",
            "/CMapType 2 def",
            "1 begincodespacerange",
            "<0000> <FFFF>",
            "endcodespacerange",
            ...blocks,
            "endcmap",
            "CMapName currentdict /CMap defineresource pop",
            "end",
            "end",
          ].join("\n"),
        ),
      );
      const type0 = addDict(
        `<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${descendant} 0 R] /ToUnicode ${toUnicode} 0 R >>`,
      );
      entries.push(`/${used.resource} ${type0} 0 R`);
    }
    return entries.join(" ");
  }
}
