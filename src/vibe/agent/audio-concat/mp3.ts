/**
 * Pure-JS MP3 (MPEG audio Layer III) frame parsing and concatenation.
 *
 * The prod image ships no ffmpeg, and joining MP3 clips needs no decoding:
 * an MP3 stream is a run of self-contained frames, so clips with the same
 * sample rate and channel count play back to back when their frames are
 * written one after another. Tags (ID3v2, ID3v1, APE) and each clip's own
 * Xing/Info/VBRI header frame are dropped; one fresh Xing/Info frame in front
 * carries the joined frame count so players show the real length and seek
 * correctly.
 */

type MpegVersion = "1" | "2" | "2.5";

const BITRATES_KBPS: Record<"v1" | "v2", readonly number[]> = {
  v1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
  v2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
};

const SAMPLE_RATES: Record<MpegVersion, readonly number[]> = {
  "1": [44100, 48000, 32000],
  "2": [22050, 24000, 16000],
  "2.5": [11025, 12000, 8000],
};

interface FrameHeader {
  version: MpegVersion;
  bitrateIndex: number;
  sampleRate: number;
  channels: 1 | 2;
  padding: boolean;
  hasCrc: boolean;
  frameBytes: number;
  samples: number;
}

function bitrateKbps(version: MpegVersion, index: number): number {
  return (BITRATES_KBPS[version === "1" ? "v1" : "v2"][index] ?? 0) * 1000;
}

function frameBytesFor(
  version: MpegVersion,
  bitrate: number,
  sampleRate: number,
  padding: boolean,
): number {
  const factor = version === "1" ? 144 : 72;
  return Math.floor((factor * bitrate) / sampleRate) + (padding ? 1 : 0);
}

/** Layer III frame header at `offset`, or null when the bytes are not one. */
function readHeader(buf: Uint8Array, offset: number): FrameHeader | null {
  if (offset + 4 > buf.length) {
    return null;
  }
  const b1 = buf[offset + 1] ?? 0;
  const b2 = buf[offset + 2] ?? 0;
  const b3 = buf[offset + 3] ?? 0;
  if (buf[offset] !== 0xff || (b1 & 0xe0) !== 0xe0) {
    return null;
  }
  const versionBits = (b1 >> 3) & 0x03;
  const layerBits = (b1 >> 1) & 0x03;
  if (versionBits === 1 || layerBits !== 1) {
    // Reserved version, or not Layer III.
    return null;
  }
  const version: MpegVersion =
    versionBits === 3 ? "1" : versionBits === 2 ? "2" : "2.5";
  const bitrateIndex = (b2 >> 4) & 0x0f;
  const sampleRateIndex = (b2 >> 2) & 0x03;
  if (bitrateIndex === 0 || bitrateIndex === 15 || sampleRateIndex === 3) {
    // Free-format bitrate or reserved values: no computable frame length.
    return null;
  }
  const sampleRate = SAMPLE_RATES[version][sampleRateIndex] ?? 0;
  const padding = ((b2 >> 1) & 0x01) === 1;
  const frameBytes = frameBytesFor(
    version,
    bitrateKbps(version, bitrateIndex),
    sampleRate,
    padding,
  );
  return {
    version,
    bitrateIndex,
    sampleRate,
    channels: ((b3 >> 6) & 0x03) === 3 ? 1 : 2,
    padding,
    hasCrc: (b1 & 0x01) === 0,
    frameBytes,
    samples: version === "1" ? 1152 : 576,
  };
}

/** Bytes of Layer III side information after the 4-byte header (and CRC). */
function sideInfoBytes(version: MpegVersion, channels: 1 | 2): number {
  if (version === "1") {
    return channels === 1 ? 17 : 32;
  }
  return channels === 1 ? 9 : 17;
}

function asciiAt(buf: Uint8Array, offset: number, text: string): boolean {
  if (offset + text.length > buf.length) {
    return false;
  }
  for (let i = 0; i < text.length; i++) {
    if (buf[offset + i] !== text.charCodeAt(i)) {
      return false;
    }
  }
  return true;
}

