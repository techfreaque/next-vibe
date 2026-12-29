import { describe, expect, it } from "bun:test";

import { CLIENT_LOG_FINGERPRINT_IGNORE_KEYS } from "../../../logger/error-monitor/client-log/fingerprint-keys";
import {
  isClientOperationalOutcome,
  OperationalOutcome,
} from "../../../logger/operational-outcomes";
import {
  classifyMicrophoneUnavailableLog,
  getDevicePlatform,
  getMicrophoneErrorMessage,
  hasLiveAudioTrack,
  isAndroidWebView,
  isIosInAppBrowser,
  isMicrophonePromptDismissed,
  PROMPT_DISMISSAL_MIN_DURATION_MS,
} from "./hooks";
import { scopedTranslation as chatScopedTranslation } from "../../chat/i18n";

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
      isClientOperationalOutcome(
        OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
      ),
    ).toBe(true);
    expect(
      classifyMicrophoneUnavailableLog({ ...denied, promptDismissed: true }),
    ).toEqual({
      level: "info",
      message: "STT: Microphone prompt dismissed",
    });
  });

  it("counts an exact Permission denied when the WebView has no Permissions API", () => {
    expect(
      classifyMicrophoneUnavailableLog({
        ...denied,
        errorMessage: "Permission denied",
        devicePlatform: "android",
        diagnostics: { ...denied.diagnostics, permissionState: null },
      }),
    ).toEqual({
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    });
    expect(
      classifyMicrophoneUnavailableLog({
        ...denied,
        errorMessage: "Could not start audio source",
        diagnostics: { ...denied.diagnostics, permissionState: null },
      }).level,
    ).toBe("warn");
  });

  it("counts Android refusing the browser app on a site that holds permission (prod tg3rC1PB8aKeX_Gn)", () => {
    const refusedByAndroid = {
      ...denied,
      errorMessage: "Permission denied",
      devicePlatform: "android" as const,
      durationMs: 12_077,
      diagnostics: { ...denied.diagnostics, permissionState: "granted" as const },
    };
    expect(classifyMicrophoneUnavailableLog(refusedByAndroid)).toEqual({
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    });
    expect(
      classifyMicrophoneUnavailableLog({
        ...refusedByAndroid,
        devicePlatform: "windows",
      }).level,
    ).toBe("warn");
    expect(
      classifyMicrophoneUnavailableLog({
        ...refusedByAndroid,
        errorMessage: "Could not start audio source",
      }).level,
    ).toBe("warn");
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
      classifyMicrophoneUnavailableLog({
        ...denied,
        errorName: "NotReadableError",
      }),
    ).toEqual(warning);
    expect(
      classifyMicrophoneUnavailableLog({
        ...denied,
        userActivationActive: false,
      }),
    ).toEqual(warning);
    // Explicit "Permission denied" while iOS WebKit still reports permissionState "prompt"
    // (prod Uqg4F87qebrkFw9t on iOS DuckDuckGo) is counted as handled permission guidance,
    // whereas generic WebKit "not allowed" strings remain warnings.
    expect(
      classifyMicrophoneUnavailableLog({
        ...denied,
        errorMessage: "Permission denied",
        diagnostics: {
          ...denied.diagnostics,
          permissionState: "prompt",
          microphoneAllowedByPolicy: null,
        },
      }),
    ).toEqual({
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    });
    expect(
      classifyMicrophoneUnavailableLog({
        ...denied,
        errorMessage:
          "The request is not allowed by the user agent or the platform in the current context.",
        diagnostics: {
          ...denied.diagnostics,
          permissionState: "prompt",
          microphoneAllowedByPolicy: null,
        },
      }),
    ).toEqual(warning);

    // iOS in-app WKWebViews (e.g. Pinterest/iOS, prod Uqg4F87qebrkFw9t) reject
    // getUserMedia immediately with WebKit's platform NotAllowedError while
    // leaving permissionState at "prompt"; the UI shows Open-in-Safari guidance.
    const pinterestUa =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Pinterest/iOS";
    const iosSafariUa =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1";
    expect(isIosInAppBrowser(pinterestUa)).toBe(true);
    expect(getDevicePlatform(pinterestUa)).toBe("ios-in-app");
    expect(isIosInAppBrowser(iosSafariUa)).toBe(false);
    expect(getDevicePlatform(iosSafariUa)).toBe("ios");
    expect(
      classifyMicrophoneUnavailableLog({
        ...denied,
        devicePlatform: "ios-in-app",
        errorMessage:
          "The request is not allowed by the user agent or the platform in the current context, possibly because the user denied permission.",
        diagnostics: {
          ...denied.diagnostics,
          permissionState: "prompt",
          microphoneAllowedByPolicy: null,
        },
      }),
    ).toEqual({
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    });
    // Standalone iOS browser (FxiOS, prod Uqg4F87q 2026-12-11) without the
    // app's iOS microphone permission: rejected in 74 ms, before any prompt.
    // A rejection slow enough to be a dismissed prompt stays a warning.
    const iosPlatformRefusal: Parameters<
      typeof classifyMicrophoneUnavailableLog
    >[0] = {
      ...denied,
      devicePlatform: "ios",
      errorMessage:
        "The request is not allowed by the user agent or the platform in the current context, possibly because the user denied permission.",
      diagnostics: {
        ...denied.diagnostics,
        permissionState: "prompt",
        microphoneAllowedByPolicy: null,
      },
    };
    expect(
      classifyMicrophoneUnavailableLog({
        ...iosPlatformRefusal,
        durationMs: 74,
      }),
    ).toEqual({
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    });
    expect(
      classifyMicrophoneUnavailableLog({
        ...iosPlatformRefusal,
        durationMs: PROMPT_DISMISSAL_MIN_DURATION_MS,
      }).level,
    ).toBe("warn");
    expect(classifyMicrophoneUnavailableLog(iosPlatformRefusal).level).toBe(
      "warn",
    );
    const { t } = chatScopedTranslation.scopedT("en-US");
    expect(
      getMicrophoneErrorMessage("NotAllowedError", t, {
        permissionState: "prompt",
        devicePlatform: "ios-in-app",
      }),
    ).toBe(t("hooks.stt.permission-denied-ios-in-app"));
    expect(
      getMicrophoneErrorMessage("NotAllowedError", t, {
        permissionState: "prompt",
        devicePlatform: "ios",
      }),
    ).toBe(t("hooks.stt.permission-denied-ios"));
    // Android OEM browser without WebView UA token or Permissions API:
    // NotReadableError with zero labelled audio inputs points to missing
    // OS microphone permission rather than another app holding the mic.
    expect(
      getMicrophoneErrorMessage("NotReadableError", t, {
        permissionState: null,
        devicePlatform: "android",
        androidWebView: false,
        labelledAudioInputCount: 0,
      }),
    ).toBe(t("hooks.stt.permission-denied-android"));
    expect(
      getMicrophoneErrorMessage("NotReadableError", t, {
        permissionState: null,
        devicePlatform: "android",
        androidWebView: false,
        labelledAudioInputCount: 1,
      }),
    ).toBe(t("hooks.stt.microphone-in-use"));
  });

  it("recognizes Firefox and Safari one-time prompt dismissals and selects retry guidance", () => {
    const promptDiagnostics = {
      ...denied.diagnostics,
      permissionState: "prompt" as const,
      microphoneAllowedByPolicy: null,
    };
    const genericErrorMessage =
      "The request is not allowed by the user agent or the platform in the current context.";

    // Prod hAn6r6FsLTcHveYf: Chrome on Android, the question went away.
    const closedQuestion = {
      errorName: "AbortError",
      errorMessage: "Failed due to shutdown",
      userActivationActive: true,
      durationMs: 2217,
      diagnostics: promptDiagnostics,
    };
    expect(isMicrophonePromptDismissed(closedQuestion)).toBe(true);
    expect(
      isMicrophonePromptDismissed({
        ...closedQuestion,
        diagnostics: { ...promptDiagnostics, permissionState: "granted" },
      }),
    ).toBe(false);

    // Prod samples: iOS Safari (1643 ms) and Firefox Android (2283 ms).
    expect(
      isMicrophonePromptDismissed({
        errorName: "NotAllowedError",
        errorMessage: genericErrorMessage,
        userActivationActive: true,
        durationMs: 1643,
        diagnostics: promptDiagnostics,
      }),
    ).toBe(true);
    expect(
      isMicrophonePromptDismissed({
        errorName: "NotAllowedError",
        errorMessage: genericErrorMessage,
        userActivationActive: true,
        durationMs: 2283,
        diagnostics: promptDiagnostics,
      }),
    ).toBe(true);

    // Chrome explicit dismissal string stays recognized regardless of duration.
    expect(
      isMicrophonePromptDismissed({
        errorName: "NotAllowedError",
        errorMessage: "Permission dismissed",
        userActivationActive: true,
        durationMs: 20,
        diagnostics: promptDiagnostics,
      }),
    ).toBe(true);

    // Instant rejection without a prompt, policy block, embedded context, or
    // missing user activation must NOT be treated as a user dismissal.
    expect(
      isMicrophonePromptDismissed({
        errorName: "NotAllowedError",
        errorMessage: genericErrorMessage,
        userActivationActive: true,
        durationMs: PROMPT_DISMISSAL_MIN_DURATION_MS - 1,
        diagnostics: promptDiagnostics,
      }),
    ).toBe(false);
    expect(
      isMicrophonePromptDismissed({
        errorName: "NotAllowedError",
        errorMessage: genericErrorMessage,
        userActivationActive: false,
        durationMs: 2000,
        diagnostics: promptDiagnostics,
      }),
    ).toBe(false);
    expect(
      isMicrophonePromptDismissed({
        errorName: "NotAllowedError",
        errorMessage: genericErrorMessage,
        userActivationActive: true,
        durationMs: 2000,
        diagnostics: { ...promptDiagnostics, microphoneAllowedByPolicy: false },
      }),
    ).toBe(false);
    expect(
      isMicrophonePromptDismissed({
        errorName: "NotAllowedError",
        errorMessage: genericErrorMessage,
        userActivationActive: true,
        durationMs: 2000,
        diagnostics: { ...promptDiagnostics, audioInputCount: 0 },
      }),
    ).toBe(false);

    // UX: a dismissed prompt tells the user to tap the mic again and choose Allow.
    const { t } = chatScopedTranslation.scopedT("en-US");
    expect(
      getMicrophoneErrorMessage("NotAllowedError", t, {
        errorMessage: genericErrorMessage,
        permissionState: "prompt",
        promptDismissed: true,
      }),
    ).toBe(t("hooks.stt.permission-dismissed"));
    expect(
      getMicrophoneErrorMessage("NotAllowedError", t, {
        errorMessage: genericErrorMessage,
        permissionState: "prompt",
        promptDismissed: false,
      }),
    ).not.toBe(t("hooks.stt.permission-dismissed"));
  });

  it("guides an Android app WebView that cannot open the audio source to Chrome", () => {
    // prod dzw0bxzw 2026-12-10: moto g04s WebView inside an app.
    const webViewUa =
      "Mozilla/5.0 (Linux; Android 14; moto g04s Build/ULAS34.89-208-4) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/158.0.8127.92 Mobile Safari/537.36 buscari/185";
    const chromeUa =
      "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36";
    expect(isAndroidWebView(webViewUa)).toBe(true);
    expect(
      isAndroidWebView(
        "Mozilla/5.0 (Linux; Android 15; 23076PC4BI Build/AQ3A.240912.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/158.0.8127.92 Mobile Safari/537.36",
      ),
    ).toBe(true);
    expect(isAndroidWebView(chromeUa)).toBe(false);
    const notReadable = {
      ...denied,
      errorName: "NotReadableError",
      errorMessage: "Could not start audio source",
      devicePlatform: "android" as const,
      diagnostics: {
        ...denied.diagnostics,
        permissionState: "prompt" as const,
      },
    };
    expect(
      classifyMicrophoneUnavailableLog({
        ...notReadable,
        androidWebView: true,
      }),
    ).toEqual({
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    });
    // An app without the WebView marker: never permitted, no microphone named.
    expect(notReadable.diagnostics.labelledAudioInputCount).toBe(0);
    expect(classifyMicrophoneUnavailableLog(notReadable).level).toBe("info");
    // Permitted before: the device is busy, keep the warning.
    expect(
      classifyMicrophoneUnavailableLog({
        ...notReadable,
        diagnostics: {
          ...notReadable.diagnostics,
          permissionState: "granted",
          labelledAudioInputCount: 1,
        },
      }).level,
    ).toBe("warn");
    const { t } = chatScopedTranslation.scopedT("en-US");
    expect(
      getMicrophoneErrorMessage("NotReadableError", t, {
        androidWebView: true,
      }),
    ).toBe(t("hooks.stt.permission-denied-android-in-app"));
    expect(
      getMicrophoneErrorMessage("NotReadableError", t, {
        devicePlatform: "android",
        permissionState: "prompt",
        labelledAudioInputCount: 0,
      }),
    ).toBe(t("hooks.stt.permission-denied-android"));
    expect(getMicrophoneErrorMessage("NotReadableError", t, {})).toBe(
      t("hooks.stt.microphone-in-use"),
    );
  });

  it("ignores per-occurrence request ids and mic prompt durations in client fingerprints", () => {
    expect(CLIENT_LOG_FINGERPRINT_IGNORE_KEYS.has("firstRequestId")).toBe(true);
    expect(CLIENT_LOG_FINGERPRINT_IGNORE_KEYS.has("requestDurationMs")).toBe(
      true,
    );
  });
});

