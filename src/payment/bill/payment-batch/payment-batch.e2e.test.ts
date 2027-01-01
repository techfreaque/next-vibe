import "server-only";

import { eq } from "drizzle-orm";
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
} from "@/chart-of-accounts/db";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import {
  authAtlas,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import detailDefinition from "./[batchId]/get/definition";
import { paymentBatches } from "./db";
import { scopedTranslation as batchCopy } from "./i18n";
import { SEPA_PAIN_001_NAMESPACE, sha256Hex } from "./sepa-pain001";

const DEBTOR_IBAN = "DE89370400440532013000";
const CREDITOR_IBAN = "SK3112000000198742637541";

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

describe("E2E: AP mass payment batch preparation, maker-checker approval, and SEPA pain.001 export", () => {
  const e2e = useE2E("payment/bill/payment-batch");

  e2e.it(
    "prepares a batch as accountant, blocks self-approval, approves as second company admin, exports SEPA XML, and leaves GL unchanged",
    async (fixtures) => {
      const accountant = await createCustomer(fixtures, "pb-maker-acct");
      const checkerAdmin = await createCustomer(fixtures, "pb-checker-admin");
      if (!accountant || !checkerAdmin) {
        return;
      }

      const { companyId } = await prepareAtlasCompany(
        fixtures,
        "E2E Payment Batch Company",
        checkerAdmin,
      );
      fixtures.cleanup(async () => {
        await db
          .delete(paymentBatches)
          .where(eq(paymentBatches.companyId, companyId));
        await db
          .delete(paymentBills)
          .where(eq(paymentBills.companyId, companyId));
      });

      await db.insert(companyMembers).values({
        companyId,
        userId: accountant.id,
        role: CompanyMemberRole.ACCOUNTANT,
        isActive: true,
      });

      const expenseId = crypto.randomUUID();
      const payableId = crypto.randomUUID();
      const bankId = crypto.randomUUID();
      await db.insert(accountNodes).values([
        {
          id: expenseId,
          companyId,
          name: "E2E AP Expense",
          code: "6100",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
        },
        {
          id: payableId,
          companyId,
          name: "E2E AP Control",
          code: "2100",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
        },
        {
          id: bankId,
          companyId,
          name: "E2E Bank",
          code: "1100",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
      ]);

      const now = Date.now();
      await db.insert(accountingPeriods).values({
        companyId,
        name: "E2E Payment Batch Period",
        startDate: new Date(now - 14 * 86_400_000),
        endDate: new Date(now + 14 * 86_400_000),
      });

      // Authenticate as User 1 (ACCOUNTANT)
      await authAtlas(fixtures, accountant);

      const createBillRes = await postAtlas(fixtures, "payment/bill/create", {
        companyId,
        supplierName: "E2E Danube Supplier s.r.o.",
        billNumber: "PB-E2E-001",
        currency: "EUR",
        lineItems: [
          {
            description: "Cloud infrastructure",
            quantity: 1,
            unitPrice: 250,
            taxRate: 0,
            expenseAccountId: expenseId,
          },
        ],
      });
      expect(createBillRes.status).toBe(200);
      const billId = z
        .object({ success: z.literal(true), data: z.object({ id: z.uuid() }) })
        .parse(await createBillRes.json()).data.id;

      // Advance bill DRAFT -> RECEIVED -> APPROVED
      expect(
        (
          await postAtlas(fixtures, `payment/bill/${billId}/approve`, {
            expectedStatus: BillStatus.DRAFT,
          })
        ).status,
      ).toBe(200);
      expect(
        (
          await postAtlas(fixtures, `payment/bill/${billId}/approve`, {
            expectedStatus: BillStatus.RECEIVED,
          })
        ).status,
      ).toBe(200);

      const glBefore = await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(eq(journalEntries.companyId, companyId));

      // User 1 (ACCOUNTANT) prepares payment batch
      const batchCreateRes = await postAtlas(
        fixtures,
        "payment/bill/payment-batch/create",
        {
          companyId,
          requestedExecutionDate: "2026-12-20",
          debtorName: "E2E Payment Batch Company",
          debtorIban: DEBTOR_IBAN,
          debtorBic: "COBADEFFXXX",
          idempotencyKey: `e2e-batch-${companyId}`,
          items: [
            {
              billId,
              creditorIban: CREDITOR_IBAN,
              creditorBic: "GIBASKBX",
              remittanceInfo: "Bill PB-E2E-001",
            },
          ],
        },
      );
      expect(batchCreateRes.status).toBe(200);
      const createdBatch = z
        .object({
          success: z.literal(true),
          data: z.object({
            id: z.uuid(),
            batchNumber: z.string(),
            status: z.literal("PENDING_APPROVAL"),
            controlSum: z.literal("250.00"),
            revision: z.literal(1),
          }),
        })
        .parse(await batchCreateRes.json()).data;

      // User 1 (maker) attempting to self-approve must receive 403 FORBIDDEN
      const selfApproveRes = await postAtlas(
        fixtures,
        `payment/bill/payment-batch/${createdBatch.id}/approve`,
        {
          action: "approve",
          expectedRevision: 1,
        },
      );
      expect(selfApproveRes.status).toBe(403);

      // Export before approval must receive 409 CONFLICT
      const earlyExportRes = await postAtlas(
        fixtures,
        `payment/bill/payment-batch/${createdBatch.id}/export`,
        { format: "sepa_pain001" },
      );
      expect(earlyExportRes.status).toBe(409);

      // An account nobody saved with the supplier holds the approval back
      const saveAccountRes = await postAtlas(
        fixtures,
        "payment/bill/payment-plan/supplier-account",
        { billId, iban: CREDITOR_IBAN, bic: "GIBASKBX" },
      );
      expect(saveAccountRes.status).toBe(200);

      // Switch session to User 2 (company OWNER/ADMIN)
      await authAtlas(fixtures, checkerAdmin);

      // Verify detail page renders in real browser
      const { t } = batchCopy.scopedT(E2E_LOCALE);
      await fixtures.open(detailDefinition.GET, {
        query: { batchId: createdBatch.id },
        ready: async () => {
          await fixtures.page
            .getByRole("heading", { name: createdBatch.batchNumber, exact: true })
            .waitFor({ timeout: 15_000 });
        },
      });
      await fixtures.page
        .getByRole("button", { name: t("get.widget.reviewAndApprove") })
        .waitFor({ timeout: 15_000 });

      // User 2 approves the batch
      const approveRes = await postAtlas(
        fixtures,
        `payment/bill/payment-batch/${createdBatch.id}/approve`,
        {
          action: "approve",
          expectedRevision: 1,
          note: "E2E checker verified IBAN and total",
        },
      );
      expect(approveRes.status).toBe(200);
      const approvedData = z
        .object({
          success: z.literal(true),
          data: z.object({
            status: z.literal("APPROVED"),
            revision: z.literal(2),
            approvedByUserId: z.literal(checkerAdmin.id),
          }),
        })
        .parse(await approveRes.json()).data;
      expect(approvedData.status).toBe("APPROVED");

      // User 2 exports SEPA pain.001.001.03 XML
      const exportRes = await postAtlas(
        fixtures,
        `payment/bill/payment-batch/${createdBatch.id}/export`,
        { format: "sepa_pain001" },
      );
      expect(exportRes.status).toBe(200);
      const exported = z
        .object({
          success: z.literal(true),
          data: z.object({
            status: z.literal("EXPORTED"),
            controlSum: z.literal("250.00"),
            itemCount: z.literal(1),
            sha256: z.string().regex(/^[0-9a-f]{64}$/),
            content: z.string(),
            disclaimer: z.string(),
          }),
        })
        .parse(await exportRes.json()).data;

      expect(exported.content).toContain(`xmlns="${SEPA_PAIN_001_NAMESPACE}"`);
      expect(exported.content).toContain("<NbOfTxs>1</NbOfTxs>");
      expect(exported.content).toContain("<CtrlSum>250.00</CtrlSum>");
      expect(exported.content).toContain(`<IBAN>${DEBTOR_IBAN}</IBAN>`);
      expect(exported.content).toContain(`<IBAN>${CREDITOR_IBAN}</IBAN>`);
      expect(exported.sha256).toBe(sha256Hex(exported.content));
      expect(exported.disclaimer).toContain("Check IBANs and amounts");

      // Verify bill status and GL journal entries remained 100% unchanged
      const [billAfter] = await db
        .select({ status: paymentBills.status, paidAt: paymentBills.paidAt })
        .from(paymentBills)
        .where(eq(paymentBills.id, billId));
      expect(billAfter?.status).toBe(BillStatus.APPROVED);
      expect(billAfter?.paidAt).toBeNull();

      const glAfter = await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(eq(journalEntries.companyId, companyId));
      expect(glAfter.length).toBe(glBefore.length);
    },
  );
});
