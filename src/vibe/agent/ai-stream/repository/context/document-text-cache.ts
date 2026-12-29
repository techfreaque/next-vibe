import "server-only";

import { createHash } from "node:crypto";

import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type DocumentText,
  extractDocumentText,
} from "../attachments/attachments";

/**
 * Extracted text of chat documents (PDF, DOCX, XLSX), keyed by the file's
 * content hash. The thread history converts every earlier attachment again
 * on each turn: prod LjNDZgbvjc7H0XVW 12-19, one uploaded workbook extracted
 * to 8.5M characters and took about 9 s of CPU on every turn of its thread.
 * Keyed by content, not by URL or attachment id, so an incognito history
 * (client-supplied URLs) can never be served another file's text.
 *
 * Only deterministic results are kept: the text, or "empty" (parsed, no
 * text). An "unreadable" result is not cached, so a passing extractor fault
 * is retried and logged on the next turn.
 */
export const DOCUMENT_TEXT_CACHE_MAX_CHARS = 32_000_000;

const cache = new Map<string, DocumentText>();
const inflight = new Map<string, Promise<DocumentText>>();
let cachedChars = 0;

function entryChars(entry: DocumentText): number {
  return entry.text?.length ?? 0;
}

function remember(key: string, entry: DocumentText): void {
  if (entry.text === null && entry.reason === "unreadable") {
    return;
  }
  const chars = entryChars(entry);
  if (chars > DOCUMENT_TEXT_CACHE_MAX_CHARS) {
    return;
  }
  cache.set(key, entry);
  cachedChars += chars;
  // Map iteration is insertion order: the first key is the least recent.
  for (const [oldKey, oldEntry] of cache) {
    if (cachedChars <= DOCUMENT_TEXT_CACHE_MAX_CHARS) {
      break;
    }
    cache.delete(oldKey);
    cachedChars -= entryChars(oldEntry);
  }
}

export async function extractDocumentTextCached(
  buffer: Buffer,
  mimeType: string,
  logger: EndpointLogger,
): Promise<DocumentText> {
  const key = `${mimeType}:${createHash("sha256").update(buffer).digest("base64url")}`;
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const pending = inflight.get(key);
  if (pending) {
    return await pending;
  }
  const run = extractDocumentText(buffer, mimeType, logger)
    .then((entry) => {
      remember(key, entry);
      return entry;
    })
    .finally(() => {
      inflight.delete(key);
    });
  inflight.set(key, run);
  return await run;
}

/** Test seam: the number of cached files and their total characters. */
export function documentTextCacheSize(): { entries: number; chars: number } {
  return { entries: cache.size, chars: cachedChars };
}
