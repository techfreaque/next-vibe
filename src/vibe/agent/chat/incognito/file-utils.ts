/**
 * File utilities for incognito mode
 * Handles file conversion to base64 for storage in message metadata
 */

import { isBrowserNetworkLossMessage } from "next-vibe/core/utils/parse-error";
import {
  readEdgeRequestTimingHeader,
  readEdgeTimingHeader,
} from "next-vibe/realtime/core/proxy-timing";

import { downscaleIncognitoImage } from "./downscale-image";

export interface IncognitoAttachment {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  data: string; // base64
}

/**
 * Allowed file types for chat attachments
 */
const ALLOWED_MIME_TYPES = [
  // Images
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
  // Audio
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/webm",
  "audio/mp4",
  "audio/flac",
  // Video
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
  // Documents
  "application/pdf",
  "text/plain",
  "text/markdown",
  "text/csv",
  "text/x-c",
  // Office documents
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
] as const;

/**
 * Validate file type
 */
export function isAllowedFileType(mimeType: string): boolean {
  const mediaType = mimeType.split(";", 1)[0]?.trim().toLowerCase();
  return ALLOWED_MIME_TYPES.some((allowed) => allowed === mediaType);
}

const BASE64_CHUNK_BYTES = 0x8000;

/**
 * Encode raw bytes to base64 without FileReader (some mobile browsers /
 * restricted WebViews omit global FileReader, throwing ReferenceError).
 */
function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += BASE64_CHUNK_BYTES) {
    const chunk = bytes.subarray(offset, offset + BASE64_CHUNK_BYTES);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/**
 * Convert a File (or a re-encoded Blob) to a base64 string
 */
export async function fileToBase64(file: Blob): Promise<string> {
  if (typeof FileReader !== "function") {
    return bytesToBase64(new Uint8Array(await file.arrayBuffer()));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("FileReader returned no data URL"));
        return;
      }
      const delimiter = result.indexOf(",");
      if (delimiter === -1) {
        reject(new Error("FileReader returned a malformed data URL"));
        return;
      }
      resolve(result.slice(delimiter + 1));
    });
    reader.addEventListener("error", () =>
      reject(reader.error ?? new Error("FileReader failed to read attachment")),
    );
    reader.addEventListener("abort", () =>
      reject(new DOMException("Attachment read aborted", "AbortError")),
    );
    reader.readAsDataURL(file);
  });
}

/**
 * Convert files to incognito attachments
 */
export async function convertFilesToIncognitoAttachments(
  files: File[],
): Promise<IncognitoAttachment[]> {
  const attachments: IncognitoAttachment[] = [];

  for (const file of files) {
    if (!isAllowedFileType(file.type)) {
      // Skip invalid files instead of throwing
      continue;
    }

    // The stored copy is resent with every later turn of the thread
    // (see downscale-image.ts), so oversized photos are stored at model size.
    const downscaled = await downscaleIncognitoImage(file);
    const stored = downscaled?.blob ?? file;
    const base64Data = await fileToBase64(stored);

    attachments.push({
      id: crypto.randomUUID(),
      url: "", // Will be generated from base64 when displaying
      filename: file.name,
      mimeType: downscaled?.mimeType ?? file.type,
      size: stored.size,
      data: base64Data,
    });
  }

  return attachments;
}

/**
 * Convert base64 string to File object
 */
export function base64ToFile(
  base64: string,
  filename: string,
  mimeType: string,
): File {
  const byteString = atob(base64);
  const arrayBuffer = new ArrayBuffer(byteString.length);
  const uint8Array = new Uint8Array(arrayBuffer);

  for (let i = 0; i < byteString.length; i++) {
    uint8Array[i] = byteString.charCodeAt(i);
  }

  const blob = new Blob([arrayBuffer], { type: mimeType });
  return new File([blob], filename, { type: mimeType });
}

/**
 * Download a stored attachment for editing or branching a message.
 * Returns null if the download fails and passes a bounded receipt to the caller.
 */
export async function urlToFile(
  url: string,
  filename: string,
  mimeType: string,
  /** Fixture-aware fetch when called inside a stream; defaults to live fetch. */
  // oxlint-disable-next-line restricted/restricted-syntax -- live-fetch default for callers without a fixture chain
  fetchImpl: typeof globalThis.fetch = fetch,
  onFailure?: (receipt: {
    phase: "fetch" | "response" | "body";
    status: number | null;
    redirected: boolean | null;
    durationMs: number;
    edgeRequestId: string | null;
    edgeTimingNode: string | null;
    browserNetworkLoss: boolean;
    aborted: boolean;
  }) => void,
): Promise<File | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const startedAt = performance.now();
    let response: Response | null = null;
    let networkLoss = false;
    let aborted = false;
    try {
      response =
        attempt === 0
          ? await fetchImpl(url)
          : await fetchImpl(url, { cache: "reload" });
      if (response.ok) {
        const blob = await response.blob();
        return new File([blob], filename, { type: mimeType });
      }
    } catch (error) {
      if (error instanceof Error) {
        networkLoss = isBrowserNetworkLossMessage(error.message);
        aborted = error.name === "AbortError";
      }
    }

    const timing = response?.headers.get("server-timing") ?? null;
    onFailure?.({
      phase: response === null ? "fetch" : response.ok ? "body" : "response",
      status: response?.status ?? null,
      redirected: response?.redirected ?? null,
      durationMs: Math.round(performance.now() - startedAt),
      edgeRequestId: readEdgeRequestTimingHeader(timing),
      edgeTimingNode: readEdgeTimingHeader(timing),
      browserNetworkLoss: networkLoss,
      aborted,
    });
    // The attachment GET reached a successful response, but its transfer
    // stopped while reading the bytes. A fresh GET can recover the file.
    if (!response?.ok || !networkLoss || aborted) {
      break;
    }
  }
  return null;
}
