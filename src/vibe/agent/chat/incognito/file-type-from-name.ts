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
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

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
  return ext ? MIME_BY_EXTENSION[ext] : undefined;
}

/**
 * The file itself when it declares a specific type, a typed copy when a
 * typeless or generic octet-stream file's extension names an allowlisted one,
 * undefined when neither tells what it is.
 */
export function withDeclaredFileType(file: File): File | undefined {
  const mediaType = file.type.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  if (mediaType && mediaType !== "application/octet-stream") {
    return file;
  }
  const type = mimeTypeFromFileName(file.name);
  return type
    ? new File([file], file.name, { type, lastModified: file.lastModified })
    : undefined;
}
