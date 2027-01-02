import "server-only";

import { coreEnv } from "next-vibe/core/env";

/** Describe app-owned links without retaining their attachment names or query strings. */
export function describeOwnMediaPath(url: URL | null): {
  ownPathKind: "files-uploads" | "cortex-upload" | "api" | "app-page" | null;
  ownPathDepth: number | null;
} {
  if (!url || URL.parse(coreEnv.NEXT_PUBLIC_APP_URL)?.origin !== url.origin) {
    return { ownPathKind: null, ownPathDepth: null };
  }
  const { pathname } = url;
  const path = `${pathname}/`;
  return {
    ownPathKind: path.startsWith("/files/uploads/")
      ? "files-uploads"
      : path.startsWith("/uploads/")
        ? "cortex-upload"
        : path.startsWith("/api/")
          ? "api"
          : "app-page",
    ownPathDepth: pathname.split("/").filter(Boolean).length,
  };
}

/**
 * A link whose direct 404 means the image does not exist: another site, an
 * app page, or a "/files/uploads/..." path, a route this app does not serve
 * (prod 2026-12-17 Fgoor2DN: a model asked for an image at such a path on our
 * host). Cortex upload paths and API routes are real stores: their 404 stays
 * a failure to look into.
 */
export function isDeadLinkKind(
  kind: ReturnType<typeof describeOwnMediaPath>["ownPathKind"],
): boolean {
  return kind === null || kind === "app-page" || kind === "files-uploads";
}

/**
 * The file behind a cloud-drive share page. Users paste the page link of a
 * shared file, which answers HTML (prod 2026-12-18 oDGvxY3W: a Google Drive
 * `/file/d/<id>/view` link answered 81 KB of text/html, so the image tool
 * refused it as non-image content). Public Drive files download from
 * `uc?export=download`; Dropbox serves the file with `dl=1`. Other links are
 * returned unchanged.
 */
export function directShareMediaUrl(url: URL | null): URL | null {
  if (!url) {
    return url;
  }
  const host = url.hostname.toLowerCase();
  if (host === "drive.google.com" || host === "docs.google.com") {
    const id =
      /^\/file\/d\/([\w-]{10,})(?:\/|$)/.exec(url.pathname)?.[1] ??
      (url.pathname === "/open" ? url.searchParams.get("id") : null);
    if (id && /^[\w-]{10,}$/.test(id)) {
      return new URL(
        `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`,
      );
    }
    return url;
  }
  if (
    (host === "www.dropbox.com" || host === "dropbox.com") &&
    url.searchParams.get("dl") !== "1"
  ) {
    const direct = new URL(url);
    direct.searchParams.set("dl", "1");
    return direct;
  }
  return url;
}

export const PAGE_IMAGE_SCAN_BYTES = 256 * 1024;
/** A viewer page can carry a media extension or an incorrect content type. */
export function isMediaHtmlDocument(
  mimeType: string | undefined,
  bytes: Uint8Array,
): boolean {
  const mediaType = mimeType?.split(";")[0]?.trim().toLowerCase();
  if (mediaType === "text/html" || mediaType === "application/xhtml+xml") {
    return true;
  }
  const head = new TextDecoder()
    .decode(bytes.subarray(0, 256))
    .trimStart()
    .toLowerCase();
  return head.startsWith("<!doctype html") || /^<html(?:\s|>)/.test(head);
}

const META_TAG = /<meta\b[^>]*>/gi;
const PAGE_IMAGE_KEYS = new Set([
  "og:image",
  "og:image:url",
  "og:image:secure_url",
  "twitter:image",
  "twitter:image:src",
]);

function metaAttribute(tag: string, name: string): string | null {
  const match = new RegExp(
    `\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i",
  ).exec(tag);
  return match ? (match[1] ?? match[2] ?? match[3] ?? null) : null;
}

/** The first http(s) address among `candidates` that is not the page itself. */
function pageAddress(candidate: string, pageUrl: URL): URL | null {
  const resolved = URL.parse(
    candidate.replaceAll("&amp;", "&").trim(),
    pageUrl,
  );
  return resolved &&
    (resolved.protocol === "https:" || resolved.protocol === "http:") &&
    resolved.href !== pageUrl.href
    ? resolved
    : null;
}

function pageMetaUrl(
  text: string,
  pageUrl: URL,
  keys: ReadonlySet<string>,
): URL | null {
  for (const tag of text.match(META_TAG) ?? []) {
    const key = (
      metaAttribute(tag, "property") ?? metaAttribute(tag, "name")
    )?.toLowerCase();
    const content = metaAttribute(tag, "content");
    if (!key || !keys.has(key) || !content) {
      continue;
    }
    const resolved = pageAddress(content, pageUrl);
    if (resolved) {
      return resolved;
    }
  }
  return null;
}

/**
 * The image an HTML share page names for previews (og:image / twitter:image),
 * resolved against the page URL; null when the page names none or it is not
 * http(s). A share link (prod oDGvxY3W1VelAV4j 2026-12-18 jumpshare.com: 200
 * text/html, 197 KB) answers the viewer page, not the file; the page's
 * preview image is the shared picture.
 */
export function sharePageImageUrl(html: Uint8Array, pageUrl: URL): URL | null {
  const text = new TextDecoder("utf-8", { fatal: false }).decode(
    html.subarray(0, PAGE_IMAGE_SCAN_BYTES),
  );
  return pageMetaUrl(text, pageUrl, PAGE_IMAGE_KEYS);
}

const PAGE_VIDEO_KEYS = new Set([
  "og:video",
  "og:video:url",
  "og:video:secure_url",
  "twitter:player:stream",
]);
/** A player sits far below the head: one logged page was 1.2 MB. */
const PAGE_VIDEO_SCAN_BYTES = 2 * 1024 * 1024;
const VIDEO_TAG = /<(?:video|source)\b[^>]*>/gi;

/**
 * The video an HTML page names, in its preview tags or on its player (prod
 * kU5dcWeW: describe_video was refused for the page around the video).
 */
export function sharePageVideoUrl(html: Uint8Array, pageUrl: URL): URL | null {
  const text = new TextDecoder("utf-8", { fatal: false }).decode(
    html.subarray(0, PAGE_VIDEO_SCAN_BYTES),
  );
  const named = pageMetaUrl(text, pageUrl, PAGE_VIDEO_KEYS);
  if (named) {
    return named;
  }
  for (const tag of text.match(VIDEO_TAG) ?? []) {
    const src = metaAttribute(tag, "src");
    const type = metaAttribute(tag, "type")?.toLowerCase();
    // <source> also lists pictures and sound.
    if (!src || (/^<source/i.test(tag) && !type?.startsWith("video/"))) {
      continue;
    }
    const resolved = pageAddress(src, pageUrl);
    if (resolved) {
      return resolved;
    }
  }
  return null;
}
