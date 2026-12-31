import { eq } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { apiUnlockReviewFiles } from "@/api-keys/unlock/db";
import { scopedTranslation as identityTranslation } from "@/api-keys/unlock/i18n";
import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { paymentTransactions, paymentWebhooks } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";

import { cardPaymentBlockDecisions } from "../card-block/db";
import {
  cardPaymentBlockReasons,
  checkCardCheckout,
  setCardPaymentsBlock,
} from "../card-block/state";
import { paymentRiskAssessments } from "../db";
import { PaymentRiskAction, PaymentRiskLevel } from "../enum";
import {
  protectiveRefundCases,
  protectiveRefundPayments,
} from "../protective-refund/db";
import {
  buildProtectiveRefundAppealPath,
  REFUND_APPEAL_ANCHOR,
} from "./constants";
import { paymentRiskAppeals } from "./db";
import { RefundAppealStatus } from "./enum";
import { scopedTranslation } from "./i18n";

const locale = "en-US";
const image = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==",
  "base64",
);

describe("Protective refund appeal", () => {
  const e2e = useE2E("payment-risk/protective-refund-appeal");

  e2e.it(
    "submits case proof, reviews it, and clears card access after approval",
    async (fixtures) => {
      const buyer = await createE2ECreditUser("refund-appeal-fixture", 0);
      fixtures.cleanup(buyer.remove);
      const caseId = crypto.randomUUID();
      const paymentId = crypto.randomUUID();
      const providerId = `pay_${paymentId}`;
      const eventId = `whop_payment_${providerId}`;
      fixtures.cleanup(async () => {
        await db
          .delete(cardPaymentBlockDecisions)
          .where(eq(cardPaymentBlockDecisions.userId, buyer.user.id));
        await db
          .delete(protectiveRefundPayments)
          .where(eq(protectiveRefundPayments.paymentId, paymentId));
        await db
          .delete(protectiveRefundCases)
          .where(eq(protectiveRefundCases.id, caseId));
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.id, paymentId));
        await db
          .delete(paymentWebhooks)
          .where(eq(paymentWebhooks.providerEventId, eventId));
      });
      const provider = PaymentProvider.WHOP;
      const logger = createEndpointLogger(false, locale);
      await db.insert(paymentTransactions).values({
        id: paymentId,
        userId: buyer.user.id,
        provider,
        status: PaymentStatus.REFUNDED,
        providerPaymentIntentId: providerId,
        amount: "20.00",
        currency: "USD",
      });
      await db.insert(paymentRiskAssessments).values({
        paymentTransactionId: paymentId,
        level: PaymentRiskLevel.CLEAR,
        action: PaymentRiskAction.REFUNDED,
        score: 0,
        signals: [],
        rulesVersion: 1,
      });
      await db.insert(paymentWebhooks).values({
        providerEventId: eventId,
        eventType: "invoice.paid",
        processed: true,
        data: {
          data: {
            billing_address: { name: "Synthetic Cardholder" },
            payment_instrument: {
              card: { last4: "0123", issuing_country: "US" },
            },
          },
        },
      });
      await db.insert(protectiveRefundCases).values({
        id: caseId,
        userId: buyer.user.id,
        scope: "payment",
        completedAt: new Date(),
      });
      await db.insert(protectiveRefundPayments).values({
        caseId,
        paymentId,
        status: "refunded",
      });
      await setCardPaymentsBlock({
        userId: buyer.user.id,
        blocked: true,
        reason: cardPaymentBlockReasons.protectiveRefund,
        actorUserId: null,
        sourceId: caseId,
      });
      const noLinks = async (): Promise<{ userIds: string[] }> => ({
        userIds: [],
      });
      expect(
        await checkCardCheckout(
          buyer.user.id,
          provider,
          locale,
          logger,
          noLinks,
        ),
      ).not.toBeNull();

      const { page } = fixtures;
      const { t } = scopedTranslation.scopedT(locale);
      const { t: identityT } = identityTranslation.scopedT(locale);
      const historyPath = buildProtectiveRefundAppealPath(locale, caseId).slice(
        locale.length + 1,
      );
      const history = page.locator(`#${REFUND_APPEAL_ANCHOR}`);
      const signIn = history.getByRole("link", { name: t("customer.appeal") });
      await fixtures.gotoReady(historyPath, () => signIn.waitFor(), locale);
      const signInUrl = await signIn.getAttribute("href");
      expect(signInUrl).toBeTruthy();
      const callback = new URL(signInUrl ?? "", page.url()).searchParams.get(
        "callbackUrl",
      );
      expect(callback?.endsWith(historyPath)).toBe(true);
      await authAtlas(fixtures, buyer.user);
      // Navigate afresh after replacing the guest's session.
      await page.goto("about:blank");
      const start = history.getByRole("button", { name: t("customer.appeal") });
      await fixtures.gotoReady(historyPath, () => start.waitFor(), locale);
      expect(await history.getByText(t("customer.reason")).isVisible()).toBe(
        true,
      );
      // The decision stands above the list and names what happened.
      const decision = history.getByTestId("refund-decision");
      expect(await decision.innerText()).toContain(
        t("customer.refundedTitle", { amount: "" }).trim(),
      );
      await start.click();
      await page.getByTestId("api-unlock-selfie-code").waitFor();
      await page
        .getByRole("textbox", { name: t("submit.cardLast4") })
        .fill("0123");
      await page
        .getByRole("textbox", { name: t("submit.issuerCountry") })
        .fill("US");
      await page
        .getByRole("combobox", { name: t("submit.documentType") })
        .click();
      await page
        .getByRole("option", { name: identityT("enums.documentType.passport") })
        .click();
      await page.locator('input[name="document"]').setInputFiles({
        name: "document.png",
        mimeType: "image/png",
        buffer: image,
      });
      await page.locator('input[name="selfie"]').setInputFiles({
        name: "selfie.png",
        mimeType: "image/png",
        buffer: image,
      });
      await page.getByRole("checkbox", { name: t("submit.consent") }).check();
      await page.getByRole("button", { name: t("submit.send") }).click();
      await page.getByText(t("submit.done"), { exact: true }).waitFor();
      await history.getByRole("button", { name: t("customer.title") }).click();
      await history.getByText(t("customer.reason"), { exact: true }).waitFor();
      expect(await decision.innerText()).toContain(
        t(RefundAppealStatus.PENDING),
      );

      const [appeal] = await db
        .select()
        .from(paymentRiskAppeals)
        .where(eq(paymentRiskAppeals.paymentTransactionId, paymentId));
      expect(appeal?.verificationId).toBeTruthy();
      await authAtlas(fixtures, await resolveTestAdminUser());
      const appealRow = page
        .getByTestId("refund-appeal-review-row")
        .filter({ hasText: paymentId });
      await fixtures.gotoReady(
        "/tools/payment-risk-appeals",
        async () => {
          await page.getByText(paymentId, { exact: true }).waitFor();
        },
        locale,
      );
      await appealRow
        .getByRole("button", { name: t("review.openProof") })
        .click();
      await page.getByText(t("review.cardMatched"), { exact: true }).waitFor();
      expect(
        await page
          .getByText("Synthetic Cardholder", { exact: true })
          .isVisible(),
      ).toBe(true);
      expect(
        await page
          .getByAltText(identityT("review.files.response.document"))
          .isVisible(),
      ).toBe(true);
      await page
        .getByRole("button", {
          name: identityT("review.list.widget.approve"),
          exact: true,
        })
        .click();
      await page
        .getByRole("textbox", { name: t("review.note") })
        .fill("Reviewed synthetic proof.");
      await page.getByRole("button", { name: t("review.save") }).click();
      await appealRow
        .getByText(t(RefundAppealStatus.APPROVED), { exact: true })
        .first()
        .waitFor();
      expect(
        await checkCardCheckout(
          buyer.user.id,
          provider,
          locale,
          logger,
          noLinks,
        ),
      ).toBeNull();
      if (appeal?.verificationId) {
        expect(
          await db
            .select()
            .from(apiUnlockReviewFiles)
            .where(
              eq(apiUnlockReviewFiles.verificationId, appeal.verificationId),
            ),
        ).toHaveLength(0);
      }
      const [payment] = await db
        .select({ status: paymentTransactions.status })
        .from(paymentTransactions)
        .where(eq(paymentTransactions.id, paymentId));
      expect(payment?.status).toBe(PaymentStatus.REFUNDED);

      await authAtlas(fixtures, buyer.user);
      await fixtures.gotoReady(
        historyPath,
        () => history.getByText(t(RefundAppealStatus.APPROVED)).waitFor(),
        locale,
      );
      expect(await history.getByText(t("customer.approved")).isVisible()).toBe(
        true,
      );
    },
  );
});
