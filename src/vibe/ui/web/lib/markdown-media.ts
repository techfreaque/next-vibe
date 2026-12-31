import { isDamagedStorageUrl } from "next-vibe/agent/chat/storage/storage-url";
import { coreClientEnv } from "next-vibe/core/env-client";

/**
 * Literal `...` path segments (e.g. `![img](/uploads/...)`, prod `OyegpwNUFEzZN_QL`)
 * are prose placeholders written by models, never real asset paths.
 */
function hasPlaceholderEllipsisSegment(pathname: string): boolean {
  return pathname.split("/").some((segment) => segment === "...");
}

/** A Cortex upload reference needs a collection and thread before its file. */
export function isIncompleteMarkdownUploadPath(src: string): boolean {
  const [pathname] = src.split(/[?#]/, 1);
  if (!pathname?.startsWith("/uploads/")) {
    return false;
  }
  const filename = pathname.slice("/uploads/".length);
  return filename.length > 0 && filename !== "..." && !filename.includes("/");
}

/**
 * A storage link whose thread the model left out (`/files/{name}`, prod
 * nQqMsFLKQQ3dTfkR `/api/files/{name}`) or garbled. We serve
 * nothing there. The stored answer gets the thread back when it ends
 * (repairGarbledStorageThreadIdsInText); until then there is nothing to load.
 */
function lacksFileThread(pathname: string): boolean {
  return (
    /^(?:\/api)?\/files\/[^/]+$/.test(pathname) || isDamagedStorageUrl(pathname)
  );
}

/**
 * `/{id}` or `/en-US/pricing` is an address of a page of ours, not a file: it
 * answers with HTML and leaves a broken picture (prod dtsom-so5atP1bTz). Files
 * have an extension or come from an endpoint.
 */
function isPagePath(pathname: string): boolean {
  return (
    !/^\/(?:api|_next)\//.test(pathname) && !/\.[a-z0-9]{2,5}$/i.test(pathname)
  );
}

/** A path on our own host that can hold a file. */
function isMediaPath(pathname: string): boolean {
  return (
    pathname.length > 1 &&
    !isIncompleteMarkdownUploadPath(pathname) &&
    !lacksFileThread(pathname) &&
    !isPagePath(pathname) &&
    !hasPlaceholderEllipsisSegment(pathname)
  );
}

/**
 * Only render markdown media elements when `src` is a concrete URL or root path.
 * Bare relative placeholders (e.g. `BASE/foo.webp` or `url` written by a model)
 * resolve against the active chat route (`/en-GLOBAL/threads/incognito/url`),
 * always 404 with HTML, and produce broken-image icons plus resource-load error logs.
 * An address that names our own host counts as the path behind it.
 */
export function isRenderableMarkdownMediaSrc(
  src: string,
  appUrl: string = coreClientEnv.NEXT_PUBLIC_APP_URL,
): boolean {
  const trimmed = src.trim();
  if (!trimmed) {
    return false;
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    const [pathname] = trimmed.split(/[?#]/, 1);
    return pathname !== undefined && isMediaPath(pathname);
  }
  if (/^(?:blob:|data:(?:image|video)\/)/i.test(trimmed)) {
    return true;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.host === new URL(appUrl).host) {
        return isMediaPath(parsed.pathname);
      }
      // URL accepts hosts made entirely of dots, including the draft
      // placeholder https://.../. The example domains themselves are also
      // frequently used as placeholders for media that was never published.
      return (
        /[^.]/.test(parsed.hostname) &&
        !/^(?:www\.)?example\.(?:com|net|org)\.?$/i.test(parsed.hostname) &&
        !hasPlaceholderEllipsisSegment(parsed.pathname)
      );
    } catch {
      return false;
    }
  }
  return false;
}
