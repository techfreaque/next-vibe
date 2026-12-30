import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { createTestUser, deleteTestUser } from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { authAtlas, getAtlasFixture } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { paymentTransactions } from "../db";
import { PaymentProvider, PaymentStatus } from "../enum";
import { scopedTranslation } from "./i18n";

describe("Processor collection", () => {
  const e2e = useE2E("payment/processor");

  e2e.it("filters payments, opens the matching record and hides evidence in a foreign customer scope", async (fixture) => {
    const { page, baseUrl } = fixture;
    const locale = "de-DE";
    const { t } = scopedTranslation.scopedT(locale);
    const headers = await authAtlas(fixture, await resolveTestAdminUser());
    const email = `processor-${crypto.randomUUID()}@example.test`;
    const buyer = await createTestUser(email);
    expect(buyer.success).toBe(true);
    if (!buyer.success) {
      return;
    }
    const customerId = buyer.data.user.id;
    const transactionId = crypto.randomUUID();
    fixture.cleanup(async () => {
      await db.delete(paymentTransactions).where(eq(paymentTransactions.id, transactionId));
      await deleteTestUser(customerId);
    });
    const providerInvoiceId = `in_${transactionId.replaceAll("-", "")}`;
    await db.insert(paymentTransactions).values({
      id: transactionId,
      userId: customerId,
      amount: "12.34",
      currency: "EUR",
      provider: PaymentProvider.STRIPE,
      status: PaymentStatus.SUCCEEDED,
      providerInvoiceId,
      providerPaymentIntentId: "pi_processor_example",
      createdAt: new Date("2026-11-19T13:45:00Z"),
    });

    await fixture.goto(`/tools/payment/processor/GET?arg.query=${encodeURIComponent(email)}`, locale);
    const opener = page.getByText(email, { exact: true }).filter({ visible: true });
    await opener.first().waitFor();
    await page.getByText(/12,34/).first().waitFor();
    await page.getByRole("tab", { name: new RegExp(t(PaymentStatus.FAILED)) }).click();
    await opener.first().waitFor({ state: "hidden" });
    await page.getByRole("tab", { name: t("widget.all"), exact: true }).click();
    await opener.first().click();
    await page.getByRole("button", { name: t("widget.paymentReferences"), exact: true }).click();
    await page.getByText(providerInvoiceId, { exact: true }).waitFor();
    await page.getByRole("button", { name: t("widget.refund") }).waitFor();

    const record = `${baseUrl}/api/${locale}/payment/processor/${transactionId}`;
    const foreign = await getAtlasFixture(record, { customerId: crypto.randomUUID() }, headers);
    expect(foreign.status).toBe(404);
    expect(await foreign.json()).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  });
});
