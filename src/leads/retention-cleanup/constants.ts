export const LEAD_RETENTION_CLEANUP_TASK_ID = "lead-retention-cleanup";

/** Retention window: leads untouched this many calendar months go. */
export const LEAD_RETENTION_MONTHS = 12;

/** Max leads deleted per run; the rest waits for the next daily run. */
export const LEAD_RETENTION_BATCH_SIZE = 500;

/** Candidate leads read per scan page (keyset pagination by id). */
export const LEAD_RETENTION_SCAN_PAGE = 500;

/**
 * Max leads deleted per transaction. Cascades take threads, messages and
 * wallet ledgers with them; small transactions keep WAL bursts to the
 * replica small.
 */
export const LEAD_RETENTION_DELETE_CHUNK = 50;
export const LEAD_RETENTION_BATCH_PAUSE_MS = 1500;

/**
 * Lead components (strong lead-lead links) larger than this are never
 * deleted automatically: a huge guest pool is unusual enough to need a human.
 */
export const LEAD_RETENTION_MAX_COMPONENT = 50;
