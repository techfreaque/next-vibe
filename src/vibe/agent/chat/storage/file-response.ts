import { createHash } from "node:crypto";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { fileResponseSecurityHeaders } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  imageBodyLengthTimingHeader,
  readEdgeRequestId,
} from "../../../realtime/core/proxy-timing";
import { openImage } from "../../media/shared/image-ops";
import { fileDisposition, savedFileName } from "./download-name";
import type { ByteRange, StoredFileContent, StoredFileStat } from "./index";
import { getStorageAdapter } from "./index";
import { THUMBNAIL_PARAM } from "./storage-url";

export interface StoredFileSource {
  threadId: string;
  filename: string;
  contentType: string;
  /** The name the file was saved under; its stored name is only an id. */
  originalFilename?: string;
  inlineBytes?: Uint8Array<ArrayBuffer>;
}

function storedResponseBody(
  file: StoredFileContent,
  prefix: Uint8Array<ArrayBuffer> | undefined,
  request: Request | undefined,
): ReadableStream<Uint8Array<ArrayBuffer>> {
  const reader = file.body.getReader();
  let receivedBytes = 0;
  let cancelled = false;
  const reportFailure = (errorCode: string): void => {
    createEndpointLogger(false, defaultLocale).error(
      "Chat storage read failed",
      {
        operation: "stream-stored-file",
        errorCode,
        expectedBytes: file.length,
        receivedBytes,
        edgeRequestId: readEdgeRequestId(
          request?.headers.get("x-vibe-edge-request-id") ?? undefined,
        ),
      },
    );
  };
  return new ReadableStream(
    {
      start(controller): void {
        if (prefix?.byteLength) {
          controller.enqueue(prefix);
        }
      },
      async pull(controller): Promise<void> {
        try {
          const chunk = await reader.read();
          if (cancelled) {
            return;
          }
          receivedBytes += chunk.value?.byteLength ?? 0;
          if (
            receivedBytes > file.length ||
            (chunk.done && receivedBytes !== file.length)
          ) {
            reportFailure("CONTENT_LENGTH_MISMATCH");
            controller.error(new Error("Stored file length mismatch"));
            await reader.cancel().catch(() => undefined);
          } else if (chunk.done) {
            controller.close();
          } else {
            controller.enqueue(chunk.value);
          }
        } catch {
          if (!cancelled) {
            reportFailure("BODY_READ_FAILED");
            controller.error(new Error("Stored file body read failed"));
          }
        }
      },
      cancel(reason): Promise<void> {
        cancelled = true;
        return reader.cancel(reason);
      },
    },
    { highWaterMark: 0 },
  );
}

const WAV_HEADER_LENGTH = 44;
const PCM_SAMPLE_RATE = 24_000;
const PCM_SAMPLE_BYTES = 2;

/** The speech providers' raw PCM is signed 16-bit little-endian, mono. */
function speechWaveHeader(size: number): Buffer<ArrayBuffer> | null {
  if (size === 0 || size % PCM_SAMPLE_BYTES !== 0 || size > 0xffffffff - 36) {
    return null;
  }
  const header = Buffer.alloc(WAV_HEADER_LENGTH);
  header.write("RIFF", 0);
  header.writeUInt32LE(size + 36, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16); // PCM format chunk length
  header.writeUInt16LE(1, 20); // PCM format code
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(PCM_SAMPLE_RATE, 24);
  header.writeUInt32LE(PCM_SAMPLE_RATE * PCM_SAMPLE_BYTES, 28);
  header.writeUInt16LE(PCM_SAMPLE_BYTES, 32);
  header.writeUInt16LE(PCM_SAMPLE_BYTES * 8, 34);
  header.write("data", 36);
  header.writeUInt32LE(size, 40);
  return header;
}

function resolveByteRange(
  first: string,
  last: string,
  size: number,
): ByteRange | "unsatisfiable" | null {
  if (!first) {
    const suffixLength = Number(last);
    return size === 0 || suffixLength === 0
      ? "unsatisfiable"
      : { start: Math.max(0, size - suffixLength), end: size - 1 };
  }
  const start = Number(first);
  const end = last ? Number(last) : size - 1;
  if (last && end < start) {
    return null;
  }
  return start >= size
    ? "unsatisfiable"
    : { start, end: Math.min(end, size - 1) };
}

/** Short edge of a thumbnail: twice the widest card that draws one. */
const THUMBNAIL_EDGE = 640;

