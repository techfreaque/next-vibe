import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterEach, describe, expect, it, vi } from "vitest";

import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import * as whopApi from "@/payment/providers/whop/api";

import { formatRenewalCharge } from "./planned-change-format";
import { readWhopRenewalCharge, renewalChargeOf } from "./renewal-charge";

const logger = createEndpointLogger(false, "en-GLOBAL");
const membershipId = "mem_renewal_charge_fixture";
const periodEnd = new Date(Date.now() + 14 * 86_400_000);
const membership = {
  id: membershipId,
  status: "active",
  variant_id: "plan_eur_fixture",
  current_period_end: periodEnd.toISOString(),
  promo_code_id: null,
  renewal_price: 20,
};
const variant = {
  id: "plan_eur_fixture",
  billing_type: "renewal",
  currency: "eur",
  adaptive_pricing_enabled: false,
  tax_type: "inclusive",
};

describe("renewal charge", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("states the charged currency on every page, never the page's own", () => {
    const charge = renewalChargeOf(membership, variant);
    expect(charge).toEqual({ currency: "EUR", amountMinor: 2000 });
    if (charge) {
      expect(formatRenewalCharge(charge, "en-GLOBAL")).toContain("€");
      expect(formatRenewalCharge(charge, "en-GLOBAL")).not.toContain("$");
    }
  });

  it("gives no amount when Whop may convert, discount or tax the price", () => {
    for (const change of [
      { adaptive_pricing_enabled: true },
      { adaptive_pricing_enabled: undefined },
      { tax_type: "exclusive" },
      { currency: null },
    ]) {
      expect(renewalChargeOf(membership, { ...variant, ...change })).toBeNull();
    }
    expect(
      renewalChargeOf({ ...membership, promo_code_id: "promo" }, variant),
    ).toBeNull();
    expect(
      renewalChargeOf(
        { ...membership, renewal_price: { amount: 20, currency: "usd" } },
        variant,
      ),
    ).toBeNull();
  });

  it("asks Whop once per period and ignores the settled amount", async () => {
    const created = await createTestUser(
      `renewal-charge-${Date.now()}@example.com`,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const userId = created.data.user.id;
    try {
      await db.insert(paymentTransactions).values({
        userId,
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        // Settled with us in another currency than the customer paid.
        amount: "18.60",
        currency: "USD",
        status: PaymentStatus.SUCCEEDED,
        metadata: { subscriptionId: membershipId },
      });
      const readMembership = vi
        .spyOn(whopApi, "getWhopPlanChangeMembership")
        .mockResolvedValue({ ok: true, data: membership });
      const readVariant = vi
        .spyOn(whopApi, "getWhopVariant")
        .mockResolvedValue({ ok: true, data: variant });
      const read = (
        askProvider: boolean,
        end = periodEnd,
      ): ReturnType<typeof readWhopRenewalCharge> =>
        readWhopRenewalCharge({
          userId,
          membershipId,
          periodEnd: end,
          askProvider,
          logger,
        });
      const expected = { currency: "EUR", amountMinor: 2000 };
      expect(await read(false)).toBeNull();
      expect(readMembership).not.toHaveBeenCalled();
      expect(readVariant).not.toHaveBeenCalled();
      expect(await read(true)).toEqual(expected);
      expect(await read(true)).toEqual(expected);
      expect(await read(false)).toEqual(expected);
      expect(readMembership).toHaveBeenCalledTimes(1);
      expect(readVariant).toHaveBeenCalledTimes(1);
      // Another period: the kept answer no longer counts.
      const later = new Date(periodEnd.getTime() + 30 * 86_400_000);
      expect(await read(false, later)).toBeNull();
      expect(await read(true, later)).toBeNull();
    } finally {
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.userId, userId));
      await deleteTestUser(userId);
    }
  });
});
