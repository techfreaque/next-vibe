/**
 * IndexNow (https://www.indexnow.org): one ping tells Bing, Yandex, Seznam,
 * Naver and Yep that URLs are new or changed. The key is public by design:
 * it is served as a static file at /<key>.txt (public/<key>.txt) so the
 * search engines can verify the submitter owns the host.
 */

import { SEO_LOCALES } from "next-vibe/core/i18n/core/seo-locales";

/** Ownership key. Must equal the content of `public/<key>.txt`. */
export const INDEXNOW_KEY = "01f1870b643faddd5126fee5a4771138";

/**
 * Root path of the key file. The web middleware passes it through untouched
 * (no locale redirect), so it is served from public/ as 200 text/plain.
 */
export const INDEXNOW_KEY_PATH = `/${INDEXNOW_KEY}.txt`;

/** Timeout for the key reachability check before each submission. */
export const INDEXNOW_KEY_CHECK_TIMEOUT_MS = 10_000;

/** URLs processed per synchronous slice before yielding the event loop. */
export const INDEXNOW_URL_SLICE = 250;

/** Shared endpoint; it forwards to every participating search engine. */
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

/** Protocol limit per POST (used only for explicit admin --force runs). */
export const INDEXNOW_MAX_URLS_PER_REQUEST = 10_000;

/**
 * Streaming-mode chunk size per request (three pages across all SEO locales).
 * Exact multiple of SEO_LOCALES.length keeps every changed page's full locale
 * cluster together while avoiding Bing's "batch mode" classifier.
 */
export const INDEXNOW_STREAM_BATCH_SIZE = 3 * SEO_LOCALES.length;

/**
 * Maximum pending URLs streamed per scheduled reconciliation tick (12 pages
 * across all SEO locales) so a deploy trickles out evenly in complete locale
 * sets instead of spiking thousands of URLs at once.
 */
export const INDEXNOW_STREAM_MAX_URLS_PER_TICK = 12 * SEO_LOCALES.length;

/** Brief pause between streaming chunks inside one reconciliation tick. */
export const INDEXNOW_STREAM_BATCH_DELAY_MS = 250;

export const INDEXNOW_REQUEST_TIMEOUT_MS = 30_000;

/** platform_kv row holding the fingerprints of already submitted URLs. */
export const INDEXNOW_KV_KEY = "indexnow_submitted_v1";

export const INDEXNOW_CRON_ID = "indexnow-submit";
export const INDEXNOW_ALIAS = "indexnow-submit";
