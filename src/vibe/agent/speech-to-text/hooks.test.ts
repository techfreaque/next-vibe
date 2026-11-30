import { describe, expect, it } from "bun:test";

import { CLIENT_LOG_FINGERPRINT_IGNORE_KEYS } from "../../logger/error-monitor/client-log/fingerprint-keys";
import { classifyMicrophoneUnavailableLog } from "./hooks";

describe("STT logging and client fingerprint ignore keys", () => {
  it("logs dismissed browser microphone prompts at info and real mic failures at warn", () => {
    expect(classifyMicrophoneUnavailableLog(true)).toEqual({
      level: "info",
      message: "STT: Microphone prompt dismissed",
    });
    expect(classifyMicrophoneUnavailableLog(false)).toEqual({
      level: "warn",
      message: "STT: Microphone stream unavailable",
    });
  });

  it("ignores per-occurrence request ids and mic prompt durations in client fingerprints", () => {
    expect(CLIENT_LOG_FINGERPRINT_IGNORE_KEYS.has("firstRequestId")).toBe(true);
    expect(CLIENT_LOG_FINGERPRINT_IGNORE_KEYS.has("requestDurationMs")).toBe(
      true,
    );
  });
});
