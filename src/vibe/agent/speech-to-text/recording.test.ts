import { expect, it, mock } from "bun:test";

import { finishDirectRecording, MIN_STT_AUDIO_BYTES } from "./recording";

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
  const result = finishDirectRecording(file, reportTooShort);
  expect(result.status === "ready" && result.file).toBe(file);
  expect(reportTooShort).not.toHaveBeenCalled();
});
