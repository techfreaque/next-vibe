import { sniffImageMediaType } from "../../ai-stream/repository/context/image-media-type";
import { fileTypeFromStart } from "../storage/inline-media";
import { isAllowedFileType, UNKNOWN_FILE_TYPE } from "./file-utils";

/**
 * Browsers leave `File.type` empty for extensions the OS has no MIME entry
 * for (often .md, .csv on Windows, .c on most systems). The server checks the
 * declared type against its allowlist, so such a file was refused with
 * "File type not allowed: " and an empty type (prod 2026-12-18
 * cvlm4sWuFRs_OU3T: a 140-byte file without a declared type).
 *
 * Name the type from the extension for the allowlisted kinds only.
 */
const MIME_BY_EXTENSION: Readonly<Partial<Record<string, string>>> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  flac: "audio/flac",
  m4a: "audio/mp4",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  pdf: "application/pdf",
  txt: "text/plain",
  log: "text/plain",
  md: "text/markdown",
  markdown: "text/markdown",
  csv: "text/csv",
  c: "text/x-c",
  h: "text/x-c",
  // Plain-text source code and config extensions browsers leave typeless
  // (prod 2026-12-22 yOhDyoVQ0WUZdUzq: .cs with empty File.type).
  cs: "text/plain",
  cpp: "text/plain",
  ino: "text/plain",
  cc: "text/plain",
  cxx: "text/plain",
  hpp: "text/plain",
  py: "text/plain",
  ts: "text/plain",
  tsx: "text/plain",
  js: "text/plain",
  jsx: "text/plain",
  mjs: "text/plain",
  cjs: "text/plain",
  java: "text/plain",
  go: "text/plain",
  rs: "text/plain",
  rb: "text/plain",
  php: "text/plain",
  swift: "text/plain",
  kt: "text/plain",
  kts: "text/plain",
  scala: "text/plain",
  sh: "text/plain",
  bash: "text/plain",
  zsh: "text/plain",
  ps1: "text/plain",
  sql: "text/plain",
  json: "text/plain",
  jsonl: "text/plain",
  ipynb: "text/plain",
  yaml: "text/plain",
  yml: "text/plain",
  toml: "text/plain",
  xml: "text/plain",
  ini: "text/plain",
  cfg: "text/plain",
  conf: "text/plain",
  rc: "text/plain",
  diff: "text/plain",
  patch: "text/plain",
  css: "text/plain",
  scss: "text/plain",
  less: "text/plain",
  vue: "text/plain",
  svelte: "text/plain",
  lua: "text/plain",
  r: "text/plain",
  dart: "text/plain",
  zig: "text/plain",
  bat: "text/plain",
  tex: "text/plain",
  tsv: "text/plain",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

/**
 * The documents and code files the chat takes, for a file picker. Without the
 * endings a picker greys out .json or .ts, which the chat reads.
 */
export const DOCUMENT_ACCEPT = [
  "application/pdf",
  "text/*",
  ...Object.entries(MIME_BY_EXTENSION).flatMap(([extension, type]) =>
    type && /^(?:text|application)\//.test(type) ? [`.${extension}`] : [],
  ),
].join(",");

export function fileExtensionFromName(name: string): string | null {
  const dot = name.lastIndexOf(".");
  if (dot < 0 || dot === name.length - 1) {
    return null;
  }
  const ext = name.slice(dot + 1).toLowerCase();
  return /^[a-z0-9]{1,16}$/.test(ext) ? ext : null;
}

export function mimeTypeFromFileName(name: string): string | undefined {
  const ext = fileExtensionFromName(name);
  return ext && Object.hasOwn(MIME_BY_EXTENSION, ext)
    ? MIME_BY_EXTENSION[ext]
    : undefined;
}

const ARCHIVE_EXTENSIONS: ReadonlySet<string> = new Set([
  "zip",
  "rar",
  "7z",
  "tar",
  "gz",
  "tgz",
  "bz2",
  "xz",
]);

/**
 * What a refusal of these files says. Archives get their own advice: whole
 * projects belong to the self-hosted version, which works with folders.
 */
export function refusedFileKey(
  names: readonly string[],
): "route.errors.archiveNotAllowed" | "route.errors.fileTypeNotAllowed" {
  return names.every((name) =>
    ARCHIVE_EXTENSIONS.has(fileExtensionFromName(name) ?? ""),
  )
    ? "route.errors.archiveNotAllowed"
    : "route.errors.fileTypeNotAllowed";
}

/**
 * The type an attachment is handled as. A type the chat accepts stays. Any
 * other one gives way to what the file's extension names: Bun's form parser
 * drops the type the browser sent and guesses one from the file name, so a .php
 * file picked as text/plain arrived as application/x-httpd-php and was refused
 * (prod 2026-12-27 2Ak4_uFoKVLHq_Vo; .ts, .json and .rs change the same way).
 * Undefined when neither tells what the file is.
 */
