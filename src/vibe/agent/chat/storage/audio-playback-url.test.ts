import { expect, test } from "bun:test";

import { audioPlaybackHref } from "./audio-playback-url";
import { buildStorageFilePath } from "./storage-url";

const rawPcm = buildStorageFilePath("fixture-thread", "fixture.pcm");

test("only PCM playback uses a distinct URL from the original file", () => {
  expect(audioPlaybackHref(rawPcm)).toBe(`${rawPcm}?audioPreview=wav`);
  expect(audioPlaybackHref(`${rawPcm}?token=a%20b#t=1`)).toBe(
    `${rawPcm}?token=a%20b&audioPreview=wav#t=1`,
  );
  expect(audioPlaybackHref(`${rawPcm}?audioPreview=wav`)).toBe(
    `${rawPcm}?audioPreview=wav`,
  );
  expect(audioPlaybackHref(`${rawPcm}?download=speech.pcm`)).toBe(
    `${rawPcm}?download=speech.pcm`,
  );
  expect(audioPlaybackHref("https://example.com/speech.pcm")).toBe(
    "https://example.com/speech.pcm",
  );
  const mp3 = buildStorageFilePath("fixture-thread", "fixture.mp3");
  expect(audioPlaybackHref(mp3)).toBe(mp3);
});
