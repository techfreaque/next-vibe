/**
 * Small parsing helpers for the register answers (flat XML/SOAP and JSON),
 * name and identifier normalisation. Pure.
 */

import { z } from "zod";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
);

const XML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

export function decodeXml(value: string): string {
  return value.replaceAll(
    /&(#x[0-9a-fA-F]+|#\d+|[a-z]+);/gu,
    (whole, entity: string) => {
      if (entity.startsWith("#x")) {
        return String.fromCodePoint(Number.parseInt(entity.slice(2), 16));
      }
      if (entity.startsWith("#")) {
        return String.fromCodePoint(Number.parseInt(entity.slice(1), 10));
      }
      return XML_ENTITIES[entity] ?? whole;
    },
  );
}

function escapeRegex(value: string): string {
  return value.replaceAll(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

/** Inner XML of every `<tag ...>...</tag>` (namespace prefixes ignored). */
export function xmlBlocks(xml: string, tag: string): string[] {
  const name = escapeRegex(tag);
  const pattern = new RegExp(
    `<(?:[\\w-]+:)?${name}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w-]+:)?${name}>`,
    "gu",
  );
  return [...xml.matchAll(pattern)].map((match) => match[1] ?? "");
}

/** Text of the first `<tag>` child, decoded and trimmed; null when absent. */
export function xmlText(xml: string, tag: string): string | null {
  const block = xmlBlocks(xml, tag)[0];
  if (block === undefined) {
    return null;
  }
  const text = decodeXml(block).trim();
  return text.length > 0 ? text : null;
}

/** Every opening `<tag ...>` element with its attributes. */
export function xmlElements(
  xml: string,
  tag: string,
): Array<Record<string, string>> {
  const name = escapeRegex(tag);
  const pattern = new RegExp(`<(?:[\\w-]+:)?${name}((?:\\s[^>]*?)?)/?>`, "gu");
  return [...xml.matchAll(pattern)].map((match) => {
    const attributes: Record<string, string> = {};
    for (const attribute of (match[1] ?? "").matchAll(
      /([\w:-]+)="([^"]*)"/gu,
    )) {
      if (attribute[1] !== undefined && attribute[2] !== undefined) {
        attributes[attribute[1]] = decodeXml(attribute[2]);
      }
    }
    return attributes;
  });
}

export function bytesToText(body: Uint8Array): string {
  return new TextDecoder("utf-8").decode(body);
}

/** Lowercase, no diacritics, no punctuation, single spaces. */
export function normalizeName(value: string): string {
  return value
    .normalize("NFKD")
    .replaceAll(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const LEGAL_FORM_WORDS = new Set([
  "a",
  "as",
  "s",
  "r",
  "o",
  "sro",
  "spol",
  "k",
  "v",
  "likvidacii",
  "likvidaci",
  "gmbh",
  "ag",
  "kg",
  "ltd",
  "inc",
  "se",
  "sp",
  "z",
  "oo",
]);

/** Name without legal-form words, for a tolerant "same business" test. */
export function coreName(value: string): string {
  return normalizeName(value)
    .split(" ")
    .filter((word) => !LEGAL_FORM_WORDS.has(word))
    .join(" ");
}

/** True when one core name contains the other (legal form ignored). */
export function namesMatch(a: string, b: string): boolean {
  const left = coreName(a);
  const right = coreName(b);
  if (left.length === 0 || right.length === 0) {
    return false;
  }
  return left.includes(right) || right.includes(left);
}

export function normalizeIban(value: string | null | undefined): string | null {
  const cleaned = (value ?? "").replaceAll(/\s+/gu, "").toUpperCase();
  return cleaned.length > 0 ? cleaned : null;
}

/** Digits of an identifier with an optional country prefix removed. */
export function identifierDigits(
  value: string | null | undefined,
  prefix?: string,
): string | null {
  let cleaned = (value ?? "").replaceAll(/\s+/gu, "").toUpperCase();
  if (prefix && cleaned.startsWith(prefix)) {
    cleaned = cleaned.slice(prefix.length);
  }
  return /^\d+$/u.test(cleaned) ? cleaned : null;
}

export function postalDigits(value: string | null | undefined): string | null {
  const digits = (value ?? "").replaceAll(/\D+/gu, "");
  return digits.length > 0 ? digits : null;
}

/** "11122026" (DDMMYYYY) to "2026-12-11"; null when malformed. */
export function ddmmyyyyToIso(value: string | null): string | null {
  const match = /^(\d{2})(\d{2})(\d{4})$/u.exec(value ?? "");
  return match ? `${match[3]}-${match[2]}-${match[1]}` : null;
}

/** First 10 characters when the value starts with an ISO day. */
export function isoDay(value: string | null | undefined): string | null {
  return value && /^\d{4}-\d{2}-\d{2}/u.test(value) ? value.slice(0, 10) : null;
}

/** Parses a JSON answer against its documented shape; null when it does not fit. */
export function readJson<TSchema extends z.ZodType>(
  body: Uint8Array,
  schema: TSchema,
): z.output<TSchema> | null {
  let raw: z.input<typeof jsonValueSchema>;
  try {
    raw = jsonValueSchema.parse(JSON.parse(bytesToText(body)));
  } catch {
    return null;
  }
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

/**
 * True for an HTML page where JSON or XML was expected: registers answer
 * outages with a maintenance page and status 200. That is downtime on their
 * side, not a contract change.
 */
export function isHtmlPage(body: Uint8Array): boolean {
  const head = bytesToText(body.subarray(0, 512)).trimStart().toLowerCase();
  return head.startsWith("<!doctype html") || head.startsWith("<html");
}