/** A Xing/Info (LAME) or VBRI (Fraunhofer) header frame: metadata, no audio. */
function isInfoFrame(
  buf: Uint8Array,
  offset: number,
  header: FrameHeader,
): boolean {
  const xingAt =
    offset +
    4 +
    (header.hasCrc ? 2 : 0) +
    sideInfoBytes(header.version, header.channels);
  return (
    asciiAt(buf, xingAt, "Xing") ||
    asciiAt(buf, xingAt, "Info") ||
    asciiAt(buf, offset + 36, "VBRI")
  );
}

/** Size of a leading ID3v2 tag (0 when there is none). */
function id3v2Size(buf: Uint8Array): number {
  if (!asciiAt(buf, 0, "ID3") || buf.length < 10) {
    return 0;
  }
  const size =
    ((buf[6] ?? 0) & 0x7f) * 0x200000 +
    ((buf[7] ?? 0) & 0x7f) * 0x4000 +
    ((buf[8] ?? 0) & 0x7f) * 0x80 +
    ((buf[9] ?? 0) & 0x7f);
  const footer = ((buf[5] ?? 0) & 0x10) !== 0 ? 10 : 0;
  return 10 + size + footer;
}

/** ID3v1, APE or Lyrics3 tag: nothing after it is audio. */
function isTrailingTag(buf: Uint8Array, offset: number): boolean {
  return (
    asciiAt(buf, offset, "TAG") ||
    asciiAt(buf, offset, "APETAGEX") ||
    asciiAt(buf, offset, "LYRICS")
  );
}

export interface Mp3Clip {
  sampleRate: number;
  channels: 1 | 2;
  version: MpegVersion;
  /** Audio frames only, in order (tags and header frames removed). */
  frames: Uint8Array[];
  /** One bitrate index for every frame (CBR), else null. */
  constantBitrateIndex: number | null;
  durationSeconds: number;
}

/**
 * Split an MP3 file into its audio frames. Null when the bytes hold no
 * Layer III stream (another format, or a corrupt file). Garbage between
 * frames is skipped; a header only counts when the next frame, a trailing
 * tag or the end of the file follows it exactly, so stray sync bytes never
 * swallow real frames.
 */
export function parseMp3(input: Uint8Array): Mp3Clip | null {
  const buf = input;
  let offset = id3v2Size(buf);
  const frames: Uint8Array[] = [];
  let first: FrameHeader | null = null;
  let bitrateIndex: number | null = null;
  let constant = true;
  let samples = 0;
  while (offset + 4 <= buf.length) {
    if (isTrailingTag(buf, offset)) {
      break;
    }
    const header = readHeader(buf, offset);
    const end = header ? offset + header.frameBytes : 0;
    const fits = header !== null && end <= buf.length;
    // The next frame (or the end of the stream) must follow exactly.
    const followed =
      fits &&
      (end + 4 > buf.length ||
        readHeader(buf, end) !== null ||
        isTrailingTag(buf, end));
    const consistent =
      header !== null &&
      (first === null ||
        (header.sampleRate === first.sampleRate &&
          header.version === first.version));
    if (!header || !followed || !consistent) {
      offset++;
      continue;
    }
    if (
      frames.length === 0 &&
      first === null &&
      isInfoFrame(buf, offset, header)
    ) {
      // Header frame of this clip; its counts are wrong once joined.
      first = header;
      offset = end;
      continue;
    }
    first ??= header;
    frames.push(buf.subarray(offset, end));
    samples += header.samples;
    if (bitrateIndex === null) {
      bitrateIndex = header.bitrateIndex;
    } else if (bitrateIndex !== header.bitrateIndex) {
      constant = false;
    }
    offset = end;
  }
  if (!first || frames.length === 0) {
    return null;
  }
  return {
    sampleRate: first.sampleRate,
    channels: first.channels,
    version: first.version,
    frames,
    constantBitrateIndex: constant ? bitrateIndex : null,
    durationSeconds: samples / first.sampleRate,
  };
}

