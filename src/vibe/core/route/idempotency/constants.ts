import { Methods } from "../../definition/enums";

/**
 * Header carrying a write's idempotency key. callApi (browser and native)
 * mints one key per user action and sends it on every attempt, so a resend
 * of a write the network lost is answered with the first run instead of a
 * second run (prod a_YdKZQAtIFQSIjI 2026-12-19: an iOS image generation and
 * an iOS favorite create were lost before they reached us, never resent).
 * CLI, MCP, /v1 and server-to-server calls send no key and run as before.
 */
export const IDEMPOTENCY_KEY_HEADER_NAME = "x-idempotency-key";

/** How often a waiting repeat reads the first attempt's state. */
export const IDEMPOTENT_POLL_MS = 1_000;

/**
 * A claim of an endpoint without its own handler deadline (timeoutMs: 0)
 * still running after this long belongs to a run that died; endpoints with
 * a deadline use that deadline instead (IdempotentRequestRepository.claim).
 */
export const IDEMPOTENT_ABANDONED_MS = 30 * 60_000;

/** Settled answers are kept this long, then deleted. */
export const IDEMPOTENT_RETENTION_MS = 24 * 60 * 60_000;

/**
 * Whether a write carries an idempotency key: every non-GET endpoint unless
 * a repeat is harmless on its own (`resendSafe`) or the endpoint keeps its
 * own duplicate guard (`idempotencyKey: false`: chat send by message id,
 * provider checkouts, deduplicated telemetry). Client and server share this
 * one rule, so a key is only ever claimed where the browser sends one.
 */
export function usesIdempotencyKey(endpoint: {
  readonly method: Methods;
  readonly idempotencyKey?: boolean;
  readonly resendSafe?: true;
}): boolean {
  return (
    endpoint.method !== Methods.GET &&
    endpoint.idempotencyKey !== false &&
    endpoint.resendSafe !== true
  );
}

/**
 * Largest answer stored for replay on an endpoint that did not opt in with
 * `idempotencyKey: true`. A bigger answer (or a file or stream) is recorded
 * as done without its body: a repeat gets "already ran" instead of a second
 * run, and the table stays small. Opted-in endpoints (paid generations)
 * always store their answer, whatever its size.
 */
export const IDEMPOTENT_MAX_STORED_ANSWER_CHARS = 64 * 1024;

/** Rows deleted per statement by the retention cleanup. */
export const IDEMPOTENT_CLEANUP_BATCH_SIZE = 5_000;

/** Upper bound of batches per cleanup run; the next run continues. */
export const IDEMPOTENT_CLEANUP_MAX_BATCHES = 200;

/** Pause between cleanup batches, so the replica keeps up. */
export const IDEMPOTENT_CLEANUP_PAUSE_MS = 200;
