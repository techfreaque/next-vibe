/**
 * Call Mic Engine
 *
 * One microphone stream that stays open for the whole call (no getUserMedia
 * round trip per turn), with:
 * - voice activity detection on the raw audio frames (adaptive noise floor),
 * - a recorder that is always running, so the start of a sentence is never
 *   clipped: it restarts itself during silence to keep uploads small and is
 *   cut into one file per utterance,
 * - a raised onset threshold while the AI speaks, so its own (echo-cancelled)
 *   voice does not count as an interruption.
 *
 * Push-to-talk and hands-free share the engine; only who decides where an
 * utterance starts and ends differs (press/release vs VAD).
 *
 * Detection measures sampled frames, so a busy browser cannot mistake a
 * delayed callback for a pause in speech. The session releases capture when
 * the document is hidden.
 */

"use client";

import type { EndpointLogger } from "next-vibe/logger/types";
import { requestMicrophoneStream } from "next-vibe/ui/lib/media";

export type CallListenMode = "vad" | "ptt";

export interface CallUtterance {
  file: File;
  /** Recorded duration in ms. */
  durationMs: number;
}

export interface CallMicEvents {
  /** VAD found the start of speech (hands-free only). */
  onSpeechStart: (onsetAt: number) => void;
  /** A finished utterance, ready to send. */
  onUtterance: (utterance: CallUtterance) => void;
  /** An utterance was dropped (too short / empty). */
  onDiscard: (reason: "too-short" | "empty") => void;
  /** False keeps a finished sentence open, so words spoken meanwhile join it. */
  isReadyToSend?: () => boolean;
  /** The mic stopped on its own (device unplugged, permission revoked). */
  onEnded: (errorName: string) => void;
}

export type CallMicStartResult =
  | { ok: true }
  | { ok: false; errorName: string; errorMessage: string | null };

// ── Tuning ───────────────────────────────────────────────────────────────────

/** Floor for the onset threshold (RMS of a normalized frame). */
const MIN_ON_THRESHOLD = 0.012;
/** While the AI speaks: residual echo is louder than room noise. */
const MIN_ON_THRESHOLD_AI_SPEAKING = 0.03;
const ON_FACTOR = 3;
const ON_FACTOR_AI_SPEAKING = 4.5;
/** Hysteresis: speech continues until the level falls below this share. */
const OFF_RATIO = 0.6;
/** Voiced time needed before an onset counts. */
const ONSET_MS = 120;
const ONSET_MS_AI_SPEAKING = 220;
/** A pause between two syllables ("Wait, stop!") takes back only this share. */
const ONSET_PAUSE_SHARE = 0.4;
/** Silence after speech that ends the utterance. */
export const END_OF_SPEECH_HANGOVER_MS = 700;
/** Utterances with less voiced time are dropped (cough, click, breath). */
const MIN_VOICED_MS = 300;
const MIN_PTT_VOICED_MS = 80;
/** Server STT rejects smaller files as empty container headers. */
const MIN_AUDIO_BYTES = 1024;
/** Hard cap per utterance. */
const MAX_UTTERANCE_MS = 180_000;
/** Restart the idle recorder after this long without speech. */
const RECORDER_ROLL_MS = 4000;
/**
 * Speech always has gaps, a fan or an engine has none: the quietest moment of
 * this long is room noise, however loud it is.
 */
const NOISE_WINDOW_MS = 2500;
const NOISE_FLOOR_MIN = 0.002;
const NOISE_FLOOR_MAX = 0.05;
const FRAME_SIZE = 1024;
const SPEECH_BITRATE = 32_000;

function now(): number {
  return performance.now();
}

