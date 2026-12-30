/**
 * File types for run_code and fetch save-as-file (client-safe, pure).
 */

const MIME_BY_EXTENSION: Readonly<Record<string, string>> = {
  csv: "text/csv",
  tsv: "text/tab-separated-values",
  txt: "text/plain",
  md: "text/markdown",
  json: "application/json",
  geojson: "application/geo+json",
  ndjson: "application/x-ndjson",
  jsonl: "application/x-ndjson",
  xml: "application/xml",
  kml: "application/vnd.google-earth.kml+xml",
  gpx: "application/gpx+xml",
  html: "text/html",
  htm: "text/html",
  svg: "image/svg+xml",
  yaml: "application/yaml",
  yml: "application/yaml",
  py: "text/x-python",
  ics: "text/calendar",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odt: "application/vnd.oasis.opendocument.text",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  zip: "application/zip",
  gz: "application/gzip",
  tar: "application/x-tar",
  parquet: "application/vnd.apache.parquet",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  mp4: "video/mp4",
};

const EXTENSION_BY_MIME: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(MIME_BY_EXTENSION)
    .toReversed()
    .map(([extension, mime]) => [mime, extension]),
);

/** Known types that are text. A type missing above is decided by its bytes. */
const TEXT_EXTENSIONS: ReadonlySet<string> = new Set([
  "csv",
  "tsv",
  "txt",
  "md",
  "json",
  "geojson",
  "ndjson",
  "jsonl",
  "xml",
  "kml",
  "gpx",
  "html",
  "htm",
  "svg",
  "yaml",
  "yml",
  "py",
  "ics",
]);

export function fileExtension(path: string): string | undefined {
  const name = path.split("/").at(-1) ?? "";
  const match = /\.([A-Za-z0-9]{1,10})$/.exec(name);
  return match?.[1]?.toLowerCase();
}

/** Content type of a file from its name; octet-stream when unknown. */
export function mimeTypeForPath(path: string): string {
  const extension = fileExtension(path);
  return (
    (extension ? MIME_BY_EXTENSION[extension] : undefined) ??
    "application/octet-stream"
  );
}

/** Extension for a content type (without parameters), if known. */
export function extensionForMimeType(mimeType: string): string | undefined {
  const bare = mimeType.split(";")[0]?.trim().toLowerCase() ?? "";
  return EXTENSION_BY_MIME[bare];
}

/**
 * Whether a file of this name can be text. Only known binary types cannot: no
 * list holds every source file (.ino, .cs, .toml), and one taken for binary
 * was a file no model could read (T-285).
 */
export function mayBeText(path: string): boolean {
  const extension = fileExtension(path);
  return (
    extension === undefined ||
    MIME_BY_EXTENSION[extension] === undefined ||
    TEXT_EXTENSIONS.has(extension)
  );
}

/**
 * The text that gives exactly these bytes back, or null when they are no
 * UTF-8 text. A byte order mark stays: Excel needs it to read umlauts.
 */
export function decodeUtf8(bytes: Uint8Array): string | null {
  // PostgreSQL text cannot hold a NUL byte, and no text file has one.
  if (bytes.includes(0)) {
    return null;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      bytes,
    );
  } catch {
    return null;
  }
}
