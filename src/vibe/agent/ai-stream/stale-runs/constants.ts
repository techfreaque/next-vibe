/**
 * Stale-run reaper thresholds.
 *
 * The owner renews its claim every minute, including while awaiting an answer
 * from a peer. Keep the existing longer window for remote threads so a
 * rolling release also covers older peers that only relay message activity.
 */
export const STALE_RUN_LOCAL_THRESHOLD_MINUTES = 10;
export const STALE_RUN_REMOTE_THRESHOLD_MINUTES = 30;
export const STALE_RUN_BATCH_SIZE = 50;

/** The reaper runs every 5 minutes (task.ts). */
export const STALE_RUN_SWEEP_INTERVAL_MINUTES = 5;

/**
 * Queued messages only auto-start when the user queued one this recently. A
 * queue left behind months ago (prod had 16 messages from August) would
 * otherwise replay stale prompts back to back and bill every one of them.
 * Older queues stay queued; the next turn in that thread drains them as usual.
 */
export const STALE_RUN_QUEUED_MAX_AGE_MS = 6 * 60 * 60_000;

/** Prefix of the run id the reaper claims a stale thread with. */
export const STALE_RUN_REAPER_RUN_PREFIX = "reaper:";
