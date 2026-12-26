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
import { mapWhopWebhook, WHOP_ISSUER_ALERT_EVENT } from "../providers/whop/events";
import { reversalOpsMailConfig, sendReversalOpsMail } from "../refund/ops-mail";
import {
  decideIssuerFlag,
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
const buyer = { providerAccount: "buyer-1", threeDsVerified: false };
const flagged = {
  id: "flagged",
  userId: "u1",
  reason: "dispute_alert",
  evidence: buyer,
};
const candidate = (
  id: string,
  userId: string,
  evidence: IssuerFlagCandidate["evidence"],
): IssuerFlagCandidate => ({
  id,
  userId,
  evidence,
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
  const mine = candidate("mine", "u1", buyer);
  const refunded = { refund: ["mine"], review: [] };
  const reviewed = (id: string): { refund: string[]; review: string[] } => ({
    refund: [],
    review: [id],
  });

  it("refunds the same buyer on the same account without 3D Secure", () => {
    for (const reason of ["dispute_alert", "fraud", "fraudulent"]) {
      expect(split({ ...flagged, reason }, [mine])).toEqual(refunded);
    }
  });

  it("never refunds a linked account, also with the same buyer and card", () => {
    expect(split(flagged, [candidate("linked", "u2", buyer)])).toEqual(
      reviewed("linked"),
    );
  });

  it("never refunds a payment with 3D Secure or an unknown result", () => {
    for (const threeDsVerified of [true, null, undefined]) {
      expect(
        split(flagged, [candidate("p", "u1", { ...buyer, threeDsVerified })]),
      ).toEqual(reviewed("p"));
    }
  });

  it("never refunds another or an unknown buyer profile", () => {
    expect(
      split(flagged, [
        candidate("p", "u1", { ...buyer, providerAccount: "buyer-2" }),
      ]),
    ).toEqual(reviewed("p"));
    expect(split(flagged, [candidate("p", "u1", undefined)])).toEqual(
      reviewed("p"),
    );
    const unknown = { threeDsVerified: false };
    expect(
      split({ ...flagged, evidence: unknown }, [
        candidate("p", "u1", unknown),
      ]),
    ).toEqual(reviewed("p"));
  });

  it("never refunds on a dispute that is not about fraud", () => {
    for (const reason of ["product_not_received", null]) {
      expect(split({ ...flagged, reason }, [mine])).toEqual(reviewed("mine"));
    }
  });

  it("never refunds the flagged payment itself", () => {
    expect(split(flagged, [candidate("flagged", "u1", buyer)])).toEqual(
      reviewed("flagged"),
    );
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
        status: "early_fraud_warning",
      },
    },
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
  ): Promise<string> => {
    const intent = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
    intents.push(intent);
    await db.insert(paymentWebhooks).values({
      providerEventId: `${WHOP_PAYMENT_PREFIX}${intent}`,
      eventType: "checkout.session.completed",
      processed: true,
      data: JSON.stringify({
        data: {
          id: intent,
          payment_method_type: "card",
          three_ds_verified: false,
          user: { id: `user_${userId}` },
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
    const [row] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        providerSessionId: `ch_${intent}`,
        providerPaymentIntentId: intent,
        amount: "20.00",
        currency: "USD",
        provider: PaymentProvider.WHOP,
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
      alert: async ({ lines }) => {
        alerts.push(lines.join("\n"));
        return true;
      },
      refund: async (request) => {
        refunds.push(request);
        return starts;
      },
    };
    const input = { transactionId: flaggedId, reason: "dispute_alert" };
    expect(await reviewIssuerFlag(input, logger, deps)).toEqual({
      refund: [open],
      review: [],
    });
    expect(refunds).toEqual([{ userId, paymentIds: [open] }]);
    expect(alerts[0]).toContain("Protective refund started");
    expect(alerts[0]).toContain(`${open}: 20.00 USD`);
    expect(alerts[0]).not.toContain(disputed);
    const [marked] = await db
      .select({ metadata: paymentTransactions.metadata })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, open));
    expect(marked?.metadata).toMatchObject({
      issuerFlag: { paymentId: flaggedId, reason: "dispute_alert" },
    });

    starts = false;
    await reviewIssuerFlag(input, logger, deps);
    expect(alerts[1]).toContain("could not start");

    // A warning without a refund or dispute leaves the flagged payment open:
    // a person decides on it.
    refunds.length = 0;
    expect(
      await reviewIssuerFlag(
        { transactionId: open, reason: "fraud" },
        logger,
        deps,
      ),
    ).toEqual({ refund: [], review: [open] });
    expect(refunds).toEqual([]);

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
    expect(await reviewIssuerFlag(input, logger, deps)).toEqual({
      refund: [],
      review: [],
    });
    expect(refunds).toEqual([]);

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
      { ok: true, detail: "sent" },
    );
    try {
      await sendReversalOpsMail({ kind: "protective", caseId }, "sent", logger);
      await sendReversalOpsMail({ kind: "protective", caseId }, "sent", logger);
      expect(send).toHaveBeenCalledTimes(1);
      const [mail] = send.mock.calls[0] ?? [];
      const [to, ccEmail] = conversionMailRecipients();
      expect(mail?.to).toBe(to);
      expect(mail?.ccEmail).toBe(ccEmail);
      expect(mail?.text).toContain("Amount: 20.00 USD");
      expect(mail?.text).toContain(
        `the card issuer flagged payment ${flaggedId} of the same buyer (dispute_alert)`,
      );
      expect(mail?.text).toContain(`Dossier: ${dossierUrl(userId)}`);
    } finally {
      enabled.mockRestore();
      send.mockRestore();
    }
  } finally {
    await db.delete(protectiveRefundPayments).where(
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
