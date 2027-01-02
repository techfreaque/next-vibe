/**
 * Speech-to-Text Hooks
 * React hooks for STT functionality
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type AllowanceRefusal,
  ErrorResponseTypes,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { getVisibilityState } from "next-vibe/ui/lib/dom";
import { downloadBinaryFile } from "next-vibe/ui/lib/download";
import {
  getMicrophoneDiagnostics,
  getUserAgent,
  requestMicrophoneStream,
} from "next-vibe/ui/lib/media";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

import {
  type ChatT,
  scopedTranslation as chatScopedTranslation,
} from "../../chat/i18n";
import chatSettingsDefinition from "../../chat/settings/definition";
import speechToTextDefinitions from "./definition";
import {
  classifyShortRecording,
  type DirectRecordingResult,
  finishDirectRecording,
  isBelowMinimumRecordingDuration,
  isMutedThroughout,
  type MicrophoneTrackEnd,
  MIN_STT_AUDIO_BYTES,
  preferredRecordingMimeType,
  sealRecordedChunk,
  type ShortRecordingEvidence,
  startTapAudioContext,
} from "./recording";

/** Machine-readable context for a user-visible STT failure (for logging). */
export interface SttErrorDetails {
  /** getUserMedia rejection name (NotAllowedError, NotFoundError, ...) */
  errorName: string | null;
  permissionState?: string | null;
  audioInputCount?: number | null;
  isSecureContext?: boolean;
  promptDismissed?: boolean;
  requestDurationMs?: number;
  /** True when the STT hook already logged this failure so callers do not double-log. */
  alreadyLogged?: boolean;
}

/**
 * Minimum time `getUserMedia` stays pending before a `NotAllowedError` with
 * `permissionState === "prompt"` is treated as a human dismissing a one-time
 * prompt (Firefox and Safari do not include "dismissed" in `error.message` and
 * leave `permissions.query({ name: "microphone" })` at `"prompt"`). Instant
 * rejections stay warnings so OS/policy failures remain visible.
 */
export const PROMPT_DISMISSAL_MIN_DURATION_MS = 250;

/**
 * True when the user closed or declined a one-time browser microphone prompt.
 * Chrome reports `"dismissed"` in `errorMessage`; Firefox and Safari return a
 * generic `NotAllowedError` after waiting for user input while leaving
 * `permissionState === "prompt"`. Chrome on Android ends the request with
 * `AbortError` when the question goes away unanswered (prod hAn6r6FsLTcHveYf);
 * the permission still reads "prompt", so the next tap asks again.
 */
export function isMicrophonePromptDismissed({
  errorName,
  errorMessage,
  userActivationActive,
  durationMs,
  diagnostics,
}: {
  errorName: string;
  errorMessage: string | null;
  userActivationActive: boolean | null;
  durationMs: number;
  diagnostics: Awaited<ReturnType<typeof getMicrophoneDiagnostics>>;
}): boolean {
  if (
    errorName !== "NotAllowedError" &&
    errorName !== "PermissionDeniedError" &&
    errorName !== "AbortError"
  ) {
    return false;
  }
  if (/dismissed/i.test(errorMessage ?? "")) {
    return true;
  }
  return (
    diagnostics.permissionState === "prompt" &&
    userActivationActive === true &&
    diagnostics.isSecureContext &&
    diagnostics.hasMediaDevices &&
    !diagnostics.isEmbeddedDocument &&
    diagnostics.microphoneAllowedByPolicy !== false &&
    (diagnostics.audioInputCount ?? 0) > 0 &&
    durationMs >= PROMPT_DISMISSAL_MIN_DURATION_MS
  );
}

export type MicrophoneDevicePlatform =
  | "ios"
  | "ios-in-app"
  | "android"
  | "mac"
  | "windows"
  | "generic";

/**
 * True when the user agent is an iOS in-app WKWebView (Pinterest/iOS,
 * Instagram, Facebook, TikTok, etc.): iOS WebKit with `Mobile/` and without
 * `Safari/`. Standalone iOS browsers (Safari, Chrome CriOS, Firefox FxiOS,
 * Edge EdgiOS, DuckDuckGo Ddg) include `Safari/` in their UA string.
 */
export function isIosInAppBrowser(userAgent: string): boolean {
  return (
    /iPhone|iPad|iPod/.test(userAgent) &&
    userAgent.includes("AppleWebKit/") &&
    /\bMobile\//.test(userAgent) &&
    !/\bSafari\//.test(userAgent)
  );
}

/**
 * True for an Android System WebView inside another app (`; wv)` in the
 * platform token, or the WebView's `Version/4.0 Chrome/` pair). Chrome for
 * Android itself carries neither.
 */
export function isAndroidWebView(userAgent: string): boolean {
  return (
    userAgent.includes("Android") &&
    (/;\s*wv\)/.test(userAgent) || /\bVersion\/[\d.]+ Chrome\//.test(userAgent))
  );
}

/**
 * An Android app or browser that holds no microphone permission itself rejects
 * with NotReadableError while the site was never given one: the permission
 * reads "prompt" (or cannot be read) and no microphone has a name.
 */
function isAndroidAppWithoutMicrophone({
  errorName,
  devicePlatform,
  permissionState,
  labelledAudioInputCount,
}: {
  errorName: string;
  devicePlatform?: MicrophoneDevicePlatform;
  permissionState?: string | null;
  labelledAudioInputCount?: number | null;
}): boolean {
  return (
    (errorName === "NotReadableError" || errorName === "TrackStartError") &&
    devicePlatform === "android" &&
    (permissionState === "prompt" || permissionState === null) &&
    labelledAudioInputCount === 0
  );
}

/**
 * The UI provides retry guidance for prompt dismissal and for a confirmed
 * browser permission block on a working microphone surface.
 */
