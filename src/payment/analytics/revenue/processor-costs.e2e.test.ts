/**
 * Revenue dashboard: processor fees, dispute fees and issuer-alert refunds
 * from the verified accounting evidence show per processor and in the KPIs.
 */

import { randomUUID } from "node:crypto";

import { and, eq, inArray, like } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  authAtlas,
  saveAdminViewMatrix,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { paymentAccountingEvidence } from "../../accounting/db";
import { paymentRefunds, paymentTransactions } from "../../db";
import { PaymentProvider, PaymentStatus, RefundStatus } from "../../enum";
import { revenueKpisSchema, revenueProcessorCostSchema } from "./definition";
import { scopedTranslation } from "./i18n";

const responseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    kpis: revenueKpisSchema,
    processorCosts: z.array(revenueProcessorCostSchema),
  }),
});

describe("Revenue dashboard processor costs", () => {
  const e2e = useE2E("payment/revenue-processor-costs");
  e2e.it(
    "shows processing fees, dispute fees and alert refunds per processor",
    async (fixtures) => {
      const { page, gotoReady } = fixtures;
      await authAtlas(fixtures, await resolveTestAdminUser());
      const fixtureName = "Disposable processor cost fixture";
      await db
        .delete(users)
        .where(
          and(
            eq(users.publicName, fixtureName),
            like(users.email, "%@reporting-fixture.test"),
          ),
        );
      const buyerId = randomUUID();
      const paymentId = randomUUID();
      const providerPaymentId = `pay_e2e${randomUUID().slice(0, 8)}`;
      const evidenceIds = [`line_e2e_sale_${buyerId}`, `line_e2e_alert_${buyerId}`];
      fixtures.cleanup(async () => {
        await db
          .delete(paymentAccountingEvidence)
          .where(inArray(paymentAccountingEvidence.externalId, evidenceIds));
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.id, paymentId));
        await db.delete(users).where(eq(users.id, buyerId));
      });
      await db.insert(users).values({
        id: buyerId,
        email: `${buyerId}@reporting-fixture.test`,
        publicName: fixtureName,
        privateName: fixtureName,
        password: "disabled",
        locale: "en-US",
      });
      const day = "1998-07-21";
      await db.insert(paymentTransactions).values({
        id: paymentId,
        userId: buyerId,
        createdAt: new Date(`${day}T10:00:00Z`),
        currency: "USD",
        amount: "20.00",
        status: PaymentStatus.REFUNDED,
        provider: PaymentProvider.WHOP,
        providerPaymentIntentId: providerPaymentId,
      });
      await db.insert(paymentRefunds).values({
        transactionId: paymentId,
        userId: buyerId,
        amount: "20.00",
        currency: "USD",
        providerRefundId: `rf_e2e_${buyerId}`,
        status: RefundStatus.SUCCEEDED,
        metadata: { issuerAlert: true, providerReason: "dispute_alert" },
        createdAt: new Date(`${day}T14:00:00Z`),
      });
      const evidence = {
        provider: PaymentProvider.WHOP,
        merchantId: "e2e:biz_fixture",
        sourceKind: "fee" as const,
        paymentIntentId: providerPaymentId,
        currency: "USD",
      };
      await db.insert(paymentAccountingEvidence).values([
        {
          ...evidence,
          externalId: evidenceIds[0] ?? "",
          grossMinor: 2000,
          feeMinor: 120,
          sourceDate: new Date(`${day}T10:00:01Z`),
        },
        {
          // A post-sale issuer alert fee is its own ledger line: gross = fee.
          ...evidence,
          externalId: evidenceIds[1] ?? "",
          grossMinor: 2700,
          feeMinor: 2700,
          sourceDate: new Date(`${day}T13:59:00Z`),
        },
      ]);

      const { t } = scopedTranslation.scopedT("en-US");
      const usd = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      const query = new URLSearchParams({
        "arg.range": AnalyticsRange.CUSTOM,
        "arg.from": day,
        "arg.to": day,
      });
      const costsTitle = page
        .getByText(t("widget.costs.title"), { exact: true })
        .first();
      const [received] = await Promise.all([
        page.waitForResponse(
          (reply) => {
            const endpoint = new URL(reply.url());
            return (
              reply.ok() &&
              endpoint.pathname.endsWith("/payment/analytics/revenue") &&
              endpoint.searchParams.get("from") === day
            );
          },
          { timeout: 60_000 },
        ),
        gotoReady(`/tools/revenue-report?${query}`, () => costsTitle.waitFor()),
      ]);
      const { data } = responseSchema.parse(await received.json());
      expect(data.kpis.processingFeesUsd.value).toBe(1.2);
      expect(data.kpis.disputeCostsUsd.value).toBe(47);
      expect(data.kpis.afterFeesUsd.value).toBe(-28.2);
      expect(data.kpis.netRevenueUsd).toEqual(data.kpis.afterFeesUsd);
      expect(data.processorCosts).toEqual([
        {
          provider: PaymentProvider.WHOP,
          grossUsd: 20,
          processingFeesUsd: 1.2,
          disputeFeesUsd: 27,
          refundFeesUsd: 0,
          alertRefundsUsd: 20,
          alertRefundCount: 1,
          customerRefundCount: 0,
          protectiveRefundsUsd: 0,
          protectiveRefundCount: 0,
          protectiveFeesUsd: 0,
          chargebacksUsd: 0,
          chargebackCount: 0,
          otherRefundsUsd: 0,
          afterFeesUsd: -28.2,
        },
      ]);
      for (const label of [
        t("widget.costs.processingFees"),
        t("widget.costs.alertRefunds"),
        t("widget.costs.afterFees"),
      ]) {
        await page.getByText(label, { exact: true }).first().waitFor();
      }
      for (const amount of [-1.2, -20, -27, -28.2]) {
        await page
          .getByText(usd.format(amount), { exact: true })
          .first()
          .waitFor();
      }
      if (process.env["REVENUE_PRESENTATION_SHOTS"] === "1") {
        await costsTitle.scrollIntoViewIfNeeded();
        await saveAdminViewMatrix(page, "payments", "revenue-processor-costs");
      }
    },
    180_000,
  );
});
