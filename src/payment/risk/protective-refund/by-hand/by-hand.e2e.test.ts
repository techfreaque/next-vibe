import { eq } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import { OversightView } from "@/payment/risk/oversight/enum";
import { scopedTranslation as oversightTranslation } from "@/payment/risk/oversight/i18n";

import { protectiveRefundCases, protectiveRefundPayments } from "../db";
import { scopedTranslation } from "../i18n";

describe("Crypto refund sent by hand", () => {
  const e2e = useE2E("payment-risk/refunded-by-hand");
  e2e.it(
    "is recorded from the payment oversight list and leaves it",
    async (fixtures) => {
      const buyer = await createE2ECreditUser("refund-by-hand", 0);
      const caseId = crypto.randomUUID();
      const paymentId = crypto.randomUUID();
      fixtures.cleanup(buyer.remove);
      fixtures.cleanup(async () => {
        await db
          .delete(protectiveRefundPayments)
          .where(eq(protectiveRefundPayments.caseId, caseId));
        await db
          .delete(protectiveRefundCases)
          .where(eq(protectiveRefundCases.id, caseId));
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.id, paymentId));
      });
      await db.insert(paymentTransactions).values({
        id: paymentId,
        userId: buyer.user.id,
        provider: PaymentProvider.NOWPAYMENTS,
        status: PaymentStatus.SUCCEEDED,
        amount: "20.00",
        currency: "USD",
      });
      // Oldest first in the list; the notice counts as sent, so no mail leaves.
      await db.insert(protectiveRefundCases).values({
        id: caseId,
        userId: buyer.user.id,
        scope: "user",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        mailClaimedAt: new Date(),
        mailSentAt: new Date(),
      });
      await db
        .insert(protectiveRefundPayments)
        .values({ caseId, paymentId, status: "unsupported" });

      await authAtlas(fixtures, await resolveTestAdminUser());
      const { page } = fixtures;
      const { t } = scopedTranslation.scopedT("en-US");
      const { t: oversightT } = oversightTranslation.scopedT("en-US");
      const view = page.getByText(oversightT(OversightView.CRYPTO_REFUNDS), {
        exact: true,
      });
      await fixtures.gotoReady(
        "/tools/payment-risk-oversight",
        () => view.first().waitFor(),
        "en-US",
      );
      await view.first().click();
      await page.getByText(paymentId).waitFor();
      await page
        .getByRole("button", { name: t("byHand.title"), exact: true })
        .first()
        .click();
      const heading = page.getByRole("heading", {
        name: t("byHand.title"),
        exact: true,
      });
      await heading.waitFor();
      expect(await heading.count()).toBe(1);
      const reference = `0x${crypto.randomUUID().replaceAll("-", "")}`;
      await page
        .getByRole("textbox", { name: t("byHand.reference") })
        .fill(reference);
      await page.getByRole("button", { name: t("byHand.submit") }).click();
      await page.getByText(t("byHand.saved")).first().waitFor();
      await page.getByText(reference).waitFor();

      const [marker] = await db
        .select()
        .from(protectiveRefundPayments)
        .where(eq(protectiveRefundPayments.paymentId, paymentId));
      expect(marker).toMatchObject({
        status: "refunded",
        confirmedAmountMinor: 2000,
      });
      await page.goBack();
      await page.getByText(paymentId).waitFor({ state: "detached" });
    },
  );
});