export function classifyMicrophoneUnavailableLog({
  promptDismissed,
  errorName,
  errorMessage,
  userActivationActive,
  devicePlatform,
  durationMs,
  androidWebView = false,
  diagnostics,
}: {
  promptDismissed: boolean;
  errorName: string;
  errorMessage?: string | null;
  userActivationActive: boolean | null;
  devicePlatform?: MicrophoneDevicePlatform;
  /** Time getUserMedia took to reject. */
  durationMs?: number;
  /** The page runs in an Android app's WebView (see isAndroidWebView). */
  androidWebView?: boolean;
  diagnostics: Awaited<ReturnType<typeof getMicrophoneDiagnostics>>;
}): {
  level: "info" | "warn";
  message: string;
} {
  if (promptDismissed) {
    return {
      level: "info",
      message: "STT: Microphone prompt dismissed",
    };
  }
  // iOS WKWebView browsers (e.g. DuckDuckGo iOS, Pinterest/iOS, prod
  // Uqg4F87qebrkFw9t) report permissionState: "prompt" even when the host app
  // or OS denies microphone access and immediately reject getUserMedia with
  // NotAllowedError while the UI displays platform/in-app guidance.
  // A WebView without a usable Permissions API (prod MYakoK 2026-12-09:
  // Huawei Android Chrome 114 WebView, permissionState null) only has the
  // getUserMedia message; Chrome's exact "Permission denied" is the user's or
  // the OS's refusal, and the Android guidance is shown.
  // A standalone iOS browser (Firefox FxiOS, Chrome CriOS: all WebKit) whose
  // app has no iOS microphone permission rejects the same way, before any
  // prompt can show (prod Uqg4F87q 2026-12-11: FxiOS, 74 ms). A rejection
  // faster than a person can dismiss a prompt is the OS refusing.
  // On Android the site can hold its permission while the browser app holds
  // none: Chrome then asks through Android's own dialog, and a refusal there
  // rejects with "Permission denied" while the site still reads "granted"
  // (prod tg3rC1PB8aKeX_Gn: 12 s until the answer). The guidance names the
  // Android app settings.
  const webkitPlatformRefusal =
    /not allowed by the user agent or the platform/i.test(errorMessage ?? "");
  const explicitPermissionDenied =
    diagnostics.permissionState === "denied" ||
    (diagnostics.permissionState === "granted" &&
      devicePlatform === "android" &&
      /^\s*permission denied\.?\s*$/i.test(errorMessage ?? "")) ||
    ((diagnostics.permissionState === "prompt" ||
      diagnostics.permissionState === null) &&
      (/^\s*permission denied\.?\s*$/i.test(errorMessage ?? "") ||
        (devicePlatform === "ios-in-app" && webkitPlatformRefusal) ||
        (devicePlatform === "ios" &&
          webkitPlatformRefusal &&
          durationMs !== undefined &&
          durationMs < PROMPT_DISMISSAL_MIN_DURATION_MS)));
  if (
    (errorName === "NotAllowedError" ||
      errorName === "PermissionDeniedError") &&
    userActivationActive === true &&
    explicitPermissionDenied &&
    diagnostics.isSecureContext &&
    diagnostics.hasMediaDevices &&
    !diagnostics.isEmbeddedDocument &&
    diagnostics.microphoneAllowedByPolicy !== false &&
    (diagnostics.audioInputCount ?? 0) > 0
  ) {
    return {
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    };
  }
  // An Android app's WebView whose host app holds no microphone permission
  // cannot open the audio source at all: getUserMedia rejects with
  // NotReadableError "Could not start audio source" while the site
  // permission still reads "prompt" (prod dzw0bxzw 2026-12-10, moto g04s
  // WebView in an app). The UI tells the user to open the page in Chrome.
  if (
    androidWebView &&
    (errorName === "NotReadableError" || errorName === "TrackStartError") &&
    userActivationActive === true &&
    diagnostics.isSecureContext &&
    diagnostics.hasMediaDevices &&
    !diagnostics.isEmbeddedDocument &&
    diagnostics.microphoneAllowedByPolicy !== false &&
    (diagnostics.audioInputCount ?? 0) > 0
  ) {
    return {
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    };
  }
  // The same refusal in an app that does not mark its WebView. A permission
  // that was ever given reads "granted" and names the microphones, so without
  // both the device was not busy: the app itself may not use the microphone.
  // The UI shows the way to the Android app settings.
  if (
    isAndroidAppWithoutMicrophone({
      errorName,
      devicePlatform,
      permissionState: diagnostics.permissionState,
      labelledAudioInputCount: diagnostics.labelledAudioInputCount,
    }) &&
    userActivationActive === true &&
    diagnostics.isSecureContext &&
    diagnostics.hasMediaDevices &&
    !diagnostics.isEmbeddedDocument &&
    diagnostics.microphoneAllowedByPolicy !== false &&
    (diagnostics.audioInputCount ?? 0) > 0
  ) {
    return {
      level: "info",
      message: OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
    };
  }
  // The device has no audio input at all (prod QWz5fuYpKvj1eg-g 2026-12-14:
  // Windows Chrome, NotFoundError, zero audio inputs). The UI says "no
  // microphone found"; nothing on our side can open a device that is absent.
  if (
    (errorName === "NotFoundError" || errorName === "DevicesNotFoundError") &&
    userActivationActive === true &&
    diagnostics.isSecureContext &&
    diagnostics.hasMediaDevices &&
    !diagnostics.isEmbeddedDocument &&
    diagnostics.audioInputCount === 0
  ) {
    return {
      level: "info",
      message: OperationalOutcome.MICROPHONE_MISSING_HANDLED,
    };
  }
  // A secure top-level page whose browser exposes no navigator.mediaDevices
  // (prod Q7ug7FoPONh4eW-Y 2026-12-14: Chrome iOS in desktop-site mode). The
  // UI says the browser does not support recording. An insecure or embedded
  // page stays a warning: that one would be ours to fix.
  if (
    (errorName === "NotSupportedError" || errorName === "TypeError") &&
    userActivationActive === true &&
    diagnostics.isSecureContext &&
    !diagnostics.hasMediaDevices &&
    !diagnostics.isEmbeddedDocument
  ) {
    return {
      level: "info",
      message: OperationalOutcome.MICROPHONE_API_MISSING_HANDLED,
    };
  }
  return {
    level: "warn",
    message: "STT: Microphone stream unavailable",
  };
}

interface UseEdenAISpeechOptions {
  language?: string;
  offersCreditRecovery?: boolean;
  onTranscript?: (text: string) => void;
  onError?: (error: string, details?: SttErrorDetails) => void;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
}

interface UseEdenAISpeechReturn {
  isRecording: boolean;
  isPaused: boolean;
  isProcessing: boolean;
  startRecording: (signal?: AbortSignal) => Promise<void>;
  stopRecording: () => void;
  /** Stop recording and validate the raw audio without transcribing. */
  stopRecordingAndGetBlob: () => Promise<DirectRecordingResult | null>;
  /** Cancel recording and discard all audio data */
  cancelRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  toggleRecording: () => Promise<void>;
  togglePause: () => void;
  error: string | null;
  creditRecovery: "guest" | "member" | undefined;
  /** Why free use refused the recording, when it was not the wallet. */
  creditAllowance: AllowanceRefusal | undefined;
  transcript: string | null;
  /**
   * Analyser of the live microphone (its context started inside the tap),
   * for the waveform. Null when not recording.
   */
  analyser: AnalyserNode | null;
  clearError: () => void;
  /** Whether there is a saved audio file available to retry */
  hasSavedAudio: boolean;
  /** Retry transcription using the saved audio file from the last failed attempt */
  retryTranscription: () => Promise<void>;
  /** Download the saved audio file from the last failed attempt */
  downloadSavedAudio: () => void;
}

