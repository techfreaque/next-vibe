/**
 * Query parameters of a signed chat file link (pure, client-safe).
 *
 * A signed link lets one stored chat file be read for a short time without
 * our cookies: Android's media player and download manager, Opera's proxy
 * and similar fetchers request the file from outside the page's session
 * (prod j0n461orP0hAqWSU: 903 refused Dalvik fetches with an app referer).
 * The signature itself is made and checked server-side
 * (./signed-file-url.ts); this module only names and shape-checks the
 * parameters so the middleware and the client can recognise them.
 */

import { parseStorageFileRef } from "./storage-url";

export const SIGNED_FILE_EXPIRES_PARAM = "fileExpires";
export const SIGNED_FILE_SIG_PARAM = "fileSig";

const EXPIRES_SHAPE = /^\d{1,12}$/;
const SIG_SHAPE = /^[0-9a-f]{64}$/;

/** True when the query carries either signed-link parameter at all. */
export function hasSignedFileParams(query: URLSearchParams): boolean {
  return (
    query.has(SIGNED_FILE_EXPIRES_PARAM) || query.has(SIGNED_FILE_SIG_PARAM)
  );
}

/** True when both parameters are present and well formed (not yet verified). */
export function hasWellFormedSignedFileParams(query: URLSearchParams): boolean {
  return (
    EXPIRES_SHAPE.test(query.get(SIGNED_FILE_EXPIRES_PARAM) ?? "") &&
    SIG_SHAPE.test(query.get(SIGNED_FILE_SIG_PARAM) ?? "")
  );
}

/** Add the signed-link parameters to a file path, keeping its other query. */
export function withSignedFileParams(
  path: string,
  expires: number,
  sig: string,
): string {
  const hashIndex = path.indexOf("#");
  const base = hashIndex === -1 ? path : path.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : path.slice(hashIndex);
  const queryIndex = base.indexOf("?");
  const query = new URLSearchParams(
    queryIndex === -1 ? "" : base.slice(queryIndex + 1),
  );
  query.set(SIGNED_FILE_EXPIRES_PARAM, String(expires));
  query.set(SIGNED_FILE_SIG_PARAM, sig);
  const pathname = queryIndex === -1 ? base : base.slice(0, queryIndex);
  return `${pathname}?${query.toString()}${hash}`;
}

/**
 * The path to sign for a media `src` (query and fragment cut off), or null
 * when it needs no signed link: not one of our stored chat files, an absolute
 * link (another instance's file, which this instance cannot sign), blob/data
 * URLs, or a link that is already signed.
 */
export function signableChatFilePath(
  src: string | null | undefined,
): string | null {
  if (
    !src?.startsWith("/") ||
    src.startsWith("//") ||
    !parseStorageFileRef(src)
  ) {
    return null;
  }
  const queryIndex = src.indexOf("?");
  if (
    queryIndex !== -1 &&
    hasSignedFileParams(
      new URLSearchParams(src.slice(queryIndex + 1).split("#", 1)[0]),
    )
  ) {
    return null;
  }
  return src.split(/[?#]/, 1)[0] ?? null;
}

/**
 * The signed link with the caller's own query parameters (download name,
 * PCM preview) and fragment kept.
 */
export function mergeSignedFileQuery(src: string, signedUrl: string): string {
  const signedQueryIndex = signedUrl.indexOf("?");
  if (signedQueryIndex === -1) {
    return src;
  }
  const signed = new URLSearchParams(signedUrl.slice(signedQueryIndex + 1));
  const expires = signed.get(SIGNED_FILE_EXPIRES_PARAM);
  const sig = signed.get(SIGNED_FILE_SIG_PARAM);
  if (!expires || !sig) {
    return src;
  }
  return withSignedFileParams(src, Number(expires), sig);
}
