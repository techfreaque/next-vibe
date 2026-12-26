/**
 * Pure rules for stored generated files: which stored files our tools made
 * (uploads are the user's own and never listed), and which ledger charge
 * belongs to a file that has no generation record (incognito chats).
 */

import { CreditFeature } from "@/credits/enum";

import { IMAGE_GEN_ALIAS } from "../../image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "../../image-upscale/constants";
import { MUSIC_GEN_ALIAS } from "../../music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../../sound-effects/constants";
import { VIDEO_GEN_ALIAS } from "../../video-generation/constants";
import type { OWNER_FILE_KINDS } from "./constants";

/**
 * Names our tools store results under (`{prefix}-{ms timestamp}.{ext}`) and
 * the ledger features that charge for them. Edits (crop, trim, join) are
 * results too, but have no charge of their own to match.
 */
const GENERATED_NAMES: readonly {
  prefix: string;
  features: readonly string[];
}[] = [
  { prefix: "generated-image", features: [IMAGE_GEN_ALIAS] },
  { prefix: "generated-video", features: [VIDEO_GEN_ALIAS] },
  { prefix: "generated-audio", features: [MUSIC_GEN_ALIAS] },
  { prefix: "generated-music", features: [MUSIC_GEN_ALIAS] },
  { prefix: "generated-sound", features: [SOUND_EFFECT_ALIAS] },
  { prefix: "sound-effect", features: [SOUND_EFFECT_ALIAS] },
  { prefix: "generated-speech", features: [CreditFeature.TEXT_TO_SPEECH] },
  { prefix: "cloned-voice", features: [CreditFeature.TEXT_TO_SPEECH] },
  { prefix: "upscaled", features: [UPSCALE_IMAGE_ALIAS] },
  { prefix: "cropped-image", features: [] },
  { prefix: "combined-image", features: [] },
  { prefix: "video-frame", features: [] },
  { prefix: "trimmed-video", features: [] },
  { prefix: "joined-video", features: [] },
  { prefix: "video-audio-mux", features: [] },
  { prefix: "image-audio-video", features: [] },
  { prefix: "trimmed-audio", features: [] },
  { prefix: "joined-audio", features: [] },
  { prefix: "video-audio", features: [] },
];

const GENERATED_NAME = /^([a-z-]+?)(?:-[a-z0-9.]+)?-\d{13}\.[a-z0-9]+$/;

/** Ledger features that pay for this file; null when a user uploaded it. */
export function generatedFileFeatures(
  originalFilename: string,
): readonly string[] | null {
  if (!GENERATED_NAME.test(originalFilename)) {
    return null;
  }
  // Longest prefix first: "video-audio-mux-…" is not "video-audio-…".
  return (
    GENERATED_NAMES.toSorted((a, b) => b.prefix.length - a.prefix.length).find(
      ({ prefix }) => originalFilename.startsWith(`${prefix}-`),
    )?.features ?? null
  );
}

export function ownerFileKind(
  mimeType: string,
): (typeof OWNER_FILE_KINDS)[number] {
  const type = mimeType.split("/")[0];
  return type === "image" || type === "video" || type === "audio"
    ? type
    : "other";
}

/** A charge is booked right after its file is stored (live runs: < 1 s). */
export const CHARGE_AFTER_FILE_MS = 60_000;
/** Storage and database clocks may differ slightly. */
export const CHARGE_CLOCK_SKEW_MS = 2_000;

export interface FileToMatch {
  key: string;
  threadId: string;
  storedAt: Date;
  features: readonly string[];
}

export interface LedgerCharge {
  id: string;
  threadId: string;
  createdAt: Date;
  feature: string;
  modelId: string | null;
  toolCallId: string | null;
  amount: number;
}

export interface MatchedCharge {
  ids: string[];
  modelId: string | null;
  credits: number;
}

/**
 * Pair files with charges of the same chat and tool, closest first, each used
 * once. One generation paid from several credit packs is several ledger rows
 * of one booking: they count as one charge.
 */
export function matchChargesByTime(
  files: readonly FileToMatch[],
  rows: readonly LedgerCharge[],
): Map<string, MatchedCharge> {
  const bookings = new Map<string, MatchedCharge & { row: LedgerCharge }>();
  for (const row of rows) {
    const key = [
      row.threadId,
      row.feature,
      row.modelId,
      row.toolCallId,
      row.createdAt.getTime(),
    ].join("|");
    const booking = bookings.get(key);
    if (booking) {
      booking.ids.push(row.id);
      booking.credits -= row.amount;
    } else {
      bookings.set(key, {
        row,
        ids: [row.id],
        modelId: row.modelId,
        credits: -row.amount,
      });
    }
  }
  const pairs = files.flatMap((file) =>
    [...bookings.entries()].flatMap(([bookingKey, booking]) => {
      const delay = booking.row.createdAt.getTime() - file.storedAt.getTime();
      return booking.row.threadId === file.threadId &&
        file.features.includes(booking.row.feature) &&
        delay >= -CHARGE_CLOCK_SKEW_MS &&
        delay <= CHARGE_AFTER_FILE_MS
        ? [{ file, bookingKey, booking, distance: Math.abs(delay) }]
        : [];
    }),
  );
  const matched = new Map<string, MatchedCharge>();
  const used = new Set<string>();
  for (const { file, bookingKey, booking } of pairs.toSorted(
    (a, b) => a.distance - b.distance,
  )) {
    if (matched.has(file.key) || used.has(bookingKey)) {
      continue;
    }
    used.add(bookingKey);
    matched.set(file.key, {
      ids: booking.ids,
      modelId: booking.modelId,
      credits: booking.credits,
    });
  }
  return matched;
}
