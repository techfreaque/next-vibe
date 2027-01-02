/**
 * Instance-independent storage URL references (pure, client-safe).
 *
 * A chat storage file is identified by `{threadId}/{filename}` alone. The host
 * that served it is NOT part of its identity: persisting an absolute URL bakes
 * in whichever base URL the writing process resolved (a prod image once baked
 * `http://localhost:3000`), and a route move (`/agent/...` →
 * `/vibe/agent/...`) strands every stored link. So:
 *
 * - Writers persist the PORTABLE form: a root-relative path on the canonical
 *   route (`buildStorageFilePath`).
 * - Readers resolve it on the SERVING instance at read/render time
 *   (`resolveStorageUrl` server-side, `resolveMediaSrc` in UI).
 * - Legacy absolute URLs (any host, legacy route) normalize to the same
 *   portable form via `toPortableStorageUrl` / `rewriteStorageUrlsInText`.
 */

import { z } from "zod";

import { parseUrl } from "../../../core/utils/parse-url";

/** Canonical route of the thread-files endpoint (locale-agnostic file serving). */
export const STORAGE_FILES_ROUTE =
  "/api/en-GLOBAL/vibe/agent/chat/threads/files";

/**
 * Any storage-file URL: optional `scheme://host`, any locale segment, legacy
 * (`/agent/...`) or current (`/vibe/agent/...`) route. Groups: 1 threadId,
 * 2 filename (`{fileId}.{ext}`). Query/fragment stay outside the match.
 */
const STORAGE_URL_SOURCE =
  "(?:https?:\\/\\/[^\\s/\"'()<>\\[\\]\\\\]+)?\\/api\\/[A-Za-z]{2}-[A-Za-z]+(?:\\/vibe)?\\/agent\\/chat\\/threads\\/files\\/([A-Za-z0-9_-]+)\\/([A-Za-z0-9_-]+\\.[A-Za-z0-9]+)";

const STORAGE_URL_EXACT = new RegExp(`^${STORAGE_URL_SOURCE}(?=[?#]|$)`);

const UUID_SOURCE =
  "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";

/** Media extensions a mangled link may carry (generated/uploaded media). */
const MEDIA_EXTENSION_SOURCE =
  "(?:png|jpe?g|gif|webp|avif|svg|bmp|mp3|wav|ogg|oga|opus|m4a|aac|flac|weba|mp4|webm|mov|m4v|mkv|pdf)";

/**
 * The forms models MANGLE a storage URL into: the `/files` or the `/chat`
 * segment dropped (`/chat/threads/{threadId}/{fileId}.mp3`,
 * `/threads/files/{threadId}/{fileId}.mp4`), or both. Strict on purpose so it
 * can never catch a real thread route (`/threads/{id}/messages`): both ids
 * must be UUIDs and the filename must carry a media extension. Groups as above.
 */
const MANGLED_STORAGE_URL_SOURCE = `(?:https?:\\/\\/[^\\s/"'()<>\\[\\]\\\\]+)?\\/api\\/[A-Za-z]{2}-[A-Za-z]+(?:\\/vibe)?\\/agent\\/(?:chat\\/threads|threads(?:\\/files)?)\\/(${UUID_SOURCE})\\/(${UUID_SOURCE}\\.${MEDIA_EXTENSION_SOURCE})(?![A-Za-z0-9_-])`;

const MANGLED_STORAGE_URL_EXACT = new RegExp(
  `^${MANGLED_STORAGE_URL_SOURCE}(?=[?#]|$)`,
);

/** Match a storage URL in canonical, legacy OR mangled form. */
function matchStorageUrl(url: string): RegExpExecArray | null {
  return STORAGE_URL_EXACT.exec(url) ?? MANGLED_STORAGE_URL_EXACT.exec(url);
}

/**
 * Canonical storage path for a MANGLED storage URL (segment dropped), keeping
 * any query/fragment; null for anything else (incl. canonical URLs). Used to
 * redirect such requests and to repair such links in answer text.
 */
