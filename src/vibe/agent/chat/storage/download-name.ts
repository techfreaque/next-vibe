/**
 * Download filenames for generated media (pure, client-safe).
 *
 * A bare `download` attribute leaves the name to the browser, which takes the
 * last URL segment (`<uuid>.mp4`) or, for a streamed video it has to re-fetch,
 * can keep its temporary name (`.tmp`, reported 2026-11-26). The UI asks for
 * `unbottled-<model>-<date>.<ext>` through `?download=<name>`, and the file
 * route answers with `Content-Disposition: attachment` carrying that name.
 */

import { parseStorageFileRef } from "./storage-url";

/** Query parameter the file route reads the requested download name from. */
export const DOWNLOAD_NAME_PARAM = "download";

const MAX_NAME_LENGTH = 120;

function slug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .toLowerCase();
}

/** Extension of a stored file name (`abc.mp4` -> `mp4`), or null. */
export function fileExtension(filename: string): string | null {
  const match = /\.([A-Za-z0-9]{1,8})$/.exec(filename);
  return match?.[1] ? match[1].toLowerCase() : null;
}

/** Image types whose stored extension must match: readers go by it. */
const IMAGE_EXTENSIONS: Readonly<Partial<Record<string, readonly string[]>>> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/gif": ["gif"],
};

/**
 * `{fileId}.{ext}`, the stored name every adapter uses. The extension comes
 * from the uploaded name, except for an image whose type says otherwise: the
 * browser sends a large opaque PNG as a JPEG copy under its picked name, and
 * a `.png` URL makes readers declare the bytes as PNG to the model.
 */
export function storedFilenameFor(
  fileId: string,
  filename: string,
  mimeType: string,
): string {
  const named = filename.split(".").pop();
  const mediaType = mimeType.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  const real = Object.hasOwn(IMAGE_EXTENSIONS, mediaType)
    ? IMAGE_EXTENSIONS[mediaType]
    : undefined;
  const ext =
    real && !real.includes(named?.toLowerCase() ?? "") ? real[0] : named;
  return `${fileId}${ext ? `.${ext}` : ""}`;
}

/**
 * Safe download name that always ends in the stored file's real extension.
 * Null when nothing usable is left (the caller then sends no disposition).
 */
export function sanitizeDownloadName(
  requested: string,
  storedFilename: string,
): string | null {
  const ext = fileExtension(storedFilename);
  if (!ext) {
    return null;
  }
  const base = slug(requested.replace(/\.[A-Za-z0-9]{1,8}$/, "")).slice(
    0,
    MAX_NAME_LENGTH,
  );
  return base ? `${base}.${ext}` : null;
}

/** An explicit download always has a safe filename, even without a usable hint. */
export function requestedDownloadName(
  query: URLSearchParams,
  storedFilename: string,
  labelName?: string | null,
): string | null {
  const hint = query.get(DOWNLOAD_NAME_PARAM);
  return hint === null
    ? (labelName ?? null)
    : (sanitizeDownloadName(hint, storedFilename) ??
        labelName ??
        sanitizeDownloadName(storedFilename, storedFilename) ??
        "download");
}

/** A file-labelled chat link can carry the name even when its query was lost. */
export function namedMediaDownloadLink(
  href: string,
  label?: string,
): { href: string; name: string } | null {
  const file = parseStorageFileRef(href);
  if (!file) {
    return null;
  }
  const queryIndex = href.split("#", 1)[0]?.indexOf("?") ?? -1;
  const query = new URLSearchParams(
    queryIndex === -1 ? "" : href.slice(queryIndex + 1).split("#", 1)[0],
  );
  const name = label?.trim();
  const labelName =
    name && fileExtension(name) && !/[\\/:*?"<>|\r\n]/.test(name)
      ? sanitizeDownloadName(name, file.filename)
      : null;
  const download = requestedDownloadName(query, file.filename, labelName);
  if (!download) {
    return null;
  }
  const hint = query.get(DOWNLOAD_NAME_PARAM);
  return {
    href:
      hint && sanitizeDownloadName(hint, file.filename)
        ? href
        : mediaDownloadHref(href, download),
    name: download,
  };
}

/** `unbottled-<model>-<YYYY-MM-DD>.<ext>` for a generated file URL. */
export function mediaDownloadName(params: {
  url: string;
  kind: string;
  model?: string | null;
  createdAt?: Date | string;
}): string | null {
  const ref = parseStorageFileRef(params.url);
  const filename = ref?.filename ?? params.url.split(/[?#]/)[0] ?? "";
  const created = params.createdAt ? new Date(params.createdAt) : new Date();
  const date = Number.isNaN(created.getTime())
    ? new Date().toISOString().slice(0, 10)
    : created.toISOString().slice(0, 10);
  return sanitizeDownloadName(
    ["unbottled", params.model || params.kind, date].join("-"),
    filename,
  );
}

/**
 * Href that downloads `src` under `name`. Only own storage files get the
 * query (third-party hosts ignore it and the attribute alone is all we have).
 */
export function mediaDownloadHref(src: string, name: string | null): string {
  if (!name || !parseStorageFileRef(src)) {
    return src;
  }
  const hashIndex = src.indexOf("#");
  const base = hashIndex === -1 ? src : src.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : src.slice(hashIndex);
  const queryIndex = base.indexOf("?");
  const query = new URLSearchParams(
    queryIndex === -1 ? "" : base.slice(queryIndex + 1),
  );
  query.set(DOWNLOAD_NAME_PARAM, name);
  const pathname = queryIndex === -1 ? base : base.slice(0, queryIndex);
  return `${pathname}?${query.toString()}${hash}`;
}

/**
 * The name a stored file was saved under, with the extension of its stored
 * copy. Null when the storage does not know one.
 */
export function savedFileName(
  originalFilename: string | undefined,
  storedFilename: string,
): string | null {
  const name = originalFilename?.split(/[\\/]/).at(-1)?.trim();
  if (!name) {
    return null;
  }
  const extension = fileExtension(storedFilename);
  return extension && name.split(".").at(-1)?.toLowerCase() !== extension
    ? `${name.replace(/\.[A-Za-z0-9]{1,8}$/, "")}.${extension}`
    : name;
}

/**
 * RFC 6266 header: an ASCII fallback plus the exact UTF-8 name. "inline"
 * shows the file and still names it when the browser saves it.
 */
export function fileDisposition(
  type: "attachment" | "inline",
  name: string,
): string {
  // oxlint-disable-next-line no-control-regex -- headers hold printable ASCII only
  const ascii = name.replace(/[^\x20-\x7E]|["\\]/g, "_");
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name.toWellFormed())}`;
}
