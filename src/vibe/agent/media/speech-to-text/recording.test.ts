import { expect, it, mock } from "bun:test";

import { MIN_STT_AUDIO_DURATION_MS } from "./audio-container";
import {
  classifyShortRecording,
  finishDirectRecording,
  isMutedThroughout,
  MIN_STT_AUDIO_BYTES,
  preferredRecordingMimeType,
  sealRecordedChunk,
  STT_SILENT_INPUT_MIN_SAMPLES,
  STT_TAP_MAX_MS,
  startTapAudioContext,
} from "./recording";

it("prefers Chromium WebM over its MP4 Opus recorder", () => {
  expect(preferredRecordingMimeType((type) => type !== "audio/ogg;codecs=opus")).toBe(
    "audio/webm;codecs=opus",
  );
});

it("uses native Ogg first and falls back to MP4 and the browser default", () => {
  expect(preferredRecordingMimeType(() => true)).toBe("audio/ogg;codecs=opus");
  expect(preferredRecordingMimeType((type) => type === "audio/mp4")).toBe("audio/mp4");
  expect(preferredRecordingMimeType(() => false)).toBe("");
});

it.each([0, 772, MIN_STT_AUDIO_BYTES - 1])(
  "reports a %i-byte recording as too short without returning an uploadable file",
  (size) => {
    const file = new File([new Uint8Array(size)], "recording.mp4", {
      type: "audio/mp4",
    });
    const reportTooShort = mock(() => undefined);
    expect(finishDirectRecording(file, reportTooShort)).toEqual({
      status: "too-short",
    });
    expect(reportTooShort).toHaveBeenCalledTimes(1);
  },
);

it("keeps the original file at the server upload threshold", () => {
  const file = new File([new Uint8Array(MIN_STT_AUDIO_BYTES)], "recording.webm", {
    type: "audio/webm",
  });
  const reportTooShort = mock(() => undefined);
  const result = finishDirectRecording(
    file,
    reportTooShort,
    MIN_STT_AUDIO_DURATION_MS,
  );
  expect(result.status === "ready" && result.file).toBe(file);
  expect(reportTooShort).not.toHaveBeenCalled();
});

it("discards a short WebM recording even when it clears the byte threshold", () => {
  const file = new File([new Uint8Array(1127)], "recording.webm", {
    type: "audio/webm",
  });
  const reportTooShort = mock(() => undefined);
  expect(
    finishDirectRecording(file, reportTooShort, MIN_STT_AUDIO_DURATION_MS - 1),
  ).toEqual({ status: "too-short" });
  expect(reportTooShort).toHaveBeenCalledTimes(1);
});

it("seals low-bitrate mobile Opus chunks above the server upload threshold", () => {
  // Prod gwR2Cs0G: 4.016 s on Android Edge produced 6 Opus chunks (1,745 bytes).
  const chunks = Array.from({ length: 6 }, (_, idx) =>
    new Blob([new Uint8Array(idx === 5 ? 295 : 290)], {
      type: "audio/webm;codecs=opus",
    }),
  );
  const sealed = sealRecordedChunk(chunks, "audio/webm;codecs=opus", 0);
  expect(sealed).not.toBeNull();
  expect(sealed?.size).toBe(1745);
  expect(sealed?.name).toBe("chunk-0.webm");
  expect(
    sealRecordedChunk(
      [new Blob([new Uint8Array(MIN_STT_AUDIO_BYTES - 1)])],
      "audio/webm;codecs=opus",
      0,
    ),
  ).toBeNull();
});

it("counts a sub-second press on a live, unmuted microphone as a tap", () => {
  expect(
    classifyShortRecording({
      recordingDurationMs: 180,
      trackReadyState: "live",
      trackMuted: false,
    }),
  ).toBe("tap");
});

it.each([
  ["a press of one second or more", STT_TAP_MAX_MS, "live", false],
  ["an ended microphone track", 200, "ended", false],
  ["an unknown start time", null, "live", false],
  ["an unknown track state", 200, null, null],
] as const)(
  "keeps %s without usable audio as a device warning",
  (_label, recordingDurationMs, trackReadyState, trackMuted) => {
    expect(
      classifyShortRecording({
        recordingDurationMs,
        trackReadyState,
        trackMuted,
      }),
    ).toBe("no-audio");
  },
);

