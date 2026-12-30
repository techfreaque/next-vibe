/**
 * How X counts and prices a post. Pure and client-safe, so the form shows
 * the same numbers the server checks.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";

/** What X takes for one picture. */
export const X_IMAGE_BYTES = 5 * 1024 * 1024;
export const X_IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;
/** The same picture written as a data URI. */
export const X_IMAGE_DATA_LENGTH = Math.ceil(X_IMAGE_BYTES / 3) * 4 + 64;

export const X_MAX_LENGTH = 280;
/** X shortens every address to its own link of this length. */
const LINK_LENGTH = 23;
/** What is left for the text when a link stands under it. */
export const X_MAX_WITH_LINK = X_MAX_LENGTH - LINK_LENGTH - 2;

/** X's pay-per-use price list in millionths of a dollar (docs.x.com, 2026-12-30). */
export const X_PRICE = {
  post: 15_000,
  postWithLink: 200_000,
  /** An answer to somebody who mentioned us. */
  reply: 10_000,
  delete: 10_000,
  postRead: 5_000,
  userRead: 10_000,
} as const;

/** Bare domains count too: X turns "example.com" into a link and bills it. */
const LINK =
  /https?:\/\/\S+|(?<![\w@.-])(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?!(?:js|ts|jsx|tsx|json|txt|css|html|php|exe|pdf|png|jpg)\b)[a-z]{2,24}\b(?:\/\S*)?/giu;

/** Code points that count as one; everything else counts as two. */
function isLight(code: number): boolean {
  return (
    code <= 0x10ff ||
    (code >= 0x2000 && code <= 0x200d) ||
    (code >= 0x2010 && code <= 0x201f) ||
    (code >= 0x2032 && code <= 0x2037)
  );
}
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3/u;

export function hasLink(text: string): boolean {
  return text.search(LINK) !== -1;
}

export function countCharacters(text: string): number {
  const normalized = text.normalize("NFC");
  const links = normalized.match(LINK)?.length ?? 0;
  const rest = normalized.replaceAll(LINK, "");
  let length = links * LINK_LENGTH;
  for (const { segment } of new Intl.Segmenter("en", {
    granularity: "grapheme",
  }).segment(rest)) {
    if (EMOJI.test(segment)) {
      length += 2;
      continue;
    }
    for (const character of segment) {
      length += isLight(character.codePointAt(0) ?? 0) ? 1 : 2;
    }
  }
  return length;
}

/** The post as it goes out: the link stands on its own line at the end. */
export function composePost(
  text: string,
  link: string | null | undefined,
): string {
  return [text.trim(), link?.trim()].filter(Boolean).join("\n\n");
}

export function postPrice(composed: string, isReply: boolean): number {
  if (isReply) {
    return X_PRICE.reply;
  }
  return hasLink(composed) ? X_PRICE.postWithLink : X_PRICE.post;
}

/** People who only write to us to make it stop get no further answer. */
export function isOptOut(text: string): boolean {
  const words = text.replaceAll(/@\w+/gu, "").trim();
  return /^(?:please\s+)?(?:stop|unsubscribe|opt out|stopp|aufhören|basta|para|pare|przestań|prestaň|arrête|arrêtez|berhenti)\b[\s.!]*(?:it|replying|please|bitte)?[\s.!]*$/iu.test(
    words,
  );
}

/** The words alone, to find a post again after X rewrote its links. */
export function postFingerprint(text: string): string {
  return text
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll(LINK, "")
    .replace(/^(?:@\w+\s+)+/u, "")
    .replaceAll(/\s+/gu, " ")
    .trim();
}

/** Prices go down to half a cent, so two decimals are not enough. */
export function formatUsd(usd: number, locale: CountryLanguage): string {
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  }).format(usd);
}