/**
 * A silent Xing ("Xing" for variable, "Info" for constant bitrate) frame that
 * states the joined stream's frame and byte count. Built from the first audio
 * frame's header without CRC; null when no bitrate makes it big enough.
 */
function buildInfoFrame(
  firstFrame: Uint8Array,
  frameCount: number,
  audioBytes: number,
  constant: boolean,
): Uint8Array | null {
  const header = readHeader(firstFrame, 0);
  if (!header) {
    return null;
  }
  const tagAt = 4 + sideInfoBytes(header.version, header.channels);
  const needed = tagAt + 16;
  for (let index = header.bitrateIndex; index <= 14; index++) {
    const size = frameBytesFor(
      header.version,
      bitrateKbps(header.version, index),
      header.sampleRate,
      false,
    );
    if (size < needed) {
      continue;
    }
    const frame = new Uint8Array(size);
    frame[0] = 0xff;
    frame[1] = (firstFrame[1] ?? 0) | 0x01;
    frame[2] = ((firstFrame[2] ?? 0) & 0x0c) | (index << 4);
    frame[3] = firstFrame[3] ?? 0;
    const view = new DataView(frame.buffer);
    const tag = constant ? "Info" : "Xing";
    for (let i = 0; i < 4; i++) {
      frame[tagAt + i] = tag.charCodeAt(i);
    }
    // Flags: frame count + byte count present.
    view.setUint32(tagAt + 4, 0x03);
    view.setUint32(tagAt + 8, frameCount);
    view.setUint32(tagAt + 12, audioBytes + size);
    return frame;
  }
  return null;
}

export type ConcatMp3Result =
  | { ok: true; bytes: Uint8Array; durationSeconds: number }
  | {
      ok: false;
      reason: "formatMismatch";
      /** 1-based position of the first clip that differs from clip 1. */
      clip: number;
      expected: { sampleRate: number; channels: 1 | 2 };
      found: { sampleRate: number; channels: 1 | 2 };
    };

/**
 * Join parsed clips in order. Every clip must share clip 1's sample rate and
 * channel count: MP3 players do not switch either mid-stream reliably, and
 * resampling would need a decoder.
 */
export function concatMp3(clips: readonly Mp3Clip[]): ConcatMp3Result {
  const head = clips[0];
  if (!head) {
    return { ok: true, bytes: new Uint8Array(0), durationSeconds: 0 };
  }
  let constant = head.constantBitrateIndex !== null;
  let frameCount = 0;
  let audioBytes = 0;
  let durationSeconds = 0;
  for (const [index, clip] of clips.entries()) {
    if (
      clip.sampleRate !== head.sampleRate ||
      clip.channels !== head.channels
    ) {
      return {
        ok: false,
        reason: "formatMismatch",
        clip: index + 1,
        expected: { sampleRate: head.sampleRate, channels: head.channels },
        found: { sampleRate: clip.sampleRate, channels: clip.channels },
      };
    }
    if (clip.constantBitrateIndex !== head.constantBitrateIndex) {
      constant = false;
    }
    frameCount += clip.frames.length;
    durationSeconds += clip.durationSeconds;
    for (const frame of clip.frames) {
      audioBytes += frame.length;
    }
  }
  const firstFrame = head.frames[0];
  const infoFrame = firstFrame
    ? buildInfoFrame(firstFrame, frameCount, audioBytes, constant)
    : null;
  const out = new Uint8Array(audioBytes + (infoFrame?.length ?? 0));
  let at = 0;
  if (infoFrame) {
    out.set(infoFrame, 0);
    at = infoFrame.length;
  }
  for (const clip of clips) {
    for (const frame of clip.frames) {
      out.set(frame, at);
      at += frame.length;
    }
  }
  return { ok: true, bytes: out, durationSeconds };
}
