"use client";

/**
 * TTS Store
 *
 * Persistent TTS state keyed by messageId. Survives component unmounts so
 * playing/loading state is visible when hovering back over a message.
 *
 * Mutable refs (audio elements, abort controllers, timers) live in a
 * module-level Map - they cannot go in Zustand and don't need to trigger
 * re-renders.
 */

import { create } from "zustand";

import { pauseForUser } from "./audio-diagnostics";
import type { TapPlayback } from "./tap-playback";

// ── Per-message reactive state ────────────────────────────────────────────────

export interface TtsMessageState {
  isPlaying: boolean;
  isLoading: boolean;
  currentChunk: number;
  totalChunks: number;
  error: string | null;
}

const DEFAULT_STATE: TtsMessageState = {
  isPlaying: false,
  isLoading: false,
  currentChunk: 0,
  totalChunks: 0,
  error: null,
};

interface TtsStoreState {
  messages: Record<string, TtsMessageState>;
  set: (messageId: string, patch: Partial<TtsMessageState>) => void;
  reset: (messageId: string) => void;
  get: (messageId: string) => TtsMessageState;
}

export const useTtsStore = create<TtsStoreState>((setState, getState) => ({
  messages: {},

  set: (messageId, patch): void =>
    setState((s) => ({
      messages: {
        ...s.messages,
        [messageId]: { ...(s.messages[messageId] ?? DEFAULT_STATE), ...patch },
      },
    })),

  reset: (messageId): void =>
    setState((s) => ({
      messages: {
        ...s.messages,
        [messageId]: { ...DEFAULT_STATE },
      },
    })),

  get: (messageId): TtsMessageState =>
    getState().messages[messageId] ?? { ...DEFAULT_STATE },
}));

// ── Per-message mutable refs (survive unmounts, never trigger re-renders) ─────

export interface TtsRefs {
  /** Fetched audio (data URL) per chunk; null until that chunk arrives. */
  audioQueue: (string | null)[];
  /**
   * The one element every chunk plays through. It is created and primed
   * inside the click that starts read-aloud: iOS Safari only lets an element
   * play without a gesture once a gesture has played it, so a fresh element
   * per chunk was rejected (NotAllowedError) from chunk 2 on.
   */
  player: HTMLAudioElement | null;
  /** Plays a chunk that the browser refused on `player`. */
  tapPlayback: TapPlayback | null;
  /** Takes the playing chunk's listeners off `player`. */
  detachPlayer: (() => void) | null;
  chunks: string[];
  currentPlayingIndex: number;
  currentFetchingIndex: number;
  isProcessing: boolean;
  abortController: AbortController | null;
  prefetchTimer: ReturnType<typeof setTimeout> | null;
  /** Outcome of the click-time silent WAV prime on `player`. */
  primeOutcome: "pending" | "succeeded" | "rejected" | "skipped";
  primeErrorName: string | null;
  /** Epoch ms when playAudio started, to measure gesture-to-play latency. */
  playRequestedAt: number | null;
  /** Chunk index retained in audioQueue after a retryable play rejection. */
  retryChunkIndex: number | null;
}

const refsMap = new Map<string, TtsRefs>();

export function getTtsRefs(messageId: string): TtsRefs {
  if (!refsMap.has(messageId)) {
    refsMap.set(messageId, {
      audioQueue: [],
      player: null,
      tapPlayback: null,
      detachPlayer: null,
      chunks: [],
      currentPlayingIndex: 0,
      currentFetchingIndex: 0,
      isProcessing: false,
      abortController: null,
      prefetchTimer: null,
      primeOutcome: "skipped",
      primeErrorName: null,
      playRequestedAt: null,
      retryChunkIndex: null,
    });
  }
  return refsMap.get(messageId)!;
}

/** End the sound of one message and what would start more of it. */
export function silenceTts(refs: TtsRefs): void {
  if (refs.prefetchTimer) {
    clearTimeout(refs.prefetchTimer);
    refs.prefetchTimer = null;
  }
  refs.detachPlayer?.();
  if (refs.player) {
    pauseForUser(refs.player);
    refs.player.currentTime = 0;
  }
  refs.tapPlayback?.close();
  refs.tapPlayback = null;
  refs.isProcessing = false;
}

export function resetTtsRefs(messageId: string): void {
  refsMap.delete(messageId);
}

// ── Read-aloud as a whole (voice call echo guard) ─────────────────────────────

/**
 * True while any message's read-aloud is playing or loading its audio. A
 * voice call treats this like its own reply playing: read-aloud audio comes
 * out of the same speakers, and Atlas thread 2f316757 (2026-12-09) shows the
 * call transcribing a read-aloud of the previous reply (tool label included)
 * as the user's next turn because only the stream's audio queue counted.
 */
export function selectReadAloudActive(state: {
  messages: Record<string, TtsMessageState>;
}): boolean {
  return Object.values(state.messages).some(
    (message) => message.isPlaying || message.isLoading,
  );
}

/**
 * Stop every read-aloud now (a voice call barge-in or hang-up): aborts the
 * fetch, pauses the player and clears the per-message state.
 */
export function stopAllReadAloud(): void {
  const { messages, reset } = useTtsStore.getState();
  for (const [messageId, refs] of refsMap) {
    refs.abortController?.abort();
    silenceTts(refs);
    refsMap.delete(messageId);
  }
  for (const [messageId, state] of Object.entries(messages)) {
    if (state.isPlaying || state.isLoading) {
      reset(messageId);
    }
  }
}
