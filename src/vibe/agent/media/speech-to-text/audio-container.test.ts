import { expect, it } from "bun:test";

import {
  describeAudioContainer,
  MIN_STT_AUDIO_DURATION_MS,
  readOggOpusDurationMs,
} from "./audio-container";

function box(type: string, payload: number, claimed = payload + 8): number[] {
  return [
    (claimed >>> 24) & 0xff,
    (claimed >>> 16) & 0xff,
    (claimed >>> 8) & 0xff,
    claimed & 0xff,
    ...[...type].map((c) => c.charCodeAt(0)),
    ...Array.from({ length: payload }, () => 0),
  ];
}

function ftyp(brand: string): number[] {
  const bytes = box("ftyp", 8);
  [...brand].forEach((c, i) => {
    bytes[8 + i] = c.charCodeAt(0);
  });
  return bytes;
}

it("reads the MP4 brand and top-level boxes and flags a truncated last box", () => {
  const fragmented = new Uint8Array([
    ...ftyp("iso5"),
    ...box("moov", 16),
    ...box("moof", 8),
    ...box("mdat", 4, 400),
  ]);
  expect(describeAudioContainer(fragmented)).toEqual({
    container: "mp4",
    mp4Brand: "iso5",
    mp4Boxes: ["ftyp", "moov", "moof", "mdat"],
    mp4Truncated: true,
  });
  const complete = new Uint8Array([...ftyp("M4A "), ...box("mdat", 4)]);
  expect(describeAudioContainer(complete)).toMatchObject({
    mp4Boxes: ["ftyp", "mdat"],
    mp4Truncated: false,
  });
});

it("names webm, ogg, wav, mp3, empty and unknown files", () => {
  const of = (bytes: number[]): string =>
    describeAudioContainer(new Uint8Array(bytes)).container;
  expect(of([0x1a, 0x45, 0xdf, 0xa3, 0])).toBe("webm");
  expect(of([..."OggS"].map((c) => c.charCodeAt(0)))).toBe("ogg");
  expect(
    of([..."RIFF\0\0\0\0WAVE"].map((c) => c.charCodeAt(0))),
  ).toBe("wav");
  expect(of([0xff, 0xfb, 0x90])).toBe("mp3");
  expect(of([])).toBe("empty");
  expect(of([1, 2, 3, 4])).toBe("unknown");
});

function oggPage(granule: number, payload: number[], type = 0): number[] {
  const header = new Uint8Array(27);
  header.set([..."OggS"].map((c) => c.charCodeAt(0)));
  header[5] = type;
  const view = new DataView(header.buffer);
  view.setUint32(6, granule % 2 ** 32, true);
  view.setUint32(10, Math.floor(granule / 2 ** 32), true);
  header[26] = 1;
  return [...header, payload.length, ...payload];
}

function opusHead(preSkip: number): number[] {
  const head = [..."OpusHead"].map((c) => c.charCodeAt(0));
  return [...head, 1, 1, preSkip & 0xff, preSkip >> 8, 0, 0, 0, 0, 0, 0, 0];
}

it("reads the duration of an Ogg Opus recording from its last granule", () => {
  const bytes = new Uint8Array([
    ...oggPage(0, opusHead(312), 2),
    ...oggPage(0, [1, 2, 3]),
    ...oggPage(312 + 4800, [4, 5, 6], 4),
  ]);
  expect(readOggOpusDurationMs(bytes)).toBe(100);
  expect(MIN_STT_AUDIO_DURATION_MS).toBe(100);
  const tap = new Uint8Array([
    ...oggPage(0, opusHead(312), 2),
    ...oggPage(312 + 3600, [4], 4),
  ]);
  expect(readOggOpusDurationMs(tap)).toBe(75);
});

it("returns no duration for other containers or an unfinished Ogg file", () => {
  expect(readOggOpusDurationMs(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3]))).toBe(
    null,
  );
  expect(
    readOggOpusDurationMs(new Uint8Array(oggPage(0, opusHead(312), 2))),
  ).toBe(0);
  const noGranule = new Uint8Array(oggPage(0, [1]));
  noGranule.fill(0xff, 6, 14);
  expect(readOggOpusDurationMs(noGranule)).toBe(null);
});