/**
 * Detect device platform from userAgent for device-specific microphone hints
 */
export function getDevicePlatform(
  userAgent?: string,
): MicrophoneDevicePlatform {
  const ua =
    userAgent ?? (typeof navigator === "undefined" ? "" : getUserAgent());
  if (!ua) {
    return "generic";
  }
  // iOS check must come before Mac check (iPad reports as Macintosh with touch)
  if (isIosInAppBrowser(ua)) {
    return "ios-in-app";
  }
  if (
    /iPhone|iPad|iPod/.test(ua) ||
    (ua.includes("Macintosh") &&
      typeof document !== "undefined" &&
      "ontouchend" in document)
  ) {
    return "ios";
  }
  if (ua.includes("Android")) {
    return "android";
  }
  if (/Macintosh|Mac OS X/.test(ua)) {
    return "mac";
  }
  if (ua.includes("Windows")) {
    return "windows";
  }
  return "generic";
}

/**
 * Map getUserMedia errors to device-specific, actionable i18n messages
 */
export function getMicrophoneErrorMessage(
  name: string,
  t: ChatT,
  context: {
    errorMessage?: string | null;
    permissionState?: string | null;
    promptDismissed?: boolean;
    devicePlatform?: MicrophoneDevicePlatform;
    androidWebView?: boolean;
    labelledAudioInputCount?: number | null;
  },
): string {
  switch (name) {
    case "NotAllowedError":
    case "PermissionDeniedError": {
      // User closed or declined a one-time prompt without blocking the site.
      // Nothing is permanently blocked; tapping the mic again re-prompts.
      if (
        context.promptDismissed ||
        /dismissed/i.test(context.errorMessage ?? "")
      ) {
        return t("hooks.stt.permission-dismissed");
      }
      const platform = context.devicePlatform ?? getDevicePlatform();
      // Desktop with the SITE permission denied: the fix is the site
      // settings next to the address bar, not the OS privacy settings.
      if (
        platform !== "ios" &&
        platform !== "ios-in-app" &&
        platform !== "android" &&
        context.permissionState === "denied"
      ) {
        return t("hooks.stt.permission-denied-site");
      }
      const permissionKeys = {
        ios: "hooks.stt.permission-denied-ios",
        "ios-in-app": "hooks.stt.permission-denied-ios-in-app",
        android: "hooks.stt.permission-denied-android",
        mac: "hooks.stt.permission-denied-mac",
        windows: "hooks.stt.permission-denied-windows",
        generic: "hooks.stt.permission-denied",
      } as const;
      return t(permissionKeys[platform]);
    }
    case "NotFoundError":
    case "DevicesNotFoundError":
      return t("hooks.stt.no-microphone");
    case "NotReadableError":
    case "TrackStartError":
      // In an app's WebView this is the host app refusing the microphone.
      if (context.androidWebView) {
        return t("hooks.stt.permission-denied-android-in-app");
      }
      if (isAndroidAppWithoutMicrophone({ errorName: name, ...context })) {
        return t("hooks.stt.permission-denied-android");
      }
      return t("hooks.stt.microphone-in-use");
    case "AbortError":
      return context.promptDismissed
        ? t("hooks.stt.permission-dismissed")
        : t("hooks.stt.microphone-in-use");
    case "TypeError":
    case "NotSupportedError":
      return t("hooks.stt.not-supported");
    default:
      return t("hooks.stt.failed-to-start");
  }
}

// Silence detection thresholds (module-level constants, stable across renders)
const SILENCE_THRESHOLD_RMS = 0.015; // RMS below this = silence
const SILENCE_DURATION_MS = 1500; // silence duration needed to consider sealing
const CHUNK_SEAL_THRESHOLD_MS = 3 * 60 * 1000; // only seal at silence when chunk is ≥3min
const MAX_CHUNK_MS = 4 * 60 * 1000; // force-seal at 4 minutes regardless
const RECORDER_DATA_INTERVAL_MS = 1_000;

/**
 * Whether a captured MediaStream still has a live audio track that a new
 * MediaRecorder chunk can record from. When the OS revokes the mic or a
 * headset disconnects, Chrome stops the active MediaRecorder and fires
 * `onstop` with `stream.active === false` (or all tracks `"ended"`); calling
 * `new MediaRecorder(stream).start()` inside `onstop` then throws
 * `NotSupportedError` uncaught (prod isStI6MhK8ZtZ0Yj).
 */
export function hasLiveAudioTrack(stream: {
  active?: boolean;
  getAudioTracks: () => ReadonlyArray<{ readyState: string }>;
}): boolean {
  if (stream.active === false) {
    return false;
  }
  return stream.getAudioTracks().some((track) => track.readyState === "live");
}

