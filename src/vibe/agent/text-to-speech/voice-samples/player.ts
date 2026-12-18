/**
 * One voice preview plays at a time across every picker on the page. Starting
 * a clip stops the previous one. Browser only: surfaces without an audio
 * element (server render, CLI, MCP) never start playback.
 */

import { playMedia } from "../audio-diagnostics";

let current: { key: string; audio: HTMLAudioElement } | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeVoiceSample(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Key of the clip that is playing, or null. */
export function playingVoiceSample(): string | null {
  return current?.key ?? null;
}

export function stopVoiceSample(): void {
  if (!current) {
    return;
  }
  current.audio.pause();
  current = null;
  notify();
}

/** Play `src` under `key`; resolves false when the browser refused to play. */
export async function playVoiceSample(
  key: string,
  src: string,
): Promise<boolean> {
  stopVoiceSample();
  if (typeof Audio === "undefined") {
    return false;
  }
  const audio = new Audio(src);
  const entry = { key, audio };
  current = entry;
  notify();
  const finish = (): void => {
    if (current === entry) {
      current = null;
      notify();
    }
  };
  audio.addEventListener("ended", finish);
  audio.addEventListener("error", finish);
  try {
    await playMedia(audio);
    return true;
  } catch {
    finish();
    return false;
  }
}
