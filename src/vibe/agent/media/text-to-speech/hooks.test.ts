import { describe, expect, it } from "bun:test";

import { getCachedRetryChunk } from "./hooks";
import { getTtsRefs, resetTtsRefs } from "./tts-store";

describe("getCachedRetryChunk", () => {
  it("returns the cached chunk index when audio was retained after playback was interrupted", () => {
    const id = `tts-test-${crypto.randomUUID()}`;
    try {
      const refs = getTtsRefs(id);
      expect(refs.primeOutcome).toBe("skipped");
      expect(refs.primeErrorName).toBeNull();
      expect(refs.playRequestedAt).toBeNull();
      expect(refs.retryChunkIndex).toBeNull();
      expect(getCachedRetryChunk(refs)).toBeNull();

      refs.chunks = ["First chunk", "Second chunk"];
      refs.audioQueue = ["data:audio/mpeg;base64,AAA", null];
      refs.retryChunkIndex = 0;

      expect(getCachedRetryChunk(refs)).toBe(0);

      // Missing audio in queue or out-of-range index forces a fresh fetch
      refs.audioQueue[0] = null;
      expect(getCachedRetryChunk(refs)).toBeNull();

      refs.audioQueue[0] = "data:audio/mpeg;base64,AAA";
      refs.retryChunkIndex = 5;
      expect(getCachedRetryChunk(refs)).toBeNull();
    } finally {
      resetTtsRefs(id);
    }
  });
});
