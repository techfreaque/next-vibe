/**
 * The longest any media job is polled (MediaJobPoll's safety net). Its own
 * module without server imports, so client-loaded definitions can read it
 * (the Studio orphan reaper's threshold).
 */

/** Far beyond any provider's real job time (the slowest seen: ~15 min). */
export const MEDIA_JOB_SAFETY_BOUND_MS = 60 * 60_000;
