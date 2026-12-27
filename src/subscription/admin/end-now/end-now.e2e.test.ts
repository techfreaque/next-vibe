import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { paymentRefunds, paymentTransactions } from "@/payment/db";
import {
  CheckoutMode,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "@/payment/enum";
import { subscriptions } from "@/subscription/db";
import { SubscriptionPlan, SubscriptionStatus } from "@/subscription/enum";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";

import listDefinitions from "../list/definition";
import definitions from "./definition";
import { scopedTranslation } from "./i18n";

describe("E2E: admin immediate subscription termination", () => {
  const e2e = useE2E("subscription/admin/end-now");

  e2e.it(
    "ends a refunded prepaid subscription from its admin list row",
    async (fixture) => {
      await fixture.loginAs(await resolveTestAdminUser());
      const userId = crypto.randomUUID();
      const subscriptionId = crypto.randomUUID();
      const paymentId = crypto.randomUUID();
      const sessionId = `test_${paymentId}`;
      const email = fixture.uniqueEmail("end-now");
      const now = new Date();
      const periodEnd = new Date(now.getTime() + 86_400_000);
      fixture.cleanup(async () => {
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.id, paymentId));
        await db.delete(users).where(eq(users.id, userId));
      });
      await db.insert(users).values({
        id: userId,
        email,
        privateName: "End Now Fixture",
        publicName: "End Now Fixture",
        password: "unused",
        locale: defaultLocale,
      });
      await db.insert(subscriptions).values({
        id: subscriptionId,
        userId,
        provider: PaymentProvider.NOWPAYMENTS,
        providerSubscriptionId: sessionId,
        status: SubscriptionStatus.ACTIVE,
        planId: SubscriptionPlan.SUBSCRIPTION,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      });
      await db.insert(paymentTransactions).values({
        id: paymentId,
        userId,
        provider: PaymentProvider.NOWPAYMENTS,
        providerSessionId: sessionId,
        mode: CheckoutMode.PAYMENT,
        metadata: { type: "subscription", planId: SubscriptionPlan.SUBSCRIPTION },
        status: PaymentStatus.SUCCEEDED,
        amount: "20",
        currency: "EUR",
      });
      await db.insert(paymentRefunds).values({
        userId,
        transactionId: paymentId,
        providerRefundId: crypto.randomUUID(),
        status: RefundStatus.SUCCEEDED,
        amount: "20",
        currency: "EUR",
      });

      const { t } = scopedTranslation.scopedT(defaultLocale);
      const { t: tSubscription } =
        subscriptionTranslation.scopedT(defaultLocale);
      const action = fixture.page.getByRole("button", {
        name: t("action"),
        exact: true,
      });
      await fixture.open(listDefinitions.GET, {
        query: { userId },
        ready: async (page) => {
          await page.getByText(email, { exact: true }).waitFor();
          await action.waitFor();
        },
      });

      await action.click();
      const dialog = fixture.page.getByRole("dialog");
      await dialog
        .getByRole("button", { name: t("action"), exact: true })
        .click();
      const confirmation = fixture.page.getByRole("alertdialog");
      await confirmation.getByText(t("confirm"), { exact: true }).waitFor();
      const call = await fixture.capture(definitions.POST, () =>
        confirmation
          .getByRole("button", { name: t("action"), exact: true })
          .click(),
      );
      expect(call.response).toMatchObject({
        success: true,
        data: { endedSubscriptionId: subscriptionId },
      });
      await action.waitFor({ state: "detached" });
      await fixture.page
        .getByText(tSubscription(SubscriptionStatus.CANCELED), { exact: true })
        .waitFor();
      const [row] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.id, subscriptionId));
      expect(row?.status).toBe(SubscriptionStatus.CANCELED);
      expect(row?.currentPeriodEnd?.getTime()).toBeLessThan(
        periodEnd.getTime(),
      );
    },
  );
});
