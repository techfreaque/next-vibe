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
 *
 * A write that is idempotent for every caller (it sets a state: save
 * settings) declares `resendSafe: true` on its definition instead, so no
 * caller can forget it.
 */
export interface UnsentWriteRetry {
  idempotent: boolean;
}

/**
 * The endpoint-side declaration for a write that is not naturally idempotent
 * but costs the user when a lost send cannot be resent (a paid generation):
 * `idempotencyKey: true` on its definition. callApi then mints one key per
 * user action and sends it as this header on every attempt, and resends
 * after any network loss with no caller option; the generic handler runs the
 * action once per owner + key and answers a repeat with the first result,
 * never a second charge (core/route/idempotency).
 */
export { IDEMPOTENCY_KEY_HEADER_NAME } from "../../core/route/idempotency/constants";
