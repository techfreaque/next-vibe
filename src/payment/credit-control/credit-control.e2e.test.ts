import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { scopedTranslation as collectionTranslation } from "next-vibe/unified-ui/templates/collection/i18n";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  authAtlas,
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import {
  customerCreditLimits,
  invoiceLateChargeDrafts,
  paymentInstalmentPlans,
} from "./db";
import { scopedTranslation } from "./i18n";
import instalmentsDef from "./instalments/definition";
import lateChargesDef from "./late-charges/definition";
import limitsDef from "./limits/definition";

async function createCustomer(
  fixtures: E2EFixtures,
  tag: string,
): Promise<JwtPrivatePayloadType | undefined> {
  const account = await createTestUser(fixtures.uniqueEmail(tag));
  expect(account.success).toBe(true);
  if (!account.success) {
    return undefined;
  }
  fixtures.cleanup(async () => deleteTestUser(account.data.user.id));
  expect(account.data.user.roles).toContain(UserRole.CUSTOMER);
  expect(account.data.user.roles).not.toContain(UserRole.ADMIN);
  return account.data.user;
}

describe("E2E: accountant manages customer credit limits, instalment plans, and draft late-payment charges", () => {
  const e2e = useE2E("payment/credit-control");

  e2e.it(
    "sets credit limit & verifies exposure, creates cent-exact instalment plan, calculates draft late charge, and enforces RBAC/tenant isolation",
    async (fixtures) => {
      const accountant = await createCustomer(fixtures, "cc-accountant");
      const viewer = await createCustomer(fixtures, "cc-viewer");
      if (!accountant || !viewer) {
        return;
      }

      const foreign = await prepareAtlasCompany(
        fixtures,
        "E2E Foreign Credit Control Co",
        viewer,
      );
      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "E2E Credit Control Co",
        accountant,
      );

      const overdueInvoiceId = crypto.randomUUID();
      const customerEmail = "e2e-buyer@example.invalid";

      fixtures.cleanup(async () => {
        await db
          .delete(invoiceLateChargeDrafts)
          .where(eq(invoiceLateChargeDrafts.companyId, companyId));
        await db
          .delete(paymentInstalmentPlans)
          .where(eq(paymentInstalmentPlans.companyId, companyId));
        await db
          .delete(customerCreditLimits)
          .where(eq(customerCreditLimits.companyId, companyId));
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.companyId, companyId));
      });

      // Ordinary CUSTOMER holds ACCOUNTANT role in target company; viewer holds VIEWER role
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ACCOUNTANT })
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.userId, accountant.id),
          ),
        );
      await db.insert(companyMembers).values({
        companyId,
        userId: viewer.id,
        role: CompanyMemberRole.VIEWER,
      });

      // Seed an overdue 1000.00 EUR OPEN invoice (due 30 days before 2026-07-01)
      await db.insert(paymentInvoices).values({
        id: overdueInvoiceId,
        userId: accountant.id,
        companyId,
        providerInvoiceId: `e2e-cc-${overdueInvoiceId}`,
        invoiceNumber: "INV-CC-1001",
        amount: "1000.00",
        currency: "EUR",
        status: InvoiceStatus.OPEN,
        dueDate: new Date("2026-06-01T00:00:00Z"),
        metadata: {
          customerEmail,
          customerName: "E2E Synthetic Buyer",
        },
      });

      const { page, baseUrl } = fixtures;
      const api = `${baseUrl}/api/${E2E_LOCALE}`;
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      const { t: collectionT } = collectionTranslation.scopedT(E2E_LOCALE);

      await page.route(`${baseUrl}/**`, async (route) => {
        await route.continue({
          headers: { ...route.request().headers(), ...headers },
        });
      });

      const button = (label: string) =>
        page.getByRole("button", { name: label, exact: true });

      // 1. Open Credit Limits screen & create a EUR 800.00 limit (breached by 1000.00 open AR)
      await fixtures.open(limitsDef.GET, {
        query: { companyId },
        ready: () => button(t("limits.addAction")).waitFor(),
      });

      await button(t("limits.addAction")).click();
      await button(t("common.saveAction")).waitFor();

      await page
        .locator('[data-field="customerEmail"] input')
        .fill(customerEmail);
      await page
        .locator('[data-field="customerName"] input')
        .fill("E2E Synthetic Buyer");
      await page.locator('[data-field="creditLimit"] input').fill("800.00");

      const saveLimitRes = page.waitForResponse(
        (res) =>
          res.request().method() === "POST" &&
          new URL(res.url()).pathname.endsWith(
            "/payment/credit-control/limits",
          ),
      );
      await button(t("common.saveAction")).click();
      expect((await saveLimitRes).ok()).toBe(true);

      // Verify persisted customer_credit_limits row & live breach exposure
      const [limitRow] = await db
        .select()
        .from(customerCreditLimits)
        .where(eq(customerCreditLimits.companyId, companyId));
      expect(limitRow?.customerEmail).toBe(customerEmail);
      expect(limitRow?.creditLimit).toBe("800.00");

      const limitsApiRes = await getAtlasFixture(
        `${api}/payment/credit-control/limits`,
        { companyId },
        headers,
      );
      expect(limitsApiRes.status).toBe(200);
      const limitsData = z
        .object({
          data: z.object({
            summary: z.object({ breachedCount: z.number() }),
            items: z.array(
              z.object({
                customerEmail: z.string(),
                openExposure: z.string(),
                alertStatus: z.string(),
              }),
            ),
          }),
        })
        .parse(await limitsApiRes.json()).data;
      expect(limitsData.summary.breachedCount).toBe(1);
      expect(limitsData.items[0]?.openExposure).toBe("1000.00");
      expect(limitsData.items[0]?.alertStatus).toBe("BREACHED");
      await button(collectionT("openNamed", { name: "E2E Synthetic Buyer" })).click();
      await button(t("limits.editAction")).waitFor();
      await button(t("limits.placeHoldAction")).waitFor();

      // 2. Create cent-exact 1000.00 / 3 instalment plan & verify UI + DB row
      const createPlanRes = await postAtlas(
        fixtures,
        "payment/credit-control/instalments",
        {
          companyId,
          action: "create_plan",
          invoiceId: overdueInvoiceId,
          totalAgreedAmount: "1000.00",
          instalmentCount: 3,
          firstDueDate: "2026-07-01",
          cadence: "MONTHLY",
          intervalDays: 30,
        },
      );
      expect(createPlanRes.status).toBe(200);

      const [planRow] = await db
        .select()
        .from(paymentInstalmentPlans)
        .where(eq(paymentInstalmentPlans.companyId, companyId));
      expect(planRow?.status).toBe("ACTIVE");
      expect(planRow?.totalAgreedAmount).toBe("1000.00");
      expect(planRow?.instalments.map((i) => i.amount)).toEqual([
        "333.33",
        "333.33",
        "333.34",
      ]);

      await fixtures.open(instalmentsDef.GET, {
        query: { companyId },
        ready: () => page.getByText(planRow?.planNumber ?? "").first().waitFor(),
      });
      await page.getByText("INV-CC-1001").first().waitFor();
      await button(collectionT("openNamed", { name: planRow?.planNumber ?? "" })).click();
      await button(t("instalments.recordPaymentAction")).first().waitFor();
      await page.getByText(t("fields.dueDate"), { exact: true }).first().waitFor();

      // 3. Open Late-Charge Drafts screen, verify mandatory disclaimer, calculate B2B draft & verify DB row
      await fixtures.open(lateChargesDef.GET, {
        query: { companyId, asOfDate: "2026-07-01" },
        ready: () =>
          page.getByText(t("lateCharges.disclaimerTitle")).first().waitFor(),
      });
      await button(t("lateCharges.overdueInvoicesSection")).click();
      await page.getByText("INV-CC-1001").first().waitFor();

      const calcDraftRes = await postAtlas(
        fixtures,
        "payment/credit-control/late-charges",
        {
          companyId,
          action: "calculate_draft",
          invoiceId: overdueInvoiceId,
          asOfDate: "2026-07-01",
          regime: "STATUTORY_B2B_DRAFT",
          annualInterestRatePercent: "11.150",
          dayCountBasis: 365,
          flatRecoveryAmount: "40.00",
        },
      );
      expect(calcDraftRes.status).toBe(200);

      const [draftRow] = await db
        .select()
        .from(invoiceLateChargeDrafts)
        .where(eq(invoiceLateChargeDrafts.companyId, companyId));
      expect(draftRow?.status).toBe("DRAFT");
      expect(draftRow?.daysOverdue).toBe(30);
      expect(draftRow?.interestAmount).toBe("9.16");
      expect(draftRow?.flatRecoveryAmount).toBe("40.00");
      expect(draftRow?.totalChargeAmount).toBe("49.16");
      await fixtures.open(lateChargesDef.GET, {
        query: { companyId, asOfDate: "2026-07-01" },
        ready: () => page.getByText("INV-CC-1001", { exact: true }).first().waitFor(),
      });
      await button(collectionT("openNamed", { name: "INV-CC-1001" })).click();
      await button(t("lateCharges.approveAction")).waitFor();

      const outsider = await createCustomer(fixtures, "cc-outsider");
      if (outsider && planRow && limitRow && draftRow) {
        const outsiderHeaders = await authAtlas(fixtures, outsider);
        for (const [kind, id] of [
          ["limits", limitRow.id],
          ["instalments", planRow.id],
          ["late-charges", draftRow.id],
        ]) {
          const denied = await getAtlasFixture(`${api}/payment/credit-control/${kind}/${id}`, {}, outsiderHeaders);
          expect(denied.status).toBe(404);
        }
      }

      // 4. Enforce RBAC (VIEWER) & foreign tenant 403
      const foreignRead = await getAtlasFixture(
        `${api}/payment/credit-control/limits`,
        { companyId: foreign.companyId },
        headers,
      );
      expect(foreignRead.status).toBe(403);

      const viewerHeaders = await authAtlas(fixtures, viewer);
      const viewerRead = await getAtlasFixture(
        `${api}/payment/credit-control/limits`,
        { companyId },
        viewerHeaders,
      );
      expect(viewerRead.status).toBe(200);
      expect(
        z
          .object({ data: z.object({ canManage: z.boolean() }) })
          .parse(await viewerRead.json()).data.canManage,
      ).toBe(false);

      const viewerWrite = await postAtlas(
        fixtures,
        "payment/credit-control/limits",
        {
          companyId,
          action: "upsert_limit",
          customerEmail: "blocked-viewer@example.invalid",
          currency: "EUR",
          creditLimit: "500.00",
          warningThresholdPercent: 80,
          creditHold: false,
        },
      );
      expect(viewerWrite.status).toBe(403);
    },
  );
});
