import type { ByteRange } from "./index";
import { getStorageAdapter } from "./index";

export interface StoredFileSource {
  threadId: string;
  filename: string;
  contentType: string;
  inlineBytes?: Uint8Array<ArrayBuffer>;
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

export async function serveStoredFile(
  { threadId, filename, contentType, inlineBytes }: StoredFileSource,
  request: Request | undefined,
  extraHeaders: Record<string, string>,
  pcmPreview = false,
): Promise<Response | null> {
  const storage = getStorageAdapter();
  const headers = new Headers(extraHeaders);
  headers.set("Content-Type", pcmPreview ? "audio/wav" : contentType);
  headers.set("Accept-Ranges", "bytes");

  const head = request?.method === "HEAD";
  // HEAD ignores Range. Without a validator, If-Range requires a full response.
  const rangeHeader =
    request?.method === "GET" && !request.headers.has("If-Range")
      ? request.headers.get("Range")
      : null;
  // Ignore malformed ranges, unknown units, and multipart ranges.
  const [, first = "", last = ""] =
    (rangeHeader && /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader)) || [];
  let range: ByteRange | undefined;
  let waveHeader: Buffer<ArrayBuffer> | undefined;
  if (head || first || last || pcmPreview) {
    const storedSize =
      inlineBytes?.byteLength ??
      (await storage.getFileSize(threadId, filename));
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
  const body = prefix?.byteLength
    ? file.body.pipeThrough(
        new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
          start(controller): void {
            controller.enqueue(prefix);
          },
        }),
      )
    : file.body;
  return new Response(body, { status, headers });
}
