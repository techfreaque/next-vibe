import { MIN_STT_AUDIO_DURATION_MS } from "./audio-container";

/** A short recording can contain container headers without any usable audio. */
export const MIN_STT_AUDIO_BYTES = 1024;

export function isBelowMinimumRecordingDuration(
  recordingDurationMs: number | null,
): boolean {
  return (
    recordingDurationMs !== null &&
    recordingDurationMs >= 0 &&
    recordingDurationMs < MIN_STT_AUDIO_DURATION_MS
  );
}

export function preferredRecordingMimeType(
  isSupported: (mimeType: string) => boolean,
): string {
  // Prefer the Opus containers used by Firefox and Chromium. Safari falls
  // back to MP4 when its recorder cannot encode either of those containers.
  return (
    [
      "audio/ogg;codecs=opus",
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
    ].find(isSupported) ?? ""
  );
}

export function sealRecordedChunk(
  chunks: readonly Blob[],
  mimeType: string,
  index: number,
): File | null {
  if (chunks.length === 0) {
    return null;
  }
  const effectiveMime = mimeType || "audio/webm";
  const blob = new Blob([...chunks], { type: effectiveMime });
  // Match the server upload threshold: a low-bitrate mobile Opus recording can
  // carry several seconds of real speech in 1-5 KB (prod gwR2Cs0G: 4 s in 1,745 B).
  if (blob.size < MIN_STT_AUDIO_BYTES) {
    return null;
  }
  const ext = effectiveMime.includes("ogg")
    ? "ogg"
    : effectiveMime.includes("mp4") || effectiveMime.includes("mpeg")
      ? "mp4"
      : "webm";
  return new File([blob], `chunk-${index}.${ext}`, { type: effectiveMime });
}

export type DirectRecordingResult =
  | { status: "ready"; file: File }
  | { status: "cancelled" }
  | { status: "too-short" };

export function finishDirectRecording(
  file: File,
  reportTooShort: () => void,
  recordingDurationMs: number | null = null,
  mutedThroughout = false,
): DirectRecordingResult {
  if (
    mutedThroughout ||
    file.size < MIN_STT_AUDIO_BYTES ||
    isBelowMinimumRecordingDuration(recordingDurationMs)
  ) {
    reportTooShort();
    return { status: "too-short" };
  }
  return { status: "ready", file };
}

/**
 * A live, unmuted microphone encodes well over {@link MIN_STT_AUDIO_BYTES}
 * per second with every recorder format we request (Opus at 24 kbps or more,
 * AAC in mp4), so only a press shorter than this can end below the minimum
 * without a device fault: the user tapped the mic button instead of holding it.
 */
export const STT_TAP_MAX_MS = 1000;

/** What the recorder knew when a recording came out too short to transcribe. */
export interface ShortRecordingEvidence {
  /** Wall-clock time from the recorder start to the stop, null if unknown. */
  recordingDurationMs: number | null;
  /** `MediaStreamTrack.readyState` of the microphone track at the stop. */
  trackReadyState: string | null;
  /** `MediaStreamTrack.muted` of the microphone track at the stop. */
  trackMuted: boolean | null;
  /**
   * Loudest RMS the running analyser read from the microphone during the
   * recording, null when no level was read (no running AudioContext).
   */
  inputPeakRms?: number | null;
  /** How many analyser frames that peak was taken from. */
  inputLevelSamples?: number;
  /** The browser or OS ended the microphone track by itself. */
  trackEnded?: MicrophoneTrackEnd | null;
}

/** When the platform took the microphone away, and whether the page showed. */
export type MicrophoneTrackEnd = {
  afterMs: number;
  pageVisibility: DocumentVisibilityState | null;
};

/**
 * A real microphone always carries a noise floor (well above 1e-4 RMS, even
 * behind browser noise suppression). A track that reads below this on every
 * frame delivers digital silence: the OS blocks the browser's microphone
 * access, a hardware mute switch is on, or the selected input is a dead
 * virtual device. Prod gwR2Cs0GAtbNXQsg (2026-12-18, Chrome 154 Windows):
 * a 2.3 s press, live and unmuted track, 739 bytes of Opus (3 recorder chunks),
 * the size the encoder writes for pure zeros.
 */
