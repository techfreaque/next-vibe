/**
 * Header carrying an endpoint's idempotency key (definition `idempotencyKey`).
 * callApi mints one key per call and sends it on every attempt, so a resend
 * of a paid write the browser lost is answered with the first run instead of
 * a second run and a second charge (prod a_YdKZQAtIFQSIjI 2026-12-19: an iOS
 * image generation POST lost before it reached us, never resendable).
 */
export const IDEMPOTENCY_KEY_HEADER_NAME = "x-idempotency-key";

/** A repeat waits this long for the first attempt to finish. */
export const IDEMPOTENT_WAIT_MAX_MS = 15 * 60_000;

/** How often a waiting repeat reads the first attempt's state. */
export const IDEMPOTENT_POLL_MS = 1_000;

/** A claim still running after this long belongs to a run that died. */
export const IDEMPOTENT_ABANDONED_MS = 30 * 60_000;

/** Settled answers are kept this long, then deleted. */
export const IDEMPOTENT_RETENTION_MS = 24 * 60 * 60_000;
