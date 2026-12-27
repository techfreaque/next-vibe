import { expect, it } from "bun:test";

import { whopPaymentNeedsWatch } from "./watchlist-trigger";

it("uses the renewal billing reason even when Whop copies first-period metadata", () => {
  const body = (zipCheck: string): string => JSON.stringify({
    id: "msg_planned_renewal",
    type: "payment.succeeded",
    data: {
      id: "pay_planned_renewal",
      payment_method_type: "card",
      three_ds_verified: false,
      avs_check: "UNAVAILABLE",
      billing_reason: "subscription_cycle",
      metadata: { type: "subscription" },
      verification_checks: { zip_code: zipCheck },
    },
  });
  expect(whopPaymentNeedsWatch(body("UNAVAILABLE"))).toBe(false);
  expect(whopPaymentNeedsWatch(body("FAIL"))).toBe(true);
});
