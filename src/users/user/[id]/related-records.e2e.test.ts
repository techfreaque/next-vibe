import { randomUUID } from "node:crypto";

import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { waitForToolsShell } from "next-vibe/help-tool/shell/test-helpers";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import receipt from "@/payment/processor/[transactionId]/definition";
import { ProductIds } from "@/products/repository-client";

import profile from "../../view/definition";
import { scopedTranslation as viewTranslation } from "../../view/i18n";
import { scopedTranslation } from "./i18n";

describe("Customer record related payments", () => {
  const e2e = useE2E("customer-related-payments");
  e2e.it("binds two customers with the same name to their own payment rows", async (fixtures) => {
    const { capture, cleanup, gotoReady, page } = fixtures;
    const jonas = await createE2ECreditUser("record-weber-one", 0);
    cleanup(jonas.remove);
    const mia = await createE2ECreditUser("record-weber-two", 0);
    cleanup(mia.remove);
    const records = [
      { ...jonas, paymentId: randomUUID(), amount: "12.34", productId: ProductIds.CREDIT_PACK_LARGE },
      { ...mia, paymentId: randomUUID(), amount: "23.45", productId: undefined },
    ];
    await db.insert(paymentTransactions).values(
      records.map(({ user, paymentId, amount, productId }) => ({
        id: paymentId,
        userId: user.id,
        amount,
          currency: "USD" as const,
        status: PaymentStatus.SUCCEEDED,
        provider: PaymentProvider.STRIPE,
        metadata: productId
          ? { type: "credit_pack", productId, totalCredits: "1000" }
          : null,
      })),
    );
    await authAtlas(fixtures, await resolveTestAdminUser());
    const { t } = scopedTranslation.scopedT(E2E_LOCALE);
    const viewT = viewTranslation.scopedT(E2E_LOCALE).t;
    for (const { user, paymentId, productId, email } of records) {
      await gotoReady(`/tools/user-view?arg.id=${user.id}`, async () => {
        await waitForToolsShell(page);
        await page.getByText(email, { exact: true }).waitFor();
      });
      const { response } = await capture(profile.GET, () =>
        page.getByRole("button", { name: t("id.widget.relatedPayments"), exact: true }).click(),
      );
      expect(response.success).toBe(true);
      if (response.success) {
        expect(response.data.payments.map(({ id }) => id)).toEqual([paymentId]);
        expect(response.data.payments[0]?.productId).toBe(productId);
        expect(response.data.payments[0]?.packCredits).toBe(
          productId ? 1000 : undefined,
        );
        expect(response.data.payments[0]?.purchaseKind).toBe("pack");
      }
      await page.waitForURL((url) => url.searchParams.get("arg.userId") === user.id);
      if (!productId) {
        await page.getByText(viewT("billing.packSizeUnavailable"), { exact: true }).waitFor();
      }
      const payment = await capture(receipt.GET, () =>
        page.getByText(viewT("billing.inspect"), { exact: true }).click(),
      );
      expect(payment.response).toMatchObject({
        success: true,
        data: { id: paymentId, userId: user.id },
      });
    }
  });
});
