/**
 * An admin refund whose answer was lost (process killed, connection gone) is
 * booked on the next try and never sent a second time (real DB, fake Stripe).
 */

import "server-only";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import Stripe from "stripe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { paymentRefunds, paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { stripeAdminTools } from "./admin";
import { StripeProvider } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const PAID_MINOR = 2000;

/** Refunds one charge; `die` cuts the connection before or after it did. */
function fakeStripe(): {
  refunds: {
    id: string;
    amount: number;
    key: string;
    confirmationId: string | null;
  }[];
  die: { at?: "before" | "after" };
  state: { status: Stripe.Refund["status"] };
} {
  const refunds: ReturnType<typeof fakeStripe>["refunds"] = [];
  const die: { at?: "before" | "after" } = {};
  const state: { status: Stripe.Refund["status"] } = { status: "succeeded" };
  const refunded = (): number =>
    refunds.reduce((sum, { amount }) => sum + amount, 0);
  const toRefund = ({
    id,
    amount,
    confirmationId,
  }: {
    id: string;
    amount: number;
    confirmationId: string | null;
  }): Pick<
    Stripe.Refund,
    | "id"
    | "amount"
    | "charge"
    | "created"
    | "currency"
    | "metadata"
    | "object"
    | "status"
  > => ({
    id,
    object: "refund",
    amount,
    charge: "ch_fixture",
    created: 1_800_000_000,
    currency: "eur",
    status: state.status,
    metadata: confirmationId ? { confirmationId } : {},
  });
  const answer = async (
    url: string | Request | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const { pathname } = new URL(String(url));
    if (pathname === "/v1/charges/ch_fixture") {
      return Response.json({
        id: "ch_fixture",
        object: "charge",
        amount: PAID_MINOR,
        amount_refunded: refunded(),
        currency: "eur",
        created: 1_800_000_000,
        customer: null,
      });
    }
    if (init?.method !== "POST") {
      return Response.json({
        object: "list",
        has_more: false,
        data: refunds.map(toRefund),
      });
    }
    if (die.at === "before") {
      return Response.error();
    }
    const key = new Headers(init.headers).get("Idempotency-Key") ?? "";
    let refund = refunds.find((known) => known.key === key);
    if (!refund) {
      const body = new URLSearchParams(String(init.body));
      const amount = Number(body.get("amount")) || PAID_MINOR - refunded();
      refund = {
        id: `re_${refunds.length + 1}`,
        amount,
        key,
        confirmationId: body.get("metadata[confirmationId]"),
      };
      refunds.push(refund);
    }
    return die.at === "after"
      ? Promise.reject(new TypeError("connection closed"))
      : Response.json(toRefund(refund));
  };
  vi.spyOn(StripeProvider, "getStripe").mockReturnValue(
    new Stripe("sk_test_refund_fixture", {
      maxNetworkRetries: 0,
      httpClient: Stripe.createFetchHttpClient(
        Object.assign(answer, { preconnect: (): undefined => undefined }),
      ),
    }),
  );
  return { refunds, die, state };
}

describe("admin refund through Stripe", () => {
  let userId: string;
  let transactionId: string;

  beforeEach(async () => {
    const created = await createTestUser(
      `admin-refund-${crypto.randomUUID()}@example.test`,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    userId = created.data.user.id;
    transactionId = crypto.randomUUID();
    await db.insert(paymentTransactions).values({
      id: transactionId,
      userId,
      providerPaymentIntentId: `pi_${transactionId}`,
      amount: "20.00",
      currency: "EUR",
      status: PaymentStatus.SUCCEEDED,
      provider: PaymentProvider.STRIPE,
      mode: CheckoutMode.PAYMENT,
    });
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
    await deleteTestUser(userId);
  });

  const refund = (
    amount?: number,
    confirmationId?: string,
  ): ReturnType<typeof stripeAdminTools.createRefund> =>
    stripeAdminTools.createRefund(
      userId,
      { transactionId, amount, confirmationId },
      defaultLocale,
      logger,
    );
  const booked = (): Promise<{ amount: string }[]> =>
    db
      .select({ amount: paymentRefunds.amount })
      .from(paymentRefunds)
      .where(eq(paymentRefunds.transactionId, transactionId));

  it.each(["before", "after"] as const)(
    "sends a part refund once when the connection died %s Stripe made it",
    async (at) => {
      const stripe = fakeStripe();
      stripe.die.at = at;
      expect((await refund(5)).success).toBe(false);
      expect(await booked()).toEqual([]);

      stripe.die.at = undefined;
      const again = await refund(5);
      expect(again.success && again.data.refund.amount).toBe(5);
      expect(stripe.refunds).toHaveLength(1);
      expect(await booked()).toEqual([{ amount: "5.00" }]);
    },
  );

  it("lets a second part refund of the same amount through", async () => {
    const stripe = fakeStripe();
    expect((await refund(5)).success).toBe(true);
    expect((await refund(5)).success).toBe(true);
    expect(stripe.refunds).toHaveLength(2);
    expect(await booked()).toEqual([{ amount: "10.00" }]);
  });

  it("counts a confirmed refund once and a second confirmed one of the same amount again", async () => {
    const stripe = fakeStripe();
    const [first, second] = [crypto.randomUUID(), crypto.randomUUID()];
    expect((await refund(5, first)).success).toBe(true);
    // The answer got lost and the same confirmation arrives again.
    const retried = await refund(7, first);
    expect(retried.success && retried.data.refund.amount).toBe(5);
    expect(stripe.refunds).toHaveLength(1);
    expect((await refund(5, second)).success).toBe(true);
    expect(stripe.refunds).toHaveLength(2);
    expect(await booked()).toEqual([{ amount: "10.00" }]);
  });

  it("only looks up an existing confirmation after a full refund", async () => {
    const stripe = fakeStripe();
    const confirmationId = crypto.randomUUID();
    expect((await refund(undefined, confirmationId)).success).toBe(true);
    await db
      .update(paymentTransactions)
      .set({ status: PaymentStatus.REFUNDED })
      .where(eq(paymentTransactions.id, transactionId));
    expect((await refund(undefined, confirmationId)).success).toBe(true);
    expect((await refund(undefined, crypto.randomUUID())).success).toBe(false);
    expect(stripe.refunds).toHaveLength(1);
  });

  it("books the refund only after Stripe confirms it", async () => {
    const stripe = fakeStripe();
    const confirmationId = crypto.randomUUID();
    stripe.state.status = "pending";
    const pending = await refund(5, confirmationId);
    expect(pending.success && pending.data.refund.status).toBe("pending");
    expect(await booked()).toEqual([]);
    stripe.state.status = "succeeded";
    expect((await refund(5, confirmationId)).success).toBe(true);
    expect(await booked()).toEqual([{ amount: "5.00" }]);
    expect(stripe.refunds).toHaveLength(1);
  });

  it("sends two clicks at the same moment once", async () => {
    const stripe = fakeStripe();
    await Promise.all([refund(), refund()]);
    expect(stripe.refunds).toHaveLength(1);
    expect(await booked()).toEqual([{ amount: "20.00" }]);
  });
});
