/**
 * Container evidence for an uploaded recording, read from its bytes: what the
 * file really is, independent of the MIME type the browser declared. A
 * provider that rejects the audio ("Audio validation failed", prod
 * WruUs9bn937V2a2- 2026-12-07: a 78 KB audio/mp4 from Android Chrome) can then
 * be told apart: a truncated recording, a fragmented MP4 without a movie
 * header, or a container that does not match its MIME type.
 */
export interface AudioContainerEvidence {
  container: "mp4" | "webm" | "ogg" | "wav" | "mp3" | "empty" | "unknown";
  /** MP4 major brand (e.g. "isom", "M4A ", "iso5"). */
  mp4Brand: string | null;
  /** Top-level MP4 boxes in file order, at most 12 (e.g. ftyp, moov, moof, mdat). */
  mp4Boxes: string[] | null;
  /** The last top-level MP4 box claims more bytes than the file holds. */
  mp4Truncated: boolean | null;
}

const MAX_BOXES = 12;

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

export function describeAudioContainer(
  bytes: Uint8Array,
): AudioContainerEvidence {
  const none = { mp4Brand: null, mp4Boxes: null, mp4Truncated: null };
  if (bytes.length === 0) {
    return { container: "empty", ...none };
  }
  if (bytes.length >= 12 && ascii(bytes, 4, 4) === "ftyp") {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
    const boxes: string[] = [];
    let offset = 0;
    let truncated = false;
    while (offset + 8 <= bytes.length && boxes.length < MAX_BOXES) {
      let size = view.getUint32(offset);
      const type = ascii(bytes, offset + 4, 4);
      if (!/^[\x20-\x7e]{4}$/.test(type)) {
        break;
      }
      boxes.push(type);
      if (size === 1 && offset + 16 <= bytes.length) {
        size = Number(view.getBigUint64(offset + 8));
      } else if (size === 0) {
        size = bytes.length - offset;
      }
      if (size < 8 || offset + size > bytes.length) {
        truncated = offset + size > bytes.length;
        break;
      }
      offset += size;
    }
    return {
      container: "mp4",
      mp4Brand: ascii(bytes, 8, 4),
      mp4Boxes: boxes,
      mp4Truncated: truncated,
    };
  }
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return { container: "webm", ...none };
  }
  if (bytes.length >= 4 && ascii(bytes, 0, 4) === "OggS") {
    return { container: "ogg", ...none };
  }
  if (
    bytes.length >= 12 &&
    ascii(bytes, 0, 4) === "RIFF" &&
    ascii(bytes, 8, 4) === "WAVE"
  ) {
    return { container: "wav", ...none };
  }
  if (
    (bytes.length >= 3 && ascii(bytes, 0, 3) === "ID3") ||
    (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
  ) {
    return { container: "mp3", ...none };
  }
  return { container: "unknown", ...none };
}

/**
 * The magic bytes of a file no demuxer could read, as hex: the first ten, and
 * the eight behind a leading ID3 tag. Never the tag text itself.
 */
export function readAudioSignature(bytes: Uint8Array): {
  headHex: string;
  afterId3Hex: string | null;
} {
  const hex = (start: number, length: number): string =>
    Buffer.from(bytes.subarray(start, start + length)).toString("hex");
  if (bytes.length < 10 || ascii(bytes, 0, 3) !== "ID3") {
    return { headHex: hex(0, 10), afterId3Hex: null };
  }
  // The tag size is four bytes of seven bits each, without the header.
  const size = bytes
    .subarray(6, 10)
    .reduce((total, byte) => total * 128 + (byte & 0x7f), 0);
  return { headHex: hex(0, 10), afterId3Hex: hex(10 + size, 8) };
}

/** Shortest audio the Whisper family accepts (OpenAI documents 0.1 s). */
export const MIN_STT_AUDIO_DURATION_MS = 100;

const OPUS_SAMPLE_RATE = 48_000;

/**
 * Duration of an Ogg Opus recording (Firefox MediaRecorder), read from the
 * bytes: the last page's granule position minus the OpusHead pre-skip, at
 * 48 kHz. Null for any other container, a missing OpusHead or a file without
 * a finished page. Byte size cannot tell a 75 ms tap from a short word: a
 * 1,613-byte Firefox recording (prod aK63nM, 2026-12-09) was rejected by the
 * provider with "Audio validation failed" although it passed the 1 KB
 * minimum.
 */
export function readOggOpusDurationMs(bytes: Uint8Array): number | null {
  if (bytes.length < 27 || ascii(bytes, 0, 4) !== "OggS") {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  let offset = 0;
  let preSkip: number | null = null;
  let lastGranule: number | null = null;
  while (offset + 27 <= bytes.length && ascii(bytes, offset, 4) === "OggS") {
    const segmentCount = bytes[offset + 26] ?? 0;
    const headerEnd = offset + 27 + segmentCount;
    if (headerEnd > bytes.length) {
      break;
    }
    let payloadSize = 0;
    for (let i = 0; i < segmentCount; i++) {
      payloadSize += bytes[offset + 27 + i] ?? 0;
    }
    if (
      preSkip === null &&
      headerEnd + 12 <= bytes.length &&
      ascii(bytes, headerEnd, 8) === "OpusHead"
    ) {
      preSkip = view.getUint16(headerEnd + 10, true);
    }
    const low = view.getUint32(offset + 6, true);
    const high = view.getUint32(offset + 10, true);
    // All bits set is -1: the page ends no packet.
    if (!(low === 0xffffffff && high === 0xffffffff)) {
      lastGranule = high * 2 ** 32 + low;
    }
    offset = headerEnd + payloadSize;
  }
  if (preSkip === null || lastGranule === null) {
    return null;
  }
  const samples = Math.max(0, lastGranule - preSkip);
  return Math.round((samples / OPUS_SAMPLE_RATE) * 1000);
}
