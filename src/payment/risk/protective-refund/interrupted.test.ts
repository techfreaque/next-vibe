/**
 * A protective refund whose process is killed is carried on and paid exactly
 * once, whatever the step it died at (real DB, provider kept in a file).
 */

import "server-only";

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";

import { paymentRefunds, paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import {
  protectiveRefundCases,
  protectiveRefundMemberships,
  protectiveRefundPayments,
} from "./db";
import { listResumableCases, resumeCase } from "./engine";
import {
  fileProvider,
  type InterruptedStep,
  interruptedSteps,
  providerBookings,
} from "./interrupted-test-fixture";
import { listOverdueCaseWork } from "./settlement";

const logger = createEndpointLogger(false, defaultLocale);
const directory = mkdtempSync(join(tmpdir(), "protective-refund-"));
const HOUR_MS = 60 * 60 * 1000;

describe("a protective refund whose process was killed", () => {
  let userId: string;

  beforeAll(async () => {
    const created = await createTestUser(
      `protective-interrupted-${crypto.randomUUID()}@example.test`,
    );
    expect(created.success).toBe(true);
    if (created.success) {
      userId = created.data.user.id;
    }
  });

  afterAll(async () => {
    const cases = await db
      .select({ id: protectiveRefundCases.id })
      .from(protectiveRefundCases)
      .where(eq(protectiveRefundCases.userId, userId));
    for (const { id } of cases) {
      await db
        .delete(protectiveRefundMemberships)
        .where(eq(protectiveRefundMemberships.caseId, id));
      await db
        .delete(protectiveRefundPayments)
        .where(eq(protectiveRefundPayments.caseId, id));
      await db
        .delete(protectiveRefundCases)
        .where(eq(protectiveRefundCases.id, id));
    }
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
    await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
    await deleteTestUser(userId);
    rmSync(directory, { recursive: true, force: true });
  });

  async function killAt(
    step: InterruptedStep,
    file: string,
    paymentId: string,
  ): Promise<void> {
    const child = Bun.spawn(
      [
        process.execPath,
        "--preload",
        "./src/vibe/agent/ai-stream/testing/setup-tests.ts",
        "-e",
        `const { runProtectiveRefund } = await import("./src/payment/risk/protective-refund/engine");
         const { fileProvider } = await import("./src/payment/risk/protective-refund/interrupted-test-fixture");
         const { createEndpointLogger } = await import("./src/vibe/logger/server");
         const [file, step, userId, paymentId] = process.env.INTERRUPTED.split("|");
         await runProtectiveRefund({ actorUserId: userId, scope: { kind: "payment", paymentId } }, createEndpointLogger(false, "en-GLOBAL"), fileProvider(file, step));
         process.exit(3);`,
      ],
      {
        env: {
          ...process.env,
          INTERRUPTED: [file, step, userId, paymentId].join("|"),
        },
        stderr: "inherit",
      },
    );
    await child.exited;
    expect(child.signalCode).toBe("SIGKILL");
  }

  it.each(interruptedSteps)(
    "is paid once when it died %s",
    async (step) => {
      const file = join(directory, crypto.randomUUID());
      const paymentId = crypto.randomUUID();
      const membershipId = `mem_${paymentId}`;
      const provider = fileProvider(file);
      await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
      await db.insert(subscriptions).values({
        userId,
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        status: SubscriptionStatus.ACTIVE,
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: membershipId,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * HOUR_MS),
      });
      await db.insert(paymentTransactions).values({
        id: paymentId,
        userId,
        providerPaymentIntentId: `pay_${paymentId}`,
        amount: "10.20",
        currency: "EUR",
        status: PaymentStatus.SUCCEEDED,
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        metadata: { subscriptionId: membershipId },
      });
      await killAt(step, file, paymentId);

      const [marker] = await db
        .select({ caseId: protectiveRefundPayments.caseId })
        .from(protectiveRefundPayments)
        .where(eq(protectiveRefundPayments.paymentId, paymentId));
      if (!marker) {
        expect.unreachable("the case was not stored before the process died");
      }
      const { caseId } = marker;
      const waits = async (): Promise<boolean> =>
        (await listResumableCases(1000)).some((row) => row.caseId === caseId);
      const overdue = async (): Promise<string[]> =>
        (await listOverdueCaseWork(new Date(Date.now() - HOUR_MS)))
          .filter((row) => row.caseId === caseId)
          .map(({ item }) => item);

      // Another process may still be at it: nobody touches a fresh case.
      expect(await waits()).toBe(false);
      const before = providerBookings(file).length;
      await resumeCase({ caseId, userId }, logger, provider);
      if (step === "before the refund is sent") {
        expect(providerBookings(file)).toEqual([
          expect.objectContaining({ kind: "cancel" }),
        ]);
      }
      expect(providerBookings(file).length).toBeGreaterThanOrEqual(before);

      const old = new Date(Date.now() - 2 * HOUR_MS);
      await db
        .update(protectiveRefundCases)
        .set({ createdAt: old })
        .where(eq(protectiveRefundCases.id, caseId));
      const [open] = await db
        .select({
          dispatchStartedAt: protectiveRefundPayments.dispatchStartedAt,
        })
        .from(protectiveRefundPayments)
        .where(eq(protectiveRefundPayments.paymentId, paymentId));
      if (open?.dispatchStartedAt) {
        await db
          .update(protectiveRefundPayments)
          .set({ dispatchStartedAt: old })
          .where(eq(protectiveRefundPayments.paymentId, paymentId));
      }
      const [stored] = await db
        .select({ completedAt: protectiveRefundCases.completedAt })
        .from(protectiveRefundCases)
        .where(eq(protectiveRefundCases.id, caseId));
      if (!stored?.completedAt) {
        expect(await waits()).toBe(true);
        expect(await overdue()).not.toEqual([]);
        // The task runs on both servers for a moment during a takeover.
        await Promise.all([
          resumeCase({ caseId, userId }, logger, provider),
          resumeCase({ caseId, userId }, logger, provider),
        ]);
      }

      const done = await resumeCase({ caseId, userId }, logger, provider);
      expect(done.success && done.data).toMatchObject({
        complete: true,
        payments: [{ paymentId, status: "refunded" }],
      });
      expect(
        providerBookings(file).filter(({ kind }) => kind === "refund"),
      ).toEqual([expect.objectContaining({ id: paymentId })]);
      expect(
        await db
          .select({ amount: paymentRefunds.amount })
          .from(paymentRefunds)
          .where(eq(paymentRefunds.transactionId, paymentId)),
      ).toEqual([{ amount: "10.20" }]);
      const [plan] = await db
        .select({ status: subscriptions.status })
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(plan?.status).toBe(SubscriptionStatus.CANCELED);
      expect(await waits()).toBe(false);
      expect(await overdue()).toEqual([]);
    },
    120_000,
  );
});
