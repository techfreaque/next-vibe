import { describe, expect, it } from "bun:test";

import { CLIENT_LOG_FINGERPRINT_IGNORE_KEYS } from "../../logger/error-monitor/client-log/fingerprint-keys";
import {
  isClientOperationalOutcome,
  OperationalOutcome,
} from "../../logger/operational-outcomes";
import { classifyMicrophoneUnavailableLog } from "./hooks";

describe("STT logging and client fingerprint ignore keys", () => {
  const denied: Parameters<typeof classifyMicrophoneUnavailableLog>[0] = {
    promptDismissed: false,
    errorName: "NotAllowedError",
    userActivationActive: true,
    diagnostics: {
      permissionState: "denied",
      audioInputCount: 1,
      isSecureContext: true,
      hasMediaDevices: true,
      isEmbeddedDocument: false,
      microphoneAllowedByPolicy: true,
      labelledAudioInputCount: 0,
    },
  };

  it("counts a confirmed browser permission block and distinguishes a dismissed prompt", () => {
    expect(classifyMicrophoneUnavailableLog(denied)).toEqual({
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    });
    expect(
      isClientOperationalOutcome(OperationalOutcome.MICROPHONE_PERMISSION_HANDLED),
    ).toBe(true);
    expect(
      classifyMicrophoneUnavailableLog({ ...denied, promptDismissed: true }),
    ).toEqual({
      level: "info",
      message: "STT: Microphone prompt dismissed",
    });
  });

  it("keeps ambiguous denials, policy blocks, and microphone failures at warn", () => {
    const warning: ReturnType<typeof classifyMicrophoneUnavailableLog> = {
      level: "warn",
      message: "STT: Microphone stream unavailable",
    };
    for (const diagnostic of [
      { permissionState: "prompt" },
      { microphoneAllowedByPolicy: false },
      { isEmbeddedDocument: true },
      { isSecureContext: false },
      { audioInputCount: 0 },
      { hasMediaDevices: false },
    ] satisfies Partial<typeof denied.diagnostics>[]) {
      expect(
        classifyMicrophoneUnavailableLog({
          ...denied,
          diagnostics: { ...denied.diagnostics, ...diagnostic },
        }),
      ).toEqual(warning);
    }
    expect(
      classifyMicrophoneUnavailableLog({ ...denied, errorName: "NotReadableError" }),
    ).toEqual(warning);
    expect(
      classifyMicrophoneUnavailableLog({ ...denied, userActivationActive: false }),
    ).toEqual(warning);
  });

  it("ignores per-occurrence request ids and mic prompt durations in client fingerprints", () => {
    expect(CLIENT_LOG_FINGERPRINT_IGNORE_KEYS.has("firstRequestId")).toBe(true);
    expect(CLIENT_LOG_FINGERPRINT_IGNORE_KEYS.has("requestDurationMs")).toBe(
      true,
    );
  });
});
