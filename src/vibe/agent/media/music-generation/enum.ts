/**
 * Music Generation Enums
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: MusicDuration,
  options: MusicDurationOptions,
  Value: MusicDurationValue,
} = createEnumOptions(scopedTranslation, {
  SHORT: "post.duration.short",
  MEDIUM: "post.duration.medium",
  LONG: "post.duration.long",
});

export const DEFAULT_MUSIC_DURATION = MusicDuration.MEDIUM;

/** Duration in seconds mapped from enum values */
export const MUSIC_DURATION_SECONDS: Record<string, number> = {
  [MusicDuration.SHORT]: 8,
  [MusicDuration.MEDIUM]: 20,
  [MusicDuration.LONG]: 30,
};

/** Requested seconds as the music tool's length bucket (nearest). */
export function musicDurationFor(
  seconds: number | undefined,
): typeof MusicDurationValue {
  if (seconds === undefined) {
    return MusicDuration.MEDIUM;
  }
  let best: typeof MusicDurationValue = MusicDuration.MEDIUM;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const duration of Object.values(MusicDuration)) {
    const distance = Math.abs(
      (MUSIC_DURATION_SECONDS[duration] ?? 0) - seconds,
    );
    if (distance < bestDistance) {
      best = duration;
      bestDistance = distance;
    }
  }
  return best;
}
