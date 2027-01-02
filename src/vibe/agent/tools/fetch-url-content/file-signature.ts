/**
 * What a file is by its bytes, for the servers that only say "some file".
 * One rule for reading a page and for saving a download.
 */

/** Content types that say nothing about the file behind them. */
export const GENERIC_TYPES: ReadonlySet<string> = new Set([
  "application/octet-stream",
  "binary/octet-stream",
  "application/download",
  "application/force-download",
  "application/x-download",
]);

const SIGNATURES: readonly {
  mime: string;
  /** Bytes as Latin-1 text, each at its offset. */
  parts: readonly (readonly [number, string])[];
}[] = [
  { mime: "application/pdf", parts: [[0, "%PDF"]] },
  { mime: "application/zip", parts: [[0, "PK\u0003\u0004"]] },
  { mime: "application/gzip", parts: [[0, "\u001F\u008B"]] },
  { mime: "image/png", parts: [[0, "\u0089PNG"]] },
  { mime: "image/jpeg", parts: [[0, "\u00FF\u00D8\u00FF"]] },
  { mime: "image/gif", parts: [[0, "GIF8"]] },
  {
    mime: "image/webp",
    parts: [
      [0, "RIFF"],
      [8, "WEBP"],
    ],
  },
  {
    mime: "audio/wav",
    parts: [
      [0, "RIFF"],
      [8, "WAVE"],
    ],
  },
  { mime: "audio/mpeg", parts: [[0, "ID3"]] },
  { mime: "audio/ogg", parts: [[0, "OggS"]] },
  { mime: "video/webm", parts: [[0, "\u001AE\u00DF\u00A3"]] },
  // MPEG transport stream: a sync byte every 188 bytes.
  {
    mime: "video/mp2t",
    parts: [
      [0, "G"],
      [188, "G"],
      [376, "G"],
    ],
  },
  // ISO media: the brand after "ftyp" tells sound and pictures from video.
  { mime: "audio/mp4", parts: [[4, "ftypM4A"]] },
  { mime: "image/heic", parts: [[4, "ftypheic"]] },
  { mime: "image/avif", parts: [[4, "ftypavif"]] },
  { mime: "video/mp4", parts: [[4, "ftyp"]] },
];

/** The type the first bytes name, or null when they name none we know. */
export function signatureMimeType(bytes: Uint8Array): string | null {
  const found = SIGNATURES.find(({ parts }) =>
    parts.every(([offset, text]) =>
      Buffer.from(text, "latin1").every(
        (byte, index) => bytes[offset + index] === byte,
      ),
    ),
  );
  return found?.mime ?? null;
}
