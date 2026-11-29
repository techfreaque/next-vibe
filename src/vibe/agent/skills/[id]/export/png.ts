/**
 * Character Card V2 PNG writer and server-side card renderer.
 *
 * Renders a 400x600 portrait PNG (classic Tavern / SillyTavern / Chub aspect
 * ratio) using the skill's stored avatar when available or a typographic card
 * otherwise, then embeds the Character Card V2 JSON as a base64 `chara` tEXt
 * chunk with a valid IEEE 802.3 CRC32 checksum before `IEND`.
 */

import "server-only";

import { crc32 } from "node:zlib";

export const CARD_PNG_WIDTH = 400;
export const CARD_PNG_HEIGHT = 600;

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const MAX_CHUNKS = 2048;
const MAX_AVATAR_INPUT_PIXELS = 16_777_216;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ACCENT_PALETTE = [
  "#8b5cf6",
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#d946ef",
  "#38bdf8",
] as const;

export interface CardVisualSource {
  name: string;
  tagline: string | null;
  description: string | null;
  categoryLabel: string;
  creatorName: string;
  accentColor: string | null;
  avatarBytes: Buffer | null;
}

/** Build a valid PNG chunk (`length + type + body + crc32`). */
export function encodePngChunk(type: string, body: Buffer): Buffer | null {
  if (type.length !== 4) {
    return null;
  }
  const typeBytes = Buffer.from(type, "latin1");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(body.length, 0);
  const typeAndBody = Buffer.concat([typeBytes, body]);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(typeAndBody) >>> 0, 0);
  return Buffer.concat([length, typeAndBody, checksum]);
}

/**
 * Build a PNG `tEXt` chunk (`keyword\0text`).
 * Keyword must be 1..79 printable Latin-1 characters without NUL or
 * leading/trailing/consecutive spaces (PNG spec 11.3.4.3).
 */
export function encodePngTextChunk(
  keyword: string,
  text: string,
): Buffer | null {
  if (
    keyword.length < 1 ||
    keyword.length > 79 ||
    keyword.startsWith(" ") ||
    keyword.endsWith(" ") ||
    keyword.includes("  ")
  ) {
    return null;
  }
  for (let i = 0; i < keyword.length; i++) {
    const code = keyword.charCodeAt(i);
    const printable =
      (code >= 0x20 && code <= 0x7e) || (code >= 0xa1 && code <= 0xff);
    if (!printable) {
      return null;
    }
  }
  const body = Buffer.concat([
    Buffer.from(keyword, "latin1"),
    Buffer.from([0]),
    Buffer.from(text, "latin1"),
  ]);
  return encodePngChunk("tEXt", body);
}

function isCardMetadataChunk(type: string, body: Buffer): boolean {
  if (type !== "tEXt" && type !== "iTXt" && type !== "zTXt") {
    return false;
  }
  const nullIdx = body.indexOf(0);
  if (nullIdx !== 4 && nullIdx !== 5) {
    return false;
  }
  const keyword = body.toString("latin1", 0, nullIdx).toLowerCase();
  return keyword === "chara" || keyword === "ccv3";
}

/**
 * Insert a Character Card V2 `chara` tEXt chunk (base64-encoded UTF-8 JSON)
 * into a PNG buffer immediately before `IEND`. Any pre-existing `chara` or
 * `ccv3` text chunks are stripped so the embedded card is unambiguous.
 * Returns null if `pngBytes` is not a valid PNG.
 */
