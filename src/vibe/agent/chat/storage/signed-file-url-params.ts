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

import {
  buildStorageFilePath,
  isStorageThreadUuid,
  parseStorageFileRef,
} from "./storage-url";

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
  // A signed link is no longer an unsigned one handed out by the page.
  query.delete(ATTACHMENT_LINK_VIA_PARAM);
  const pathname = queryIndex === -1 ? base : base.slice(0, queryIndex);
  return `${pathname}?${query.toString()}${hash}`;
}

/**
 * The canonical path to sign for a media `src`, or null
 * when it needs no signed link: not one of our stored chat files, an absolute
 * link (another instance's file, which this instance cannot sign), blob/data
 * URLs, or a link that is already signed.
 */
export function signableChatFilePath(
  src: string | null | undefined,
): string | null {
  if (!src?.startsWith("/") || src.startsWith("//")) {
    return null;
  }
  const ref = parseStorageFileRef(src);
  // The file-serving route validates `threadId` as a UUID, so a link with a
  // non-UUID segment (e.g. a model placeholder in markdown) can never be
  // signed or served (prod sUN6KoQPq0IQePLc / NEkR_T2yo_xqBTT5).
  if (!ref || !isStorageThreadUuid(ref.threadId)) {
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
  return buildStorageFilePath(ref.threadId, ref.filename);
}

/**
 * The signed link with the caller's own query parameters (download name,
 * PCM preview) and fragment kept. Its path is the signer's: the file a link
 * means can be stored under another path than the link names.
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
  const own = /[?#].*$/.exec(src)?.[0] ?? "";
  return withSignedFileParams(
    `${signedUrl.slice(0, signedQueryIndex)}${own}`,
    Number(expires),
    sig,
  );
}

/**
 * Where an unsigned chat file link the page hands out came from. The file
 * route ignores it; the middleware writes it on a refused cookie-less fetch,
 * so a refusal row names the in-app path that emitted the link, and a row
 * without it is a link from outside the app (prod j0n461orP0hAqWSU).
 */
export const ATTACHMENT_LINK_VIA_PARAM = "via";

export const ATTACHMENT_LINK_VIA_VALUES = ["fallback", "md", "copy"] as const;
/**
 * - `fallback`: the page had no signed link (signing failed or not done yet)
 * - `md`: a link written in rendered markdown (model or user text)
 * - `copy`: a link copied or shared by the user
 */
export type AttachmentLinkVia = (typeof ATTACHMENT_LINK_VIA_VALUES)[number];

/**
 * Mark an unsigned stored chat file link with its origin. Anything that is
 * not one of our signable chat file links (absolute, blob, already signed)
 * is returned unchanged.
 */
export function withAttachmentLinkVia(
  src: string,
  via: AttachmentLinkVia,
): string {
  if (!signableChatFilePath(src)) {
    return src;
  }
  const hashIndex = src.indexOf("#");
  const base = hashIndex === -1 ? src : src.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : src.slice(hashIndex);
  const queryIndex = base.indexOf("?");
  const query = new URLSearchParams(
    queryIndex === -1 ? "" : base.slice(queryIndex + 1),
  );
  query.set(ATTACHMENT_LINK_VIA_PARAM, via);
  const pathname = queryIndex === -1 ? base : base.slice(0, queryIndex);
  return `${pathname}?${query.toString()}${hash}`;
}

/**
 * The origin marker of a requested chat file link: one of the known values,
 * `other` for anything else written there, `null` when it carries none.
 */
export function attachmentLinkViaOf(
  query: URLSearchParams,
): AttachmentLinkVia | "other" | null {
  const value = query.get(ATTACHMENT_LINK_VIA_PARAM);
  if (value === null) {
    return null;
  }
  return ATTACHMENT_LINK_VIA_VALUES.find((known) => known === value) ?? "other";
}
