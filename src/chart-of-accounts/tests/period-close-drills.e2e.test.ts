import { randomUUID } from "node:crypto";

import { eq, inArray } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { leadDb } from "next-vibe/identity/lead/db";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { companies } from "@/companies/db";
import { bankStatementLines } from "@/finance/bank/db";
import bankList from "@/finance/bank/list/definition";
import billList from "@/payment/bill/list/definition";
import {
  paymentBills,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import { VatTreatment } from "@/tax/compliance/enum";

import { accountingPeriods, accountNodes, journalEntries } from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
} from "../enum";
import { scopedTranslation as ledgerTranslation } from "../i18n";
import journalList from "../journal/list/definition";
import { scopedTranslation as closeTranslation } from "../period/[periodId]/close/i18n";
import periodDetails from "../period/[periodId]/get/definition";
import { getAtlasFixture, prepareAtlasCompany } from "./atlas-workflow-fixture";

const from = "2026-10-01";
const through = "2026-10-31";
const recordCount = 14;

const legalSnapshot = {
  version: 1,
  country: "SK",
  regime: "standard",
  treatment: VatTreatment.DOMESTIC,
  issueDate: through,
  supplyDate: through,
  issuer: {
    name: "Fixture issuer",
    addressLine1: null,
    addressLine2: null,
    city: null,
    postalCode: null,
    country: "SK",
    registrationNumber: null,
    taxId: null,
    vatNumber: null,
    email: null,
  },
  customer: null,
  notes: [],
};