export function embedCharaChunk(
  pngBytes: Buffer,
  cardJson: string,
): Buffer | null {
  if (
    pngBytes.length < PNG_SIGNATURE.length + 12 ||
    !pngBytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)
  ) {
    return null;
  }

  const encodedJson = Buffer.from(cardJson, "utf8").toString("base64");
  const charaChunk = encodePngTextChunk("chara", encodedJson);
  if (!charaChunk) {
    return null;
  }

  const chunks: Buffer[] = [PNG_SIGNATURE];
  let offset = PNG_SIGNATURE.length;
  let sawIhdr = false;
  let sawIend = false;

  for (
    let count = 0;
    count < MAX_CHUNKS && offset + 12 <= pngBytes.length;
    count++
  ) {
    const length = pngBytes.readUInt32BE(offset);
    const start = offset + 8;
    const end = start + length;
    if (end + 4 > pngBytes.length) {
      return null;
    }
    const type = pngBytes.toString("latin1", offset + 4, start);
    const expectedCrc = crc32(pngBytes.subarray(offset + 4, end)) >>> 0;
    if (expectedCrc !== pngBytes.readUInt32BE(end)) {
      return null;
    }
    const fullChunk = pngBytes.subarray(offset, end + 4);
    const body = pngBytes.subarray(start, end);

    if (count === 0) {
      if (type !== "IHDR" || length !== 13) {
        return null;
      }
      sawIhdr = true;
      chunks.push(fullChunk);
    } else if (type === "IEND") {
      if (length !== 0) {
        return null;
      }
      chunks.push(charaChunk, fullChunk);
      sawIend = true;
      break;
    } else if (!isCardMetadataChunk(type, body)) {
      chunks.push(fullChunk);
    }

    offset = end + 4;
  }

  if (!sawIhdr || !sawIend) {
    return null;
  }
  return Buffer.concat(chunks);
}

// ─── SVG Card Rendering ──────────────────────────────────────────────────────

function sanitizeText(text: string): string {
  // Remove ASCII control characters (except space) before XML escaping.
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 0x09 || code === 0x0a || code === 0x0d) {
      out += " ";
    } else if (code >= 0x20 && code !== 0x7f) {
      out += text[i] ?? "";
    }
  }
  return out.replaceAll(/\s+/g, " ").trim();
}