it("names a live microphone that read digital silence on every frame", () => {
  // prod gwR2Cs0GAtbNXQsg: 2.3 s press, live unmuted track, 739 bytes.
  expect(
    classifyShortRecording({
      recordingDurationMs: 2336,
      trackReadyState: "live",
      trackMuted: false,
      inputPeakRms: 0,
      inputLevelSamples: 140,
    }),
  ).toBe("silent-input");
});

it.each([
  ["a quiet room noise floor", 0.0004, 140, "live", false],
  ["too few analyser frames", 0, STT_SILENT_INPUT_MIN_SAMPLES - 1, "live", false],
  ["no level read at all", null, 0, "live", false],
  ["a muted track that carried signal", 0.0004, 140, "live", true],
  ["an ended track", 0, 140, "ended", false],
] as const)(
  "keeps %s as a device warning",
  (_label, inputPeakRms, inputLevelSamples, trackReadyState, trackMuted) => {
    expect(
      classifyShortRecording({
        recordingDurationMs: 2336,
        trackReadyState,
        trackMuted,
        inputPeakRms,
        inputLevelSamples,
      }),
    ).toBe("no-audio");
  },
);

it.each([
  // prod eVS8R2hhwunaDqUG: 3 s press, browser-muted track, 865 bytes.
  ["a silent press", 3017, 0, 178],
  ["a short press", 200, 0, 12],
  ["a press without a level", 2000, null, 0],
] as const)(
  "names a muted microphone after %s",
  (_label, recordingDurationMs, inputPeakRms, inputLevelSamples) => {
    expect(
      classifyShortRecording({
        recordingDurationMs,
        trackReadyState: "live",
        trackMuted: true,
        inputPeakRms,
        inputLevelSamples,
      }),
    ).toBe("muted-input");
  },
);

it("never uploads a recording the browser reports muted and silent throughout", () => {
  const evidence = {
    recordingDurationMs: 7000,
    trackReadyState: "live",
    trackMuted: true,
    inputPeakRms: 0,
    inputLevelSamples: 400,
  };
  expect(isMutedThroughout(evidence)).toBe(true);
  expect(isMutedThroughout({ ...evidence, inputPeakRms: 0.02 })).toBe(false);
  expect(isMutedThroughout({ ...evidence, inputPeakRms: null })).toBe(false);
  expect(isMutedThroughout({ ...evidence, trackMuted: false })).toBe(false);
  const reportDiscarded = mock(() => undefined);
  const file = new File([new Uint8Array(4 * MIN_STT_AUDIO_BYTES)], "a.webm");
  expect(finishDirectRecording(file, reportDiscarded, 7000, true)).toEqual({
    status: "too-short",
  });
  expect(reportDiscarded).toHaveBeenCalledTimes(1);
});

it("still counts a sub-second silent press as a tap", () => {
  expect(
    classifyShortRecording({
      recordingDurationMs: 300,
      trackReadyState: "live",
      trackMuted: false,
      inputPeakRms: 0,
      inputLevelSamples: 18,
    }),
  ).toBe("tap");
});

it("resumes the silence-detection context inside the tap, before any await (prod x_Q-dh7TnfqbtnfK)", async () => {
  const calls: string[] = [];
  const fake = {
    state: "suspended",
    resume: (): Promise<void> => {
      calls.push("resume");
      return Promise.resolve();
    },
    close: (): Promise<void> => {
      calls.push("close");
      return Promise.resolve();
    },
  };
  const started = startTapAudioContext(() => fake);
  // Synchronous: resume already ran before the caller awaits getUserMedia.
  expect(calls).toEqual(["resume"]);
  expect(await started.resumed).toBeNull();

  const refused = startTapAudioContext(() => ({
    ...fake,
    resume: (): Promise<void> =>
      Promise.reject(new Error("Failed to start the audio device")),
  }));
  expect((await refused.resumed)?.message).toBe(
    "Failed to start the audio device",
  );
  const running = startTapAudioContext(() => ({ ...fake, state: "running" }));
  expect(await running.resumed).toBeNull();
  expect(calls).toEqual(["resume"]);
  running.close();
  expect(calls).toEqual(["resume", "close"]);

  const without = startTapAudioContext(() => null);
  expect(without.context).toBeNull();
  expect(await without.resumed).toBeNull();
  without.close();
  expect(calls).toEqual(["resume", "close"]);
});