function pickMimeType(): string {
  if (
    typeof MediaRecorder === "undefined" ||
    typeof MediaRecorder.isTypeSupported !== "function"
  ) {
    return "";
  }
  // Same order as the STT hook: opus where available, mp4/AAC on Safari.
  const candidates = [
    "audio/ogg;codecs=opus",
    "audio/webm;codecs=opus",
    "audio/mp4",
    "audio/webm",
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
}

function extensionFor(mimeType: string): string {
  if (mimeType.includes("ogg")) {
    return "ogg";
  }
  if (mimeType.includes("mp4") || mimeType.includes("mpeg")) {
    return "mp4";
  }
  return "webm";
}

export class CallMicEngine {
  private readonly logger: EndpointLogger;
  private readonly events: CallMicEvents;

  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private sink: GainNode | null = null;

  private recorder: MediaRecorder | null = null;
  private recorderChunks: Blob[] = [];
  private recorderStartedAt = 0;
  private readonly mimeType = pickMimeType();
  /** Invalidate asynchronous recorder stops on mute, mode change and teardown. */
  private recordingEpoch = 0;

  private mode: CallListenMode = "vad";
  private aiSpeaking = false;
  private muted = false;
  private pressed = false;

  private noiseFloor = 0.006;
  private windowMs = 0;
  private windowQuietest = Infinity;
  /** Loudest frame of the current utterance. */
  private peak = 0;
  private level = 0;
  private speechActive = false;
  private voicedRunMs = 0;
  private voicedTotalMs = 0;
  private candidateOnsetAt: number | null = null;
  private silentMs = 0;
  private utteranceStartAt = 0;

  constructor(logger: EndpointLogger, events: CallMicEvents) {
    this.logger = logger;
    this.events = events;
  }

  /**
   * Open the mic. Call from inside the tap handler that starts the call:
   * getUserMedia must be the first await (iOS ties the prompt and the
   * AudioContext to the gesture).
   */
  async start(mode: CallListenMode): Promise<CallMicStartResult> {
    if (this.stream) {
      this.setMode(mode);
      return { ok: true };
    }
    if (
      typeof AudioContext === "undefined" ||
      typeof MediaRecorder === "undefined"
    ) {
      return { ok: false, errorName: "NotSupportedError", errorMessage: null };
    }

    this.mode = mode;
    this.muted = false;
    this.noiseFloor = 0.006;
    const epoch = this.recordingEpoch;
    try {
      // Both resume and the microphone request must start in the tap gesture.
      const context = new AudioContext();
      this.context = context;
      const resumed =
        context.state === "running"
          ? Promise.resolve(true)
          : context.resume().then(
              () => true,
              () => false,
            );
      const result = await requestMicrophoneStream({ voiceCall: true });
      if (epoch !== this.recordingEpoch) {
        result.stream?.getTracks().forEach((track) => track.stop());
        return { ok: false, errorName: "AbortError", errorMessage: null };
      }
      if (!result.stream) {
        this.stop();
        return {
          ok: false,
          errorName: result.errorName ?? "NotReadableError",
          errorMessage: result.errorMessage,
        };
      }

      const stream = result.stream;
      this.stream = stream;
      // Some browsers leave resume() pending after device/OS interruption.
      let timeout: ReturnType<typeof setTimeout> | undefined;
      const running = await Promise.race([
        resumed,
        new Promise<boolean>((resolve) => {
          timeout = setTimeout(() => resolve(false), 4000);
        }),
      ]);
      clearTimeout(timeout);
      if (epoch !== this.recordingEpoch) {
        return { ok: false, errorName: "AbortError", errorMessage: null };
      }
      if (
        !running ||
        context.state !== "running" ||
        !stream.getAudioTracks().some((track) => track.readyState === "live")
      ) {
        this.stop();
        return { ok: false, errorName: "NotReadableError", errorMessage: null };
      }
      stream.getAudioTracks().forEach((track) => {
        track.addEventListener("ended", this.handleTrackEnded);
        track.addEventListener("mute", this.handleTrackEnded);
      });
      context.addEventListener("statechange", this.handleContextState);

      this.source = context.createMediaStreamSource(stream);
      this.processor = context.createScriptProcessor(FRAME_SIZE, 1, 1);
      this.processor.addEventListener("audioprocess", this.handleFrame);
      this.sink = context.createGain();
      this.sink.gain.value = 0;
      this.source.connect(this.processor);
      this.processor.connect(this.sink);
      this.sink.connect(context.destination);
      this.startRecorder();
      if (!this.stream) {
        return { ok: false, errorName: "NotReadableError", errorMessage: null };
      }
      return { ok: true };
    } catch (error) {
      if (epoch === this.recordingEpoch) {
        this.stop();
      }
      return {
        ok: false,
        errorName: error instanceof Error ? error.name : "NotReadableError",
        errorMessage: error instanceof Error ? error.message : null,
      };
    }
  }

  get isOpen(): boolean {
    return this.stream !== null;
  }

  get isPressed(): boolean {
    return this.pressed;
  }

  /** The live stream, for visualizers. */
  get mediaStream(): MediaStream | null {
    return this.stream;
  }

  /** Smoothed input level 0..1 for meters. */
  getLevel(): number {
    return this.level;
  }

  setMode(mode: CallListenMode): void {
    if (this.mode === mode) {
      return;
    }
    this.mode = mode;
    this.cancelUtterance();
  }

  /** Raise the onset threshold while TTS plays (echo guard). */
  setAiSpeaking(speaking: boolean): void {
    this.aiSpeaking = speaking;
  }

  setMuted(muted: boolean): void {
    if (this.muted === muted) {
      return;
    }
    this.muted = muted;
    this.stream?.getAudioTracks().forEach((track) => {
      track.enabled = !muted;
    });
    this.cancelUtterance();
    this.level = 0;
  }

  get isMuted(): boolean {
    return this.muted;
  }

  /** Push-to-talk: start an utterance now. */
  pressStart(): void {
    if (!this.stream || this.muted || this.pressed || this.mode !== "ptt") {
      return;
    }
    this.recordingEpoch++;
    this.pressed = true;
    this.voicedTotalMs = 0;
    this.utteranceStartAt = now();
    // Drop the silence recorded before the press.
    this.restartRecorder();
  }

  /** Push-to-talk: finish the utterance and emit it. */
  pressEnd(): void {
    if (!this.pressed) {
      return;
    }
    this.pressed = false;
    const releasedAt = now();
    // Drop accidental taps and silent holds before the STT upload.
    if (
      releasedAt - this.utteranceStartAt < MIN_VOICED_MS ||
      this.voicedTotalMs < MIN_PTT_VOICED_MS
    ) {
      this.events.onDiscard("too-short");
      this.restartRecorder();
      return;
    }
    this.sealUtterance(releasedAt);
  }

  /** Drop whatever is being recorded right now. */
  cancelUtterance(): void {
    this.recordingEpoch++;
    this.pressed = false;
    this.resetDetection();
    this.restartRecorder();
  }

  stop(): void {
    this.recordingEpoch++;
    this.pressed = false;
    this.resetDetection();
    if (this.recorder) {
      const recorder = this.recorder;
      this.recorder = null;
      recorder.ondataavailable = null;
      recorder.onstop = null;
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    }
    this.processor?.removeEventListener("audioprocess", this.handleFrame);
    this.processor?.disconnect();
    this.source?.disconnect();
    this.sink?.disconnect();
    this.processor = null;
    this.source = null;
    this.sink = null;
    this.context?.removeEventListener("statechange", this.handleContextState);
    void this.context?.close().catch((): void => undefined);
    this.context = null;
    this.stream?.getTracks().forEach((track) => {
      track.removeEventListener("ended", this.handleTrackEnded);
      track.removeEventListener("mute", this.handleTrackEnded);
      track.stop();
    });
    this.stream = null;
    this.level = 0;
  }

  // ── Internals ─────────────────────────────────────────────────────────────

  private readonly handleTrackEnded = (event: Event): void => {
    if (event.type === "mute" && this.muted) {
      return;
    }
    this.logger.warn("[CallMic] Microphone track ended");
    this.stop();
    this.events.onEnded("TrackEnded");
  };

  private readonly handleContextState = (): void => {
    if (this.context && this.context.state !== "running") {
      this.stop();
      this.events.onEnded("BackgroundPause");
    }
  };

  private resetDetection(): void {
    this.speechActive = false;
    this.silentMs = 0;
    this.voicedRunMs = 0;
    this.voicedTotalMs = 0;
    this.candidateOnsetAt = null;
    this.peak = 0;
  }

  /** Raise the floor to noise that never pauses. */
  private trackSteadyNoise(rms: number, frameMs: number): void {
    this.windowMs += frameMs;
    this.windowQuietest = Math.min(this.windowQuietest, rms);
    if (this.windowMs < NOISE_WINDOW_MS) {
      return;
    }
    if (this.windowQuietest > this.noiseFloor) {
      this.noiseFloor = Math.min(NOISE_FLOOR_MAX, this.windowQuietest);
    }
    this.windowMs = 0;
    this.windowQuietest = Infinity;
  }

  private startRecorder(): void {
    if (!this.stream || this.muted || (this.mode === "ptt" && !this.pressed)) {
      return;
    }
    // The lower bitrate reduces the upload between speech and reply.
    try {
      const recorder = new MediaRecorder(this.stream, {
        ...(this.mimeType ? { mimeType: this.mimeType } : {}),
        audioBitsPerSecond: SPEECH_BITRATE,
      });
      const chunks: Blob[] = [];
      this.recorderChunks = chunks;
      recorder.ondataavailable = (event): void => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      recorder.addEventListener("error", (): void => {
        if (this.recorder === recorder) {
          this.logger.warn("[CallMic] MediaRecorder error", {
            mimeType: recorder.mimeType,
          });
          this.stop();
          this.events.onEnded("NotReadableError");
        }
      });
      recorder.start();
      this.recorder = recorder;
      this.recorderStartedAt = now();
    } catch (error) {
      this.logger.warn("[CallMic] Could not start recorder", {
        errorName: error instanceof Error ? error.name : "NotReadableError",
      });
      this.stop();
      this.events.onEnded("NotReadableError");
    }
  }

  /** Throw away the running recording and start a fresh one. */
  private restartRecorder(): void {
    const old = this.recorder;
    this.recorder = null;
    if (old) {
      old.ondataavailable = null;
      old.onstop = null;
      if (old.state !== "inactive") {
        old.stop();
      }
    }
    if (!this.muted) {
      this.startRecorder();
    }
  }

  /** Close the running recording as one utterance file and keep listening. */
  private sealUtterance(endedAt: number): void {
    const recorder = this.recorder;
    if (!recorder) {
      return;
    }
    const chunks = this.recorderChunks;
    const startedAt = this.recorderStartedAt;
    const mimeType = recorder.mimeType || this.mimeType || "audio/webm";
    const epoch = this.recordingEpoch;
    recorder.onstop = (): void => {
      if (this.recordingEpoch !== epoch || !this.stream) {
        return;
      }
      const blob = new Blob(chunks, { type: mimeType });
      if (blob.size < MIN_AUDIO_BYTES) {
        this.events.onDiscard("empty");
        return;
      }
      const file = new File(
        [blob],
        `call-${Date.now()}.${extensionFor(mimeType)}`,
        { type: mimeType },
      );
      this.events.onUtterance({
        file,
        durationMs: Math.round(endedAt - startedAt),
      });
    };
    if (recorder.state !== "inactive") {
      recorder.stop();
    }
    // Next utterance records into a fresh file right away.
    this.recorder = null;
    this.startRecorder();
  }

  private readonly handleFrame = (event: AudioProcessingEvent): void => {
    const input = event.inputBuffer.getChannelData(0);
    let sum = 0;
    for (const sample of input) {
      sum += sample * sample;
    }
    const rms = Math.sqrt(sum / input.length);
    const frameMs = (input.length / event.inputBuffer.sampleRate) * 1000;
    const at = now();

    // Meter: fast attack, slow release, scaled so speech sits around 0.5-1.
    const target = Math.min(1, rms * 12);
    this.level = target > this.level ? target : this.level * 0.85;

    if (this.muted) {
      return;
    }

    this.trackSteadyNoise(rms, frameMs);
    this.peak = Math.max(this.peak, rms);
    const aiSpeaking = this.aiSpeaking;
    const onThreshold = Math.max(
      aiSpeaking ? MIN_ON_THRESHOLD_AI_SPEAKING : MIN_ON_THRESHOLD,
      this.noiseFloor * (aiSpeaking ? ON_FACTOR_AI_SPEAKING : ON_FACTOR),
    );
    const voiced = this.speechActive
      ? rms >= onThreshold * OFF_RATIO
      : rms >= onThreshold;

    if (!voiced && !this.speechActive) {
      // Track the room noise only while nobody talks.
      this.noiseFloor = Math.min(
        NOISE_FLOOR_MAX,
        Math.max(NOISE_FLOOR_MIN, this.noiseFloor * 0.97 + rms * 0.03),
      );
    }

    if (this.mode === "ptt") {
      if (this.pressed) {
        if (voiced) {
          this.voicedTotalMs += frameMs;
        }
        if (at - this.utteranceStartAt >= MAX_UTTERANCE_MS) {
          this.pressEnd();
        }
      }
      return;
    }

    // ── Hands-free ──
    if (!this.speechActive) {
      if (voiced) {
        if (this.candidateOnsetAt === null) {
          this.candidateOnsetAt = at - frameMs;
        }
        this.voicedRunMs += frameMs;
        const needed = aiSpeaking ? ONSET_MS_AI_SPEAKING : ONSET_MS;
        if (this.voicedRunMs >= needed) {
          this.recordingEpoch++;
          this.speechActive = true;
          this.voicedTotalMs = this.voicedRunMs;
          this.utteranceStartAt = this.candidateOnsetAt;
          this.events.onSpeechStart(this.candidateOnsetAt);
        }
      } else {
        this.voicedRunMs = Math.max(
          0,
          this.voicedRunMs - frameMs * ONSET_PAUSE_SHARE,
        );
        if (this.voicedRunMs === 0) {
          this.peak = 0;
          this.candidateOnsetAt = null;
        }
        this.rollIdleRecorder(at);
      }
      return;
    }

    if (voiced) {
      this.voicedTotalMs += frameMs;
      this.silentMs = 0;
    } else {
      this.silentMs += frameMs;
    }
    const tooLong = at - this.utteranceStartAt >= MAX_UTTERANCE_MS;
    const finished =
      this.silentMs >= END_OF_SPEECH_HANGOVER_MS &&
      (this.events.isReadyToSend?.() ?? true);
    if (finished || tooLong) {
      const voicedTotal = this.voicedTotalMs;
      const onlyNoise = this.peak < this.noiseFloor * ON_FACTOR;
      this.resetDetection();
      if (voicedTotal < MIN_VOICED_MS || onlyNoise) {
        this.events.onDiscard("too-short");
        this.restartRecorder();
        return;
      }
      this.sealUtterance(at);
    }
  };

  /** Keep the idle recording short: leading silence only costs upload time. */
  private rollIdleRecorder(at: number): void {
    if (
      this.candidateOnsetAt === null &&
      at - this.recorderStartedAt >= RECORDER_ROLL_MS
    ) {
      this.restartRecorder();
    }
  }
}