export function repairMangledStorageUrl(url: string): string | null {
  const match = MANGLED_STORAGE_URL_EXACT.exec(url);
  if (!match?.[1] || !match[2]) {
    return null;
  }
  return `${buildStorageFilePath(match[1], match[2])}${url.slice(match[0].length)}`;
}

/** Rewrite only MANGLED storage URLs inside free text to the canonical path. */
export function repairMangledStorageUrlsInText(text: string): string {
  return text.replace(
    new RegExp(MANGLED_STORAGE_URL_SOURCE, "g"),
    `${STORAGE_FILES_ROUTE}/$1/$2`,
  );
}

const UUID_EXACT = new RegExp(`^${UUID_SOURCE}$`);
const FILE_ID_NAME_EXACT = new RegExp(`^${UUID_SOURCE}\\.[A-Za-z0-9]+$`);

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\/]/g, String.raw`\$&`);
}

/**
 * True when `threadId` has the UUID shape required by the file-serving route
 * (`threads/files/[threadId]/[filename]`). All real namespaces (thread ids,
 * incognito ids, standalone tool ids and `SKILL_AVATAR_STORAGE_NAMESPACE`)
 * are UUIDs.
 */
export function isStorageThreadUuid(threadId: string): boolean {
  return UUID_EXACT.test(threadId);
}

/**
 * The storage link without its thread: `/files/{fileId}.webp`, alone, under
 * `/api` (prod nQqMsFLKQQ3dTfkR) or on the storage route. A bare `/files/...`
 * counts only without a host or with our own (another site may have such a
 * path) and only for a file id with a media extension.
 */
const threadlessStorageUrlSource = (appUrl: string): string =>
  `(?<![A-Za-z0-9_./-])(?:${escapeRegExp(appUrl.replace(/\/+$/, ""))}|(?:https?:\\/\\/[^\\s/"'()<>\\[\\]\\\\]+)?\\/api\\/[A-Za-z]{2}-[A-Za-z]+(?:\\/vibe)?\\/agent\\/chat\\/threads)?(?:\\/api)?\\/files\\/${UUID_SOURCE}\\.${MEDIA_EXTENSION_SOURCE}(?![A-Za-z0-9_/-])`;

/**
 * Storage links in an answer whose thread segment is not a UUID while the
 * filename is a `{fileId}.{ext}`: the model garbled the thread id while
 * copying a tool result's link (prod Ggx4MJnwx2V3obRc 2026-12-18, a 36-char
 * non-hex segment; earlier groups 35 and 38 chars). The click then failed URL
 * validation. Files a turn links to are stored in that turn's own thread, so
 * the segment becomes `threadId`. Valid UUID segments (links to files of
 * other threads) are left alone; so is everything when `threadId` itself is
 * not a UUID.
 *
 * The same for a link that lost the thread segment altogether (prod
 * WaSou_65KiPHnxdk 12-27: `/files/{fileId}.webp` answered 404 with our HTML
 * page, and the reader saw no picture although the file was in the thread).
 * The model also writes it with our own address in front (12-28): `appUrl`.
 */
export function repairGarbledStorageThreadIdsInText(
  text: string,
  threadId: string,
  appUrl: string,
): string {
  if (!UUID_EXACT.test(threadId)) {
    return text;
  }
  return text
    .replace(
      new RegExp(STORAGE_URL_SOURCE, "g"),
      (match: string, segment: string, filename: string): string =>
        UUID_EXACT.test(segment) || !FILE_ID_NAME_EXACT.test(filename)
          ? match
          : buildStorageFilePath(threadId, filename),
    )
    .replace(
      new RegExp(threadlessStorageUrlSource(appUrl), "g"),
      (link: string): string =>
        buildStorageFilePath(threadId, link.slice(link.lastIndexOf("/") + 1)),
    );
}

/**
 * A link to one of our files that cannot name one: its thread id was cut or
 * garbled. A form shows no preview of it (prod -8n7UwZ2hEMr0Vpx).
 */
export function isDamagedStorageUrl(url: string): boolean {
  const ref = parseStorageFileRef(url);
  return ref !== null && !isStorageThreadUuid(ref.threadId);
}

/** Asks the file route for a small rendition of a stored picture. */
export const THUMBNAIL_PARAM = "thumbnail";

