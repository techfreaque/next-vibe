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
 * An orphan whose provider still reports the job running is asked again on
 * later sweeps, up to this age. Past it the job is treated as lost.
 */
export const STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES = 24 * 60;

export const STUDIO_ORPHAN_BATCH_SIZE = 20;
export const STUDIO_ORPHAN_SWEEP_INTERVAL_MINUTES = 15;
