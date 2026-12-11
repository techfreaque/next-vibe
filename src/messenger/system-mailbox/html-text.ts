/**
 * Plain text from a mail's HTML body, for mails that carry no text/plain part.
 * mailparser only converts HTML to text when the HTML part is the message root
 * or sits next to a text part; an HTML-only multipart/alternative or an HTML
 * body inside multipart/mixed leaves `text` empty.
 */

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  euro: "€",
  pound: "£",
  copy: "©",
  reg: "®",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  bull: "•",
  middot: "·",
  auml: "ä",
  ouml: "ö",
  uuml: "ü",
  Auml: "Ä",
  Ouml: "Ö",
  Uuml: "Ü",
  szlig: "ß",
  eacute: "é",
  egrave: "è",
  agrave: "à",
  ccedil: "ç",
  zwnj: "",
  zwj: "",
  shy: "",
};

function decodeEntities(text: string): string {
  return text.replaceAll(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (match, entity: string) => {
      if (entity.startsWith("#")) {
        const hex = entity[1] === "x" || entity[1] === "X";
        const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
        return Number.isFinite(code) && code > 0 && code <= 0x10_ff_ff
          ? String.fromCodePoint(code)
          : match;
      }
      return Object.hasOwn(NAMED_ENTITIES, entity)
        ? (NAMED_ENTITIES[entity] ?? match)
        : match;
    },
  );
}

/** Readable plain text: no scripts/styles, line breaks kept, entities decoded. */
export function htmlToPlainText(html: string): string {
  const text = html
    .replaceAll(/<!--[\s\S]*?-->/g, "")
    .replaceAll(
      /<(script|style|head|title|iframe|object|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      "",
    )
    .replaceAll(/<br\s*\/?>/gi, "\n")
    .replaceAll(/<li\b[^>]*>/gi, "\n- ")
    .replaceAll(
      /<\/?(?:p|div|tr|table|ul|ol|h[1-6]|blockquote|pre|section|article|header|footer|hr)\b[^>]*>/gi,
      "\n",
    )
    .replaceAll(/<\/t[dh]\s*>/gi, " ")
    .replaceAll(/<[^>]*>/g, "");
  return decodeEntities(text)
    .replaceAll("\u00A0", " ")
    .replaceAll(/[\t ]+/g, " ")
    .replaceAll(/ *\n */g, "\n")
    .replaceAll(/\n{3,}/g, "\n\n")
    .trim();
}

/** The text body of a parsed mail; the HTML body converted when text is empty. */
export function mailBodyText(parsed: {
  text?: string;
  html?: string | false;
}): string {
  const text = parsed.text ?? "";
  if (text.trim() || typeof parsed.html !== "string") {
    return text;
  }
  return htmlToPlainText(parsed.html);
}
