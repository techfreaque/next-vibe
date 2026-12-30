/**
 * How a written newsletter turns into mails. The message field holds either
 * one text for everyone or one text per reader language and group:
 *
 *   === en active ===
 *   **Subject:** ...
 *   **Preview:** ...
 *
 *   Paragraph with **bold** and a [link](https://...).
 *
 *   > A quote
 *
 *   **[A button](https://...)**
 *
 * The editor preview and the mail template read it through this module, so
 * both show the same. `{{planPriceMin}}` and the other price names are filled
 * from the price data.
 */

import {
  type CountryLanguage,
  type Languages,
  LanguagesArr,
} from "next-vibe/core/i18n/core/config";
import { canonicalSeoLocale } from "next-vibe/core/i18n/core/seo-locales";

import { getPricingParams } from "@/products/repository-client";

import { type ReaderGroup, readerGroups } from "./reader-group";

export interface MailInline {
  text: string;
  bold: boolean;
  href?: string;
}

export type MailBlock =
  | { kind: "paragraph" | "quote"; lines: MailInline[][] }
  | { kind: "button"; text: string; href: string };

export interface MailVersion {
  /** undefined: readers of every language. */
  language: Languages | undefined;
  /** undefined: every reader group. */
  group: ReaderGroup | undefined;
  subject: string;
  /** The line an inbox shows after the subject. */
  preview: string;
  /** False: nobody wrote one, it is the start of the text. */
  hasOwnPreview: boolean;
  text: string;
}

const PREVIEW_LENGTH = 130;
const SECTION = /^===[ \t]*(\S+)(?:[ \t]+(\S+))?[ \t]*===[ \t]*$/;
const HEADER = /^\*{0,2}(subject|betreff|preview|vorschau):\*{0,2}[ \t]*(.+)$/i;
const INLINE =
  /\*\*(.+?)\*\*|\[([^[\]]+)\]\(((?:https?:\/\/|mailto:|\/)[^\s()]+)\)/g;
const BUTTON = /^\*\*\[([^[\]]+)\]\(((?:https?:\/\/|\/)[^\s()]+)\)\*\*$/;
const VALUE = /\{\{(\w+)\}\}/g;

function readInline(line: string, bold = false): MailInline[] {
  const parts: MailInline[] = [];
  let end = 0;
  for (const match of line.matchAll(INLINE)) {
    const [whole, strong, label, href] = match;
    if (match.index > end) {
      parts.push({ text: line.slice(end, match.index), bold });
    }
    if (strong !== undefined) {
      parts.push(...readInline(strong, true));
    } else if (label !== undefined && href !== undefined) {
      parts.push({ text: label, bold, href });
    }
    end = match.index + whole.length;
  }
  if (end < line.length) {
    parts.push({ text: line.slice(end), bold });
  }
  return parts;
}

export function readMailBlocks(text: string): MailBlock[] {
  return text
    .split(/\n[ \t]*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block): MailBlock => {
      const [, label, href] = BUTTON.exec(block) ?? [];
      if (label !== undefined && href !== undefined) {
        return { kind: "button", text: label, href };
      }
      const lines = block.split("\n");
      const quote = lines.every((line) => line.startsWith(">"));
      return {
        kind: quote ? "quote" : "paragraph",
        lines: lines.map((line) =>
          readInline(quote ? line.replace(/^>[ \t]?/, "") : line),
        ),
      };
    });
}

/** Every link target of a text, for the check before a release. */
export function mailLinks(text: string): string[] {
  return readMailBlocks(text).flatMap((block) =>
    block.kind === "button"
      ? [block.href]
      : block.lines.flat().flatMap(({ href }) => (href ? [href] : [])),
  );
}

function plainText(text: string): string {
  return readMailBlocks(text)
    .map((block) =>
      block.kind === "button"
        ? block.text
        : block.lines
            .map((line) => line.map((part) => part.text).join(""))
            .join(" "),
    )
    .join(" ");
}

/** The locale whose prices and addresses a language version shows. */
export function versionLocale(language: Languages): CountryLanguage {
  return canonicalSeoLocale(`${language}-GLOBAL`);
}

function readVersion(
  subject: string,
  source: string,
  language: Languages | undefined,
  group: ReaderGroup | undefined,
): MailVersion {
  const lines = source.trim().split("\n");
  let head = subject;
  let preview: string | undefined;
  for (;;) {
    const [, name, value] = HEADER.exec(lines[0] ?? "") ?? [];
    if (name === undefined || value === undefined) {
      if (lines.length && !lines[0]?.trim()) {
        lines.shift();
        continue;
      }
      break;
    }
    if (/^(subject|betreff)$/i.test(name)) {
      head = value.trim();
    } else {
      preview = value.trim();
    }
    lines.shift();
  }
  const values = language && getPricingParams(versionLocale(language));
  const fill = (part: string): string =>
    values
      ? part.replace(VALUE, (whole, name: string) => values[name] ?? whole)
      : part;
  const text = fill(lines.join("\n").trim());
  return {
    language,
    group,
    subject: fill(head),
    preview: fill(preview ?? plainText(text).slice(0, PREVIEW_LENGTH)),
    hasOwnPreview: preview !== undefined,
    text,
  };
}

export type NewsletterText =
  | { ok: true; versions: MailVersion[] }
  /** The headings do not cover each language once, or a text is empty. */
  | { ok: false };

export function readNewsletterText(
  subject: string,
  body: string,
): NewsletterText {
  const lines = body.replace(/\r\n?/g, "\n").trim().split("\n");
  if (!lines.some((line) => SECTION.test(line))) {
    const version = readVersion(subject, body, undefined, undefined);
    return version.text ? { ok: true, versions: [version] } : { ok: false };
  }
  const versions: MailVersion[] = [];
  let heading: Pick<MailVersion, "language" | "group"> | undefined;
  let content: string[] = [];
  const close = (): boolean => {
    if (!heading) {
      return content.every((line) => !line.trim());
    }
    const version = readVersion(
      subject,
      content.join("\n"),
      heading.language,
      heading.group,
    );
    versions.push(version);
    return Boolean(version.text) && !/\{\{\w+\}\}/.test(version.text);
  };
  for (const line of lines) {
    const match = SECTION.exec(line);
    if (!match) {
      content.push(line);
      continue;
    }
    const language = LanguagesArr.find((entry) => entry === match[1]);
    const group = readerGroups.find((entry) => entry === match[2]);
    if (!close() || !language || (match[2] && !group)) {
      return { ok: false };
    }
    heading = { language, group };
    content = [];
  }
  if (!close()) {
    return { ok: false };
  }
  const complete = versions.every(({ language, group }) => {
    const groups = versions
      .filter((version) => version.language === language)
      .map((version) => version.group);
    return group === undefined
      ? groups.length === 1
      : groups.length === readerGroups.length &&
          readerGroups.every((entry) => groups.includes(entry));
  });
  return complete ? { ok: true, versions } : { ok: false };
}

/** The one text a reader gets, or undefined when there is none for them. */
export function versionFor(
  versions: readonly MailVersion[],
  language: Languages,
  group: ReaderGroup,
): MailVersion | undefined {
  return versions.find(
    (version) =>
      (version.language === undefined || version.language === language) &&
      (version.group === undefined || version.group === group),
  );
}

export function hasVersionFor(
  versions: readonly MailVersion[],
  language: Languages,
): boolean {
  return versions.some(
    (version) =>
      version.language === undefined || version.language === language,
  );
}
