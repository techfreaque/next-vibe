import { describe, expect, it, spyOn } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import * as platformSend from "@/messenger/system-mailbox/platform-send";

import {
  paymentDisputes,
  paymentRefunds,
  paymentTransactions,
  paymentWebhooks,
} from "../db";
import {
  CheckoutMode,
  DisputeStatus,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "../enum";
import {
  mapWhopWebhook,
  WHOP_ISSUER_ALERT_EVENT,
} from "../providers/whop/events";
import { disputeStatusFromProvider } from "../refund/dispute-record";
import { scopedTranslation as refundTranslation } from "../refund/i18n";
import { reversalOpsMailConfig, sendReversalOpsMail } from "../refund/ops-mail";
import {
  decideIssuerFlag,
  flaggedPaymentAction,
  isRefundedByUs,
  type IssuerEvent,
  type IssuerFlagCandidate,
  type IssuerFlagDeps,
  reviewIssuerFlag,
} from "./issuer-flag";
import {
  protectiveRefundCases,
  protectiveRefundPayments,
} from "./protective-refund/db";
import { WHOP_PAYMENT_PREFIX } from "./provider-evidence";
import { dossierUrl } from "./review-alert";

const logger = createEndpointLogger(false, "en-US");
const flagged = {
  id: "flagged",
  userId: "u1",
  action: "settled" as const,
};
const candidate = (
  id: string,
  userId: string,
  closedDispute = false,
): IssuerFlagCandidate => ({
  id,
  userId,
  closedDispute,
  amount: "20.00",
  currency: "USD",
});

function split(
  source: Parameters<typeof decideIssuerFlag>[0],
  rows: IssuerFlagCandidate[],
): { refund: string[]; review: string[] } {
  const { refund, review } = decideIssuerFlag(source, rows);
  return {
    refund: refund.map(({ id }) => id),
    review: review.map(({ id }) => id),
  };
}

describe("decideIssuerFlag", () => {
  const mine = candidate("mine", "u1");
  const refunded = { refund: ["mine"], review: [] };
  const reviewed = (id: string): { refund: string[]; review: string[] } => ({
    refund: [],
    review: [id],
  });

  it("refunds every other payment of the same account", () => {
    for (const action of ["refund", "settled", "unknown"] as const) {
      expect(split({ ...flagged, action }, [mine])).toEqual(refunded);
    }
  });

  it("never refunds a linked account, also with the same card", () => {
    expect(split(flagged, [candidate("linked", "u2")])).toEqual(
      reviewed("linked"),
    );
  });

  it("asks a person about a payment whose own dispute is over", () => {
    expect(split(flagged, [candidate("p", "u1", true)])).toEqual(reviewed("p"));
  });

  it("refunds the flagged payment itself only where nobody else does", () => {
    const self = candidate("flagged", "u1");
    expect(split({ ...flagged, action: "refund" }, [self])).toEqual({
      refund: ["flagged"],
      review: [],
    });
    expect(split({ ...flagged, action: "unknown" }, [self])).toEqual(
      reviewed("flagged"),
    );
  });
});

describe("flaggedPaymentAction", () => {
  const alert = (
    type: string | null,
    autoRefunded: boolean | null,
  ): ReturnType<typeof flaggedPaymentAction> =>
    flaggedPaymentAction({ kind: "alert", type, autoRefunded });
  const dispute = (status: string): ReturnType<typeof flaggedPaymentAction> =>
    flaggedPaymentAction({
      kind: "dispute",
      status: disputeStatusFromProvider(status),
    });

  it("early fraud warning: ours to refund unless the provider already did", () => {
    expect(alert("early_fraud_warning", false)).toBe("refund");
    expect(alert("early_fraud_warning", true)).toBe("settled");
  });

  it("dispute alert: ours to refund when the provider did not", () => {
    expect(alert("dispute_alert", false)).toBe("refund");
    expect(alert("dispute_alert", true)).toBe("settled");
  });

  it("Visa rapid dispute resolution: the network already refunded", () => {
    expect(alert("rapid_dispute_resolution", false)).toBe("settled");
  });

  it("Resolution Center case: ours to refund while it is open", () => {
    expect(alert("resolution_center_case", false)).toBe("refund");
    expect(alert("resolution_center_case", true)).toBe("settled");
  });

  it("an alert that does not say goes to a person", () => {
    expect(alert("dispute_alert", null)).toBe("unknown");
    expect(alert("new_type", false)).toBe("unknown");
  });

  it("inquiry: no money moved, ours to refund", () => {
    expect(dispute("warning_needs_response")).toBe("refund");
    expect(dispute("warning_under_review")).toBe("refund");
  });

  it("chargeback: the bank pulls the money", () => {
    for (const status of [
      "needs_response",
      "under_review",
      "generating_response",
      "lost",
      "prevented",
      "charge_refunded",
    ]) {
      expect(dispute(status)).toBe("settled");
    }
  });

  it("a won dispute and a withdrawn inquiry trigger nothing", () => {
    expect(dispute("won")).toBeNull();
    expect(dispute("warning_closed")).toBeNull();
  });
});

it("maps a Whop early fraud warning to the issuer alert event", () => {
  const mapped = mapWhopWebhook(
    {
      id: "msg_fixture",
      type: "dispute_alert.created",
      data: {
        id: "dspa_fixture",
        payment_id: "pay_fixture",
        type: "early_fraud_warning",
        reason: "fraud",
        auto_refunded: false,
      },
    },
    { membership: null, payment: null },
  );
  expect(mapped).toEqual({
    kind: "event",
    event: {
      id: "whop_alert_dspa_fixture",
      type: WHOP_ISSUER_ALERT_EVENT,
      data: {
        id: "dspa_fixture",
        payment_intent: "pay_fixture",
        reason: "fraud",
        issuerAlert: { type: "early_fraud_warning", autoRefunded: false },
      },
    },
  });
});

describe("Whop Resolution Center case", () => {
  const map = (
    outcome: string | null,
    refund: string | null,
  ): ReturnType<typeof mapWhopWebhook> =>
    mapWhopWebhook(
      {
        id: "msg_fixture",
        type: "resolution_center_case.created",
        data: {
          id: "reso_fixture",
          status: outcome ? "closed" : "awaiting_merchant",
          reason: "product_not_received",
          outcome,
          refund,
          payment: { id: "pay_fixture", payment_method_type: "card" },
        },
      },
      { membership: null, payment: null },
    );
  const event = (autoRefunded: boolean): ReturnType<typeof mapWhopWebhook> => ({
    kind: "event",
    event: {
      id: "whop_case_reso_fixture",
      type: WHOP_ISSUER_ALERT_EVENT,
      data: {
        id: "reso_fixture",
        payment_intent: "pay_fixture",
        reason: "product_not_received",
        issuerAlert: { type: "resolution_center_case", autoRefunded },
      },
    },
  });

  it("is handled like an inquiry while it is open", () => {
    expect(map(null, null)).toEqual(event(false));
  });

  it("is settled once somebody refunded it", () => {
    expect(map("customer_won", "merchant")).toEqual(event(true));
    expect(map("merchant_won", "platform")).toEqual(event(true));
  });

  it("triggers nothing when it was withdrawn or decided for us", () => {
    expect(map("withdrawn", "none").kind).toBe("ignored");
    expect(map("merchant_won", "none").kind).toBe("ignored");
  });
});

it("refunds the buyer's open payments once, never a disputed or refunded one", async () => {
  await pgliteReady;
  const created = await createTestUser(
    `issuer-flag-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const intents: string[] = [];
  const pay = async (
    status: (typeof PaymentStatus)[keyof typeof PaymentStatus],
    provider: (typeof PaymentProvider)[keyof typeof PaymentProvider] = PaymentProvider.WHOP,
    threeDsVerified = false,
    profile = `user_${userId}`,
  ): Promise<string> => {
    const intent = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
    intents.push(intent);
    // A Stripe payment stays without card evidence.
    if (provider === PaymentProvider.WHOP) {
      await db.insert(paymentWebhooks).values({
        providerEventId: `${WHOP_PAYMENT_PREFIX}${intent}`,
        eventType: "checkout.session.completed",
        processed: true,
        data: JSON.stringify({
          data: {
            id: intent,
            payment_method_type: "card",
            three_ds_verified: threeDsVerified,
            user: { id: profile },
            payment_instrument: {
              card: {
                brand: "visa",
                issuer_identification_number: "42424242",
                last4: "4242",
                exp_month: 1,
                exp_year: 2030,
              },
            },
          },
        }),
      });
    }
    const [row] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        providerSessionId: `ch_${intent}`,
        providerPaymentIntentId: intent,
        amount: "20.00",
        currency: "USD",
        provider,
        mode: CheckoutMode.PAYMENT,
        status,
      })
      .returning({ id: paymentTransactions.id });
    return row?.id ?? "";
  };
  try {
    const flaggedId = await pay(PaymentStatus.REFUNDED);
    const open = await pay(PaymentStatus.SUCCEEDED);
    const disputed = await pay(PaymentStatus.SUCCEEDED);
    await pay(PaymentStatus.REFUNDED);
    await db.insert(paymentDisputes).values({
      userId,
      transactionId: disputed,
      providerDisputeId: `dp_${disputed}`,
      amount: "20.00",
      currency: "USD",
      status: DisputeStatus.NEEDS_RESPONSE,
      reason: "fraudulent",
    });
    const alerts: string[] = [];
    const refunds: { userId: string; paymentIds: string[] }[] = [];
    let starts = true;
    const deps: IssuerFlagDeps = {
      alert: async ({ content }) => {
        alerts.push([
          ...(content.sections ?? []).flatMap(({ paragraphs }) => paragraphs),
          ...(content.tables ?? []).flatMap(({ rows }) => rows.map((row) => row.join(": "))),
        ].join("\n"));
        return true;
      },
      refund: async (request) => {
        refunds.push(request);
        return starts;
      },
      resume: async ({ caseId: resumed }) => {
        resumes.push(resumed);
      },
    };
    const resumes: string[] = [];
    const settled: IssuerEvent = {
      kind: "dispute",
      status: DisputeStatus.NEEDS_RESPONSE,
    };
    const warning: IssuerEvent = {
      kind: "alert",
      type: "early_fraud_warning",
      autoRefunded: false,
    };
    const input = {
      transactionId: flaggedId,
      reason: "product_not_received",
      event: settled,
    };
    // A dispute we won or one that was withdrawn: nothing happens.
    for (const status of [DisputeStatus.WON, DisputeStatus.WARNING_CLOSED]) {
      expect(
        await reviewIssuerFlag(
          { ...input, event: { kind: "dispute", status } },
          logger,
          deps,
        ),
      ).toEqual({ refund: [], review: [] });
    }
    expect(alerts).toEqual([]);
    expect(await reviewIssuerFlag(input, logger, deps)).toEqual({
      refund: [open],
      review: [],
    });
    expect(refunds).toEqual([{ userId, paymentIds: [open] }]);
    expect(alerts[0]).toContain("A protective refund was started");
    expect(alerts[0]).toContain(`${open.slice(0, 8)}: $20.00`);
    expect(alerts[0]).not.toContain(disputed.slice(0, 8));
    const [marked] = await db
      .select({ metadata: paymentTransactions.metadata })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, open));
    expect(marked?.metadata).toMatchObject({
      issuerFlag: { paymentId: flaggedId, reason: "product_not_received" },
    });

    // 3D Secure, another buyer profile and missing card evidence change
    // nothing; a payment whose own dispute we won goes to a person.
    const more = [
      await pay(PaymentStatus.SUCCEEDED, PaymentProvider.WHOP, true),
      await pay(
        PaymentStatus.SUCCEEDED,
        PaymentProvider.WHOP,
        false,
        `other_${userId}`,
      ),
      await pay(PaymentStatus.SUCCEEDED, PaymentProvider.STRIPE),
    ];
    const won = await pay(PaymentStatus.SUCCEEDED);
    await db.insert(paymentDisputes).values({
      userId,
      transactionId: won,
      providerDisputeId: `dp_${won}`,
      amount: "20.00",
      currency: "USD",
      status: DisputeStatus.WON,
      reason: "fraudulent",
    });
    const wide = await reviewIssuerFlag(input, logger, deps);
    expect(wide.refund.toSorted()).toEqual([open, ...more].toSorted());
    expect(wide.review).toEqual([won]);
    await db
      .update(paymentTransactions)
      .set({ status: PaymentStatus.REFUNDED })
      .where(inArray(paymentTransactions.id, [...more, won]));

    alerts.length = 1;
    starts = false;
    await reviewIssuerFlag(input, logger, deps);
    expect(alerts[1]).toContain("could not start");

    // The flagged payment itself: refunded by us on a warning nobody acted
    // on, left alone once the bank or the provider returns its money.
    refunds.length = 0;
    const own = { transactionId: open, reason: "fraud" };
    expect(
      await reviewIssuerFlag({ ...own, event: settled }, logger, deps),
    ).toEqual({
      refund: [],
      review: [],
    });
    expect(
      await reviewIssuerFlag({ ...own, event: warning }, logger, deps),
    ).toEqual({
      refund: [open],
      review: [],
    });
    // An inquiry has a dispute row of its own and is still ours to refund.
    expect(
      await reviewIssuerFlag(
        {
          transactionId: disputed,
          reason: null,
          event: {
            kind: "dispute",
            status: DisputeStatus.WARNING_NEEDS_RESPONSE,
          },
        },
        logger,
        deps,
      ),
    ).toEqual({ refund: expect.arrayContaining([disputed, open]), review: [] });
    await reviewIssuerFlag(input, logger, deps);

    // Once the payment sits in a protective case, no alert picks it up again.
    const caseId = crypto.randomUUID();
    await db.insert(protectiveRefundCases).values({
      id: caseId,
      userId,
      scope: "payment",
      trigger: "risk_rule",
    });
    await db
      .insert(protectiveRefundPayments)
      .values({ caseId, paymentId: open });
    refunds.length = 0;
    expect(await reviewIssuerFlag(input, logger, deps)).toEqual({
      refund: [],
      review: [],
    });
    expect(refunds).toEqual([]);
    expect(resumes).toEqual([]);
    const [paid] = await db
      .select({ intent: paymentTransactions.providerPaymentIntentId })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, open));
    const refundedByUs = (): Promise<boolean> =>
      isRefundedByUs(PaymentProvider.WHOP, paid?.intent ?? "");
    expect(await refundedByUs()).toBe(false);
    await db
      .update(protectiveRefundPayments)
      .set({ status: "refunded" })
      .where(eq(protectiveRefundPayments.paymentId, open));
    expect(await refundedByUs()).toBe(true);

    // The engine left it alone because of a warning of its own: that
    // warning's event continues the case, once.
    await db
      .update(protectiveRefundPayments)
      .set({ status: "unsupported" })
      .where(eq(protectiveRefundPayments.paymentId, open));
    expect(await refundedByUs()).toBe(false);
    await reviewIssuerFlag({ ...own, event: warning }, logger, deps);
    await reviewIssuerFlag({ ...own, event: warning }, logger, deps);
    expect(resumes).toEqual([caseId]);
    expect(refunds).toEqual([]);
    await db
      .update(paymentTransactions)
      .set({
        metadata: {
          issuerFlag: { paymentId: flaggedId, reason: "product_not_received" },
        },
      })
      .where(eq(paymentTransactions.id, open));

    // The confirmed refund mails amount, reason and dossier link.
    await db.insert(paymentRefunds).values({
      userId,
      transactionId: open,
      providerRefundId: `rf_${open}`,
      amount: "20.00",
      currency: "USD",
      status: RefundStatus.SUCCEEDED,
      metadata: { source: "protective" },
    });
    const enabled = spyOn(reversalOpsMailConfig, "enabled").mockReturnValue(
      true,
    );
    const send = spyOn(platformSend, "sendViaPlatformMailer").mockResolvedValue(
      {
        ok: true,
        detail: "sent",
      },
    );
    try {
      await sendReversalOpsMail({ kind: "protective", caseId }, "sent", logger);
      await sendReversalOpsMail({ kind: "protective", caseId }, "sent", logger);
      expect(send).toHaveBeenCalledTimes(1);
      const [mail] = send.mock.calls[0] ?? [];
      const [to, ccEmail] = conversionMailRecipients();
      expect(mail?.to).toBe(to);
      expect(mail?.ccEmail).toBe(ccEmail);
      expect(mail?.text).toContain("Amount: USD\u00a020.00");
      expect(mail?.text).toContain(
        `the issuer or the customer in the Resolution Center flagged payment ${flaggedId.slice(0, 8)} from the same buyer`,
      );
      expect(mail?.text).toContain(`Dossier: ${dossierUrl(userId)}`);
    } finally {
      enabled.mockRestore();
      send.mockRestore();
    }
  } finally {
    await db
      .delete(protectiveRefundPayments)
      .where(
        inArray(
          protectiveRefundPayments.caseId,
          db
            .select({ id: protectiveRefundCases.id })
            .from(protectiveRefundCases)
            .where(eq(protectiveRefundCases.userId, userId)),
        ),
      );
    await db
      .delete(protectiveRefundCases)
      .where(eq(protectiveRefundCases.userId, userId));
    await deleteTestUser(userId);
    await db
      .delete(paymentTransactions)
      .where(inArray(paymentTransactions.providerPaymentIntentId, intents));
    for (const intent of intents) {
      await db
        .delete(paymentWebhooks)
        .where(
          eq(
            paymentWebhooks.providerEventId,
            `${WHOP_PAYMENT_PREFIX}${intent}`,
          ),
        );
    }
  }
}, 30_000);

it("labels an ordinary refund from its own persisted source", async () => {
  await pgliteReady;
  const paymentId = crypto.randomUUID();
  const enabled = spyOn(reversalOpsMailConfig, "enabled").mockReturnValue(true);
  const send = spyOn(platformSend, "sendViaPlatformMailer").mockResolvedValue({
    ok: true,
    detail: "sent",
  });
  const { t } = refundTranslation.scopedT(getInternalMailLocale());
  try {
    await db.insert(paymentTransactions).values({
      id: paymentId,
      provider: PaymentProvider.WHOP,
      amount: "8.00",
      currency: "EUR",
      status: PaymentStatus.SUCCEEDED,
    });
    const ordinary = [
      { source: "webhook", trigger: t("opsMail.standard") },
      { source: "admin", trigger: t("opsMail.admin") },
    ];
    for (const [index, { source, trigger }] of ordinary.entries()) {
      const reference = `rf_${paymentId}_${source}`;
      await db.insert(paymentRefunds).values({
        transactionId: paymentId,
        providerRefundId: reference,
        amount: "4.00",
        currency: "EUR",
        status: RefundStatus.SUCCEEDED,
        metadata: { source, providerReason: "requested_by_customer" },
      });
      await sendReversalOpsMail(
        { kind: "refund", transactionId: paymentId, reference },
        "sent",
        logger,
      );
      expect(send.mock.calls[index]?.[0].text).toContain(trigger);
    }
    expect(send).toHaveBeenCalledTimes(2);
  } finally {
    enabled.mockRestore();
    send.mockRestore();
    await db.delete(paymentTransactions).where(eq(paymentTransactions.id, paymentId));
  }
}, 30_000);