export function attachmentMimeType(
  name: string,
  declared: string,
): string | undefined {
  if (isAllowedFileType(declared)) {
    return declared;
  }
  const mediaType = declared.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  return (
    mimeTypeFromFileName(name) ??
    (mediaType && mediaType !== "application/octet-stream"
      ? declared
      : undefined)
  );
}

/**
 * The file itself when its type stays, a typed copy when the extension names
 * another one, undefined when neither tells what it is.
 */
export function withDeclaredFileType(file: File): File | undefined {
  const type = attachmentMimeType(file.name, file.type);
  if (type === undefined || type === file.type) {
    return type === undefined ? undefined : file;
  }
  return new File([file], file.name, { type, lastModified: file.lastModified });
}

/** Enough of a file to tell text from other bytes. */
export const PICTURE_START_BYTES = 512;

/**
 * Pictures the chat has no name for, but some browser draws whatever the file
 * is called: HEIC and AVIF (iPhones name them .jpg), BMP, TIFF, icons, JPEG XL.
 */
const OTHER_PICTURE_START =
  // oxlint-disable-next-line no-control-regex -- the first bytes of a file
  /^(?:[^]{4}ftyp(?:hei[cmsx]|hev[cmsx]|mif1|msf1|avi[fs])|BM[^]{4}\0{4}|II\*\0|MM\0\*|\0\0\x01\0|\xff\x0a|\0{3}\x0cJXL )/;

// oxlint-disable-next-line no-control-regex -- control characters are the subject
const NOT_TEXT = /[\0-\x08\x0e-\x1a\x1c-\x1f]/;

/**
 * The type of a file that is declared a picture, by its first bytes. A file
 * whose name alone says .jpg was drawn as a broken picture and sent to the
 * model as one (prod q-kQTvQms1zSwVHO). Every other declared type stays.
 */
export function pictureTypeFromStart(
  start: Uint8Array,
  declared: string,
): string {
  const mediaType = declared.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  if (
    !mediaType.startsWith("image/") ||
    mediaType === "image/svg+xml" ||
    start.length === 0
  ) {
    return declared;
  }
  const picture = sniffImageMediaType(start);
  if (picture) {
    return picture === mediaType.replace(/^image\/jpg$/, "image/jpeg")
      ? declared
      : picture;
  }
  const head = String.fromCharCode(...start.subarray(0, PICTURE_START_BYTES));
  if (OTHER_PICTURE_START.test(head)) {
    return declared;
  }
  const other = fileTypeFromStart(btoa(head.slice(0, 30)));
  if (other && isAllowedFileType(other)) {
    return other;
  }
  return other || NOT_TEXT.test(head) ? UNKNOWN_FILE_TYPE : "text/plain";
}

/** The track list of a WebM file stands before its first frame. */
const WEBM_TRACK_LIST_BYTES = 64 * 1024;

/** Whether a WebM file names a sound codec and no picture codec. */
function isSoundOnlyWebm(start: Uint8Array): boolean {
  let sound = false;
  for (let at = 0; at + 3 < start.length; at += 1) {
    // Element 0x86 is a track's codec: "V_VP9", "A_OPUS".
    if (
      start[at] !== 0x86 ||
      (start[at + 1] ?? 0) < 0x80 ||
      start[at + 3] !== 0x5f
    ) {
      continue;
    }
    if (start[at + 2] === 0x56) {
      return false;
    }
    sound ||= start[at + 2] === 0x41;
  }
  return sound;
}

/**
 * The file under the type it is handled as: its bytes decide where a name or a
 * browser can be wrong. Browsers and Bun's form parser
 * call every .webm a video, also a voice recording, and a video model refuses
 * a video without a picture (prod 2026-12-31 U1YZPxqe).
 */
export async function withHandledFileType(file: File): Promise<File> {
  const typed = withDeclaredFileType(file) ?? file;
  if (typed.type.startsWith("image/")) {
    const type = pictureTypeFromStart(
      new Uint8Array(await typed.slice(0, PICTURE_START_BYTES).arrayBuffer()),
      typed.type,
    );
    return type === typed.type
      ? typed
      : new File([typed], typed.name, {
          type,
          lastModified: typed.lastModified,
        });
  }
  if (typed.type.split(";", 1)[0] !== "video/webm") {
    return typed;
  }
  const start = await typed.slice(0, WEBM_TRACK_LIST_BYTES).arrayBuffer();
  return isSoundOnlyWebm(new Uint8Array(start))
    ? new File([typed], typed.name, {
        type: "audio/webm",
        lastModified: typed.lastModified,
      })
    : typed;
}
