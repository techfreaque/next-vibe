/**
 * The live call: the state machine behind the call bar.
 *
 * It lives outside React on purpose. A hot reload or a remounted composer
 * re-runs effects, and a call that belongs to an effect hangs up on its own.
 * The composer only attaches to it (use-composer-call.ts).
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";
import { keepConnectionInBackground } from "next-vibe/realtime/client/client";
import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { isOnline, keepScreenAwake } from "next-vibe/ui/lib/media";

import { stopAllReadAloud } from "../../../../media/text-to-speech/tts-store";
import { getAudioQueue } from "../audio-queue";
import {
  attachCallSpeech,
  beginCallCaptions,
  beginCallSpeech,
  discardCallSpeech,
  endCallCaptions,
  getCallCaptions,
  interruptCallReply,
  isDroppedCallSpeech,
  subscribeCallCaptions,
} from "./captions";
import { startLocalTranscript } from "./local-transcript";
import {
  type CallListenMode,
  CallMicEngine,
  type CallUtterance,
} from "./mic-engine";

/**
 * - off: no call
 * - starting: waiting for the microphone
 * - listening: microphone open, nobody talks
 * - hearing: the user talks
 * - sending: upload and transcription
 * - thinking: waiting for the reply, also while a tool runs
 * - speaking: the reply plays
 * - reconnecting: internet or microphone gone, the call comes back by itself
 * - error: the call cannot go on without the user
 */
export type CallPhase =
  | "off"
  | "starting"
  | "listening"
  | "hearing"
  | "sending"
  | "thinking"
  | "speaking"
  | "reconnecting"
  | "error";

/** Something went wrong with one turn. The call goes on. */
export type CallNotice = "unclear" | "send" | "reply";

export type CallSendResult =
  | { outcome: "sent" }
  /** The chat shows a dialog or card for it (consent, credits): hang up. */
  | { outcome: "handled-in-chat" }
  /** Worth another try: network, provider trouble. */
  | { outcome: "retry" }
  /** The same answer would come again. The user reads why. */
  | { outcome: "refused"; message: string | null };

/** What the call needs from the composer it runs in. */
export interface CallHost {
  locale: CountryLanguage;
  logger: EndpointLogger;
  submitAudio: (file: File) => Promise<CallSendResult>;
  /** Cancel the running reply on the server. */
  stopReply: () => void;
  /** False while the cancelled reply still winds down. */
  isReadyToSend: () => boolean;
}

export interface CallState {
  connection: "off" | "connecting" | "live" | "lost";
  offline: boolean;
  mode: CallListenMode;
  muted: boolean;
  /** A push-to-talk press is held. */
  pressed: boolean;
  hearing: boolean;
  sending: boolean;
  awaitingReply: boolean;
  generating: boolean;
  speaking: boolean;
  interrupted: boolean;
  /** Browser error name or one of ours (NetworkError, SendFailed, ...). */
  errorName: string | null;
  /** What the server said about it, in the user's language. */
  errorMessage: string | null;
  notice: CallNotice | null;
  startedAt: number | null;
  /** Recordings dropped as too short. */
  discardedCount: number;
}

export interface CallSession extends Omit<
  CallState,
  "connection" | "offline" | "generating" | "speaking" | "hearing"
> {
  phase: CallPhase;
  active: boolean;
  setMode: (mode: CallListenMode) => void;
  toggleMute: () => void;
  pressStart: () => void;
  pressEnd: () => void;
  pressCancel: () => void;
  /** Stop the reply now (button). */
  interrupt: () => void;
  /** Mic level 0..1. Read it in a timer, never during render. */
  getLevel: () => number;
}

const IDLE: CallState = {
  connection: "off",
  offline: false,
  mode: "vad",
  muted: false,
  pressed: false,
  hearing: false,
  sending: false,
  awaitingReply: false,
  generating: false,
  speaking: false,
  interrupted: false,
  errorName: null,
  errorMessage: null,
  notice: null,
  startedAt: null,
  discardedCount: 0,
};

