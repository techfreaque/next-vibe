import { eq, inArray } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { scopedTranslation as actionCopy } from "next-vibe/unified-ui/templates/action/i18n";
import { describe, expect } from "vitest";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";
import { paymentTransactions, paymentWebhooks } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import { paymentRiskAssessments } from "@/payment/risk/db";
import { PaymentRiskAction, PaymentRiskLevel } from "@/payment/risk/enum";
import { formatCreditAmount } from "@/products/credit-money";

import { API_KEYS_PAGE_PATH } from "../constants";
import { userApiKeys } from "../db";
import { apiUnlockVerifications } from "./db";
import {
  ApiVerificationRejectReason,
  ApiVerificationStatus,
  IdDocumentType,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { apiUnlockConfig, getApiUnlockStatus } from "./status";

describe("Payment risk in API Keys on Atlas", () => {
  const e2e = useE2E("api-keys/payment-risk");

  e2e.it(
    "shows the cumulative card allowance in English and Polish",
    async ({ baseUrl, cleanup, gotoReady, loginAs, page }) => {
      const buyer = await createE2ECreditUser("api-card-window-browser", 0);
      cleanup(buyer.remove);
      cleanup(async () => {
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.userId, buyer.user.id));
      });
      const day = 86_400_000;
      const config = apiUnlockConfig();
      const windowSpend = config.windowCredits / 4;
      await db.insert(paymentTransactions).values({
        userId: buyer.user.id,
        provider: PaymentProvider.WHOP,
        status: PaymentStatus.SUCCEEDED,
        amount: "20.00",
        currency: "USD",
        createdAt: new Date(Date.now() - 3 * day),
      });
      await db.insert(userApiKeys).values({
        userId: buyer.user.id,
        name: "Fixture key",
        keyPrefix: "fixture",
        hashedKey: crypto.randomUUID(),
        createdAt: new Date(Date.now() - 2 * day),
        spentTotal: windowSpend,
      });
      await loginAs(buyer.user);
      await page.context().addCookies([
        {
          name: LEAD_ID_COOKIE_NAME,
          value: buyer.user.leadId,
          url: baseUrl,
          httpOnly: true,
        },
      ]);
      for (const locale of ["en-US", "pl-PL"] as const) {
        const { t } = scopedTranslation.scopedT(locale);
        const cap = formatCreditAmount(config.windowCredits, locale);
        const progress = page.getByRole("progressbar", {
          name: t("status.widget.usedInWindow", {
            spent: formatCreditAmount(windowSpend, locale),
            cap,
          }),
        });
        await gotoReady(
          `/${API_KEYS_PAGE_PATH}`,
          () => progress.waitFor(),
          locale,
        );
        expect(await progress.getAttribute("aria-valuenow")).toBe("25");
        expect(
          await page
            .getByText(t("status.widget.meanwhile", { cap }), { exact: true })
            .isVisible(),
        ).toBe(true);
      }
    },
  );

  e2e.it(
    "explains the extended card allowance and clears it after bank verification",
    async ({ baseUrl, cleanup, gotoReady, loginAs, page }) => {
      const buyer = await createE2ECreditUser("api-card-bank-check-browser", 0);
      cleanup(buyer.remove);
      const receiptIds: string[] = [];
      cleanup(async () => {
        await db.delete(paymentWebhooks).where(inArray(paymentWebhooks.providerEventId, receiptIds));
        await db.delete(paymentTransactions).where(eq(paymentTransactions.userId, buyer.user.id));
      });
      const day = 86_400_000;
      const now = new Date();
      const planAt = new Date(now.getTime() - (apiUnlockConfig().cardWaitDays + 5) * day);
      await db.update(users).set({ createdAt: new Date(planAt.getTime() - 3 * 60_000) })
        .where(eq(users.id, buyer.user.id));
      async function paidCard(
        at: Date,
        type: "subscription" | "credit_pack",
        threeDsVerified: boolean,
      ): Promise<void> {
        const paymentId = `pay_${crypto.randomUUID()}`;
        const receiptId = `whop_payment_${paymentId}`;
        receiptIds.push(receiptId);
        await db.insert(paymentTransactions).values({
          userId: buyer.user.id,
          provider: PaymentProvider.WHOP,
          status: PaymentStatus.SUCCEEDED,
          amount: "20.00",
          currency: "USD",
          metadata: { type },
          providerPaymentIntentId: paymentId,
          createdAt: at,
        });
        await db.insert(paymentWebhooks).values({
          providerEventId: receiptId,
          eventType: "checkout.session.completed",
          createdAt: at,
          data: JSON.stringify({
            data: {
              paid_at: at.toISOString(),
              payment_method_type: "card",
              three_ds_verified: threeDsVerified,
              verification_checks: { address_line1: "FAIL", zip_code: "FAIL" },
            },
          }),
        });
      }
      await paidCard(planAt, "subscription", false);
      await paidCard(new Date(planAt.getTime() + 7 * day), "credit_pack", false);
      await loginAs(buyer.user);
      await page.context().addCookies([{
        name: LEAD_ID_COOKIE_NAME,
        value: buyer.user.leadId,
        url: baseUrl,
        httpOnly: true,
      }]);
      const path = `/${API_KEYS_PAGE_PATH}`;
      const status = page.getByTestId("api-unlock-locked");
      const { t } = scopedTranslation.scopedT("en-US");
      const reason = status.getByText(t("status.widget.cardVerificationWhy"), { exact: true });
      await gotoReady(path, () => reason.waitFor(), "en-US");
      expect(await reason.isVisible()).toBe(true);
      expect(await status.getByRole("progressbar").count()).toBe(1);

      await paidCard(now, "credit_pack", true);
      expect((await getApiUnlockStatus(buyer.user)).unlocked).toBe(true);
      const { t: actionT } = actionCopy.scopedT("en-US");
      const createKey = page.getByRole("button", { name: actionT("keyCreateReview") });
      await gotoReady(
        path,
        async () => {
          await createKey.waitFor();
          await status.waitFor({ state: "hidden" });
        },
        "en-US",
      );
    },
  );

  e2e.it(
    "shows the hold and opens the existing identity review actions",
    async ({ baseUrl, cleanup, gotoReady, loginAs, page }) => {
      const locale = "en-US";
      const { t } = scopedTranslation.scopedT(locale);
      const { t: actionT } = actionCopy.scopedT(locale);
      const buyer = await createE2ECreditUser("api-payment-risk-browser", 0);
      cleanup(buyer.remove);
      const [payment] = await db
        .insert(paymentTransactions)
        .values({
          userId: buyer.user.id,
          provider: PaymentProvider.WHOP,
          status: PaymentStatus.SUCCEEDED,
          amount: "20.00",
          currency: "USD",
          createdAt: new Date(Date.now() - 30 * 86_400_000),
        })
        .returning({ id: paymentTransactions.id });
      expect(payment).toBeDefined();
      if (!payment) {
        return;
      }
      cleanup(async () => {
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.id, payment.id));
      });
      await db.insert(paymentRiskAssessments).values({
        paymentTransactionId: payment.id,
        level: PaymentRiskLevel.HIGH_UNCLEAR,
        action: PaymentRiskAction.IDENTITY_REVIEW,
        score: 75,
        rulesVersion: 1,
        signals: [],
      });

      await loginAs(buyer.user);
      await page.context().addCookies([
        {
          name: LEAD_ID_COOKIE_NAME,
          value: buyer.user.leadId,
          url: baseUrl,
          httpOnly: true,
        },
      ]);
      const path = `/${API_KEYS_PAGE_PATH}`;
      const status = page.getByTestId("api-unlock-locked");
      const verify = status.getByRole("button", {
        name: t("status.widget.paymentRiskVerify"),
        exact: true,
      });
      const support = status.getByRole("link", {
        name: t("status.widget.paymentRiskSupport"),
      });
      await gotoReady(path, () => verify.or(support).waitFor(), locale);
      expect(
        await status
          .getByText(t("status.widget.lockedTitle"), { exact: true })
          .isVisible(),
      ).toBe(true);
      expect(
        await status
          .getByText(t("status.widget.paymentRiskWhy"), { exact: true })
          .isVisible(),
      ).toBe(true);
      expect(await status.getByRole("progressbar").count()).toBe(0);
      expect(
        await page
          .getByRole("button", { name: actionT("keyCreateReview") })
          .isDisabled(),
      ).toBe(true);

      if (await verify.isVisible()) {
        await verify.click();
        await page.getByText(t("submit.intro"), { exact: true }).waitFor();
      } else {
        await support.click();
        await page.waitForURL(`**/${locale}/user/support`);
      }

      const [check] = await db
        .insert(apiUnlockVerifications)
        .values({
          userId: buyer.user.id,
          status: ApiVerificationStatus.PENDING,
          documentType: IdDocumentType.PASSPORT,
        })
        .returning({ id: apiUnlockVerifications.id });
      expect(check).toBeDefined();
      if (!check) {
        return;
      }
      expect((await getApiUnlockStatus(buyer.user)).verification?.status).toBe(
        ApiVerificationStatus.PENDING,
      );
      const pendingText = t("status.widget.pending", { date: "…" })
        .split("…")[0]
        ?.trim();
      await gotoReady(
        path,
        () => status.getByText(pendingText ?? "", { exact: false }).waitFor(),
        locale,
      );
      expect(await verify.count()).toBe(0);
      expect(await support.count()).toBe(0);

      await db
        .update(apiUnlockVerifications)
        .set({
          status: ApiVerificationStatus.REJECTED,
          rejectReason: ApiVerificationRejectReason.UNREADABLE,
          decidedAt: new Date(),
        })
        .where(eq(apiUnlockVerifications.id, check.id));
      const appeal = page.getByTestId("api-unlock-appeal");
      await gotoReady(path, () => appeal.waitFor(), locale);
      await appeal.click();
      await page.getByText(t("appeal.intro"), { exact: true }).waitFor();
    },
  );
});