export const STT_DIGITAL_SILENCE_RMS = 1e-6;
/** Analyser frames needed before an all-zero input counts as proof. */
export const STT_SILENT_INPUT_MIN_SAMPLES = 10;

/**
 * "tap": the press was shorter than {@link STT_TAP_MAX_MS} on a live, unmuted
 * track, so the empty file is the user's tap and the "too short" notice is
 * the complete answer. "silent-input": a live, unmuted track whose every
 * analyser frame read digital silence, so the device (OS privacy block,
 * mute switch, dead input) sent zeros and the user is told to check exactly
 * that. "muted-input": the browser itself reports the live track as muted and
 * no frame carried signal; the user is told the same, and it stays a warning.
 * "no-audio": anything else (a longer press with some signal, an ended track,
 * a missing start time or level); it stays a warning with this evidence.
 */
export function classifyShortRecording(
  evidence: ShortRecordingEvidence,
): "tap" | "silent-input" | "muted-input" | "no-audio" {
  if (
    evidence.trackReadyState === "live" &&
    evidence.trackMuted === true &&
    (evidence.inputPeakRms ?? 0) < STT_DIGITAL_SILENCE_RMS
  ) {
    return "muted-input";
  }
  const liveUnmuted =
    evidence.trackReadyState === "live" && evidence.trackMuted === false;
  if (
    liveUnmuted &&
    evidence.recordingDurationMs !== null &&
    evidence.recordingDurationMs >= 0 &&
    evidence.recordingDurationMs < STT_TAP_MAX_MS
  ) {
    return "tap";
  }
  if (
    liveUnmuted &&
    typeof evidence.inputPeakRms === "number" &&
    evidence.inputPeakRms < STT_DIGITAL_SILENCE_RMS &&
    (evidence.inputLevelSamples ?? 0) >= STT_SILENT_INPUT_MIN_SAMPLES
  ) {
    return "silent-input";
  }
  return "no-audio";
}

/**
 * True when the browser reports the track muted and enough analyser frames all
 * read digital silence: such a recording is never uploaded at any length, since
 * a provider bills it and may invent words for it. Without a level reading the
 * mute can have started just before the stop, so the audio is kept.
 */
export function isMutedThroughout(evidence: ShortRecordingEvidence): boolean {
  return (
    classifyShortRecording(evidence) === "muted-input" &&
    typeof evidence.inputPeakRms === "number" &&
    (evidence.inputLevelSamples ?? 0) >= STT_SILENT_INPUT_MIN_SAMPLES
  );
}

/** The parts of an AudioContext the tap start needs (tests pass a fake). */
export interface TapAudioContext {
  readonly state: string;
  resume: () => Promise<void>;
  close: () => Promise<void>;
}

/**
 * Creates and resumes the silence-detection context inside the tap, before
 * the tap's first await (getUserMedia): neither call awaits, so the user
 * activation stays intact for the permission prompt. iOS Safari refuses to
 * start a context created after that await: resume() rejects with "Failed to
 * start the audio device" and silence detection stays off (prod
 * V4tX2-ccM6sa4u_a 12-13, x_Q-dh7TnfqbtnfK 12-19, iPhone iOS 18.7).
 * A browser without Web Audio still records, only without a level
 * (iVKcdoTh7IAVB9lE 12-30, iPhone Safari 26.6).
 */
export function startTapAudioContext<T extends TapAudioContext>(
  create: () => T | null,
): { context: T | null; resumed: Promise<Error | null>; close: () => void } {
  const context = create();
  const resumed: Promise<Error | null> =
    context?.state === "suspended"
      ? context.resume().then(
          (): null => null,
          (err: Error): Error => err,
        )
      : Promise.resolve(null);
  return {
    context,
    resumed,
    close: (): void => {
      void context?.close().catch(() => undefined);
    },
  };
}
