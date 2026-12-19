/**
 * A caller's declaration for resending a write the browser lost on the
 * network (`retryPreRequestTransport`).
 *
 * The resend of a write that may already have reached the server needs proof
 * that it did not: ResourceTiming showing the request never started. WebKit
 * records no ResourceTiming entry for a failed fetch at all, so on Safari that
 * proof never exists (prod a_YdKZQAtIFQSIjI 2026-12-19: an iOS Stop POST lost
 * 2.4 s in, never resent, the stop dropped). Every caller therefore states
 * whether the write is safe to send twice; there is no default:
 *
 * - `idempotent: true`: a repeat changes nothing (a cancel, re-storing the
 *   same upload part). Resent once after any network loss, like a GET.
 * - `idempotent: false`: resent only when ResourceTiming proves it never left
 *   the browser. Without that proof the error row carries
 *   `unsentProof: "unprovable"` and `resendPolicy: "unsent-only"`, so the row
 *   says the write was not resent because nobody could prove it unsent.
 */
export interface UnsentWriteRetry {
  idempotent: boolean;
}