const INTERRUPTED_FLASH_MS = 900;
/** The next sentence of a reply can arrive a moment after the last one ends. */
const SENTENCE_GAP_MS = 400;
/** The text of a reply can finish before its first sound arrives. */
const FIRST_SOUND_WAIT_MS = 2500;
/** The message was accepted, but no reply ever started. */
const NO_REPLY_MS = 90_000;
/** Without internet for this long the microphone is released. */
const OFFLINE_LIMIT_MS = 60_000;
/** A microphone that dies again this fast is not coming back by itself. */
const REOPEN_SETTLE_MS = 3000;
/** Longer than a hot reload or a remount, shorter than anyone notices. */
const DETACH_GRACE_MS = 3000;
const SEND_ATTEMPTS = 2;
/** Shorter clips are coughs and echoes: nothing the user waits for. */
const CLEAR_SPEECH_MS = 2000;

export function callPhase(state: CallState): CallPhase {
  if (state.connection === "off") {
    return state.errorName ? "error" : "off";
  }
  if (state.connection === "connecting") {
    return "starting";
  }
  if (state.connection === "lost" || state.offline) {
    return "reconnecting";
  }
  if (state.hearing) {
    return "hearing";
  }
  if (state.sending) {
    return "sending";
  }
  if (state.speaking) {
    return "speaking";
  }
  if (state.awaitingReply || state.generating) {
    return "thinking";
  }
  return "listening";
}

type Timer = ReturnType<typeof setTimeout> | undefined;

