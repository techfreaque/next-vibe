/**
 * Upload limits and the allowed file types for record attachments.
 * Shared by the definitions (field accept/maxSize) and the server checks.
 */

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const MAX_ATTACHMENT_BASE64_LENGTH =
  Math.ceil(MAX_ATTACHMENT_BYTES / 3) * 4;
export const MAX_FOLDER_LENGTH = 100;
export const MAX_FILENAME_LENGTH = 200;
export const MAX_NOTE_LENGTH = 1000;
export const MAX_TAGS = 10;
export const MAX_TAG_LENGTH = 40;
export const ATTACHMENT_PAGE_SIZE = 25;

/** Allowed extensions with the mime types a browser or client may declare for them. */
export const ATTACHMENT_TYPES = {
  pdf: ["application/pdf"],
  xml: ["application/xml", "text/xml"],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  webp: ["image/webp"],
  txt: ["text/plain"],
  csv: [
    "text/csv",
    "application/csv",
    "text/plain",
    "application/vnd.ms-excel",
  ],
  docx: [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  xlsx: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  odt: ["application/vnd.oasis.opendocument.text"],
  ods: ["application/vnd.oasis.opendocument.spreadsheet"],
} as const;

export type AttachmentExtension = keyof typeof ATTACHMENT_TYPES;

export const ATTACHMENT_ACCEPT = [
  ...Object.keys(ATTACHMENT_TYPES).map((extension) => `.${extension}`),
  ...new Set(Object.values(ATTACHMENT_TYPES).flat()),
].join(",");

/** Mime types a browser can show inline in the preview. */
export const PREVIEWABLE_IMAGE_TYPES: readonly string[] = [
  "image/png",
  "image/jpeg",
  "image/webp",
];
export const PREVIEWABLE_PDF_TYPE = "application/pdf";

/** File size with the viewer's number format: B, kB or MB. */
export function formatFileSize(bytes: number, locale: string): string {
  const units = [
    { unit: "megabyte", size: 1024 * 1024 },
    { unit: "kilobyte", size: 1024 },
  ] as const;
  const match = units.find((entry) => bytes >= entry.size);
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "unit",
    unit: match?.unit ?? "byte",
    unitDisplay: match ? "short" : "long",
    maximumFractionDigits: match ? 1 : 0,
  }).format(match ? bytes / match.size : bytes);
}
