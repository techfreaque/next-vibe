import { expect, it } from "bun:test";

import { describeAudioContainer } from "./audio-container";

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