/**
 * A stored picture's address for a small preview. A list that draws the
 * original downloads megabytes for a thumbnail; other addresses stay as they are.
 */
export function thumbnailSrc(src: string): string {
  if (!parseStorageFileRef(src)) {
    return src;
  }
  return `${src}${src.includes("?") ? "&" : "?"}${THUMBNAIL_PARAM}=1`;
}

/** Root-relative, host-free storage path: the form to persist. */
export function buildStorageFilePath(
  threadId: string,
  filename: string,
): string {
  return `${STORAGE_FILES_ROUTE}/${threadId}/${filename}`;
}

/** True for a storage-file URL in any form (relative, any host, legacy route,
 *  mangled by a model). */
export function isStorageUrl(url: string): boolean {
  return matchStorageUrl(url) !== null;
}

/**
 * `{ threadId, filename }` of a storage-file URL in any form (relative, any
 * host, legacy route), or null for anything else (data: URIs, third-party).
 */
export function parseStorageFileRef(
  url: string,
): { threadId: string; filename: string } | null {
  const match = matchStorageUrl(url);
  if (!match?.[1] || !match[2]) {
    return null;
  }
  return { threadId: match[1], filename: match[2] };
}

/**
 * Normalize a storage-file URL to its portable root-relative form on the
 * canonical route. Non-storage URLs (third-party, data URIs) return unchanged.
 */
export function toPortableStorageUrl(url: string): string {
  const match = matchStorageUrl(url);
  if (!match?.[1] || !match[2]) {
    return url;
  }
  return `${buildStorageFilePath(match[1], match[2])}${url.slice(match[0].length)}`;
}

/**
 * Rewrite every storage-file URL inside free text (markdown content, tool
 * output) to its portable form. Idempotent.
 */
export function rewriteStorageUrlsInText(text: string): string {
  return text.replace(new RegExp(STORAGE_URL_SOURCE, "g"), (match) =>
    toPortableStorageUrl(match),
  );
}

/**
 * Chat ids our own tool documentation used in its examples. Nothing was ever
 * stored under them, but chats keep the documentation a model read, and every
 * later turn looked each of these links up as a lost file (prod
 * PPAl9MJJ996SJ9j5 2026-12-27: 15 links, about 10 s before every answer).
 * New examples use https://example.com, never a storage path.
 */
const DOCUMENTATION_THREAD_IDS = new Set([
  "7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70",
  "9d2e4f6a-1b3c-4d5e-8f7a-2b4c6d8e0f1a",
  "550e8400-e29b-41d4-a716-446655440000",
  "thread-123",
]);

/** The plain example link for a documentation storage link, null for a real one. */
export function documentationMediaUrl(url: string): string | null {
  const ref = parseStorageFileRef(url);
  return ref && DOCUMENTATION_THREAD_IDS.has(ref.threadId)
    ? `https://example.com/${ref.filename}`
    : null;
}

/** Every storage-file URL inside free text, in order of appearance. */
export function findStorageUrls(text: string): string[] {
  if (!text.includes("/api/")) {
    return [];
  }
  return text.match(new RegExp(STORAGE_URL_SOURCE, "g")) ?? [];
}

/**
 * Swap every storage-file URL in one pass over the text. One `replaceAll` per
 * link reads the whole text each time and blocked the server for 11 seconds.
 */
export function replaceStorageUrls(
  text: string,
  replacement: (url: string) => string,
): string {
  return text.includes("/api/")
    ? text.replace(new RegExp(STORAGE_URL_SOURCE, "g"), (url) =>
        replacement(url),
      )
    : text;
}

/** Cortex upload links may percent-encode characters within path segments. */
function isCortexUploadLink(value: string): boolean {
  if (!value.startsWith("/uploads/") || /%(?:2f|5c)/i.test(value)) {
    return false;
  }
  try {
    return /^\/uploads\/(?:images|audio|video|documents|other)\/[\w-]+\/[\w-]+\.md$/.test(
      decodeURIComponent(value),
    );
  } catch {
    return false;
  }
}

