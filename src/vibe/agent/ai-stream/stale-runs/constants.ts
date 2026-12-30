/**
 * Stale-run reaper thresholds.
 *
 * The minute-based thresholds apply to claims from older app processes
 * during a rolling release, including remote mirrors without a local lease.
 */
export const STALE_RUN_LOCAL_THRESHOLD_MINUTES = 10;
export const STALE_RUN_REMOTE_THRESHOLD_MINUTES = 30;
export const STALE_RUN_BATCH_SIZE = 50;

/** A quiet answer keeps its lease by renewing it independently of model output. */
export const CHAT_RUN_HEARTBEAT_MS = 2_000;
export const CHAT_RUN_LEASE_MS = 5 * CHAT_RUN_HEARTBEAT_MS;
export const CHAT_RUN_SWEEP_MS = CHAT_RUN_HEARTBEAT_MS;

/** The reaper runs every 5 minutes (task.ts). */
export const STALE_RUN_SWEEP_INTERVAL_MINUTES = 5;

/**
 * Queued messages only auto-start when the user queued one this recently. A
 * queue left behind months ago (prod had 16 messages from August) would
 * otherwise replay stale prompts back to back and bill every one of them.
 * Older queues stay queued; the next turn in that thread drains them as usual.
 */
export const STALE_RUN_QUEUED_MAX_AGE_MS = 6 * 60 * 60_000;

/**
 * An answer older than this is not finished on its own: who left it hours ago
 * has moved on, and would pay for it unasked. The rule of queued messages.
 */
export const LOST_RUN_MAX_AGE_MS = STALE_RUN_QUEUED_MAX_AGE_MS;

/** A turn that lost more servers than this may be what brings them down. */
export const LOST_RUN_MAX_TAKEOVERS = 3;