export function useEdenAISpeech({
  onTranscript,
  onError,
  offersCreditRecovery = false,
  locale,
  language,
  user,
  logger,
}: UseEdenAISpeechOptions): UseEdenAISpeechReturn {
  const { t } = useMemo(() => chatScopedTranslation.scopedT(locale), [locale]);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<
    string | { needsCredits: string; allowance?: AllowanceRefusal } | null
  >(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [hasSavedAudio, setHasSavedAudio] = useState(false);
  // Mirrors analyserRef for render consumers (refs must not be read during render)
  const [activeAnalyser, setActiveAnalyser] = useState<AnalyserNode | null>(
    null,
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  // Raw MediaRecorder blobs for the current in-progress chunk
  const audioChunksRef = useRef<Blob[]>([]);
  // Completed silence-sealed chunks ready for submission
  const sealedChunksRef = useRef<File[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const microphoneStartRef = useRef<symbol | null>(null);
  // AnalyserNode for silence detection
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const silenceRafRef = useRef<number | null>(null);
  const silenceStartRef = useRef<number | null>(null);
  // Loudest analyser RMS of this recording and how many frames it came from
  // (proof of a device that sends digital silence, see classifyShortRecording).
  const inputPeakRmsRef = useRef<number | null>(null);
  const inputLevelSamplesRef = useRef(0);
  // True while the user is actively recording (false once stopRecording is called).
  // Used by onstop to distinguish mid-recording chunk cycles from the final stop.
  const activeRecordingRef = useRef<boolean>(false);
  // True while stopRecordingAndGetBlob is awaiting mediaRecorder.onstop so
  // duplicate send clicks / keystrokes cannot race or throw InvalidStateError.
  const stoppingForBlobRef = useRef<boolean>(false);
  /** When the current recording started, to tell a mic tap from a silent device. */
  const recordingStartedAtRef = useRef<number | null>(null);
  /** Set only when the browser or OS ended the track, never by our stop(). */
  const trackEndedRef = useRef<MicrophoneTrackEnd | null>(null);
  const recordingStoppedAtRef = useRef<number | null>(null);
  // Saved chunks retained on failure so the user can retry without re-recording
  const savedAudioFilesRef = useRef<File[] | null>(null);
  const lastRecordingMetaRef = useRef<{
    recordingDurationMs: number | null;
    recorderChunkCount: number;
  } | null>(null);

  // Use endpoint for type-safe API calls
  // Use a ref so processRecording doesn't need endpoint in its dep array
  const endpointRef = useRef<ReturnType<
    typeof useEndpoint<typeof speechToTextDefinitions>
  > | null>(null);
  const endpoint = useEndpoint(
    speechToTextDefinitions,
    {
      read: {
        queryOptions: {
          enabled: false, // Manual control
        },
      },
    },
    logger,
    user,
  );

  useLayoutEffect(() => {
    endpointRef.current = endpoint;
  }, [endpoint]);

  // Cleanup function
  const cleanup = useCallback((): void => {
    // A browser permission prompt can settle after the recording was cancelled.
    microphoneStartRef.current = null;

    // Stop silence detection
    if (silenceRafRef.current !== null) {
      cancelAnimationFrame(silenceRafRef.current);
      silenceRafRef.current = null;
    }
    analyserRef.current?.disconnect();
    analyserRef.current = null;
    setActiveAnalyser(null);
    void audioContextRef.current?.close();
    audioContextRef.current = null;
    silenceStartRef.current = null;

    // Signal final stop so onstop doesn't cycle to a new recorder
    activeRecordingRef.current = false;
    stoppingForBlobRef.current = false;

    // Drop ownership before a queued stop event can finish a discarded recording.
    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }

    // Stop all media stream tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track): void => track.stop());
      streamRef.current = null;
    }

    // Clear audio chunks
    audioChunksRef.current = [];
    sealedChunksRef.current = [];
  }, []);

  /**
   * Submit audio chunks for transcription.
   * Shared by processRecording (fresh recording) and retryTranscription (saved files).
   */
  const submitAudioFiles = useCallback(
    async (audioFiles: File[]): Promise<void> => {
      const currentEndpoint = endpointRef.current;
      if (!currentEndpoint?.create) {
        const errorMsg = t("hooks.stt.endpoint-not-available");
        logger.error("STT: Endpoint not available", errorMsg);
        setError(errorMsg);
        onError?.(errorMsg, { errorName: null, alreadyLogged: true });
        setIsProcessing(false);
        return;
      }

      if (audioFiles.every((f) => f.size === 0)) {
        logger.error("STT: No valid audio files to submit");
        setError(t("hooks.stt.transcription-failed"));
        onError?.(t("hooks.stt.transcription-failed"), {
          errorName: null,
          alreadyLogged: true,
        });
        setIsProcessing(false);
        return;
      }

      logger.debug("STT: Submitting to endpoint", {
        chunkCount: audioFiles.length,
        totalSize: audioFiles.reduce((s, f) => s + f.size, 0),
      });

      // Set form values
      currentEndpoint.create.form.setValue("fileUpload", { files: audioFiles });
      const settings = apiClient.getEndpointData(
        chatSettingsDefinition.GET,
        logger,
      );
      currentEndpoint.create.form.setValue(
        "language",
        language ?? (settings?.success ? settings.data.sttLanguage : undefined),
      );

      // Submit form with callbacks
      await currentEndpoint.create.submitForm({
        onSuccess: ({ responseData }) => {
          logger.debug("STT: Response received", {
            responseData: JSON.stringify(responseData),
            hasResponse: !!responseData.response,
            keys: Object.keys(responseData),
          });

          if (responseData.response?.success) {
            const transcribedText = responseData.response.text;
            logger.debug("STT: Transcription received successfully", {
              textLength: transcribedText.length,
            });

            // Success: discard saved audio
            savedAudioFilesRef.current = null;
            setHasSavedAudio(false);
            if (!transcribedText.trim()) {
              // The provider heard no speech (prod dJfKUP6NYzrBZjXr: 19.8 s,
              // zero segments). Say so instead of silently doing nothing; the
              // server row keeps the provider evidence.
              setError(t("hooks.stt.audio-not-captured"));
              setIsProcessing(false);
              cleanup();
              return;
            }
            setTranscript(transcribedText);
            onTranscript?.(transcribedText);
            setIsProcessing(false);
            cleanup();
          } else {
            const errorMessage = t("hooks.stt.transcription-failed");
            logger.error("STT: Transcription failed", errorMessage);
            // Keep savedAudioFileRef so user can retry
            setError(errorMessage);
            onError?.(errorMessage, { errorName: null, alreadyLogged: true });
            setIsProcessing(false);
          }
        },
        onError: ({ error: apiError, requestId, transportFailureReported }) => {
          // Server already interpolated its placeholders, so the message is
          // display-ready - no client-side substitution left to do.
          const errorMessage =
            apiError.message || t("hooks.stt.transcription-failed");
          const canRecoverCredits =
            offersCreditRecovery &&
            savedAudioFilesRef.current === audioFiles &&
            apiError.errorType?.errorKey ===
              ErrorResponseTypes.PAYMENT_REQUIRED.errorKey &&
            apiError.errorType.errorCode ===
              ErrorResponseTypes.PAYMENT_REQUIRED.errorCode;
          const isServerFailure = (apiError.errorType?.errorCode ?? 500) >= 500;
          const details = {
            requestId,
            errorType: apiError.errorType,
            errorMessage: apiError.message,
            chunkCount: audioFiles.length,
            refusalDetail: {
              audioBytes: audioFiles.reduce((sum, file) => sum + file.size, 0),
              mimeType: audioFiles[0]?.type ?? null,
              fileNames: audioFiles.map((file) => file.name),
              recordingDurationMs:
                lastRecordingMetaRef.current?.recordingDurationMs ?? null,
              recorderChunkCount:
                lastRecordingMetaRef.current?.recorderChunkCount ?? null,
              retryAvailable: savedAudioFilesRef.current !== null,
            },
          };
          if (canRecoverCredits) {
            logger.info(OperationalOutcome.STT_CREDIT_REFUSAL_HANDLED, details);
          } else if (transportFailureReported) {
            // The recording is kept for a retry, and the failed request has its
            // own row (prod UFpplicxQ6cL9buF: the visitor's line was down).
            logger.debug("STT: failure reported by callApi", details);
          } else {
            const logFailure = isServerFailure
              ? logger.error.bind(logger)
              : logger.warn.bind(logger);
            logFailure("STT: API returned error", details);
          }
          setError(
            canRecoverCredits
              ? { needsCredits: errorMessage, allowance: apiError.allowance }
              : errorMessage,
          );
          onError?.(errorMessage, { errorName: null, alreadyLogged: true });
          setIsProcessing(false);
        },
      });
    },
    [logger, t, onTranscript, onError, cleanup, language, offersCreditRecovery],
  );

  /**
   * Seal the current in-progress audioChunksRef into a File and push to sealedChunksRef.
   * Called on silence boundary and on stop.
   */
  const sealCurrentChunk = useCallback((): void => {
    if (audioChunksRef.current.length === 0) {
      return;
    }
    const mimeType = mediaRecorderRef.current?.mimeType || "audio/webm";
    const idx = sealedChunksRef.current.length;
    const file = sealRecordedChunk(audioChunksRef.current, mimeType, idx);
    audioChunksRef.current = [];
    if (!file) {
      return;
    }
    sealedChunksRef.current.push(file);
    logger.debug("STT: Chunk sealed", { idx, size: file.size });
  }, [logger]);

  /** Read before the microphone tracks are stopped. */
  const readShortRecordingEvidence = useCallback((): ShortRecordingEvidence => {
    const startedAt = recordingStartedAtRef.current;
    const stoppedAt = recordingStoppedAtRef.current ?? Date.now();
    const track = streamRef.current?.getAudioTracks()[0] ?? null;
    return {
      recordingDurationMs: startedAt === null ? null : stoppedAt - startedAt,
      trackReadyState: track?.readyState ?? null,
      trackMuted: track?.muted ?? null,
      inputPeakRms: inputPeakRmsRef.current,
      inputLevelSamples: inputLevelSamplesRef.current,
      trackEnded: trackEndedRef.current,
    };
  }, []);

  /**
   * A tap on the mic button is the user's own short press: the "too short"
   * notice answers it, so it is counted. Anything else means the device gave
   * no usable audio and stays a warning with the evidence.
   */
  const reportShortRecording = useCallback(
    (
      evidence: ShortRecordingEvidence,
      details: {
        operation: string;
        chunkCount: number;
        totalBytes: number;
        mimeType: string | null;
        refusalDetail: { recorderChunkCount: number; recorderBytes: number };
      },
    ): string => {
      const context = { ...details, ...evidence };
      const shortRecording = classifyShortRecording(evidence);
      if (shortRecording === "tap") {
        logger.info(OperationalOutcome.STT_MIC_TAP_DISCARDED, context);
        return t("hooks.stt.audio-too-short");
      }
      if (shortRecording === "silent-input") {
        logger.info(OperationalOutcome.STT_MIC_SILENT_INPUT, context);
        return t("hooks.stt.microphone-silent");
      }
      logger.warn("STT: Recording too short - discarded", context);
      return shortRecording === "muted-input"
        ? t("hooks.stt.microphone-silent")
        : t("hooks.stt.audio-not-captured");
    },
    [logger, t],
  );

  const processRecording = useCallback(async (): Promise<void> => {
    logger.debug("STT: Processing recording");

    try {
      setIsProcessing(true);
      setError(null);

      // Capture the recorder output before sealing discards small blobs.
      const recorderChunkCount = audioChunksRef.current.length;
      const recorderMimeType = mediaRecorderRef.current?.mimeType ?? null;
      const recorderBytes = audioChunksRef.current.reduce(
        (sum, chunk) => sum + chunk.size,
        0,
      );
      const shortRecordingEvidence = readShortRecordingEvidence();
      // Seal any remaining audio as the final chunk
      sealCurrentChunk();

      const allChunks = sealedChunksRef.current;
      // The completed files survive cleanup. Release the microphone and
      // analyser before uploading, including when transcription fails.
      cleanup();

      if (
        isMutedThroughout(shortRecordingEvidence) ||
        isBelowMinimumRecordingDuration(
          shortRecordingEvidence.recordingDurationMs,
        ) ||
        allChunks.every((f) => f.size < MIN_STT_AUDIO_BYTES)
      ) {
        const errorMsg = reportShortRecording(shortRecordingEvidence, {
          operation: "processRecording",
          chunkCount: allChunks.length,
          totalBytes: allChunks.reduce((sum, f) => sum + f.size, 0),
          mimeType: allChunks[0]?.type ?? recorderMimeType,
          refusalDetail: { recorderChunkCount, recorderBytes },
        });
        setError(errorMsg);
        onError?.(errorMsg, { errorName: null, alreadyLogged: true });
        setIsProcessing(false);
        return;
      }

      logger.debug("STT: Submitting chunks", {
        chunkCount: allChunks.length,
        totalSize: allChunks.reduce((s, f) => s + f.size, 0),
      });

      // Save chunks so user can retry on failure
      savedAudioFilesRef.current = allChunks;
      lastRecordingMetaRef.current = {
        recordingDurationMs: shortRecordingEvidence.recordingDurationMs,
        recorderChunkCount,
      };
      setHasSavedAudio(true);

      await submitAudioFiles(allChunks);
    } catch (err) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : t("hooks.stt.transcription-failed");
      logger.error("STT: Exception during transcription", parseError(err));
      setError(errorMsg);
      onError?.(errorMsg, { errorName: null, alreadyLogged: true });
      setIsProcessing(false);
      cleanup();
    }
  }, [
    logger,
    t,
    onError,
    cleanup,
    submitAudioFiles,
    sealCurrentChunk,
    readShortRecordingEvidence,
    reportShortRecording,
  ]);

  /** Retry transcription using the saved chunks from the last failed attempt */
  const retryTranscription = useCallback(async (): Promise<void> => {
    const audioFiles = savedAudioFilesRef.current;
    if (!audioFiles?.length) {
      logger.warn("STT: retryTranscription called but no saved audio");
      return;
    }
    logger.debug("STT: Retrying transcription", {
      chunkCount: audioFiles.length,
      totalSize: audioFiles.reduce((s, f) => s + f.size, 0),
    });
    setIsProcessing(true);
    setError(null);
    await submitAudioFiles(audioFiles);
  }, [logger, submitAudioFiles]);

  /** Download all saved chunks concatenated as a single file */
  const downloadSavedAudio = useCallback((): void => {
    const audioFiles = savedAudioFilesRef.current;
    if (!audioFiles?.length) {
      logger.warn("STT: downloadSavedAudio called but no saved audio");
      return;
    }
    const mimeType = audioFiles[0].type || "audio/webm";
    const ext = mimeType.includes("ogg")
      ? "ogg"
      : mimeType.includes("mp4") || mimeType.includes("mpeg")
        ? "mp4"
        : mimeType.includes("wav")
          ? "wav"
          : "webm";
    const blob = new Blob(audioFiles, { type: mimeType });
    const filename = `recording-${Date.now()}.${ext}`;
    void blob
      .arrayBuffer()
      .then((buffer) => {
        downloadBinaryFile(filename, new Uint8Array(buffer), mimeType);
        logger.debug("STT: Audio downloaded", {
          fileName: filename,
          chunks: audioFiles.length,
          size: blob.size,
        });
        return undefined;
      })
      .catch((downloadError) => {
        logger.error(
          "STT: Failed to download audio",
          parseError(downloadError),
        );
      });
  }, [logger]);

  const startRecording = useCallback(
    async (signal?: AbortSignal): Promise<void> => {
      if (signal?.aborted || microphoneStartRef.current || streamRef.current) {
        return;
      }
      const attempt = Symbol();
      microphoneStartRef.current = attempt;
      try {
        if (typeof MediaRecorder === "undefined") {
          const errorMsg = t("hooks.stt.not-supported");
          logger.warn("STT: Browser has no recorder", {
            hasAudioContext: typeof AudioContext !== "undefined",
          });
          setError(errorMsg);
          onError?.(errorMsg, {
            errorName: "NotSupportedError",
            alreadyLogged: true,
          });
          return;
        }
        // Clear any previous errors and chunk state
        setError(null);
        sealedChunksRef.current = [];
        audioChunksRef.current = [];
        silenceStartRef.current = null;

        // getUserMedia must be the FIRST await in the tap handler: the
        // permission prompt is gated on the transient user activation of the
        // tap, and every await before it (permission query, device list) spends
        // part of it. No pre-check is needed to avoid a futile prompt: with the
        // permission already granted the browser rejects NotFoundError directly.
        // The silence-detection context starts in the tap, before that await
        // (startTapAudioContext): iOS refuses to start it after the await.
        const {
          context: audioContext,
          resumed: contextResume,
          close: closeUnusedContext,
        } = startTapAudioContext(() =>
          typeof AudioContext === "undefined" ? null : new AudioContext(),
        );
        logger.debug("STT: Requesting microphone access");
        const microphoneRequestedAt = Date.now();
        const micResult = await requestMicrophoneStream();
        const stream = micResult.stream;
        if (signal?.aborted || microphoneStartRef.current !== attempt) {
          stream?.getTracks().forEach((track) => track.stop());
          closeUnusedContext();
          return;
        }
        if (!stream) {
          closeUnusedContext();
          const durationMs = Date.now() - microphoneRequestedAt;
          // Map the REAL rejection (permission denied / no device / mic busy /
          // insecure context) to its own message - this used to always say
          // "No microphone found".
          const errorName = micResult.errorName ?? "UnknownError";
          const diagnostics = await getMicrophoneDiagnostics();
          if (signal?.aborted || microphoneStartRef.current !== attempt) {
            return;
          }
          const promptDismissed = isMicrophonePromptDismissed({
            errorName,
            errorMessage: micResult.errorMessage,
            userActivationActive: micResult.userActivationActive,
            durationMs,
            diagnostics,
          });
          const devicePlatform = getDevicePlatform();
          const androidWebView = isAndroidWebView(getUserAgent());
          const micLog = classifyMicrophoneUnavailableLog({
            promptDismissed,
            errorName,
            errorMessage: micResult.errorMessage,
            userActivationActive: micResult.userActivationActive,
            devicePlatform,
            durationMs,
            androidWebView,
            diagnostics,
          });
          const errorMsg = getMicrophoneErrorMessage(errorName, t, {
            errorMessage: micResult.errorMessage,
            permissionState: diagnostics.permissionState,
            promptDismissed,
            devicePlatform,
            androidWebView,
            labelledAudioInputCount: diagnostics.labelledAudioInputCount,
          });
          setError(errorMsg);
          onError?.(errorMsg, {
            errorName,
            permissionState: diagnostics.permissionState,
            audioInputCount: diagnostics.audioInputCount,
            isSecureContext: diagnostics.isSecureContext,
            promptDismissed,
            requestDurationMs: durationMs,
            alreadyLogged: true,
          });
          const logFn =
            micLog.level === "info"
              ? logger.info.bind(logger)
              : logger.warn.bind(logger);
          logFn(micLog.message, {
            operation: "startRecording",
            errorName,
            errorMessage: micResult.errorMessage,
            userActivationActive: micResult.userActivationActive,
            permissionState: diagnostics.permissionState,
            audioInputCount: diagnostics.audioInputCount,
            isSecureContext: diagnostics.isSecureContext,
            hasMediaDevices: diagnostics.hasMediaDevices,
            isEmbeddedDocument: diagnostics.isEmbeddedDocument,
            microphoneDetail: {
              policyAllowsMicrophone: diagnostics.microphoneAllowedByPolicy,
              labelledAudioInputCount: diagnostics.labelledAudioInputCount,
              guidanceShownFor: devicePlatform,
              androidWebView,
            },
            promptDismissed,
            durationMs,
          });
          return;
        }
        streamRef.current = stream;
        trackEndedRef.current = null;
        const microphoneOpenedAt = Date.now();
        stream.getAudioTracks()[0]?.addEventListener(
          "ended",
          () => {
            if (streamRef.current === stream) {
              trackEndedRef.current = {
                afterMs: Date.now() - microphoneOpenedAt,
                pageVisibility: getVisibilityState(),
              };
            }
          },
          { once: true },
        );

        // Set up AnalyserNode for RMS-based silence detection on the context
        // the tap started. A suspended analyser reads pure silence (RMS 0),
        // which would make VAD cut the recording into tiny chunks forever.
        audioContextRef.current = audioContext;
        // MediaRecorder reads the microphone directly. A suspended analyser
        // can start after capture, and its resume promise can stay pending.
        void (async (): Promise<void> => {
          const resumeError = await contextResume;
          if (!audioContext || audioContextRef.current !== audioContext) {
            return;
          }
          if (resumeError !== null) {
            logger.warn("STT: AudioContext resume failed", {
              error: resumeError.message,
              state: audioContext.state,
              vadDisabled: audioContext.state !== "running",
              resumedInTap: true,
            });
          } else if (audioContext.state !== "running") {
            logger.warn(
              "STT: AudioContext not running - silence detection off",
              {
                state: audioContext.state,
              },
            );
          }
        })();
        const analyser = audioContext?.createAnalyser() ?? null;
        if (audioContext && analyser) {
          analyser.fftSize = 2048;
          audioContext.createMediaStreamSource(stream).connect(analyser);
        }
        analyserRef.current = analyser;
        setActiveAnalyser(analyser);

        logger.debug("STT: Creating MediaRecorder");
        const preferredMime = preferredRecordingMimeType((mimeType) =>
          MediaRecorder.isTypeSupported(mimeType),
        );
        logger.debug("STT: Recorder format", {
          preferredMime,
          userAgent: getUserAgent(),
        });
        const chunkStartTime = { value: Date.now() };

        // startChunkRecorder: creates a fresh MediaRecorder on the existing stream.
        // Each stop() produces one complete, self-contained file (proper container header).
        const startChunkRecorder = (isCycle: boolean): boolean => {
          try {
            const rec = preferredMime
              ? new MediaRecorder(stream, { mimeType: preferredMime })
              : new MediaRecorder(stream);
            mediaRecorderRef.current = rec;
            audioChunksRef.current = [];

            rec.ondataavailable = (event): void => {
              if (mediaRecorderRef.current === rec && event.data.size > 0) {
                audioChunksRef.current.push(event.data);
                // MediaRecorder can keep producing audio while the tab's
                // animation frames are suspended. Enforce the duration limit
                // on recorder output even when silence detection cannot run.
                if (
                  activeRecordingRef.current &&
                  rec.state === "recording" &&
                  Date.now() - chunkStartTime.value >= MAX_CHUNK_MS
                ) {
                  rec.stop();
                }
              }
            };

            rec.addEventListener("error", (event): void => {
              logger.error("STT: MediaRecorder error", {
                operation: "startChunkRecorder",
                eventType: event.type,
                mimeType: rec.mimeType,
                recorderState: rec.state,
              });
            });

            rec.onstop = (): void => {
              if (mediaRecorderRef.current !== rec) {
                return;
              }
              // Only seal and cycle if recording is still active and the mic
              // stream still has a live audio track. If the OS ended the track
              // (e.g. audio focus loss), finalize already-recorded audio
              // instead of restarting MediaRecorder on an ended stream.
              if (activeRecordingRef.current) {
                if (!hasLiveAudioTrack(stream)) {
                  logger.warn("STT: Microphone track ended during recording", {
                    streamActive: stream.active,
                    trackStates: stream
                      .getAudioTracks()
                      .map((track) => track.readyState)
                      .join(","),
                    trackEnded: trackEndedRef.current,
                    mimeType: rec.mimeType,
                  });
                  activeRecordingRef.current = false;
                  recordingStoppedAtRef.current = Date.now();
                  setIsRecording(false);
                  setIsPaused(false);
                  void processRecording();
                  return;
                }
                sealCurrentChunk();
                chunkStartTime.value = Date.now();
                silenceStartRef.current = null;
                startChunkRecorder(true);
              } else {
                logger.debug("STT: Final recording stopped, processing...");
                void processRecording();
              }
            };

            // Collect data during recording so a final empty dataavailable event
            // cannot discard bytes the encoder has already produced.
            rec.start(RECORDER_DATA_INTERVAL_MS);
            return true;
          } catch (startErr) {
            const parsed = parseError(startErr);
            const errorName =
              startErr instanceof DOMException || startErr instanceof Error
                ? startErr.name
                : null;
            const trackStates = stream
              .getAudioTracks()
              .map((track) => track.readyState)
              .join(",");
            if (isCycle) {
              logger.error("STT: Failed to restart chunk recorder", {
                error: parsed.message,
                errorName,
                mimeType: preferredMime ?? null,
                streamActive: stream.active,
                trackStates,
                sealedChunkCount: sealedChunksRef.current.length,
              });
              activeRecordingRef.current = false;
              recordingStoppedAtRef.current = Date.now();
              setIsRecording(false);
              setIsPaused(false);
              void processRecording();
            } else {
              const errorMsg =
                startErr instanceof DOMException || startErr instanceof Error
                  ? getMicrophoneErrorMessage(startErr.name, t, {
                      errorMessage: startErr.message,
                    })
                  : t("hooks.stt.failed-to-start");
              logger.error("STT: Failed to start recording", {
                error: parsed.message,
                errorName,
                mimeType: preferredMime ?? null,
                streamActive: stream.active,
                trackStates,
              });
              setError(errorMsg);
              onError?.(errorMsg, { errorName, alreadyLogged: true });
              cleanup();
            }
            return false;
          }
        };

        activeRecordingRef.current = true;
        recordingStoppedAtRef.current = null;
        recordingStartedAtRef.current = Date.now();
        inputPeakRmsRef.current = null;
        inputLevelSamplesRef.current = 0;
        if (!startChunkRecorder(false)) {
          activeRecordingRef.current = false;
          return;
        }
        setIsRecording(true);
        logger.debug("STT: Recording started");
        if (!audioContext || !analyser) {
          return;
        }
        // VAD loop using requestAnimationFrame - AnalyserNode stays connected to stream
        // across recorder restarts, so silence detection continues uninterrupted.
        const dataArray = new Float32Array(analyser.fftSize);
        const tick = (): void => {
          if (
            !activeRecordingRef.current ||
            audioContextRef.current !== audioContext
          ) {
            return;
          }

          if (
            audioContext.state !== "running" ||
            mediaRecorderRef.current?.state === "paused"
          ) {
            silenceStartRef.current = null;
            silenceRafRef.current = requestAnimationFrame(tick);
            return;
          }

          analyser.getFloatTimeDomainData(dataArray);
          let sum = 0;
          for (const s of dataArray) {
            sum += s * s;
          }
          const rms = Math.sqrt(sum / dataArray.length);
          const now = Date.now();
          const chunkAge = now - chunkStartTime.value;

          inputPeakRmsRef.current = Math.max(inputPeakRmsRef.current ?? 0, rms);
          inputLevelSamplesRef.current += 1;

          if (rms < SILENCE_THRESHOLD_RMS) {
            if (silenceStartRef.current === null) {
              silenceStartRef.current = now;
            }
            const silenceDuration = now - silenceStartRef.current;
            const shouldSeal =
              silenceDuration >= SILENCE_DURATION_MS &&
              chunkAge >= CHUNK_SEAL_THRESHOLD_MS;

            if (shouldSeal && mediaRecorderRef.current?.state === "recording") {
              logger.debug(
                "STT: Silence detected, cycling recorder for chunk",
                {
                  silenceDuration,
                  chunkAge,
                },
              );
              // Stop current recorder - onstop will seal chunk and start a new recorder
              mediaRecorderRef.current.stop();
            }
          } else {
            silenceStartRef.current = null;
          }

          silenceRafRef.current = requestAnimationFrame(tick);
        };

        silenceRafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        if (microphoneStartRef.current !== attempt) {
          return;
        }
        const errorMsg =
          err instanceof DOMException || err instanceof Error
            ? getMicrophoneErrorMessage(err.name, t, {
                errorMessage: err.message,
              })
            : t("hooks.stt.failed-to-start");
        const errorName =
          err instanceof DOMException || err instanceof Error ? err.name : null;
        logger.error("STT: Failed to start recording", {
          error: parseError(err).message,
          errorName,
        });
        setError(errorMsg);
        onError?.(errorMsg, { errorName, alreadyLogged: true });
        cleanup();
      } finally {
        if (microphoneStartRef.current === attempt) {
          microphoneStartRef.current = null;
        }
      }
    },
    [logger, t, onError, cleanup, processRecording, sealCurrentChunk],
  );

  const stopRecording = useCallback((): void => {
    logger.debug("STT: Stop recording called");
    if (mediaRecorderRef.current && isRecording) {
      // Signal final stop before calling stop() so onstop routes to processRecording
      activeRecordingRef.current = false;
      recordingStoppedAtRef.current = Date.now();
      if (mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      setIsProcessing(true);
      setIsRecording(false);
      setIsPaused(false);
    }
  }, [isRecording, logger]);

  /**
   * Stop recording and return raw audio blob without transcribing
   * Used for direct audio submission to ai-stream
   */
  const stopRecordingAndGetBlob =
    useCallback(async (): Promise<DirectRecordingResult | null> => {
      logger.debug("STT: Stop recording and get blob called");

      if (stoppingForBlobRef.current) {
        return null;
      }

      const mediaRecorder = mediaRecorderRef.current;
      if (!mediaRecorder || !isRecording || !activeRecordingRef.current) {
        logger.warn("STT: Cannot get blob - not recording");
        return null;
      }

      return new Promise((resolve) => {
        // Stop VAD silence cycling and block re-entrant stop calls until onstop finishes.
        activeRecordingRef.current = false;
        stoppingForBlobRef.current = true;

        // The recorder can already be inactive while its final data and stop
        // events are queued. Take over the pending stop so a direct send
        // does not drop the recorded bytes or fall through to transcription.
        mediaRecorder.onstop = null;
        const finishBlob = (): void => {
          if (mediaRecorderRef.current !== mediaRecorder) {
            resolve({ status: "cancelled" });
            return;
          }
          logger.debug("STT: Recording stopped for blob extraction", {
            chunksCount: audioChunksRef.current.length,
          });

          // Create audio blob from chunks
          const mimeType = mediaRecorder.mimeType || "audio/webm";
          const audioBlob = new Blob(audioChunksRef.current, {
            type: mimeType,
          });

          // Create File object with correct extension for the actual container
          const blobExt = mimeType.includes("ogg")
            ? "ogg"
            : mimeType.includes("mp4") || mimeType.includes("mpeg")
              ? "mp4"
              : "webm";
          const audioFile = new File([audioBlob], `recording.${blobExt}`, {
            type: mimeType,
          });

          logger.debug("STT: Audio file created", {
            size: audioFile.size,
            type: audioFile.type,
          });

          const shortRecordingEvidence = readShortRecordingEvidence();
          const recorderChunkCount = audioChunksRef.current.length;
          cleanup();

          setIsRecording(false);
          setIsPaused(false);

          resolve(
            finishDirectRecording(
              audioFile,
              () => {
                const message = reportShortRecording(shortRecordingEvidence, {
                  operation: "stopRecordingAndGetBlob",
                  chunkCount: 1,
                  totalBytes: audioFile.size,
                  mimeType,
                  refusalDetail: {
                    recorderChunkCount,
                    recorderBytes: audioFile.size,
                  },
                });
                setError(message);
                onError?.(message, { errorName: null, alreadyLogged: true });
              },
              shortRecordingEvidence.recordingDurationMs,
              isMutedThroughout(shortRecordingEvidence),
            ),
          );
        };

        // Keep the listener even if cancelRecording replaces onstop so the
        // waiting caller still settles after cancellation.
        mediaRecorder.addEventListener("stop", finishBlob, { once: true });
        recordingStoppedAtRef.current = Date.now();
        if (mediaRecorder.state !== "inactive") {
          mediaRecorder.stop();
        }
      });
    }, [
      isRecording,
      logger,
      onError,
      cleanup,
      readShortRecordingEvidence,
      reportShortRecording,
    ]);

  const pauseRecording = useCallback((): void => {
    logger.debug("STT: Pause recording called");
    if (mediaRecorderRef.current && isRecording && !isPaused) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }
  }, [isRecording, isPaused, logger]);

  const resumeRecording = useCallback((): void => {
    logger.debug("STT: Resume recording called");
    if (mediaRecorderRef.current && isRecording && isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }
  }, [isRecording, isPaused, logger]);

  const togglePause = useCallback((): void => {
    if (isPaused) {
      resumeRecording();
    } else {
      pauseRecording();
    }
  }, [isPaused, pauseRecording, resumeRecording]);

  /**
   * Cancel recording and discard all audio data (including any saved retry file)
   * Does not trigger transcription or any processing
   */
  const cancelRecording = useCallback((): void => {
    logger.debug("STT: Cancel recording called");

    // Override onstop to prevent processing
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.onstop = (): void => {
        logger.debug("STT: Recording cancelled - discarding audio");
      };
    }

    // Discard saved audio too
    savedAudioFilesRef.current = null;
    setHasSavedAudio(false);

    // Clean up everything
    cleanup();
    setIsRecording(false);
    setIsPaused(false);
    setError(null);
  }, [cleanup, logger]);

  const toggleRecording = useCallback(async (): Promise<void> => {
    if (isRecording) {
      stopRecording();
    } else {
      await startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  return {
    isRecording,
    isPaused,
    isProcessing,
    startRecording,
    stopRecording,
    stopRecordingAndGetBlob,
    cancelRecording,
    pauseRecording,
    resumeRecording,
    toggleRecording,
    togglePause,
    error: typeof error === "string" ? error : (error?.needsCredits ?? null),
    creditRecovery:
      error !== null && typeof error !== "string"
        ? user.isPublic
          ? "guest"
          : "member"
        : undefined,
    creditAllowance:
      error !== null && typeof error !== "string" ? error.allowance : undefined,
    transcript,
    analyser: activeAnalyser,
    clearError,
    hasSavedAudio,
    retryTranscription,
    downloadSavedAudio,
  };
}