/**
 * A Cortex workspace file path ("/documents/exports/chart.png"): where
 * run_code and fetch-url (saveTo) store files. Media tools read it with the
 * caller's permissions (resolveMediaReference). Prod 2026-12-19: describe_image
 * was refused 9 times for a chart run_code had just saved there.
 */
export function isCortexDocumentPath(value: string): boolean {
  return (
    /^\/documents\/(?:[^/\\\n\r\t]+\/)*[^/\\\n\r\t]+\.[A-Za-z0-9]+$/.test(
      value,
    ) &&
    !value.split("/").some((segment) => segment === "." || segment === "..") &&
    !/%(?:2f|5c|2e)/i.test(value)
  );
}

/** Note paths accepted by Cortex when saving a media file. */
export function isCortexMediaNotePath(value: string): boolean {
  return (
    /\.md$/i.test(value) &&
    isCortexDocumentPath(value.replace(/^\/memories\//, "/documents/"))
  );
}

/**
 * Request-field schema for media URLs an AI or user passes back in: an
 * absolute URL OR a portable storage path (what tool results now return).
 * Replaces `z.string().url()`, which rejects root-relative storage paths.
 */
export const mediaUrlSchema = z
  .string()
  .refine(
    (value) =>
      isStorageUrl(value) ||
      parseUrl(value) !== null ||
      isCortexUploadLink(value) ||
      isCortexDocumentPath(value) ||
      isCortexMediaNotePath(value),
    {
      // A bare file name ("reference.png") is the usual model mistake (prod
      // 2026-12-08 6rxeCp, 2026-12-18 T3WgBpmNrUKzS7oA: UncensoredLM sent
      // generate_image the same non-link four times): say so, and how to
      // fix it, so the next call can be right.
      message:
        "Expected an absolute URL, a storage file path or a Cortex file path. A file name alone is not a link: copy the exact fileUrl or imageUrl shown in the chat",
    },
  );

/** Media URL fields a generation tool result carries, with their link label. */
const MEDIA_LINK_FIELDS = [
  ["imageUrl", "image"],
  ["videoUrl", "video"],
  ["audioUrl", "audio"],
] as const;

/** `[label](portable path)` for an own storage URL, null for anything else. */
export function mediaMarkdownLink(
  url: string,
  label: "image" | "video" | "audio",
): string | null {
  return isStorageUrl(url) ? `[${label}](${toPortableStorageUrl(url)})` : null;
}

/** A JSON-ish tool result value (structurally matches WidgetData / JSONValue). */
type ToolResultValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Date
  | ToolResultValue[]
  | { [key: string]: ToolResultValue };

/**
 * Add a ready-to-paste `markdownLink` (`[audio](/api/.../files/{t}/{f}.mp3)`)
 * next to the media URL of a generation tool result (also inside the
 * execute-tool `{ result: … }` wrapper). Models that rebuild the link from
 * the bare URL mangle it (drop `/files`); a complete markdown link gets
 * copied verbatim. Only own storage URLs; anything else is returned as is.
 */
export function withMediaMarkdownLink<T extends ToolResultValue>(value: T): T;
export function withMediaMarkdownLink(value: ToolResultValue): ToolResultValue {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    value instanceof Date
  ) {
    return value;
  }
  for (const [field, label] of MEDIA_LINK_FIELDS) {
    const url = value[field];
    const markdownLink =
      typeof url === "string" ? mediaMarkdownLink(url, label) : null;
    if (markdownLink) {
      return { ...value, markdownLink };
    }
  }
  const inner = value.result;
  if (
    inner !== null &&
    typeof inner === "object" &&
    !Array.isArray(inner) &&
    !(inner instanceof Date)
  ) {
    const linked = withMediaMarkdownLink(inner);
    return linked === inner ? value : { ...value, result: linked };
  }
  return value;
}

/** Media extension of a stored filename, or null (never free text). */
export function knownMediaExtension(filename: string): string | null {
  return (
    /\.(?:png|jpe?g|webp|gif|svg|mp4|webm|mp3|wav|pcm)$/i
      .exec(filename)?.[0]
      .toLowerCase() ?? null
  );
}
