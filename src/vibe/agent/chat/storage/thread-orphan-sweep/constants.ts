export const THREAD_ORPHAN_SWEEP_TASK_ID = "thread-orphan-sweep";

/** Untracked files must be at least this old (in-flight tool runs, retries). */
export const THREAD_ORPHAN_MIN_AGE_DAYS = 14;

/** Orphaned namespaces emptied per run; the rest waits for the next run. */
export const THREAD_ORPHAN_MAX_NAMESPACES = 200;

/** Namespaces resolved against the DB per query. */
export const THREAD_ORPHAN_LOOKUP_CHUNK = 100;

/** Files deleted between short pauses, to keep S3 request bursts small. */
export const THREAD_ORPHAN_DELETE_CHUNK = 25;
export const THREAD_ORPHAN_PAUSE_MS = 200;
