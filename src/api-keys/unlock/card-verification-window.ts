/** Extra time on the existing API allowance when the first two card checks fail. */
const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const FIRST_PLAN_WINDOW_MS = 15 * MINUTE_MS;
export const CARD_VERIFICATION_WAIT_DAYS = 30;

export interface CardVerificationPayment {
  receiptId: string | null;
  checkoutAt: Date;
  paidAt: Date;
  kind: string | null;
  method: string | null;
  streetCheck: string | null;
  postalCheck: string | null;
  threeDsVerified: boolean | null;
  retained: boolean;
}

function failedBankChecks(payment: CardVerificationPayment): boolean {
  return (
    payment.method === "card" &&
    payment.threeDsVerified === false &&
    payment.streetCheck?.toUpperCase() === "FAIL" &&
    payment.postalCheck?.toUpperCase() === "FAIL"
  );
}

export function cardVerificationWindow(
  joinedAt: Date,
  payments: CardVerificationPayment[],
  regularWaitDays: number,
  now: Date,
): Date | null {
  const cardPayments = payments
    .filter((payment) => payment.method !== "crypto" && payment.paidAt <= now)
    .toSorted(
      (left, right) =>
        left.paidAt.getTime() - right.paidAt.getTime() ||
        left.checkoutAt.getTime() - right.checkoutAt.getTime(),
    );
  const [plan, pack] = cardPayments;
  if (!plan || !pack) {
    return null;
  }
  const planAt = plan.paidAt.getTime();
  const endsAt = new Date(planAt + CARD_VERIFICATION_WAIT_DAYS * DAY_MS);
  return plan.receiptId !== null &&
    pack.receiptId !== null &&
    plan.receiptId !== pack.receiptId &&
    plan.kind === "subscription" &&
    pack.kind === "credit_pack" &&
    planAt >= joinedAt.getTime() &&
    planAt <= joinedAt.getTime() + FIRST_PLAN_WINDOW_MS &&
    pack.paidAt.getTime() < planAt + regularWaitDays * DAY_MS &&
    failedBankChecks(plan) &&
    failedBankChecks(pack) &&
    now < endsAt &&
    cardPayments.some((payment) => payment.retained) &&
    !cardPayments.some((payment) => payment.retained && payment.threeDsVerified)
    ? endsAt
    : null;
}

export function earliestCardVerificationSignup(now: Date): Date {
  return new Date(
    now.getTime() - CARD_VERIFICATION_WAIT_DAYS * DAY_MS - FIRST_PLAN_WINDOW_MS,
  );
}
