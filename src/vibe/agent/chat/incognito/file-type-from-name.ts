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
  return ext && Object.hasOwn(MIME_BY_EXTENSION, ext)
    ? MIME_BY_EXTENSION[ext]
    : undefined;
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
