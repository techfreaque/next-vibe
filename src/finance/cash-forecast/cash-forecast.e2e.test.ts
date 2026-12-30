import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { leadDb } from "next-vibe/identity/lead/db";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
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
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import {
  getAtlasFixture,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import {
  paymentBills,
  paymentInvoices,
  recurringInvoiceSchedules,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import taxCalendarDefinition from "@/tax/calendar/definition";
import { scopedTranslation as taxCalendarTranslation } from "@/tax/calendar/i18n";
import { statutoryFilings } from "@/tax/filings/db";
import {
  FilingKind,
  FilingMode,
  FilingSource,
  FilingStatus,
} from "@/tax/filings/enum";
import { companyTaxRegimes } from "@/tax/regime/db";
import { CompanyTaxRegime } from "@/tax/regime/enum";

import cashForecastDefinition from "./definition";

const asOfDate = "2026-04-15";

describe("Tax Obligation Calendar & 30/60/90-Day Cash Flow Forecast E2E", () => {
  const e2e = useE2E("finance/cash-forecast-and-tax-calendar");

  e2e.it(
    "renders tax-calendar obligations and cash-flow-forecast 30/60/90-day projections for ordinary CUSTOMER + ACCOUNTANT role",
    async (fixtures) => {
      const actor = await createE2ECreditUser("cash-forecast-e2e", 0);
      fixtures.cleanup(actor.remove);
      expect(actor.user.roles).toContain(UserRole.CUSTOMER);
      expect(actor.user.roles).not.toContain(UserRole.ADMIN);

      const link = await leadDb.query.userLeadLinks.findFirst({
        where: (lead, { eq: equals }) => equals(lead.userId, actor.user.id),
      });
      expect(link).toBeDefined();
      if (!link) {
        return;
      }

      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "Cash Forecast E2E Fixture Co",
        {
          ...actor.user,
          leadId: link.leadId,
        },
      );

      // LIFO cleanup before prepareAtlasCompany removes companies
      fixtures.cleanup(async () => {
        await db
          .delete(statutoryFilings)
          .where(eq(statutoryFilings.companyId, companyId));
        await db
          .delete(recurringInvoiceSchedules)
          .where(eq(recurringInvoiceSchedules.companyId, companyId));
        await db
          .delete(paymentBills)
          .where(eq(paymentBills.companyId, companyId));
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.companyId, companyId));
        await db
          .delete(companyTaxRegimes)
          .where(eq(companyTaxRegimes.companyId, companyId));
      });

      await db
        .update(companies)
        .set({ country: "SK", currency: "EUR" })
        .where(eq(companies.id, companyId));

      // Assign ACCOUNTANT role (not OWNER/ADMIN)
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ACCOUNTANT })
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.userId, actor.user.id),
          ),
        );

      await db.insert(companyTaxRegimes).values({
        companyId,
        effectiveFrom: "2025-01-01",
        regime: CompanyTaxRegime.STANDARD,
        recordedBy: actor.user.id,
      });

      // Seed statutory filing for 2026-02 VAT Return (CONFIRMED -> FILED)
      await db.insert(statutoryFilings).values({
        id: randomUUID(),
        companyId,
        country: "SK",
        kind: FilingKind.VAT,
        mode: FilingMode.MANUAL,
        status: FilingStatus.CONFIRMED,
        source: FilingSource.REPORT,
        period: "2026-02",
        periodFrom: "2026-02-01",
        periodTo: "2026-02-28",
        formCode: "DPHv25",
        artifactName: "DPH_2026-02.xml",
        artifactMime: "application/xml",
        artifactSha256: "1".repeat(64),
        artifactContents: "<dph/>",
        createdBy: actor.user.id,
        createdPlatform: "e2e",
        downloadedAt: new Date("2026-03-20T10:00:00.000Z"),
        downloadedBy: actor.user.id,
        downloadedPlatform: "e2e",
        resolvedAt: new Date("2026-03-22T12:00:00.000Z"),
        resolvedBy: actor.user.id,
        resolvedPlatform: "e2e",
        receiptReference: "FS-CF-2026-02",
        receiptReferenceKey: "FS-CF-2026-02",
        receiptIssuer: "Finančná správa",
        submittedOn: "2026-03-22",
        acknowledgedOn: "2026-03-22",
        receiptName: "receipt.pdf",
        receiptMime: "application/pdf",
        receiptSha256: "2".repeat(64),
        receiptContents: "receipt",
      });

      // Seed GL accounts & posted cash + net VAT payable
      const periodId = randomUUID();
      await db.insert(accountingPeriods).values({
        id: periodId,
        companyId,
        name: "FY 2026 E2E",
        startDate: new Date("2026-01-01T00:00:00.000Z"),
        endDate: new Date("2026-12-31T00:00:00.000Z"),
        status: PeriodStatus.OPEN,
      });

      const bankId = randomUUID();
      const capitalId = randomUUID();
      const vatPayableId = randomUUID();
      const arId = randomUUID();

      await db.insert(accountNodes).values([
        {
          id: bankId,
          companyId,
          code: "221",
          name: "E2E Bank EUR",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: capitalId,
          companyId,
          code: "411",
          name: "E2E Equity",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
        },
        {
          id: vatPayableId,
          companyId,
          code: "3431",
          name: "E2E Output VAT",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.VAT_PAYABLE,
        },
        {
          id: arId,
          companyId,
          code: "311",
          name: "E2E Receivables",
          type: AccountType.ASSET,
          subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
        },
      ]);

      // Starting GL Cash: 8,000.00 EUR
      const jeCashId = randomUUID();
      await db.insert(journalEntries).values({
        id: jeCashId,
        companyId,
        periodId,
        entryNumber: "E2E-CF-OPEN",
        date: new Date("2026-01-10T00:00:00.000Z"),
        description: "Opening bank balance",
        status: JournalEntryStatus.POSTED,
        sourceType: JournalSourceType.MANUAL,
      });
      await db.insert(journalEntryLines).values([
        {
          journalEntryId: jeCashId,
          accountId: bankId,
          type: LineType.DEBIT,
          amount: 8000,
          currency: "EUR",
          sortOrder: 0,
        },
        {
          journalEntryId: jeCashId,
          accountId: capitalId,
          type: LineType.CREDIT,
          amount: 8000,
          currency: "EUR",
          sortOrder: 1,
        },
      ]);

      // Net VAT payable: 500.00 EUR (due 2026-04-27 -> days_0_30)
      const jeVatId = randomUUID();
      await db.insert(journalEntries).values({
        id: jeVatId,
        companyId,
        periodId,
        entryNumber: "E2E-CF-VAT",
        date: new Date("2026-03-31T00:00:00.000Z"),
        description: "March output VAT",
        status: JournalEntryStatus.POSTED,
        sourceType: JournalSourceType.MANUAL,
      });
      await db.insert(journalEntryLines).values([
        {
          journalEntryId: jeVatId,
          accountId: arId,
          type: LineType.DEBIT,
          amount: 500,
          currency: "EUR",
          sortOrder: 0,
        },
        {
          journalEntryId: jeVatId,
          accountId: vatPayableId,
          type: LineType.CREDIT,
          amount: 500,
          currency: "EUR",
          sortOrder: 1,
        },
      ]);

      // Open AR invoice: +2,500.00 EUR due 2026-04-25 (days_0_30)
      await db.insert(paymentInvoices).values({
        companyId,
        providerInvoiceId: `e2e-ar-${randomUUID()}`,
        invoiceNumber: "INV-E2E-101",
        amount: "2500.00",
        currency: "EUR",
        status: InvoiceStatus.OPEN,
        dueDate: new Date("2026-04-25T00:00:00.000Z"),
        metadata: { customerName: "Alpine Partner GmbH" },
      });

      // Open AP bill: -1,200.00 EUR due 2026-05-20 (days_31_60)
      await db.insert(paymentBills).values({
        companyId,
        supplierName: "Danube Hosting s.r.o.",
        billNumber: "BILL-E2E-202",
        billDate: new Date("2026-04-05T00:00:00.000Z"),
        dueDate: new Date("2026-05-20T00:00:00.000Z"),
        currency: "EUR",
        status: BillStatus.APPROVED,
        subtotal: 1200,
        taxAmount: 0,
        total: 1200,
      });

      // Active recurring schedule: +1,000.00 EUR on 2026-06-15 (+10d due = 2026-06-25 -> days_61_90)
      await db.insert(recurringInvoiceSchedules).values({
        companyId,
        title: "Quarterly Support",
        customerName: "Danube Retainer Client",
        frequency: "QUARTERLY",
        nextRunDate: "2026-06-15",
        dueDays: 10,
        currency: "EUR",
        lineTemplates: [
          {
            description: "Support SLA",
            quantity: 1,
            unitPrice: 1000,
            taxRate: 0,
          },
        ],
        isEnabled: true,
      });

      const { page } = fixtures;
      const { t: tCal } = taxCalendarTranslation.scopedT(E2E_LOCALE);

      await page.setViewportSize({ width: 1440, height: 900 });

      // 1. Visit Tax Obligation Calendar (no capture on SSR initial GET)
      await fixtures.open(taxCalendarDefinition.GET, {
        query: { companyId, asOfDate, horizonDays: "120" },
        ready: async () => {
          await page
            .getByText(tCal("disclaimer"), { exact: false })
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });

      const calApi = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/tax/calendar`,
        { companyId, asOfDate, horizonDays: "120" },
        headers,
      );
      expect(calApi.ok).toBe(true);
      const calData = z
        .object({
          success: z.literal(true),
          data: taxCalendarDefinition.GET.responseSchema,
        })
        .parse(await calApi.json()).data;

      expect(calData.country).toBe("SK");
      expect(calData.summary.filedCount).toBe(1);
      await page
        .getByText(tCal("kinds.VAT_RETURN"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(tCal("statuses.FILED"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();

      // 2. Visit 30 / 60 / 90-Day Cash Flow Forecast (no capture on SSR initial GET)
      await fixtures.open(cashForecastDefinition.GET, {
        query: { companyId, asOfDate },
        ready: async () => {
          await page
            .locator('[data-sense-block="forecastBuckets"]')
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });

      const fcApi = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/finance/cash-forecast`,
        { companyId, asOfDate },
        headers,
      );
      expect(fcApi.ok).toBe(true);
      const fcData = z
        .object({
          success: z.literal(true),
          data: cashForecastDefinition.GET.responseSchema,
        })
        .parse(await fcApi.json()).data;

      // Exact expected forecast numbers:
      // Starting cash: 8,000.00
      // 30-day: +2,500 (AR) - 500 (VAT) = +2,000 -> Closing 10,000.00
      // 60-day: -1,200 (AP bill) -> Closing 8,800.00
      // 90-day: +1,000 (recurring) -> Closing 9,800.00
      expect(fcData.startingCash).toBe(8000);
      expect(fcData.horizon30.projectedClosingCash).toBe(10_000);
      expect(fcData.horizon60.projectedClosingCash).toBe(8800);
      expect(fcData.horizon90.projectedClosingCash).toBe(9800);
      expect(fcData.horizon90.lowCashWarning).toBe(false);
      const forecastHorizons = fcData.view?.blocks.find(
        ({ id }) => id === "forecastHorizons",
      )?.result;
      expect(
        forecastHorizons?.kind === "records"
          ? forecastHorizons.rows.map(({ cells }) => cells.closing)
          : undefined,
      ).toEqual([10_000, 8800, 9800]);

      // Verify visible forecast numbers & source items in DOM
      await page
        .getByText(formatMoney(8000, "EUR", E2E_LOCALE))
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(formatMoney(10_000, "EUR", E2E_LOCALE))
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(formatMoney(8800, "EUR", E2E_LOCALE))
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(formatMoney(9800, "EUR", E2E_LOCALE))
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText("INV-E2E-101", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText("BILL-E2E-202", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
    },
  );
});
