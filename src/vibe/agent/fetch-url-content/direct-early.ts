import {
  type DirectLaneResult,
  skipsHtmlConversion,
} from "./direct-fetch";
import { botChallengeMarker } from "./direct-first";

/** Visible text an early direct answer needs before it replaces the scraper. */
export const DIRECT_EARLY_MIN_TEXT_CHARS = 400;

/**
 * Whether our own fetch, racing the scraper from the first second, got a page
 * worth answering with: a text, JSON or CSS file, or HTML that carries real
 * text. A single-page-app shell (a root div and script tags) holds nearly no
 * text and still needs the browser's rendering; it stays with the scraper.
 */
export function directPageHasContent(result: DirectLaneResult): boolean {
  if (!result.ok) {
    return false;
  }
  if (skipsHtmlConversion(result.evidence.contentType)) {
    return result.html.trim().length > 0;
  }
  if (botChallengeMarker(result.html) !== null) {
    return false;
  }
  const text = result.html
    .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length >= DIRECT_EARLY_MIN_TEXT_CHARS;
}