describe("STT handled device and browser outcomes (prod 2026-12-14)", () => {
  const base: Parameters<typeof classifyMicrophoneUnavailableLog>[0] = {
    promptDismissed: false,
    errorName: "NotFoundError",
    errorMessage: "Requested device not found",
    userActivationActive: true,
    diagnostics: {
      permissionState: "prompt",
      audioInputCount: 0,
      isSecureContext: true,
      hasMediaDevices: true,
      isEmbeddedDocument: false,
      microphoneAllowedByPolicy: true,
      labelledAudioInputCount: 0,
    },
  };

  it("counts a device without any audio input as handled guidance", () => {
    expect(classifyMicrophoneUnavailableLog(base)).toEqual({
      level: "info",
      message: OperationalOutcome.MICROPHONE_MISSING_HANDLED,
    });
    expect(
      isClientOperationalOutcome(OperationalOutcome.MICROPHONE_MISSING_HANDLED),
    ).toBe(true);
  });

  it("keeps NotFoundError a warning while audio inputs exist", () => {
    expect(
      classifyMicrophoneUnavailableLog({
        ...base,
        diagnostics: { ...base.diagnostics, audioInputCount: 1 },
      }),
    ).toEqual({ level: "warn", message: "STT: Microphone stream unavailable" });
  });

  it("counts a secure browser without navigator.mediaDevices as handled guidance", () => {
    const noApi = {
      ...base,
      errorName: "NotSupportedError",
      errorMessage: "navigator.mediaDevices.getUserMedia unavailable",
      devicePlatform: "ios" as const,
      diagnostics: {
        ...base.diagnostics,
        audioInputCount: null,
        hasMediaDevices: false,
        microphoneAllowedByPolicy: null,
        labelledAudioInputCount: null,
      },
    };
    expect(classifyMicrophoneUnavailableLog(noApi)).toEqual({
      level: "info",
      message: OperationalOutcome.MICROPHONE_API_MISSING_HANDLED,
    });
    expect(
      isClientOperationalOutcome(
        OperationalOutcome.MICROPHONE_API_MISSING_HANDLED,
      ),
    ).toBe(true);
    // An insecure page lacks the API because of us: stays a warning
    expect(
      classifyMicrophoneUnavailableLog({
        ...noApi,
        diagnostics: { ...noApi.diagnostics, isSecureContext: false },
      }),
    ).toEqual({ level: "warn", message: "STT: Microphone stream unavailable" });
  });

  it("detects when a MediaStream no longer has a live audio track before cycling MediaRecorder (prod isStI6MhK8ZtZ0Yj)", () => {
    expect(
      hasLiveAudioTrack({
        active: true,
        getAudioTracks: () => [{ readyState: "live" }],
      }),
    ).toBe(true);
    expect(
      hasLiveAudioTrack({
        active: false,
        getAudioTracks: () => [{ readyState: "live" }],
      }),
    ).toBe(false);
    expect(
      hasLiveAudioTrack({
        active: true,
        getAudioTracks: () => [{ readyState: "ended" }],
      }),
    ).toBe(false);
    expect(
      hasLiveAudioTrack({
        active: true,
        getAudioTracks: () => [],
      }),
    ).toBe(false);
  });
});
