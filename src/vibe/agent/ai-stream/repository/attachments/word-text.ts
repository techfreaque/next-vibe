/**
 * Text of a Word file as a reader sees it, with what a reviewer left in it:
 * comments, notes, deleted passages, text boxes and embedded pages.
 * Runs in the Office worker, so it imports no app code with side effects.
 */

import { hex as dingbat } from "dingbat-to-unicode";
import { unzipSync } from "fflate";

import { decodeXmlText } from "./xml-text";

const MAIN_PART = "word/document.xml";
/** Parts that can hold text. Pictures and fonts are never unpacked. */
const TEXT_PART = /\.(?:xml|rels|x?html?|mht|mhtml|txt|docx)$/i;
const TOKEN =
  /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<[?!][^>]*>|<(\/?)([\w.:-]+)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+)/g;
const ATTRIBUTE = /([\w.:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
/** Embedded pages can embed pages themselves. */
const MAX_EMBEDDED_DEPTH = 3;

const TEXT_ELEMENTS = new Set(["t", "delText"]);
/** Settings, field codes and the old place of moved text. */
const HIDDEN_ELEMENTS = new Set([
  "pPr",
  "rPr",
  "tblPr",
  "trPr",
  "tcPr",
  "sectPr",
  "sdtPr",
  "moveFrom",
]);
const SHOWN_ELEMENTS = new Map<string, (text: string) => string>([
  ["del", (text): string => (text.trim() ? `[deleted: ${text}]` : text)],
  ["txbxContent", (text): string => (text.trim() ? `\n${text.trim()}\n` : "")],
  ["tc", (text): string => `${text.trim()}\t`],
  ["tr", (text): string => `${text.trimEnd()}\n`],
  ["tbl", (text): string => `${text}\n`],
]);
const SINGLE_ELEMENTS = new Map([
  ["tab", "\t"],
  ["br", "\n"],
  ["cr", "\n"],
  ["noBreakHyphen", "\u2011"],
]);
const NOTE_REFERENCES = new Map([
  ["commentReference", "comments"],
  ["footnoteReference", "footnotes"],
  ["endnoteReference", "endnotes"],
]);
const NOTE_ELEMENTS = new Set(["comment", "footnote", "endnote"]);

interface Frame {
  name: string;
  attributes: string;
  parts: string[];
}

interface Relationship {
  id: string;
  type: string;
  target: string;
}

type Parts = Map<string, Uint8Array>;
type Notes = Map<string, string>;

/** Element and attribute names count without their prefix: writers differ. */
function localName(name: string): string {
  return name.slice(name.indexOf(":") + 1);
}

function attribute(attributes: string, wanted: string): string | undefined {
  for (const [, name = "", double, single] of attributes.matchAll(ATTRIBUTE)) {
    if (localName(name) === wanted) {
      return decodeXmlText(double ?? single ?? "");
    }
  }
  return undefined;
}

function decodePart(bytes: Uint8Array): string {
  const encoding =
    bytes[0] === 0xff && bytes[1] === 0xfe
      ? "utf-16le"
      : bytes[0] === 0xfe && bytes[1] === 0xff
        ? "utf-16be"
        : "utf-8";
  return new TextDecoder(encoding).decode(bytes);
}

function directoryOf(path: string): string {
  return path.slice(0, path.lastIndexOf("/") + 1);
}

function resolvePath(base: string, target: string): string {
  const path = target.startsWith("/") ? target : `${base}${target}`;
  const segments: string[] = [];
  for (const segment of path.split("/")) {
    if (segment === "..") {
      segments.pop();
    } else if (segment && segment !== ".") {
      segments.push(segment);
    }
  }
  return segments.join("/");
}

function relationshipsOf(parts: Parts, owner: string): Relationship[] {
  const base = directoryOf(owner);
  const bytes = parts.get(`${base}_rels/${owner.slice(base.length)}.rels`);
  if (!bytes) {
    return [];
  }
  return [...decodePart(bytes).matchAll(TOKEN)].flatMap(
    ([, , closing, name = "", attributes = ""]) =>
      closing === "" && localName(name) === "Relationship"
        ? [
            {
              id: attribute(attributes, "Id") ?? "",
              type: attribute(attributes, "Type")?.split("/").pop() ?? "",
              target: resolvePath(base, attribute(attributes, "Target") ?? ""),
            },
          ]
        : [],
  );
}

/** Walks one part. `onReference` answers for what the part points to. */
function readPart(
  bytes: Uint8Array,
  onReference: (kind: string, id: string) => string,
  onNote?: (attributes: string, text: string) => void,
): string {
  const root: Frame = { name: "", attributes: "", parts: [] };
  const open = [root];
  let inText = false;
  const current = (): Frame => open.at(-1) ?? root;
  const close = (): void => {
    const frame = open.pop();
    if (!frame || HIDDEN_ELEMENTS.has(frame.name)) {
      return;
    }
    const text = frame.parts.join("");
    const parent = current();
    if (NOTE_ELEMENTS.has(frame.name)) {
      onNote?.(frame.attributes, text.trim());
    } else if (frame.name === "Choice" || frame.name === "Fallback") {
      // Both hold the same content for different versions of Word.
      if (!parent.parts.some((part) => part.trim())) {
        parent.parts.push(text);
      }
    } else {
      parent.parts.push(SHOWN_ELEMENTS.get(frame.name)?.(text) ?? text);
    }
  };

  for (const match of decodePart(bytes).matchAll(TOKEN)) {
    const [, cdata, closing, rawName, attributes = "", characters] = match;
    if (rawName === undefined) {
      if (inText) {
        current().parts.push(cdata ?? decodeXmlText(characters ?? ""));
      }
      continue;
    }
    const name = localName(rawName);
    const selfClosing = attributes.endsWith("/");
    if (TEXT_ELEMENTS.has(name)) {
      inText = !closing && !selfClosing;
    } else if (closing) {
      if (name === "p") {
        current().parts.push("\n\n");
      } else if (current().name === name) {
        close();
      }
    } else if (
      !selfClosing &&
      (HIDDEN_ELEMENTS.has(name) ||
        SHOWN_ELEMENTS.has(name) ||
        NOTE_ELEMENTS.has(name) ||
        name === "AlternateContent" ||
        name === "Choice" ||
        name === "Fallback")
    ) {
      open.push({ name, attributes, parts: [] });
    } else if (SINGLE_ELEMENTS.has(name)) {
      current().parts.push(SINGLE_ELEMENTS.get(name) ?? "");
    } else if (name === "sym") {
      current().parts.push(readSymbol(attributes));
    } else if (name === "altChunk" || NOTE_REFERENCES.has(name)) {
      current().parts.push(
        onReference(
          NOTE_REFERENCES.get(name) ?? name,
          attribute(attributes, "id") ?? "",
        ),
      );
    }
  }
  while (open.length > 1) {
    close();
  }
  return root.parts.join("");
}

/** Symbol fonts use their own codes, often moved into the private area. */
function readSymbol(attributes: string): string {
  const font = attribute(attributes, "font") ?? "";
  const code = attribute(attributes, "char") ?? "";
  return (
    (
      dingbat(font, code) ??
      (/^F0..$/i.test(code) ? dingbat(font, code.slice(2)) : undefined)
    )?.string ?? ""
  );
}

function readNotes(
  parts: Parts,
  path: string,
  label: (attributes: string) => string,
): Notes {
  const notes: Notes = new Map();
  const bytes = parts.get(path);
  if (bytes) {
    readPart(
      bytes,
      () => "",
      (attributes, text) => {
        if (text) {
          notes.set(
            attribute(attributes, "id") ?? "",
            `[${label(attributes)}: ${text}]`,
          );
        }
      },
    );
  }
  return notes;
}

function htmlText(html: string): string {
  return decodeXmlText(
    html
      .replace(/<(style|script|head)\b[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->/gi, "")
      .replace(/\s+/g, " ")
      .replace(/<(?:br|\/(?:p|div|li|tr|h[1-6]))\b[^>]*>/gi, "\n")
      .replace(/<\/t[dh]\s*>/gi, "\t")
      .replace(/<[^>]+>/g, "")
      .replaceAll("&nbsp;", " "),
  ).trim();
}

/** Programs that turn web pages into Word files store them as web archives. */
function webArchiveText(bytes: Uint8Array): string {
  const archive = Buffer.from(bytes).toString("latin1");
  const page = /content-type:\s*text\/html[\s\S]*?\r?\n\r?\n/i.exec(archive);
  if (!page) {
    return "";
  }
  const start = page.index + page[0].length;
  const boundary = /boundary="?([^"\r\n;]+)/i.exec(archive)?.[1];
  const end = boundary ? archive.indexOf(`--${boundary}`, start) : -1;
  const body = archive.slice(start, end === -1 ? undefined : end);
  // The encoding may stand before or after the content type of its section.
  const sectionStart = boundary
    ? Math.max(0, archive.lastIndexOf(`--${boundary}`, page.index))
    : 0;
  const encoding = /content-transfer-encoding:\s*([\w-]+)/i
    .exec(archive.slice(sectionStart, start))?.[1]
    ?.toLowerCase();
  const decoded =
    encoding === "base64"
      ? Buffer.from(body, "base64")
      : Buffer.from(
          encoding === "quoted-printable"
            ? body
                .replace(/=\r?\n/g, "")
                .replace(/=([\da-f]{2})/gi, (...[, code]: string[]) =>
                  String.fromCharCode(Number.parseInt(code ?? "", 16)),
                )
            : body,
          "latin1",
        );
  return htmlText(decodePart(decoded));
}

function embeddedText(path: string, bytes: Uint8Array, depth: number): string {
  const extension = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  switch (extension) {
    case "docx":
      return depth < MAX_EMBEDDED_DEPTH ? readWordText(bytes, depth + 1) : "";
    case "mht":
    case "mhtml":
      return webArchiveText(bytes);
    case "txt":
      return decodePart(bytes);
    default:
      return htmlText(decodePart(bytes));
  }
}

/** Throws when the archive holds no Word document. */
export function readWordText(bytes: Uint8Array, depth = 0): string {
  const parts: Parts = new Map(
    Object.entries(
      unzipSync(bytes, { filter: ({ name }) => TEXT_PART.test(name) }),
      // Some Windows programs write backslashes into the archive.
    ).map(([name, content]) => [name.replaceAll("\\", "/"), content]),
  );
  const named = relationshipsOf(parts, "").find(
    ({ type, target }) => type === "officeDocument" && parts.has(target),
  )?.target;
  const main = named ?? MAIN_PART;
  const body = parts.get(main);
  if (!body) {
    // oxlint-disable-next-line oxlint-plugin-restricted/restricted-syntax -- The worker turns it into its error reply.
    throw new Error("No main document part in the archive");
  }
  const related = relationshipsOf(parts, main);
  const relatedPart = (kind: string): string =>
    related.find(({ type, target }) => type === kind && parts.has(target))
      ?.target ?? `${directoryOf(main)}${kind}.xml`;
  const comments = readNotes(parts, relatedPart("comments"), (attributes) => {
    const author = attribute(attributes, "author")?.trim();
    return author ? `comment by ${author}` : "comment";
  });
  const notes = new Map([
    ["comments", comments],
    ["footnotes", readNotes(parts, relatedPart("footnotes"), () => "note")],
    ["endnotes", readNotes(parts, relatedPart("endnotes"), () => "note")],
  ]);
  const unplaced = new Map(comments);

  const text = readPart(body, (kind, id) => {
    if (kind === "altChunk") {
      const target = related.find((part) => part.id === id)?.target ?? "";
      const embedded = parts.get(target);
      return embedded
        ? `${embeddedText(target, embedded, depth).trim()}\n\n`
        : "";
    }
    if (kind === "comments") {
      unplaced.delete(id);
    }
    return notes.get(kind)?.get(id) ?? "";
  });
  const pages = [text, ...unplaced.values()].join("\n").trim();
  if (pages) {
    return pages;
  }
  // They repeat on every page, so they count only when nothing else does.
  return related
    .filter(({ type }) => type === "header" || type === "footer")
    .map(({ target }) => parts.get(target))
    .map((part) => (part ? readPart(part, () => "").trim() : ""))
    .filter(Boolean)
    .join("\n");
}