describe("A04 period close drills", () => {
  const e2e = useE2E("accounting/period-close-drills");
  e2e.it(
    "opens every period blocker collection with matching rows and returns to the checklist",
    async (fixtures) => {
      const actor = await createE2ECreditUser("period-drills", 0);
      fixtures.cleanup(actor.remove);
      expect(actor.user.roles).toContain(UserRole.CUSTOMER);
      expect(actor.user.roles).not.toContain(UserRole.ADMIN);
      const link = await leadDb.query.userLeadLinks.findFirst({
        where: (lead, { eq: equals }) => equals(lead.userId, actor.user.id),
      });
      expect(
        link,
        "Resolve the disposable customer's linked lead before session creation",
      ).toBeDefined();
      if (!link) {
        return;
      }
      const foreign = await prepareAtlasCompany(
        fixtures,
        "Foreign drill fixture",
      );
      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "October drill fixture",
        {
          ...actor.user,
          leadId: link.leadId,
        },
      );
      const companyIds = [companyId, foreign.companyId];
      const periodId = randomUUID();
      const foreignPeriodId = randomUUID();
      const accountId = randomUUID();
      const foreignAccountId = randomUUID();
      const invoiceIds = Array.from({ length: recordCount }, () =>
        randomUUID(),
      );
      fixtures.cleanup(async () => {
        await db
          .delete(paymentInvoices)
          .where(inArray(paymentInvoices.id, invoiceIds));
        await db
          .delete(bankStatementLines)
          .where(inArray(bankStatementLines.companyId, companyIds));
        await db
          .delete(paymentBills)
          .where(inArray(paymentBills.companyId, companyIds));
      });
      await db
        .update(companies)
        .set({ country: "SK" })
        .where(eq(companies.id, companyId));
      await db.insert(accountingPeriods).values([
        {
          id: periodId,
          companyId,
          name: "October fixture period",
          startDate: new Date(from),
          endDate: new Date(through),
        },
        {
          id: foreignPeriodId,
          companyId: foreign.companyId,
          name: "Foreign October fixture period",
          startDate: new Date(from),
          endDate: new Date(through),
        },
      ]);
      await db.insert(accountNodes).values([
        {
          id: accountId,
          companyId,
          code: "1000",
          name: "Fixture bank",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: foreignAccountId,
          companyId: foreign.companyId,
          code: "1000",
          name: "Foreign fixture bank",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
      ]);

      const references = Array.from({ length: recordCount }, (_, index) =>
        String(index + 1).padStart(2, "0"),
      );
      const bankReferences = references.map(
        (reference) => `Drill bank ${reference}`,
      );
      const billReferences = references.map(
        (reference) => `Drill bill ${reference}`,
      );
      const vatReferences = references.map(
        (reference) => `Drill invoice ${reference}`,
      );
      const bankLine = (
        description: string,
        bookedDate: string,
        foreignRecord = false,
      ) => ({
        companyId: foreignRecord ? foreign.companyId : companyId,
        accountId: foreignRecord ? foreignAccountId : accountId,
        transactionId: description,
        description,
        bookedDate,
        amount: "10.00",
        currency: "EUR",
      });
      await db
        .insert(bankStatementLines)
        .values([
          ...bankReferences.map((reference, index) =>
            bankLine(reference, index < recordCount / 2 ? from : through),
          ),
          bankLine("Bank before window", "2026-09-30"),
          bankLine("Bank after window", "2026-11-01"),
          bankLine("Bank other company", through, true),
          {
            ...bankLine("Bank already matched", through),
            matchedAt: new Date(through),
          },
        ]);
      const bill = (
        billNumber: string,
        billDate: Date,
        status: typeof paymentBills.$inferInsert.status,
        company = companyId,
      ) => ({
        billNumber,
        billDate,
        status,
        companyId: company,
        supplierName: "Fixture supplier",
        total: 10,
      });
      await db
        .insert(paymentBills)
        .values([
          ...billReferences.map((reference, index) =>
            bill(
              reference,
              new Date(index < recordCount / 2 ? from : `${through}T23:59:59Z`),
              index % 2 ? BillStatus.DRAFT : BillStatus.RECEIVED,
            ),
          ),
          bill("Bill before window", new Date("2026-09-30"), BillStatus.DRAFT),
          bill(
            "Bill after window",
            new Date("2026-11-01"),
            BillStatus.RECEIVED,
          ),
          bill(
            "Bill other company",
            new Date(through),
            BillStatus.RECEIVED,
            foreign.companyId,
          ),
          bill("Bill already reviewed", new Date(through), BillStatus.APPROVED),
        ]);
      const journalIds = invoiceIds.map(() => randomUUID());
      await db.insert(journalEntries).values([
        {
          companyId,
          periodId,
          entryNumber: "DRILL-DRAFT",
          date: new Date(through),
          description: "Checklist draft",
        },
        {
          companyId: foreign.companyId,
          periodId: foreignPeriodId,
          entryNumber: "FOREIGN-DRAFT",
          date: new Date(through),
          description: "Foreign checklist draft",
        },
        ...journalIds.map((id, index) => ({
          id,
          companyId,
          periodId,
          date: new Date(Date.UTC(2026, 9, 1 + index)),
          entryNumber: `VAT-${references[index]}`,
          description: "Fixture sales invoice",
          status: JournalEntryStatus.POSTED,
          sourceType: JournalSourceType.AR_INVOICE,
        })),
      ]);
      await db.insert(paymentInvoices).values(
        invoiceIds.map<typeof paymentInvoices.$inferInsert>((id, index) => ({
          id,
          companyId,
          providerInvoiceId: `period-drill-${id}`,
          invoiceNumber: vatReferences[index],
          amount: "11.70",
          currency: "EUR",
          journalEntryId: journalIds[index],
          status: InvoiceStatus.OPEN,
          metadata: { legal: legalSnapshot },
        })),
      );
      await db.insert(paymentInvoiceLines).values(
        invoiceIds.map((invoiceId) => ({
          invoiceId,
          description: "Fixture invoice line",
          taxRate: 0.17,
          lineTotal: 11.7,
          taxAmount: 1.7,
        })),
      );

      const { page, capture } = fixtures;
      const { t } = closeTranslation.scopedT(E2E_LOCALE);
      const { t: ledgerT } = ledgerTranslation.scopedT(E2E_LOCALE);
      const checklist = () =>
        page
          .getByRole("button", { name: t("checklist.refresh"), exact: true })
          .filter({ visible: true })
          .last();
      const open = (label: string) =>
        page
          .getByRole("button", { name: label, exact: true })
          .filter({ visible: true })
          .last()
          .click();
      const back = async (): Promise<void> => {
        await page.goBack({ waitUntil: "commit" });
        await checklist().waitFor();
      };
      await page.setViewportSize({ width: 1440, height: 900 });
      await fixtures.open(periodDetails.GET, {
        query: { periodId },
        ready: async () => {
          await page
            .getByRole("button", { name: t("checklist.title"), exact: true })
            .last()
            .waitFor();
        },
      });
      await open(t("checklist.title"));
      await checklist().waitFor();

      const bank = await capture(bankList.GET, () => open(t("checklist.bank")));
      expect(bank.requestBody).toMatchObject({
        companyId,
        bookedFrom: from,
        bookedThrough: through,
        status: "open",
      });
      expect(bank.requestBody).not.toHaveProperty("accountId");
      expect(bank.response.success).toBe(true);
      if (bank.response.success) {
        expect(bank.response.data.total).toBe(recordCount);
        expect(
          bank.response.data.lines.map((line) => line.transactionId).toSorted(),
        ).toEqual(bankReferences);
      }
      await page
        .getByText("Drill bank 14", { exact: true })
        .filter({ visible: true })
        .last()
        .waitFor();
      await back();

      await page.setViewportSize({ width: 390, height: 844 });
      const bills = await capture(billList.GET, () =>
        open(t("checklist.bills")),
      );
      expect(bills.requestBody).toMatchObject({
        companyId,
        dateFrom: from,
        dateTo: through,
        needsReview: "true",
      });
      expect(bills.response.success).toBe(true);
      if (bills.response.success) {
        expect(bills.response.data.totalCount).toBe(recordCount);
        expect(
          bills.response.data.bills.map((row) => row.billNumber).toSorted(),
        ).toEqual(billReferences);
      }
      await page
        .getByText("Drill bill 14", { exact: true })
        .filter({ visible: true })
        .last()
        .waitFor();
      await back();

      const drafts = await capture(journalList.GET, () =>
        open(t("checklist.drafts")),
      );
      expect(drafts.requestBody).toMatchObject({
        companyId,
        periodId,
        status: JournalEntryStatus.DRAFT,
      });
      expect(drafts.response).toMatchObject({
        success: true,
        data: { totalCount: 1 },
      });
      await page
        .getByText("DRILL-DRAFT", { exact: false })
        .filter({ visible: true })
        .last()
        .waitFor();
      await back();

      const vatFirst = await capture(periodDetails.GET, () =>
        open(t("checklist.vat")),
      );
      expect(vatFirst.requestBody).toMatchObject({ closeVatPage: "1" });
      expect(vatFirst.response).toMatchObject({
        success: true,
        data: {
          result: {
            companyId,
            id: periodId,
            closeReview: { checks: { vat: { count: recordCount } } },
          },
        },
      });
      const vatSecond = await capture(periodDetails.GET, () =>
        open(ledgerT("journalList.widget.next")),
      );
      expect(vatSecond.requestBody).toMatchObject({ closeVatPage: "2" });
      expect(vatSecond.response).toMatchObject({
        success: true,
        data: {
          result: {
            companyId,
            id: periodId,
            closeReview: {
              checks: {
                vat: {
                  count: recordCount,
                  rows: [
                    { reference: "Drill invoice 13" },
                    { reference: "Drill invoice 14" },
                  ],
                },
              },
            },
          },
        },
      });
      await page
        .getByRole("button", {
          name: t("checklist.openRecord", { reference: "Drill invoice 14" }),
          exact: true,
        })
        .filter({ visible: true })
        .last()
        .waitFor();
      await open(t("checklist.backToChecklist"));
      await checklist().waitFor();

      for (const [path, query] of [
        [
          "finance/bank/list",
          {
            companyId: foreign.companyId,
            bookedFrom: from,
            bookedThrough: through,
            status: "open",
          },
        ],
        [
          "payment/bill/list",
          {
            companyId: foreign.companyId,
            dateFrom: from,
            dateTo: through,
            needsReview: "true",
          },
        ],
        [
          `chart-of-accounts/period/${foreignPeriodId}/get`,
          { closeVatPage: "1" },
        ],
      ] as const) {
        const denied = await getAtlasFixture(
          `${fixtures.baseUrl}/api/${E2E_LOCALE}/${path}`,
          query,
          headers,
        );
        expect(
          denied.status,
          "Foreign company drill must require active membership",
        ).toBe(403);
      }
    },
    150_000,
  );
});
