import { describe, expect, it } from "bun:test";

import { canResumeAutoplayBlockedChunk } from "./hooks";
import { getTtsRefs, resetTtsRefs } from "./tts-store";

describe("canResumeAutoplayBlockedChunk", () => {
  it("returns the cached chunk index when audio was retained after autoplay block", () => {
    const id = `tts-test-${crypto.randomUUID()}`;
    try {
      const refs = getTtsRefs(id);
      expect(refs.primeOutcome).toBe("skipped");
      expect(refs.primeErrorName).toBeNull();
      expect(refs.playRequestedAt).toBeNull();
      expect(refs.autoplayBlockedChunkIndex).toBeNull();
      expect(canResumeAutoplayBlockedChunk(refs)).toBeNull();

      refs.chunks = ["First chunk", "Second chunk"];
      refs.audioQueue = ["data:audio/mpeg;base64,AAA", null];
      refs.autoplayBlockedChunkIndex = 0;

      expect(canResumeAutoplayBlockedChunk(refs)).toBe(0);

      // Missing audio in queue or out-of-range index forces a fresh fetch
      refs.audioQueue[0] = null;
      expect(canResumeAutoplayBlockedChunk(refs)).toBeNull();

      refs.audioQueue[0] = "data:audio/mpeg;base64,AAA";
      refs.autoplayBlockedChunkIndex = 5;
      expect(canResumeAutoplayBlockedChunk(refs)).toBeNull();
    } finally {
      resetTtsRefs(id);
    }
  });
});
