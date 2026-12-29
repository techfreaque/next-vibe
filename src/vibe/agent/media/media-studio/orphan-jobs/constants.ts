import { MEDIA_JOB_SAFETY_BOUND_MS } from "../../shared/media-job-bound";

/**
 * A Studio run lives inside one request on one process. No live run polls a
 * provider past MEDIA_JOB_SAFETY_BOUND_MS, so a row still queued/running/saving
 * this long after creation (bound + 30 min for download and storage) belongs
 * to a process that died: a deploy recreate, OOM or crash (prod 12-14: two
 * seedance rows orphaned by the r1214p S2 recreate stayed "running" for days).
 */
export const STUDIO_ORPHAN_THRESHOLD_MINUTES =
  MEDIA_JOB_SAFETY_BOUND_MS / 60_000 + 30;

/**
 * The existing maximum recovery age for music and sound jobs that a
 * provider still reports as running. Video jobs wait for a terminal receipt.
 */
export const STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES = 24 * 60;

export const STUDIO_ORPHAN_BATCH_SIZE = 20;
/** One Studio job is asked about at its provider at most this often. */
export const STUDIO_ORPHAN_POLL_INTERVAL_MINUTES = 15;
