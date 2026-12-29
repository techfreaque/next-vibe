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
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import {
  authAtlas,
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import recordDefinition from "./[offsetId]/definition";
import postDefinition from "./[offsetId]/post/definition";
import createDefinition from "./create/definition";
import { mutualOffsetAllocations, mutualOffsets } from "./db";
import { scopedTranslation as offsetCopy } from "./i18n";
import listDefinition from "./list/definition";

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

describe("E2E: Mutual AR/AP Offsetting / Bilateral Netting", () => {
  const e2e = useE2E("payment/offsetting");

  e2e.it(
    "previews eligible bilateral counterparty, creates and posts a 600 EUR mutual offset in real browser as ordinary CUSTOMER ACCOUNTANT, verifies DB + GL rows, and cleans up",
    async (fixtures) => {
      const accountant = await createCustomer(fixtures, "offset-accountant");
      const viewer = await createCustomer(fixtures, "offset-viewer");
      if (!accountant || !viewer) {
        return;
      }

      const foreign = await prepareAtlasCompany(
        fixtures,
        "E2E Foreign Offset Co",
        viewer,
      );
      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "E2E Bilateral Offset Co",
        accountant,
      );

      const arAccId = crypto.randomUUID();
      const apAccId = crypto.randomUUID();
      const invoiceId = crypto.randomUUID();
      const billId = crypto.randomUUID();
      const todayIso = new Date().toISOString().slice(0, 10);
      const now = Date.now();

      fixtures.cleanup(async () => {
        await db
          .delete(mutualOffsetAllocations)
          .where(eq(mutualOffsetAllocations.companyId, companyId));
        await db
          .delete(mutualOffsets)
          .where(eq(mutualOffsets.companyId, companyId));
        await db
          .delete(paymentBills)
          .where(eq(paymentBills.companyId, companyId));
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.companyId, companyId));
      });

      // Set ordinary CUSTOMER as active company ACCOUNTANT, plus a VIEWER for RBAC check
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ACCOUNTANT, isActive: true })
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
        isActive: true,
      });

      await db.insert(accountNodes).values([
        {
          id: arAccId,
          companyId,
          code: "311",
          name: "E2E Accounts Receivable",
          type: AccountType.ASSET,
          subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
          isActive: true,
          isPostable: true,
        },
        {
          id: apAccId,
          companyId,
          code: "321",
          name: "E2E Accounts Payable",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
          isActive: true,
          isPostable: true,
        },
      ]);

      await db.insert(accountingPeriods).values({
        companyId,
        name: "E2E Offsetting Open Period",
        startDate: new Date(now - 14 * 86_400_000),
        endDate: new Date(now + 14 * 86_400_000),
        status: PeriodStatus.OPEN,
      });

      // Seed open AR invoice (1,000.00 EUR) & approved AP bill (600.00 EUR) for same counterparty
      await db.insert(paymentInvoices).values({
        id: invoiceId,
        userId: accountant.id,
        companyId,
        providerInvoiceId: `AR-E2E-${invoiceId.slice(0, 8)}`,
        invoiceNumber: "INV-E2E-1000",
        invoiceSequenceNumber: 1,
        amount: "1000.00",
        currency: "EUR",
        status: InvoiceStatus.OPEN,
        dueDate: new Date(now + 10 * 86_400_000),
        metadata: {
          customerName: "E2E Danube Bilateral s.r.o.",
          customerVatNumber: "SK2020555666",
        },
      });

      await db.insert(paymentBills).values({
        id: billId,
        companyId,
        supplierName: "E2E Danube Bilateral s.r.o.",
        supplierVatNumber: "SK2020555666",
        billNumber: "BILL-E2E-600",
        billDate: new Date(now - 2 * 86_400_000),
        dueDate: new Date(now + 10 * 86_400_000),
        currency: "EUR",
        status: BillStatus.APPROVED,
        subtotal: 600,
        taxAmount: 0,
        total: 600,
      });

      const { page, baseUrl } = fixtures;
      const api = `${baseUrl}/api/${E2E_LOCALE}`;
      const { t } = offsetCopy.scopedT(E2E_LOCALE);

      await page.route(`${baseUrl}/**`, async (route) => {
        await route.continue({
          headers: { ...route.request().headers(), ...headers },
        });
      });

      // 1. Open Mutual Offsetting list page in real browser and verify eligible counterparty renders
      await fixtures.open(listDefinition.GET, {
        query: { companyId },
        ready: async () => {
          await page
            .getByText("E2E Danube Bilateral s.r.o.")
            .first()
            .waitFor({ timeout: 15_000 });
        },
      });

      // 2. Open Create Mutual Offset page in browser, auto-populated for the eligible counterparty, and submit draft
      await fixtures.open(createDefinition.POST, {
        query: { companyId },
        ready: async () => {
          await page
            .getByRole("button", {
              name: t("create.widget.submitDraft"),
              exact: true,
            })
            .waitFor({ timeout: 15_000 });
        },
      });

      // Wait for auto-balanced counterparty allocations to hydrate before submitting
      await page.getByText("INV-E2E-1000").first().waitFor({ timeout: 15_000 });
      await page.getByText("BILL-E2E-600").first().waitFor({ timeout: 15_000 });
      await page
        .getByText(t("create.widget.balancedBadge"))
        .first()
        .waitFor({ timeout: 15_000 });

      const createCall = await fixtures.capture(createDefinition.POST, async () => {
        await page
          .getByRole("button", {
            name: t("create.widget.submitDraft"),
            exact: true,
          })
          .click();
      });
      expect(createCall.status).toBe(200);

      // Verify draft row in DB
      const createdRows = await db
        .select()
        .from(mutualOffsets)
        .where(eq(mutualOffsets.companyId, companyId));
      expect(createdRows).toHaveLength(1);
      const draftOffset = createdRows[0];
      expect(draftOffset).toBeDefined();
      if (!draftOffset) {
        return;
      }
      expect(draftOffset.status).toBe("DRAFT");
      expect(draftOffset.totalOffsetCents).toBe(60_000);
      expect(draftOffset.offsetDate).toBe(todayIso);

      // 3. Open Post Mutual Offset page in browser and post to GL
      await fixtures.open(postDefinition.POST, {
        query: { offsetId: draftOffset.id },
        ready: async () => {
          await page
            .getByRole("button", {
              name: t("post.widget.submitPost"),
              exact: true,
            })
            .waitFor({ timeout: 15_000 });
        },
      });

      const postCall = await fixtures.capture(postDefinition.POST, async () => {
        await page
          .getByRole("button", {
            name: t("post.widget.submitPost"),
            exact: true,
          })
          .click();
      });
      expect(postCall.status).toBe(200);

      await page
        .getByText(t("post.success.title"))
        .first()
        .waitFor({ timeout: 15_000 });

      // 4. Verify DB + GL rows + reduced AR/AP open balances
      const [postedOffset] = await db
        .select()
        .from(mutualOffsets)
        .where(eq(mutualOffsets.id, draftOffset.id));
      expect(postedOffset?.status).toBe("POSTED");
      expect(postedOffset?.journalEntryId).toBeTruthy();

      const allocRows = await db
        .select()
        .from(mutualOffsetAllocations)
        .where(eq(mutualOffsetAllocations.offsetId, draftOffset.id));
      expect(allocRows).toHaveLength(2);
      expect(allocRows.every((a) => a.settlementJournalEntryId !== null)).toBe(
        true,
      );

      for (const alloc of allocRows) {
        if (!alloc.settlementJournalEntryId) {
          continue;
        }
        const [entry] = await db
          .select()
          .from(journalEntries)
          .where(eq(journalEntries.id, alloc.settlementJournalEntryId));
        expect(entry?.status).toBe(JournalEntryStatus.POSTED);
        const lines = await db
          .select()
          .from(journalEntryLines)
          .where(
            eq(
              journalEntryLines.journalEntryId,
              alloc.settlementJournalEntryId,
            ),
          );
        expect(lines).toHaveLength(2);
      }

      // Bill fully settled -> PAID; Invoice partially settled -> 400.00 EUR open
      const [billAfter] = await db
        .select({ status: paymentBills.status, paidAt: paymentBills.paidAt })
        .from(paymentBills)
        .where(eq(paymentBills.id, billId));
      expect(billAfter?.status).toBe(BillStatus.PAID);
      expect(billAfter?.paidAt).not.toBeNull();

      const { payments, credits, paymentJoin, creditJoin, openAmount } =
        getInvoiceOpenBalanceParts(db, companyId, "EUR");
      const [invOpen] = await db
        .select({ openAmount })
        .from(paymentInvoices)
        .leftJoin(payments, paymentJoin)
        .leftJoin(credits, creditJoin)
        .where(eq(paymentInvoices.id, invoiceId));
      expect(Math.round(Number(invOpen?.openAmount ?? 0) * 100)).toBe(40_000);

      // 5. The list shows the booked offset, its record carries the letter
      const listApiRes = await getAtlasFixture(
        `${api}/payment/offsetting/list`,
        { companyId },
        headers,
      );
      expect(listApiRes.status).toBe(200);
      const listJson = z
        .object({
          data: z.object({
            offsets: z.array(
              z.object({
                id: z.string(),
                offsetNumber: z.string(),
                status: z.literal("POSTED"),
              }),
            ),
          }),
        })
        .parse(await listApiRes.json());
      expect(listJson.data.offsets[0]?.offsetNumber).toBe(
        draftOffset.offsetNumber,
      );
      await fixtures.open(recordDefinition.GET, {
        query: { offsetId: draftOffset.id },
        ready: async () => {
          await page.getByText(t("disclaimer")).first().waitFor();
        },
      });
      await page.getByText("BILL-E2E-600").first().waitFor();

      // Foreign company access must be rejected with 403
      const foreignRes = await getAtlasFixture(
        `${api}/payment/offsetting/list`,
        { companyId: foreign.companyId },
        headers,
      );
      expect(foreignRes.status).toBe(403);

      // VIEWER cannot post/reverse
      await authAtlas(fixtures, viewer);
      const viewerReverseRes = await postAtlas(
        fixtures,
        `payment/offsetting/${draftOffset.id}/post`,
        { action: "REVERSE" },
      );
      expect(viewerReverseRes.status).toBe(403);
    },
  );
});
