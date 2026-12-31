import type { LoggerMetadata } from "../../logger/types";

/**
 * Failure reports of writes the network lost before any HTTP response, held
 * while their caller sends the same write once more.
 *
 * A chat send whose upload died on the wire (mobile tab hidden mid-upload,
 * Android 20 MB upload cut after 932 s, prod lwG-7Hk1lo3i5Cti / p8jkhGbpP2IoS0Ok
 * / MC8EMYt1tqiS9GYk 2026-12-17) is sent again once when the page is visible
 * and online (sendUntilAnswered, confirm-admitted-send.ts). callApi reported
 * the first loss as an error row before that resend ran, so a send the resend
 * delivered still left an error. Now the caller arms a hold on the send's
 * AbortSignal (shared by both attempts) and settles it once the resend ended:
 * - the resend succeeded, the server proved it stored the send, or the server
 *   returned its refusal of the send (e.g. out of credits, shown to the user
 *   instead of the lost connection): the loss is counted as a recovered write;
 * - no resend was possible, it failed too, or the page left first: the last
 *   held loss is reported as the error row, with how the hold ended.
 */

export type LostWriteSettlement =
  | {
      recovered: true;
      settledBy: "resend-succeeded" | "send-admitted" | "server-answered";
      lostAttempts: number;
    }
  | {
      recovered: false;
      settledBy: LostWriteFailure;
      lostAttempts: number;
      /** Why the caller did not resend (e.g. the attachment it found unreadable). */
      evidence?: Record<string, LoggerMetadata>;
      /**
       * Every held attempt never left the browser on a device the browser
       * proved offline (call-api.ts isOfflineUnsentWrite): nothing was stored.
       */
      everyAttemptOfflineUnsent: boolean;
    };

/**
 * How a lost write ended without recovery. "attachment-file-gone": before the
 * resend, a picked file could no longer be read (deleted, changed, or its
 * Android content permission lapsed): the user's file, not a transport fault.
 * "left-to-next-page": the page closed first, and the write is stored whole in
 * the browser, where the next page finds it and asks the server about it.
 */
export type LostWriteFailure =
  | "not-resendable"
  | "resend-not-started"
  | "resend-failed"
  | "caller-aborted"
  | "left-to-next-page"
  | "attachment-file-gone"
  | "attachment-unreadable";

type HeldFlush = (settlement: LostWriteSettlement) => void;

interface WriteHold {
  flushes: HeldFlush[];
  offlineUnsent: boolean[];
}

declare global {
  var __vibeLostWriteHolds: WeakMap<AbortSignal, WriteHold> | undefined;
}

function holds(): WeakMap<AbortSignal, WriteHold> {
  globalThis.__vibeLostWriteHolds ??= new WeakMap();
  return globalThis.__vibeLostWriteHolds;
}

/** The caller of a write with this signal resends it once after a loss. */
export function armLostWriteHold(signal: AbortSignal): void {
  if (!holds().has(signal)) {
    holds().set(signal, { flushes: [], offlineUnsent: [] });
  }
}

/** Each copy of a send can be dropped alone: it reports to the send's hold. */
export function shareLostWriteHold(send: AbortSignal, copy: AbortSignal): void {
  const hold = holds().get(send);
  if (hold) {
    holds().set(copy, hold);
  }
}

/**
 * Hold the report of a write lost before any HTTP response. Returns false
 * when nobody armed a hold for this signal: the caller reports it now.
 */
export function holdLostWriteReport(
  signal: AbortSignal | undefined,
  flush: HeldFlush,
  offlineUnsent = false,
): boolean {
  if (!signal) {
    return false;
  }
  const hold = holds().get(signal);
  if (!hold) {
    return false;
  }
  hold.flushes.push(flush);
  hold.offlineUnsent.push(offlineUnsent);
  return true;
}

/**
 * The write with this signal settled: the last held loss (it carries the
 * final attempt's evidence; earlier losses are counted in `lostAttempts`) is
 * counted as recovered or reported. Ends the hold either way.
 */
export function settleLostWrite(
  signal: AbortSignal,
  outcome:
    | {
        recovered: true;
        settledBy: "resend-succeeded" | "send-admitted" | "server-answered";
      }
    | {
        recovered: false;
        settledBy: LostWriteFailure;
        evidence?: Record<string, LoggerMetadata>;
      },
): void {
  const hold = holds().get(signal);
  if (!hold) {
    return;
  }
  holds().delete(signal);
  const lostAttempts = hold.flushes.length;
  if (lostAttempts === 0) {
    return;
  }
  const flush = hold.flushes[lostAttempts - 1];
  if (outcome.recovered) {
    flush?.({ ...outcome, lostAttempts });
    return;
  }
  flush?.({
    ...outcome,
    lostAttempts,
    everyAttemptOfflineUnsent: hold.offlineUnsent.every(Boolean),
  });
}
