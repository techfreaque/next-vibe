/**
 * Audio trim range planning: validate startMs..endMs against the source
 * length. Pure functions, no I/O.
 */

import { AUDIO_TRIM_MAX_SECONDS } from "./constants";

/** Container/rounding slack when endMs matches the very end of the file. */
const END_CLAMP_TOLERANCE_MS = 100;

export type AudioTrimRange =
  | { ok: true; startMs: number; endMs: number }
  | {
      ok: false;
      error:
        | "bounds-missing"
        | "end-before-start"
        | "start-past-end"
        | "end-past-end"
        | "too-long";
      durationMs: number;
    };

export function planAudioTrim(params: {
  sourceDurationMs: number;
  startMs?: number;
  endMs?: number;
}): AudioTrimRange {
  const durationMs = Math.max(0, Math.round(params.sourceDurationMs));
  const { startMs, endMs } = params;
  if (startMs === undefined && endMs === undefined) {
    return { ok: false, error: "bounds-missing", durationMs };
  }
  const effectiveStartMs = startMs ?? 0;
  const rawEndMs = endMs ?? durationMs;
  if (effectiveStartMs >= durationMs) {
    return { ok: false, error: "start-past-end", durationMs };
  }
  if (rawEndMs > durationMs + END_CLAMP_TOLERANCE_MS) {
    return { ok: false, error: "end-past-end", durationMs };
  }
  const effectiveEndMs = Math.min(rawEndMs, durationMs);
  if (effectiveEndMs <= effectiveStartMs) {
    return { ok: false, error: "end-before-start", durationMs };
  }
  const clipDurationMs = effectiveEndMs - effectiveStartMs;
  if (clipDurationMs > AUDIO_TRIM_MAX_SECONDS * 1000) {
    return { ok: false, error: "too-long", durationMs: clipDurationMs };
  }
  return { ok: true, startMs: effectiveStartMs, endMs: effectiveEndMs };
}
