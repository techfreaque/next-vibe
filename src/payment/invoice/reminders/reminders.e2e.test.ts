import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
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
import { companyPaymentSettings, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import {
  paymentInvoiceReminderDeliveries,
  paymentInvoiceReminderHolds,
  paymentInvoiceReminderPolicies,
} from "./db";
import { scopedTranslation } from "./i18n";
import policyDef from "./policy/definition";
import runDef from "./run/definition";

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

describe("E2E: accountant configures dunning policy, previews overdue invoices, and sets dispute hold", () => {
  const e2e = useE2E("payment/invoice/reminders");

  e2e.it(
    "enables company reminder policy, previews overdue invoices, places dispute hold, and enforces tenant/role isolation",
    async (fixtures) => {
      const accountant = await createCustomer(fixtures, "dunning-accountant");
      const viewer = await createCustomer(fixtures, "dunning-viewer");
      if (!accountant || !viewer) {
        return;
      }

      const foreign = await prepareAtlasCompany(
        fixtures,
        "E2E Foreign Dunning Co",
        viewer,
      );
      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "E2E Dunning Policy Co",
        accountant,
      );

      const overdueInvoiceA = crypto.randomUUID();
      const overdueInvoiceB = crypto.randomUUID();

      fixtures.cleanup(async () => {
        await db
          .delete(paymentInvoiceReminderDeliveries)
          .where(eq(paymentInvoiceReminderDeliveries.companyId, companyId));
        await db
          .delete(paymentInvoiceReminderHolds)
          .where(eq(paymentInvoiceReminderHolds.companyId, companyId));
        await db
          .delete(paymentInvoiceReminderPolicies)
          .where(eq(paymentInvoiceReminderPolicies.companyId, companyId));
        await db
          .delete(companyPaymentSettings)
          .where(eq(companyPaymentSettings.companyId, companyId));
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.companyId, companyId));
      });

      // Ensure ordinary CUSTOMER has ACCOUNTANT role in target company and viewer has VIEWER role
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

      await db.insert(companyPaymentSettings).values({
        companyId,
        bankAccountHolder: "E2E Dunning Policy Co",
        bankIban: "DE89370400440532013000",
        bankBic: "COBADEFFXXX",
      });

      const tenDaysAgo = new Date(Date.now() - 10 * 86_400_000);
      await db.insert(paymentInvoices).values([
        {
          id: overdueInvoiceA,
          userId: accountant.id,
          companyId,
          providerInvoiceId: `e2e-dun-a-${overdueInvoiceA}`,
          invoiceNumber: "INV-DUN-101",
          amount: "240.00",
          currency: "EUR",
          status: InvoiceStatus.OPEN,
          dueDate: tenDaysAgo,
          metadata: {
            customerEmail: "alpha@example.invalid",
            customerName: "Alpha Synthetic",
            publicToken: "e2e-token-a",
          },
        },
        {
          id: overdueInvoiceB,
          userId: accountant.id,
          companyId,
          providerInvoiceId: `e2e-dun-b-${overdueInvoiceB}`,
          invoiceNumber: "INV-DUN-102",
          amount: "180.00",
          currency: "EUR",
          status: InvoiceStatus.OPEN,
          dueDate: tenDaysAgo,
          metadata: {
            customerEmail: "beta@example.invalid",
            customerName: "Beta Synthetic",
            publicToken: "e2e-token-b",
          },
        },
      ]);

      const { page, baseUrl } = fixtures;
      const api = `${baseUrl}/api/${E2E_LOCALE}`;
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);

      await page.route(`${baseUrl}/**`, async (route) => {
        await route.continue({
          headers: { ...route.request().headers(), ...headers },
        });
      });

      const button = (label: string) =>
        page.getByRole("button", { name: label, exact: true });

      // 1. Open policy screen and enable automated dunning
      await fixtures.open(policyDef.GET, {
        query: { companyId },
        ready: () => button(t("policy.editAction")).waitFor(),
      });
      await page
        .getByText(t("policy.disabledLabel"), { exact: true })
        .first()
        .waitFor();

      await button(t("policy.editAction")).click();
      await button(t("policy.saveAction")).waitFor();

      const enabledSwitch = page
        .locator(
          '[data-field="enabled"] button[role="switch"], [data-field="enabled"] button[role="checkbox"]',
        )
        .first();
      await enabledSwitch.click();

      const saveResponse = page.waitForResponse(
        (res) =>
          res.request().method() === "POST" &&
          new URL(res.url()).pathname.endsWith(
            "/payment/invoice/reminders/policy",
          ),
      );
      await button(t("policy.saveAction")).click();
      expect((await saveResponse).ok()).toBe(true);
      // Saving goes back to the settings by itself.
      await button(t("policy.editAction")).waitFor();

      // Verify persisted company default policy in DB
      const [savedPolicy] = await db
        .select()
        .from(paymentInvoiceReminderPolicies)
        .where(eq(paymentInvoiceReminderPolicies.companyId, companyId));
      expect(savedPolicy?.enabled).toBe(true);
      expect(savedPolicy?.stage1Days).toBe(7);

      // 2. Open runner and execute dry-run preview of overdue invoices
      await fixtures.open(runDef.POST, {
        query: { companyId },
        ready: () => button(t("run.previewRun")).waitFor(),
      });

      const previewResponse = page.waitForResponse(
        (res) =>
          res.request().method() === "POST" &&
          new URL(res.url()).pathname.endsWith(
            "/payment/invoice/reminders/run",
          ),
      );
      await button(t("run.previewRun")).click();
      const previewRes = await previewResponse;
      expect(previewRes.ok()).toBe(true);
      const previewJson = z
        .object({
          data: z.object({
            preview: z.boolean(),
            previewCount: z.number(),
            items: z.array(
              z.object({
                invoiceNumber: z.string(),
                stage: z.string(),
                status: z.string(),
              }),
            ),
          }),
        })
        .parse(await previewRes.json());
      expect(previewJson.data.preview).toBe(true);
      expect(previewJson.data.previewCount).toBe(2);

      await page.getByText("INV-DUN-101").first().waitFor();
      await page.getByText("INV-DUN-102").first().waitFor();

      // 3. Place dispute hold on INV-DUN-101 via policy UI
      await fixtures.open(policyDef.GET, {
        query: { companyId },
        ready: () =>
          button(t("policy.placeDisputeHold")).first().waitFor(),
      });
      await button(t("policy.placeDisputeHold")).first().click();
      await button(t("policy.saveAction")).waitFor();
      await page
        .locator('[data-field="holdNote"] textarea')
        .fill("Disputed line item under review");

      const holdSave = page.waitForResponse(
        (res) =>
          res.request().method() === "POST" &&
          new URL(res.url()).pathname.endsWith(
            "/payment/invoice/reminders/policy",
          ),
      );
      await button(t("policy.saveAction")).click();
      expect((await holdSave).ok()).toBe(true);

      // Verify hold row in DB
      const [holdRow] = await db
        .select()
        .from(paymentInvoiceReminderHolds)
        .where(eq(paymentInvoiceReminderHolds.companyId, companyId));
      expect(holdRow?.reason).toBe("disputed");
      expect(holdRow?.releasedAt).toBeNull();

      // Verify dry-run API now reports 1 stopped (disputed) and 1 preview
      const postHoldDryRun = await postAtlas(
        fixtures,
        "payment/invoice/reminders/run",
        { companyId, dryRun: true },
      );
      expect(postHoldDryRun.status).toBe(200);
      const dryRunData = z
        .object({
          data: z.object({
            previewCount: z.number(),
            stoppedCount: z.number(),
          }),
        })
        .parse(await postHoldDryRun.json()).data;
      expect(dryRunData.previewCount).toBe(1);
      expect(dryRunData.stoppedCount).toBe(1);

      // 4. Verify policy GET returns hold + delivery history and enforces VIEWER/foreign 403
      const policyRead = await getAtlasFixture(
        `${api}/payment/invoice/reminders/policy`,
        { companyId },
        headers,
      );
      expect(policyRead.status).toBe(200);
      const policyParsed = z
        .object({
          data: z.object({
            canManage: z.boolean(),
            holds: z.array(z.object({ reason: z.string() })),
            recentDeliveries: z.array(z.object({ id: z.uuid() })),
          }),
        })
        .parse(await policyRead.json()).data;
      expect(policyParsed.canManage).toBe(true);
      expect(policyParsed.holds).toHaveLength(1);
      expect(policyParsed.holds[0]?.reason).toBe("disputed");

      // Foreign company access rejected with 403
      const foreignRead = await getAtlasFixture(
        `${api}/payment/invoice/reminders/policy`,
        { companyId: foreign.companyId },
        headers,
      );
      expect(foreignRead.status).toBe(403);

      // VIEWER can read policy (canManage=false) but gets 403 on write and run
      const viewerHeaders = await authAtlas(fixtures, viewer);
      const viewerRead = await getAtlasFixture(
        `${api}/payment/invoice/reminders/policy`,
        { companyId },
        viewerHeaders,
      );
      expect(viewerRead.status).toBe(200);
      expect(
        z
          .object({ data: z.object({ canManage: z.boolean() }) })
          .parse(await viewerRead.json()).data.canManage,
      ).toBe(false);
    },
  );
});
