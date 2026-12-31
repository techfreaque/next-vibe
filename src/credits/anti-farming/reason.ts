import type { AllowanceRefusal } from "next-vibe/core/route/response.schema";

/** Stable 402 reasons survive HTTP and stored chat messages. Translate them in the view locale. */
export type CreditPolicyReason =
  | "errorTypes.purchased_model_required"
  | "errorTypes.shared_allowance_reached"
  | "errorTypes.spend_limit_reached";

export function creditPolicyReason(
  key: string | undefined,
): CreditPolicyReason | undefined {
  return key === "errorTypes.purchased_model_required" ||
    key === "errorTypes.shared_allowance_reached" ||
    key === "errorTypes.spend_limit_reached"
    ? key
    : undefined;
}

/**
 * A daily free-tier refusal the product plans for and explains in place
 * (OutOfCreditsCard shows the reason, the reset time and paid options):
 * the shared free pool used up or too small for this request, the full
 * hourly slot and the tier daily limit (public-cap/pacing.ts), the
 * end-of-day taper, the caller's own credits held by a reply still running,
 * and a signed-in free user's personal or shared-IP daily share.
 * PublicCapRepository.recordEvent already logged each of these at info with
 * its math, so the HTTP 402 row must not repeat it as a warning. Guest
 * caller caps stay unplanned here; a fail-closed cap read carries no
 * allowance and keeps its error.
 */
export function isPlannedAllowanceRefusal(
  allowance: AllowanceRefusal | undefined,
  signedIn: boolean,
): boolean {
  return (
    allowance?.scope === "pool" ||
    allowance?.scope === "highDemand" ||
    allowance?.scope === "slot" ||
    allowance?.scope === "newcomers" ||
    allowance?.scope === "inFlight" ||
    allowance?.taper === true ||
    (allowance?.scope === "caller" && signedIn)
  );
}