/** Null when the bytes cannot be read or decoded; the original answers then. */
async function renderThumbnail(
  threadId: string,
  filename: string,
  inlineBytes: Uint8Array<ArrayBuffer> | undefined,
): Promise<Buffer | null> {
  try {
    let bytes = inlineBytes;
    if (!bytes) {
      const file = await getStorageAdapter().readFileContent(
        threadId,
        filename,
      );
      if (!file) {
        return null;
      }
      bytes = new Uint8Array(await new Response(file.body).arrayBuffer());
    }
    const image = await openImage(Buffer.from(bytes));
    return await image
      .resize({
        width: THUMBNAIL_EDGE,
        height: THUMBNAIL_EDGE,
        fit: "outside",
        withoutEnlargement: true,
      })
      .webp()
      .toBuffer();
  } catch {
    return null;
  }
}

/** `W/"x"` and `"x"` name the same entity for If-None-Match. */
function weakEtag(tag: string): string {
  return tag.trim().replace(/^W\//, "");
}

/** If-None-Match: `*`, or any listed tag equal under weak comparison. */
export function etagListMatches(header: string, etag: string): boolean {
  const wanted = weakEtag(etag);
  return header
    .split(",")
    .map((tag) => tag.trim())
    .some((tag) => tag === "*" || weakEtag(tag) === wanted);
}

/** HTTP dates carry whole seconds. */
function wholeSeconds(date: Date): number {
  return Math.floor(date.getTime() / 1000);
}

function validatorsFor(
  stat: StoredFileStat | null,
  inlineBytes: Uint8Array<ArrayBuffer> | undefined,
  pcmPreview: boolean,
  thumbnail: boolean,
): { etag: string; lastModified: Date | null; size: number } | null {
  const suffix = pcmPreview ? "-wav" : thumbnail ? "-thumb" : "";
  if (inlineBytes) {
    const digest = createHash("sha1").update(inlineBytes).digest("hex");
    return {
      etag: `"${digest}${suffix}"`,
      lastModified: stat?.lastModified ?? null,
      size: inlineBytes.byteLength,
    };
  }
  if (!stat) {
    return null;
  }
  const base = stat.etag.replace(/^W\//, "");
  return {
    etag: suffix ? `${base.slice(0, -1)}${suffix}"` : base,
    lastModified: stat.lastModified,
    size: stat.size,
  };
}

/**
 * Stored files are id-addressed and written once, but a delete must show on
 * the next view: the response stays `private, no-cache` (every use asks the
 * server, after the permission check) and carries validators, so a repeat
 * view or a seek costs a 304 or a range, never the full body again.
 */
export async function serveStoredFile(
  source: StoredFileSource,
  request: Request | undefined,
  extraHeaders: Record<string, string>,
  pcmPreview = false,
): Promise<Response | null> {
  const { threadId, filename, contentType, inlineBytes } = source;
  const storage = getStorageAdapter();
  const headers = new Headers(extraHeaders);
  // Opened without a download name, a file the browser cannot show is saved
  // under the last part of its address: an id nobody can tell apart.
  const savedName = savedFileName(source.originalFilename, filename);
  if (savedName && !pcmPreview && !headers.has("Content-Disposition")) {
    headers.set("Content-Disposition", fileDisposition("inline", savedName));
  }
  // Every address of a stored file answers from the application's origin.
  for (const [name, value] of Object.entries(
    fileResponseSecurityHeaders(contentType),
  )) {
    headers.set(name, value);
  }
  headers.set("Content-Type", pcmPreview ? "audio/wav" : contentType);
  headers.set("Accept-Ranges", "bytes");
  // Ranges and validators count stored bytes, so nothing may compress them.
  const cacheControl = headers.get("Cache-Control");
  headers.set(
    "Cache-Control",
    cacheControl ? `${cacheControl}, no-transform` : "no-transform",
  );

  const head = request?.method === "HEAD";
  const stat = await storage.getFileStat(threadId, filename);
  if (!stat && !inlineBytes) {
    return null;
  }
  // Only raster stills: an animation or vector would lose what it is.
  const thumbnail =
    !pcmPreview &&
    /^image\/(?:png|jpeg|webp)$/.test(contentType) &&
    request !== undefined &&
    new URL(request.url).searchParams.has(THUMBNAIL_PARAM);
  const validators = validatorsFor(stat, inlineBytes, pcmPreview, thumbnail);
  if (validators) {
    headers.set("ETag", validators.etag);
    if (validators.lastModified) {
      headers.set("Last-Modified", validators.lastModified.toUTCString());
    }
  }
  const readsConditionally = request?.method === "GET" || head;
  if (validators && readsConditionally && request) {
    const noneMatch = request.headers.get("If-None-Match");
    const modifiedSince = request.headers.get("If-Modified-Since");
    const sinceMs = modifiedSince ? Date.parse(modifiedSince) : Number.NaN;
    const notModified =
      noneMatch !== null
        ? etagListMatches(noneMatch, validators.etag)
        : validators.lastModified !== null &&
          Number.isFinite(sinceMs) &&
          wholeSeconds(validators.lastModified) <= Math.floor(sinceMs / 1000);
    if (notModified) {
      headers.delete("Content-Type");
      headers.delete("Accept-Ranges");
      return new Response(null, { status: 304, headers });
    }
  }
  if (thumbnail) {
    const small = await renderThumbnail(threadId, filename, inlineBytes);
    if (small) {
      headers.delete("Content-Disposition");
      headers.delete("Accept-Ranges");
      headers.set("Content-Type", "image/webp");
      headers.set("Content-Length", String(small.byteLength));
      headers.append(
        "Server-Timing",
        imageBodyLengthTimingHeader(small.byteLength),
      );
      return new Response(head ? null : new Uint8Array(small), { headers });
    }
    // The original is another entity than the one the validators name.
    headers.delete("ETag");
  }
  // If-Range keeps the range only while the stored bytes are the ones the
  // client already holds; anything else answers the whole file.
  const ifRange = request?.headers.get("If-Range") ?? null;
  const ifRangeHolds =
    ifRange === null ||
    (validators !== null &&
      (ifRange.trim().startsWith('"')
        ? ifRange.trim() === validators.etag
        : validators.lastModified !== null &&
          Date.parse(ifRange) ===
            wholeSeconds(validators.lastModified) * 1000));
  // HEAD ignores Range.
  const rangeHeader =
    request?.method === "GET" && ifRangeHolds
      ? request.headers.get("Range")
      : null;
  // Ignore malformed ranges, unknown units, and multipart ranges.
  const [, first = "", last = ""] =
    (rangeHeader && /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader)) || [];
  let range: ByteRange | undefined;
  let waveHeader: Buffer<ArrayBuffer> | undefined;
  if (head || first || last || pcmPreview) {
    const storedSize = inlineBytes?.byteLength ?? stat?.size ?? null;
    if (storedSize === null) {
      return null;
    }
    if (pcmPreview) {
      const header = speechWaveHeader(storedSize);
      if (!header) {
        return null;
      }
      waveHeader = header;
    }
    const size = storedSize + (waveHeader?.byteLength ?? 0);
    if (head) {
      headers.set("Content-Length", String(size));
      return new Response(null, { headers });
    }
    const resolved = first || last ? resolveByteRange(first, last, size) : null;
    if (resolved === "unsatisfiable") {
      headers.set("Content-Range", `bytes */${size}`);
      headers.set("Content-Length", "0");
      return new Response(null, { status: 416, headers });
    }
    if (resolved) {
      range = resolved;
      headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
    }
  }

  if (waveHeader && range && range.end < waveHeader.byteLength) {
    const bytes = waveHeader.subarray(range.start, range.end + 1);
    headers.set("Content-Length", String(bytes.byteLength));
    return new Response(bytes, { status: 206, headers });
  }
  // Ranges refer to the WAV representation, while storage still holds PCM.
  const prefixLength = waveHeader?.byteLength ?? 0;
  const storedRange = range && {
    start: Math.max(0, range.start - prefixLength),
    end: range.end - prefixLength,
  };
  const prefix = waveHeader?.subarray(range?.start ?? 0);
  const responsePrefixLength = prefix?.byteLength ?? 0;
  const status = range ? 206 : 200;
  if (status === 200 && validators && contentType.startsWith("image/")) {
    headers.append(
      "Server-Timing",
      imageBodyLengthTimingHeader(validators.size),
    );
  }

  if (inlineBytes) {
    const bytes = storedRange
      ? inlineBytes.subarray(storedRange.start, storedRange.end + 1)
      : inlineBytes;
    headers.set(
      "Content-Length",
      String(bytes.byteLength + responsePrefixLength),
    );
    return new Response(prefix ? Buffer.concat([prefix, bytes]) : bytes, {
      status,
      headers,
    });
  }
  const file = await storage.readFileContent(threadId, filename, storedRange);
  if (!file) {
    return null;
  }
  headers.set("Content-Length", String(file.length + responsePrefixLength));
  return new Response(storedResponseBody(file, prefix, request), {
    status,
    headers,
  });
}