export class LiveCall {
  private state = IDLE;
  private readonly listeners = new Set<() => void>();
  private host: CallHost | null = null;
  private engine: CallMicEngine | null = null;
  private stopTranscript: (() => void) | null = null;
  private releaseScreen: (() => void) | null = null;
  private releaseConnection: (() => void) | null = null;
  private stopWatching: (() => void) | null = null;
  /** Bumped whenever an answer to an older turn must be ignored. */
  private turn = 0;
  private sawReply = false;
  private heardVoice = false;
  private failedSends = 0;
  private openedAt = 0;
  /** Recorded without internet. Sent when it is back. */
  private waiting: CallUtterance | null = null;
  /** What the composer reports right now, before gaps are smoothed. */
  private activity = { generating: false, speaking: false };
  private gapTimer: Timer;
  private noReplyTimer: Timer;
  private flashTimer: Timer;
  private offlineTimer: Timer;
  private reopenTimer: Timer;
  private detachTimer: Timer;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return (): void => {
      this.listeners.delete(listener);
    };
  };

  readonly getState = (): CallState => this.state;

  private update(patch: Partial<CallState>): void {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  /** Bind the composer. The call ends only if none comes back. */
  attach(host: CallHost): () => void {
    clearTimeout(this.detachTimer);
    this.host = host;
    return (): void => {
      if (this.host !== host) {
        return;
      }
      clearTimeout(this.detachTimer);
      this.detachTimer = setTimeout(() => {
        this.end();
        this.host = null;
      }, DETACH_GRACE_MS);
    };
  }

  // ── Start and end ─────────────────────────────────────────────────────────

  /** Call it from the tap handler: browsers tie the microphone to the tap. */
  async start(mode: CallListenMode): Promise<boolean> {
    const host = this.host;
    if (this.engine || !host || this.state.connection !== "off") {
      return false;
    }
    if (!isOnline()) {
      this.update({ errorName: "NetworkError", errorMessage: null });
      return false;
    }
    getAudioQueue(host.logger).primeForGesture();
    beginCallCaptions();
    this.failedSends = 0;
    this.watch();
    this.update({
      ...IDLE,
      connection: "connecting",
      mode,
      // "Try again" continues the same call.
      startedAt: this.state.startedAt,
    });
    // The answer has to arrive while another tab is in front, too.
    this.releaseConnection ??= keepConnectionInBackground();
    return this.openMicrophone();
  }

  /** Hang up. */
  readonly end = (): void => {
    this.release();
    this.update(IDLE);
  };

  /** The call cannot go on. The screen stays and says why. */
  private fail(errorName: string, errorMessage: string | null = null): void {
    const { startedAt, mode } = this.state;
    this.release();
    this.update({
      ...IDLE,
      errorName,
      errorMessage,
      startedAt,
      mode,
    });
  }

  private release(): void {
    const { connection, awaitingReply } = this.state;
    if (connection !== "off") {
      if ((connection !== "connecting" || awaitingReply) && !this.stopReply()) {
        this.silence();
      }
      endCallCaptions();
    }
    this.turn++;
    this.waiting = null;
    this.endTranscript();
    this.closeMicrophone();
    this.stopWatching?.();
    this.stopWatching = null;
    this.releaseScreen?.();
    this.releaseScreen = null;
    this.releaseConnection?.();
    this.releaseConnection = null;
    for (const timer of [
      this.gapTimer,
      this.noReplyTimer,
      this.flashTimer,
      this.offlineTimer,
      this.reopenTimer,
    ]) {
      clearTimeout(timer);
    }
  }

  // ── Microphone ────────────────────────────────────────────────────────────

  private async openMicrophone(): Promise<boolean> {
    const host = this.host;
    if (!host) {
      return false;
    }
    const engine = new CallMicEngine(host.logger, {
      onSpeechStart: (): void => this.beginSpeech(),
      onUtterance: (utterance): void => void this.send(utterance),
      onDiscard: (): void => this.dropSpeech(),
      onEnded: (errorName): void => this.loseMicrophone(errorName),
      isReadyToSend: (): boolean => this.host?.isReadyToSend() ?? true,
    });
    this.engine = engine;
    const result = await engine.start(this.state.mode);
    if (this.engine !== engine) {
      return false;
    }
    if (!result.ok) {
      host.logger.warn("[Call] Microphone unavailable", {
        errorName: result.errorName,
        errorMessage: result.errorMessage,
      });
      this.fail(result.errorName);
      return false;
    }
    this.openedAt = performance.now();
    engine.setAiSpeaking(this.activity.speaking);
    engine.setMuted(this.state.muted);
    this.update({
      connection: "live",
      startedAt: this.state.startedAt ?? Date.now(),
    });
    this.holdScreen();
    return true;
  }

  private closeMicrophone(): void {
    const engine = this.engine;
    this.engine = null;
    engine?.stop();
  }

  /**
   * The phone was locked, another app took the microphone, or a headset was
   * unplugged. Open it again as soon as the page is in front.
   */
  private loseMicrophone(errorName: string): void {
    this.engine = null;
    if (performance.now() - this.openedAt < REOPEN_SETTLE_MS) {
      this.fail(errorName);
      return;
    }
    this.host?.logger.info("[Call] Microphone lost, opening it again", {
      errorName,
    });
    this.dropSpeech(false);
    this.update({ connection: "lost" });
    this.reopenWhenVisible();
  }

  private reopenWhenVisible(): void {
    clearTimeout(this.reopenTimer);
    if (
      this.state.connection !== "lost" ||
      this.engine ||
      getVisibilityState() === "hidden"
    ) {
      return;
    }
    // The device list settles shortly after a headset goes away.
    this.reopenTimer = setTimeout(() => void this.openMicrophone(), 400);
  }

  private holdScreen(): void {
    if (this.releaseScreen) {
      return;
    }
    let released = false;
    let unlock: (() => void) | null = null;
    void keepScreenAwake().then((release) => {
      if (released) {
        release();
      } else {
        unlock = release;
      }
      return undefined;
    });
    this.releaseScreen = (): void => {
      released = true;
      unlock?.();
    };
  }

  private watch(): void {
    this.stopWatching?.();
    const offs = [
      addDocumentListener("visibilitychange", () => {
        if (getVisibilityState() === "visible") {
          this.reopenWhenVisible();
          // Browsers drop the screen lock whenever the page is hidden.
          this.releaseScreen?.();
          this.releaseScreen = null;
          this.holdScreen();
        }
      }),
      addWindowListener("offline", () => {
        this.update({ offline: true });
        clearTimeout(this.offlineTimer);
        this.offlineTimer = setTimeout(
          () => this.fail("NetworkError"),
          OFFLINE_LIMIT_MS,
        );
      }),
      addWindowListener("online", () => {
        clearTimeout(this.offlineTimer);
        this.update({ offline: false });
        const waiting = this.waiting;
        this.waiting = null;
        if (waiting) {
          void this.send(waiting);
        }
      }),
      // The page is left or frozen: a microphone must not stay open there.
      addWindowListener("pagehide", () => this.fail("BackgroundPause")),
      subscribeCallCaptions(() => {
        if (this.state.awaitingReply && getCallCaptions().failed) {
          this.settleReply("reply");
        }
      }),
    ];
    this.stopWatching = (): void => offs.forEach((off) => off());
  }

  // ── The user's turn ───────────────────────────────────────────────────────

  private endTranscript(): void {
    this.stopTranscript?.();
    this.stopTranscript = null;
  }

  private beginSpeech(): void {
    const track = this.engine?.mediaStream?.getAudioTracks()[0];
    if (!track?.enabled || !this.host) {
      return;
    }
    this.endTranscript();
    // Words still on their way to the server are kept: the user only
    // continues the sentence after a short pause.
    const keepPrevious = this.state.sending;
    if (this.stopReply(keepPrevious)) {
      this.flashInterrupted();
    }
    beginCallSpeech(keepPrevious);
    this.stopTranscript = startLocalTranscript(track, this.host.locale);
    this.update({ hearing: true, notice: null });
  }

  private dropSpeech(count = true): void {
    this.endTranscript();
    discardCallSpeech();
    this.update({
      hearing: false,
      pressed: false,
      discardedCount: this.state.discardedCount + (count ? 1 : 0),
    });
  }

  private async send(utterance: CallUtterance): Promise<void> {
    const host = this.host;
    if (!host || !this.engine || this.engine.isMuted) {
      return;
    }
    this.endTranscript();
    if (!isOnline()) {
      this.waiting = utterance;
      this.update({ hearing: false, pressed: false });
      return;
    }
    const turn = ++this.turn;
    attachCallSpeech(utterance.file);
    this.sawReply = false;
    this.heardVoice = false;
    this.update({
      hearing: false,
      pressed: false,
      sending: true,
      awaitingReply: true,
      notice: null,
    });
    const result = await host
      .submitAudio(utterance.file)
      .catch((error: Error): CallSendResult => {
        host.logger.warn("[Call] Voice message failed", {
          errorName: error.name,
        });
        return { outcome: "retry" };
      });
    if (turn !== this.turn || this.state.connection === "off") {
      return;
    }
    this.update({ sending: false });
    if (result.outcome === "sent") {
      this.failedSends = 0;
      this.noReplyTimer = setTimeout(() => {
        if (turn === this.turn && !this.sawReply) {
          this.settleReply("reply");
        }
      }, NO_REPLY_MS);
      this.followReply();
    } else if (isDroppedCallSpeech(utterance.file)) {
      // Too short, not understood, or only our own reply heard back.
      this.settleReply(
        utterance.durationMs > CLEAR_SPEECH_MS ? "unclear" : null,
      );
      this.update({ discardedCount: this.state.discardedCount + 1 });
    } else if (result.outcome === "handled-in-chat") {
      this.end();
    } else if (result.outcome === "refused") {
      this.fail("SendFailed", result.message);
    } else if (++this.failedSends < SEND_ATTEMPTS) {
      this.settleReply("send");
    } else {
      this.fail(isOnline() ? "SendFailed" : "NetworkError");
    }
  }

  // ── The reply ─────────────────────────────────────────────────────────────

  /** The composer reports whether a reply is being written or played. */
  setActivity(generating: boolean, speaking: boolean): void {
    this.activity = { generating, speaking };
    this.engine?.setAiSpeaking(speaking);
    this.followReply();
  }

  private followReply(): void {
    const { generating, speaking } = this.activity;
    clearTimeout(this.gapTimer);
    if (speaking) {
      this.heardVoice = true;
    }
    if (generating || speaking) {
      this.sawReply = true;
      clearTimeout(this.noReplyTimer);
    }
    if (speaking || (generating && !this.state.speaking)) {
      if (
        this.state.generating !== generating ||
        this.state.speaking !== speaking
      ) {
        this.update({ generating, speaking });
      }
      return;
    }
    if (generating) {
      // The voice paused, the reply goes on: next sentence, or a tool runs.
      this.update({ generating });
      this.gapTimer = setTimeout(
        () => this.update({ speaking: false }),
        SENTENCE_GAP_MS,
      );
      return;
    }
    if (!this.state.awaitingReply) {
      this.update({ generating: false, speaking: false });
      return;
    }
    if (this.sawReply && !this.state.sending) {
      this.gapTimer = setTimeout(
        () => this.settleReply(null),
        this.heardVoice || getCallCaptions().audioUnavailable
          ? SENTENCE_GAP_MS
          : FIRST_SOUND_WAIT_MS,
      );
    }
  }

  /** The turn is over. It is the user's turn again. */
  private settleReply(notice: CallNotice | null): void {
    clearTimeout(this.gapTimer);
    clearTimeout(this.noReplyTimer);
    this.sawReply = false;
    this.heardVoice = false;
    this.update({
      sending: false,
      awaitingReply: false,
      generating: this.activity.generating,
      speaking: this.activity.speaking,
      notice,
    });
  }

  private silence(): void {
    if (this.host) {
      getAudioQueue(this.host.logger).stop();
    }
    // A message read aloud plays through the same speakers.
    stopAllReadAloud();
  }

  /** @returns false when there was nothing to stop. */
  private stopReply(keepWords = false): boolean {
    const { generating, speaking } = this.activity;
    const waiting = this.state.awaitingReply;
    if (!waiting && !generating && !speaking) {
      return false;
    }
    if (!keepWords) {
      interruptCallReply();
    }
    this.silence();
    // A finished reply only plays on. The server has nothing to cancel there
    // and would hold up the next message until it confirms that.
    if (generating || (waiting && !this.sawReply)) {
      this.host?.stopReply();
    }
    this.turn++;
    this.settleReply(null);
    this.update({ generating: false, speaking: false });
    return true;
  }

  private flashInterrupted(): void {
    clearTimeout(this.flashTimer);
    this.update({ interrupted: true });
    this.flashTimer = setTimeout(
      () => this.update({ interrupted: false }),
      INTERRUPTED_FLASH_MS,
    );
  }

  // ── Controls ──────────────────────────────────────────────────────────────

  readonly interrupt = (): void => {
    if (this.stopReply()) {
      this.flashInterrupted();
    }
  };

  readonly setMode = (mode: CallListenMode): void => {
    if (this.state.mode === mode) {
      return;
    }
    this.dropSpeech(false);
    this.engine?.setMode(mode);
    // Push to talk listens only while the button is held: nothing to mute.
    this.engine?.setMuted(false);
    this.update({ mode, muted: false });
  };

  readonly toggleMute = (): void => {
    const muted = !this.state.muted;
    this.dropSpeech(false);
    this.engine?.setMuted(muted);
    this.update({ muted });
  };

  readonly pressStart = (): void => {
    if (!this.engine || this.engine.isPressed) {
      return;
    }
    this.engine.pressStart();
    if (this.engine.isPressed) {
      this.beginSpeech();
      this.update({ pressed: true });
    }
  };

  readonly pressEnd = (): void => {
    if (this.engine?.isPressed) {
      this.endTranscript();
      this.update({ pressed: false, hearing: false });
      this.engine.pressEnd();
    }
  };

  readonly pressCancel = (): void => {
    if (this.engine?.isPressed) {
      this.engine.cancelUtterance();
      this.dropSpeech(false);
    }
  };

  readonly getLevel = (): number => this.engine?.getLevel() ?? 0;
}

export const liveCall = new LiveCall();

/** What the call bar gets to see. */
export function toCallSession(call: LiveCall, state: CallState): CallSession {
  return {
    phase: callPhase(state),
    active: state.connection === "live" || state.connection === "lost",
    mode: state.mode,
    muted: state.muted,
    pressed: state.pressed,
    sending: state.sending,
    awaitingReply: state.awaitingReply,
    interrupted: state.interrupted,
    errorName: state.errorName,
    errorMessage: state.errorMessage,
    notice: state.notice,
    startedAt: state.startedAt,
    discardedCount: state.discardedCount,
    setMode: call.setMode,
    toggleMute: call.toggleMute,
    pressStart: call.pressStart,
    pressEnd: call.pressEnd,
    pressCancel: call.pressCancel,
    interrupt: call.interrupt,
    getLevel: call.getLevel,
  };
}
