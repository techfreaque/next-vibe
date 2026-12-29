/**
 * MP3 frame join: tags and per-clip header frames are dropped, frames keep
 * their order, one Info/Xing frame states the joined count, and clips of a
 * different sample rate or channel count are refused instead of producing a
 * file players stumble over.
 */

import { describe, expect, it } from "bun:test";

import { concatMp3, type Mp3Clip, parseMp3 } from "./mp3";

/** MPEG-1 Layer III, 128 kbps, 44.1 kHz, no CRC: 417-byte frames, 1152 samples. */
const MONO_44K = { b1: 0xfb, b2: 0x90, b3: 0xc0, bytes: 417 } as const;
const STEREO_44K = { b1: 0xfb, b2: 0x90, b3: 0x00, bytes: 417 } as const;
/** MPEG-2 Layer III, 64 kbps, 24 kHz, mono: 192-byte frames, 576 samples. */
const MONO_24K = { b1: 0xf3, b2: 0x84, b3: 0xc0, bytes: 192 } as const;

type FrameSpec = typeof MONO_44K | typeof STEREO_44K | typeof MONO_24K;

function frame(spec: FrameSpec, fill: number): Uint8Array {
  const out = new Uint8Array(spec.bytes).fill(fill);
  out.set([0xff, spec.b1, spec.b2, spec.b3], 0);
  return out;
}

/** A LAME-style header frame ("Info" after the 17-byte mono side info). */
function infoFrame(spec: FrameSpec): Uint8Array {
  const out = new Uint8Array(spec.bytes);
  out.set([0xff, spec.b1, spec.b2, spec.b3], 0);
  out.set(new TextEncoder().encode("Info"), 4 + 17);
  return out;
}

function id3v2(payloadBytes: number): Uint8Array {
  const out = new Uint8Array(10 + payloadBytes).fill(0xff);
  out.set(new TextEncoder().encode("ID3"), 0);
  out.set([3, 0, 0, 0, 0, 0, payloadBytes & 0x7f], 3);
  return out;
}

function join(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

function clipOf(spec: FrameSpec, count: number, fill: number): Uint8Array {
  return join(...Array.from({ length: count }, () => frame(spec, fill)));
}

function parsed(bytes: Uint8Array): Mp3Clip {
  const clip = parseMp3(bytes);
  expect(clip).not.toBeNull();
  if (!clip) {
    throw new Error("unreachable");
  }
  return clip;
}

describe("parseMp3", () => {
  it("keeps only audio frames: skips ID3v2, the Info frame, junk and ID3v1", () => {
    const fakeSync = new Uint8Array([0xff, 0xfb, 0x90, 0xc0, 1, 2, 3]);
    const bytes = join(
      id3v2(40),
      infoFrame(MONO_44K),
      fakeSync,
      clipOf(MONO_44K, 5, 0x11),
      new TextEncoder().encode("TAG"),
      new Uint8Array(125),
    );
    const clip = parsed(bytes);
    expect(clip.frames.length).toBe(5);
    expect(clip.frames.every((f) => f[4] === 0x11)).toBe(true);
    expect(clip.sampleRate).toBe(44100);
    expect(clip.channels).toBe(1);
    expect(clip.constantBitrateIndex).toBe(9);
    expect(clip.durationSeconds).toBeCloseTo((5 * 1152) / 44100, 6);
  });

  it("returns null for bytes that hold no Layer III stream", () => {
    expect(parseMp3(new TextEncoder().encode("RIFF....WAVEfmt "))).toBeNull();
    expect(parseMp3(new Uint8Array(4096))).toBeNull();
  });
});

describe("concatMp3", () => {
  it("joins clips in order behind one Info frame with the joined count", () => {
    const a = parsed(clipOf(MONO_44K, 3, 0x0a));
    const b = parsed(join(id3v2(10), infoFrame(MONO_44K), clipOf(MONO_44K, 4, 0x0b)));
    const result = concatMp3([a, b]);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.durationSeconds).toBeCloseTo((7 * 1152) / 44100, 6);
    const reparsed = parsed(result.bytes);
    // The leading Info frame is metadata, so a re-parse sees the 7 audio frames.
    expect(reparsed.frames.map((f) => f[4])).toEqual([
      0x0a, 0x0a, 0x0a, 0x0b, 0x0b, 0x0b, 0x0b,
    ]);
    const tagAt = 4 + 17;
    expect(new TextDecoder().decode(result.bytes.subarray(tagAt, tagAt + 4))).toBe("Info");
    const view = new DataView(result.bytes.buffer, result.bytes.byteOffset);
    expect(view.getUint32(tagAt + 8)).toBe(7);
    expect(view.getUint32(tagAt + 12)).toBe(result.bytes.length);
  });

  it("refuses a clip with another sample rate and names it", () => {
    const result = concatMp3([
      parsed(clipOf(MONO_44K, 2, 1)),
      parsed(clipOf(MONO_44K, 2, 2)),
      parsed(clipOf(MONO_24K, 2, 3)),
    ]);
    expect(result).toMatchObject({
      ok: false,
      reason: "formatMismatch",
      clip: 3,
      expected: { sampleRate: 44100, channels: 1 },
      found: { sampleRate: 24000, channels: 1 },
    });
  });

  it("refuses mixing mono and stereo", () => {
    const result = concatMp3([
      parsed(clipOf(MONO_44K, 2, 1)),
      parsed(clipOf(STEREO_44K, 2, 2)),
    ]);
    expect(result).toMatchObject({ ok: false, clip: 2 });
  });
});
