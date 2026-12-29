import { readableName } from "./roots";

/** Strip YAML frontmatter from content to save tokens */
export function stripFrontmatter(content: string): string {
  const match = content.match(/^---\n[\s\S]*?\n---\n?([\s\S]*)$/);
  return match ? (match[1] ?? "").trim() : content;
}

/**
 * Split leading YAML-style frontmatter into simple `key: value` pairs and the
 * markdown body. Lines that are not `key: value` are ignored.
 */
export function splitFrontmatter(content: string): {
  meta: { key: string; value: string }[];
  body: string;
} {
  const match = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { meta: [], body: content };
  }
  const meta: { key: string; value: string }[] = [];
  for (const line of (match[1] ?? "").split("\n")) {
    const idx = line.indexOf(":");
    if (idx <= 0) {
      continue;
    }
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    if (key) {
      meta.push({ key, value });
    }
  }
  return { meta, body: (match[2] ?? "").trim() };
}

/** Truncate content to a given length, breaking at word boundaries */
export function truncateContent(content: string, maxLength: number): string {
  if (content.length <= maxLength) {
    return content;
  }
  const truncated = content.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");
  return `${lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated}…`;
}

/** Longest excerpt of a file, two lines in a list. */
const EXCERPT_CHARS = 160;

/** The header may be cut off: then nothing after it is there either. */
const withoutHeader = (start: string): string =>
  start.replace(/^---\n[\s\S]*?(?:\n---(?:\n|$)|$)/, "");

/** The first words of a note, without header, title and formatting signs. */
export function textExcerpt(start: string): string {
  return readableText(withoutHeader(start).replace(/^\s*# .*$/m, ""));
}

const UMLAUTS: Partial<Record<string, string>> = { ä: "ae", ö: "oe", ü: "ue" };
const umlautAsTwo = (letter: string): string =>
  UMLAUTS[letter.normalize("NFC").toLowerCase()] ?? letter;

/** Letters and digits only, "ü" once as "ue" and once as "u". */
function bareForms(name: string): string[] {
  return [name.replaceAll(/([aouäöü])\u0308?/giu, umlautAsTwo), name].map(
    (form) =>
      form
        .normalize("NFKD")
        .replaceAll("ß", "ss")
        .replaceAll(/[^\p{L}\p{N}]/gu, "")
        .toLowerCase(),
  );
}
/** The header of a note that stands for a stored file. */
const KEPT_MEDIA = /^---\n(?:.*\n)*?mediaUrl: "?([^"\n]+)/;

/** What a kept file's note says beside its name and the file itself. */
export function besideMedia(content: string): string {
  const [, url] = KEPT_MEDIA.exec(content) ?? [];
  return withoutHeader(content)
    .replace(/^\s*# .*$/m, "")
    .split("\n")
    .filter(
      (line) => !url || !/^!?\[[^\]]*\]\(/.test(line) || !line.includes(url),
    )
    .join("\n")
    .trim();
}

/**
 * How the person or the assistant spells the name of a note: its first
 * heading, when that is the file name with capitals, umlauts and signs.
 */
export function writtenTitle(start: string, path: string): string | undefined {
  const [, heading] = /^\s*# (.+)/.exec(withoutHeader(start)) ?? [];
  const title = heading?.trim();
  if (title && KEPT_MEDIA.test(start)) {
    // Its path is shortened and ends with an id.
    return title;
  }
  const [file] = bareForms(
    path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, ""),
  );
  return title && file && bareForms(title).includes(file) ? title : undefined;
}

/** A piece of a note as one line, without formatting signs. */
export function readableText(piece: string): string {
  const text = withoutHeader(piece)
    // Tables: the line below the head goes, cells are parted like list items.
    .replaceAll(/^\s*\|?(?:\s*:?-{2,}:?\s*\|)+\s*:?-*:?\s*\|?\s*$/gm, "")
    .replaceAll(/^[ \t]*\|[ \t]*|[ \t]*\|[ \t]*$/gm, "")
    .replaceAll(/[ \t]+\|[ \t]+/g, " · ")
    .replaceAll(/<!--[\s\S]*?(?:-->|$)/g, "")
    .replaceAll(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replaceAll(/^\s*(?:#{1,6}|[-*+>]|\d+\.)\s+(?:\[[ xX]\]\s+)?/gm, "")
    // Cut right after such a sign, nothing is left of the line.
    .replace(/\n\s*(?:#{1,6}|[-*+>])\s*(?=(?:\.{3}|…)$)/, "")
    .replaceAll(/\*\*|__|`/g, "")
    // A person knows a file by its name.
    .replaceAll(
      /\/(?:documents|memories)(?:\/[^/\s,;:]+)*\/([^/\s,;:]+)\.md\b/g,
      (...[, name]: string[]) => readableName(name),
    )
    .split(/\n+/)
    .map((line) => line.replaceAll(/\s+/g, " ").trim())
    .filter(Boolean)
    // The end of a line stays visible: list items are thoughts of their own.
    .reduce(
      (before, line) =>
        before === ""
          ? line
          : `${before}${/[.!?:,;]$/.test(before) ? "" : " ·"} ${line}`,
      "",
    );
  return truncateContent(text, EXCERPT_CHARS);
}