function escapeXml(text: string): string {
  return sanitizeText(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function wrapLines(
  rawText: string,
  maxCharsPerLine: number,
  maxLines: number,
): string[] {
  const clean = sanitizeText(rawText);
  if (!clean) {
    return [];
  }
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1] ?? "";
        lines[maxLines - 1] =
          last.length >= maxCharsPerLine
            ? `${last.slice(0, Math.max(1, maxCharsPerLine - 1))}…`
            : `${last}…`;
        return lines;
      }
      current =
        word.length > maxCharsPerLine
          ? `${word.slice(0, Math.max(1, maxCharsPerLine - 1))}…`
          : word;
    } else {
      lines.push(`${word.slice(0, Math.max(1, maxCharsPerLine - 1))}…`);
      if (lines.length === maxLines) {
        return lines;
      }
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function resolveAccentColor(accentColor: string | null, seed: string): string {
  if (accentColor && HEX_COLOR_RE.test(accentColor)) {
    return accentColor;
  }
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return ACCENT_PALETTE[hash % ACCENT_PALETTE.length] ?? "#8b5cf6";
}

function buildMonogram(name: string): string {
  const words = sanitizeText(name)
    .split(/[\s\-_/]+/)
    .filter((w) => w.length > 0);
  const chars: string[] = [];
  for (const word of words) {
    const match = /\p{L}|\p{N}/u.exec(word);
    if (match?.[0]) {
      chars.push(match[0].toUpperCase());
    }
    if (chars.length >= 2) {
      break;
    }
  }
  if (chars.length > 0) {
    return chars.join("");
  }
  return "AI";
}

function buildAvatarOverlaySvg(
  source: CardVisualSource,
  accent: string,
): string {
  const category = escapeXml(source.categoryLabel.slice(0, 28));
  const nameLines = wrapLines(source.name, 19, 2);
  const subtitle = source.tagline?.trim() || source.description?.trim() || "";
  const subtitleLines = wrapLines(subtitle, 36, 2);
  const rawCreator = source.creatorName.trim();
  const showCreatorLeft =
    rawCreator.length > 0 && rawCreator.toLowerCase() !== "unbottled.ai";
  const creator = escapeXml(rawCreator.slice(0, 28));

  const pillWidth = Math.min(220, Math.max(88, category.length * 8 + 28));
  const subtitleHeight = subtitleLines.length * 22;
  const nameBaseY = 516 - subtitleHeight - (nameLines.length - 1) * 34;

  const nameSvg = nameLines
    .map(
      (line, idx) =>
        `<text x="28" y="${nameBaseY + idx * 34}" fill="#f8fafc" font-family="DejaVu Sans, sans-serif" font-size="28" font-weight="700">${escapeXml(line)}</text>`,
    )
    .join("");

  const subtitleStartY = nameBaseY + (nameLines.length - 1) * 34 + 26;
  const subtitleSvg = subtitleLines
    .map(
      (line, idx) =>
        `<text x="28" y="${subtitleStartY + idx * 20}" fill="#cbd5e1" font-family="DejaVu Sans, sans-serif" font-size="14">${escapeXml(line)}</text>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_PNG_WIDTH}" height="${CARD_PNG_HEIGHT}" viewBox="0 0 ${CARD_PNG_WIDTH} ${CARD_PNG_HEIGHT}">
  <defs>
    <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090d16" stop-opacity="0.35"/>
      <stop offset="22%" stop-color="#090d16" stop-opacity="0"/>
      <stop offset="52%" stop-color="#090d16" stop-opacity="0.05"/>
      <stop offset="76%" stop-color="#090d16" stop-opacity="0.82"/>
      <stop offset="100%" stop-color="#090d16" stop-opacity="0.96"/>
    </linearGradient>
  </defs>
  <rect width="${CARD_PNG_WIDTH}" height="${CARD_PNG_HEIGHT}" fill="url(#scrim)"/>
  <rect x="12" y="12" width="${CARD_PNG_WIDTH - 24}" height="${CARD_PNG_HEIGHT - 24}" rx="18" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
  <rect x="24" y="24" width="${pillWidth}" height="28" rx="14" fill="rgba(9,13,22,0.72)" stroke="${accent}" stroke-opacity="0.55" stroke-width="1"/>
  <text x="${24 + Math.round(pillWidth / 2)}" y="42" text-anchor="middle" fill="#e2e8f0" font-family="DejaVu Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="0.5">${category}</text>
  ${nameSvg}
  ${subtitleSvg}
  <line x1="28" y1="548" x2="${CARD_PNG_WIDTH - 28}" y2="548" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
  ${showCreatorLeft ? `<text x="28" y="572" fill="#94a3b8" font-family="DejaVu Sans, sans-serif" font-size="12">${creator}</text>` : ""}
  <text x="${showCreatorLeft ? CARD_PNG_WIDTH - 28 : 200}" y="572" text-anchor="${showCreatorLeft ? "end" : "middle"}" fill="${accent}" font-family="DejaVu Sans, sans-serif" font-size="12" font-weight="700">unbottled.ai</text>
</svg>`;
}

function buildTypographicCardSvg(
  source: CardVisualSource,
  accent: string,
): string {
  const category = escapeXml(source.categoryLabel.slice(0, 28));
  const initials = escapeXml(buildMonogram(source.name));
  const nameLines = wrapLines(source.name, 17, 2);
  const primaryCopy = source.tagline?.trim() || "";
  const secondaryCopy = source.description?.trim() || "";
  const taglineLines = wrapLines(primaryCopy, 32, 2);
  const descLines =
    secondaryCopy && secondaryCopy !== primaryCopy
      ? wrapLines(secondaryCopy, 38, 3)
      : [];
  const rawCreator = source.creatorName.trim();
  const showCreatorLeft =
    rawCreator.length > 0 && rawCreator.toLowerCase() !== "unbottled.ai";
  const creator = escapeXml(rawCreator.slice(0, 28));

  const pillWidth = Math.min(220, Math.max(88, category.length * 8 + 28));
  const nameStartY = 326;
  const nameSvg = nameLines
    .map(
      (line, idx) =>
        `<text x="200" y="${nameStartY + idx * 38}" text-anchor="middle" fill="#f8fafc" font-family="DejaVu Sans, sans-serif" font-size="30" font-weight="700">${escapeXml(line)}</text>`,
    )
    .join("");

  const taglineStartY = nameStartY + nameLines.length * 38 + 4;
  const taglineSvg = taglineLines
    .map(
      (line, idx) =>
        `<text x="200" y="${taglineStartY + idx * 22}" text-anchor="middle" fill="#cbd5e1" font-family="DejaVu Sans, sans-serif" font-size="15" font-weight="600">${escapeXml(line)}</text>`,
    )
    .join("");

  const descStartY =
    taglineStartY +
    (taglineLines.length > 0 ? taglineLines.length * 22 + 12 : 4);
  const descSvg = descLines
    .map(
      (line, idx) =>
        `<text x="200" y="${descStartY + idx * 20}" text-anchor="middle" fill="#94a3b8" font-family="DejaVu Sans, sans-serif" font-size="13">${escapeXml(line)}</text>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_PNG_WIDTH}" height="${CARD_PNG_HEIGHT}" viewBox="0 0 ${CARD_PNG_WIDTH} ${CARD_PNG_HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b0f1c"/>
      <stop offset="55%" stop-color="#11182c"/>
      <stop offset="100%" stop-color="#0a0e19"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="31%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/>
      <stop offset="65%" stop-color="${accent}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="emblem" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0.08"/>
    </linearGradient>
  </defs>
  <rect width="${CARD_PNG_WIDTH}" height="${CARD_PNG_HEIGHT}" fill="url(#bg)"/>
  <rect width="${CARD_PNG_WIDTH}" height="${CARD_PNG_HEIGHT}" fill="url(#glow)"/>
  <rect x="14" y="14" width="${CARD_PNG_WIDTH - 28}" height="${CARD_PNG_HEIGHT - 28}" rx="20" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
  <rect x="28" y="28" width="${pillWidth}" height="28" rx="14" fill="rgba(255,255,255,0.06)" stroke="${accent}" stroke-opacity="0.5" stroke-width="1"/>
  <text x="${28 + Math.round(pillWidth / 2)}" y="46" text-anchor="middle" fill="#e2e8f0" font-family="DejaVu Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="0.5">${category}</text>
  <rect x="${CARD_PNG_WIDTH - 104}" y="28" width="76" height="28" rx="14" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
  <text x="${CARD_PNG_WIDTH - 66}" y="46" text-anchor="middle" fill="#94a3b8" font-family="DejaVu Sans Mono, monospace" font-size="10" font-weight="700">CARD V2</text>
  <rect x="128" y="114" width="144" height="144" rx="36" fill="url(#emblem)" stroke="${accent}" stroke-opacity="0.65" stroke-width="1.5"/>
  <text x="200" y="206" text-anchor="middle" fill="#f8fafc" font-family="DejaVu Sans, sans-serif" font-size="56" font-weight="700" letter-spacing="2">${initials}</text>
  ${nameSvg}
  ${taglineSvg}
  ${descSvg}
  <line x1="28" y1="544" x2="${CARD_PNG_WIDTH - 28}" y2="544" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
  ${showCreatorLeft ? `<text x="28" y="568" fill="#94a3b8" font-family="DejaVu Sans, sans-serif" font-size="12">${creator}</text>` : ""}
  <text x="${showCreatorLeft ? CARD_PNG_WIDTH - 28 : 200}" y="568" text-anchor="${showCreatorLeft ? "end" : "middle"}" fill="${accent}" font-family="DejaVu Sans, sans-serif" font-size="12" font-weight="700">unbottled.ai</text>
</svg>`;
}

/**
 * Render the 400x600 character card PNG server-side and embed the V2 `chara`
 * tEXt chunk. Returns null only if rendering or chunk embedding fails.
 */
export async function renderCharacterCardPng(
  source: CardVisualSource,
  cardJson: string,
): Promise<Buffer | null> {
  const accent = resolveAccentColor(source.accentColor, source.name);
  const { default: sharp } = await import("sharp");

  let basePng: Buffer | null = null;
  if (source.avatarBytes && source.avatarBytes.length > 0) {
    try {
      const overlay = Buffer.from(
        buildAvatarOverlaySvg(source, accent),
        "utf8",
      );
      basePng = await sharp(source.avatarBytes, {
        limitInputPixels: MAX_AVATAR_INPUT_PIXELS,
      })
        .autoOrient()
        .resize(CARD_PNG_WIDTH, CARD_PNG_HEIGHT, {
          fit: "cover",
          position: "attention",
        })
        .composite([{ input: overlay, top: 0, left: 0 }])
        .png({ compressionLevel: 9 })
        .toBuffer();
    } catch {
      basePng = null;
    }
  }

  if (!basePng) {
    try {
      const svg = Buffer.from(buildTypographicCardSvg(source, accent), "utf8");
      basePng = await sharp(svg).png({ compressionLevel: 9 }).toBuffer();
    } catch {
      return null;
    }
  }

  return embedCharaChunk(basePng, cardJson);
}
