/**
 * Autoplay block of the streamed TTS queue.
 *
 * Browsers refuse `play()` once the tap that unlocked audio has expired (iOS
 * Safari most often: the answer streams in seconds after the tap). The queue
 * keeps the refused chunk and everything behind it, flags the block here, and
 * a tap-to-play control resumes playback from that chunk inside a new gesture.
 */

"use client";

import { create } from "zustand";

interface AutoplayBlockState {
  /** Chunk waiting for a tap, or null when nothing is blocked. */
  blockedChunkIndex: number | null;
  setBlocked: (chunkIndex: number) => void;
  clear: () => void;
}

export const useAutoplayBlockStore = create<AutoplayBlockState>((set) => ({
  blockedChunkIndex: null,
  setBlocked: (chunkIndex): void => set({ blockedChunkIndex: chunkIndex }),
  clear: (): void => set({ blockedChunkIndex: null }),
}));
