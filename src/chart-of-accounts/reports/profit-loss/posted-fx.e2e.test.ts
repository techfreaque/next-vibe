import { randomUUID } from "node:crypto";

import { eq, inArray, sql } from "drizzle-orm";
import { endpointToUrlSegment } from "next-vibe/core/core-utils/path";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";
import { z } from "zod";

import { accountingPeriodCloseReceipts } from "../../period/[periodId]/close/db";

import { companies } from "@/companies/db";
import { companyTaxRegimes } from "@/tax/regime/db";
import { CompanyTaxRegime } from "@/tax/regime/enum";
import vatReturn from "@/tax/vat-return/definition";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "../../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "../../enum";
import { type AutoPostLine, postJournalEntry } from "../../shared/auto-post";
import {
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "../../tests/atlas-workflow-fixture";
import balance from "../balance-sheet/definition";
import statutory from "../statutory-statements/definition";
import taxReport from "../tax-report/definition";
import trial from "../trial-balance/definition";
import profit from "./definition";

describe("Ledger profit and loss posting basis", () => {
  const e2e = useE2E("ledger-profit-loss-posted-fx");

  e2e.it(
    "preserves operating activity after closing and separates booked currencies",
    async (fixtures) => {
      const { companyId, userId, headers } = await prepareAtlasCompany(
        fixtures,
        "Disposable P&L posting basis",
      );
      const october = randomUUID();
      const november = randomUUID();
      await db.insert(accountingPeriods).values([
        {
          id: october,
          companyId,
          name: "October 2026",
          startDate: new Date("2026-10-01"),
          endDate: new Date("2026-10-31"),
        },
        {
          id: november,
          companyId,
          name: "November 2026",
          startDate: new Date("2026-11-01"),
          endDate: new Date("2026-11-30"),
        },
      ]);
      const cash = randomUUID();
      const sales = randomUUID();
      const service = randomUUID();
      const expense = randomUUID();
      const retained = randomUUID();
      await db.insert(accountNodes).values([
        {
          id: cash,
          companyId,
          code: "1100",
          name: "Fixture bank",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: sales,
          companyId,
          code: "4100",
          name: "Fixture sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
        },
        {
          id: service,
          companyId,
          code: "4200",
          name: "Fixture service",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SERVICE,
        },
        {
          id: expense,
          companyId,
          code: "6100",
          name: "Fixture expense",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
        },
        {
          id: retained,
          companyId,
          code: "3200",
          name: "Fixture retained earnings",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.RETAINED_EARNINGS,
        },
      ]);
      const logger = createEndpointLogger(false, E2E_LOCALE);
      const posted = (
        date: string,
        description: string,
        sourceType:
          | typeof JournalSourceType.MANUAL
          | typeof JournalSourceType.PERIOD_CLOSE,
        lines: AutoPostLine[],
      ): Promise<string | null> =>
        db.transaction((tx) =>
          postJournalEntry(
            {
              companyId,
              date: new Date(date),
              description,
              sourceType,
              sourceId: randomUUID(),
              postedByUserId: userId,
              lines,
              logger,
            },
            tx,
          ),
        );
      const line = (
        subtype: AutoPostLine["subtype"],
        type: AutoPostLine["type"],
        amount: number,
      ): AutoPostLine => ({ subtype, type, amount, currency: "EUR" });

      const original = await posted(
        "2026-10-07",
        "Fixture October sale",
        JournalSourceType.MANUAL,
        [
          line(AccountSubtype.BANK, LineType.DEBIT, 100.0001),
          line(AccountSubtype.REVENUE_SALES, LineType.CREDIT, 100.0001),
        ],
      );
      expect(
        await posted(
          "2026-10-13",
          "Fixture October service",
          JournalSourceType.MANUAL,
          [
            line(AccountSubtype.BANK, LineType.DEBIT, 0.2),
            line(AccountSubtype.REVENUE_SERVICE, LineType.CREDIT, 0.2),
          ],
        ),
      ).toBeTruthy();
      expect(
        await posted(
          "2026-10-20",
          "Fixture October expense",
          JournalSourceType.MANUAL,
          [
            line(AccountSubtype.OPEX, LineType.DEBIT, 25.0001),
            line(AccountSubtype.BANK, LineType.CREDIT, 25.0001),
          ],
        ),
      ).toBeTruthy();

      const report = async (
        from: string,
        to: string,
        currency?: string,
      ): Promise<Response> =>
        getAtlasFixture(
          `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/reports/profit-loss`,
          { companyId, from, to, ...(currency ? { currency } : {}) },
          headers,
        );
      const response = z.object({
        success: z.literal(true),
        data: profit.GET.responseSchema,
      });
      const readProfit = async (
        from: string,
        to: string,
        currency?: string,
      ): Promise<(typeof profit.GET.types)["ResponseOutput"]> =>
        response.parse(await (await report(from, to, currency)).json()).data;

      const octoberBefore = await readProfit("2026-10-01", "2026-10-31");
      expect(octoberBefore).toMatchObject({
        reportCurrency: "EUR",
        totalRevenue: 100.2001,
        totalExpenses: 25.0001,
        grossProfit: 100.2001,
        operatingProfit: 75.2,
        netProfit: 75.2,
      });
      const existingCloseTransfer = await posted(
        "2026-10-31",
        "Fixture historical closing transfer",
        JournalSourceType.PERIOD_CLOSE,
        [
          line(AccountSubtype.REVENUE_SALES, LineType.DEBIT, 100.0001),
          line(AccountSubtype.REVENUE_SERVICE, LineType.DEBIT, 0.2),
          line(AccountSubtype.OPEX, LineType.CREDIT, 25.0001),
          line(AccountSubtype.RETAINED_EARNINGS, LineType.CREDIT, 75.2),
        ],
      );
      expect(original && existingCloseTransfer).toBeTruthy();
      if (!original || !existingCloseTransfer) {
        return;
      }
      fixtures.cleanup(async () => {
        await db.delete(accountingPeriodCloseReceipts).where(eq(accountingPeriodCloseReceipts.companyId, companyId));
      });
      const [preview] = await db.select({ updatedAt: accountingPeriods.updatedAt }).from(accountingPeriods).where(eq(accountingPeriods.id, october));
      const close = await postAtlas(
        fixtures,
        `chart-of-accounts/period/${october}/close`,
        { revision: preview.updatedAt.toISOString(), accrualEvidence: "October accrual review fixture" },
      );
      expect(close.ok).toBe(true);
      const trialReport = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/reports/trial-balance`,
        { companyId, asOfDate: "2026-10-31", currency: "EUR" },
        headers,
      );
      const trialResult = z
        .object({
          success: z.literal(true),
          data: trial.GET.responseSchema,
        })
        .parse(await trialReport.json()).data;
      expect(trialResult.isBalanced).toBe(true);
      expect(trialResult.totalDebits).toBe(225.4003);
      expect(trialResult.totalCredits).toBe(225.4003);
      expect(trialResult.accounts).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ accountId: sales, balance: 0 }),
          expect.objectContaining({ accountId: service, balance: 0 }),
          expect.objectContaining({ accountId: expense, balance: 0 }),
          expect.objectContaining({ accountId: retained, balance: 75.2 }),
        ]),
      );

      const reverse = (entryId: string): Promise<Response> =>
        postAtlas(fixtures, `chart-of-accounts/journal/${entryId}/reverse`, {
          reversalDate: "2026-11-06",
        });
      expect((await reverse(original)).ok).toBe(true);
      const closeReversal = z
        .object({
          success: z.literal(true),
          data: z.object({ reversalEntryId: z.uuid() }),
        })
        .parse(await (await reverse(existingCloseTransfer)).json())
        .data.reversalEntryId;
      expect(await readProfit("2026-10-01", "2026-10-31")).toEqual(
        octoberBefore,
      );

      // Legacy USD journals predate the current company-currency posting guard.
      // Seed them at the ledger boundary with their original booked denomination.
      const historical = async (
        description: string,
        rows: readonly {
          accountId: string;
          type: AutoPostLine["type"];
          amount: number;
        }[],
        reversalOfId?: string,
      ): Promise<string> => {
        const id = randomUUID();
        await db.transaction(async (tx) => {
          await tx.insert(journalEntries).values({
            id,
            companyId,
            periodId: november,
            entryNumber: description,
            date: new Date("2026-11-07"),
            description,
            reversalOfId,
            sourceType: JournalSourceType.MANUAL,
            status: JournalEntryStatus.POSTED,
            postedAt: new Date("2026-11-07"),
            postedByUserId: userId,
          });
          await tx.insert(journalEntryLines).values(
            rows.map((row, sortOrder) => ({
              ...row,
              journalEntryId: id,
              currency: "USD",
              sortOrder,
            })),
          );
        });
        return id;
      };
      const historicalClose = await historical(
        "Legacy nested closing counterpart",
        [
          { accountId: sales, type: LineType.DEBIT, amount: 100.0001 },
          { accountId: service, type: LineType.DEBIT, amount: 0.2 },
          { accountId: expense, type: LineType.CREDIT, amount: 25.0001 },
          { accountId: retained, type: LineType.CREDIT, amount: 75.2 },
        ],
        closeReversal,
      );
      expect(await readProfit("2026-11-01", "2026-11-30")).toMatchObject({
        reportCurrency: "EUR",
        totalRevenue: -100.0001,
        totalExpenses: 0,
        netProfit: -100.0001,
      });
      const historicalSale = await historical("Legacy USD operating sale", [
        { accountId: cash, type: LineType.DEBIT, amount: 11.0001 },
        { accountId: sales, type: LineType.CREDIT, amount: 11.0001 },
      ]);
      expect((await report("2026-11-01", "2026-11-30")).status).toBe(409);
      expect(await readProfit("2026-11-01", "2026-11-30", "EUR")).toMatchObject(
        {
          reportCurrency: "EUR",
          netProfit: -100.0001,
        },
      );
      expect(await readProfit("2026-11-01", "2026-11-30", "USD")).toMatchObject(
        {
          reportCurrency: "USD",
          netProfit: 11.0001,
        },
      );

      const vat = randomUUID();
      await db.insert(accountNodes).values({
        id: vat,
        companyId,
        code: "2200",
        name: "Fixture output VAT",
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.VAT_PAYABLE,
      });
      const historicalVat = await historical("Foreign VAT posting", [
        { accountId: cash, type: LineType.DEBIT, amount: 10 },
        { accountId: vat, type: LineType.CREDIT, amount: 10 },
      ]);
      await db
        .update(journalEntryLines)
        .set({
          functionalCurrency: "EUR",
          functionalAmount: sql`round(${journalEntryLines.amount} * 0.8, 4)`,
          exchangeRate: 0.8,
        })
        .where(
          inArray(journalEntryLines.journalEntryId, [
            historicalClose,
            historicalSale,
            historicalVat,
          ]),
        );
      await db
        .update(companies)
        .set({ country: "DE" })
        .where(eq(companies.id, companyId));
      await db.insert(companyTaxRegimes).values({
        companyId,
        effectiveFrom: "2026-01-01",
        regime: CompanyTaxRegime.DE_SMALL_BUSINESS,
        recordedBy: userId,
      });
      const range = { companyId, from: "2026-11-01", to: "2026-11-30" };
      const get = (path: string, params: Record<string, string>) =>
        getAtlasFixture(
          `${fixtures.baseUrl}/api/${E2E_LOCALE}/${path}`,
          params,
          headers,
        );
      const statutoryResponse = await get(
        "chart-of-accounts/reports/statutory-statements",
        range,
      );
      const statutoryResult = z
        .object({
          success: z.literal(true),
          data: statutory.GET.responseSchema,
        })
        .parse(await statutoryResponse.json()).data;
      expect(statutoryResult).toMatchObject({
        reportCurrency: "EUR",
        isBalanced: true,
      });
      expect(statutoryResult.profitLoss).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: "pl_revenue", current: -91.2 }),
        ]),
      );
      const taxResponse = await get(
        "chart-of-accounts/reports/tax-report",
        range,
      );
      expect(
        z
          .object({
            success: z.literal(true),
            data: taxReport.GET.responseSchema,
          })
          .parse(await taxResponse.json()).data,
      ).toMatchObject({ reportCurrency: "EUR", vatCollected: 8 });
      const eurResponse = await get("tax/vat-return", {
        companyId,
        period: "2026-11",
      });
      const eurResult = z
        .object({
          success: z.literal(true),
          data: vatReturn.GET.responseSchema,
        })
        .parse(await eurResponse.json()).data;
      expect(eurResult).toMatchObject({
        currency: "EUR",
        filingFormat: "DE_EUR_SMALL_BUSINESS",
      });
      expect(eurResult.lines).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ line: "4100", amount: -91.2 }),
          expect.objectContaining({ line: "EÜR 17", amount: 8 }),
          expect.objectContaining({ line: "EÜR-E", amount: -83.2 }),
        ]),
      );

      const reportUrl = new URL(
        `/${E2E_LOCALE}/tools/${endpointToUrlSegment(profit.GET)}`,
        fixtures.baseUrl,
      );
      reportUrl.search = new URLSearchParams({
        companyId,
        from: "2026-10-01",
        to: "2026-10-31",
      }).toString();
      await fixtures.page.goto(reportUrl.href, {
        waitUntil: "domcontentloaded",
      });
      await fixtures.page
        .getByRole("button", { name: /Fixture sales/u })
        .waitFor({ timeout: 15_000 });

      const balanceParams = { companyId, asOfDate: "2026-10-31" };
      const balanceResponse = await get(
        "chart-of-accounts/reports/balance-sheet",
        balanceParams,
      );
      expect(
        z
          .object({
            success: z.literal(true),
            data: balance.GET.responseSchema,
          })
          .parse(await balanceResponse.json()).data,
      ).toMatchObject({
        reportCurrency: "EUR",
        totalAssets: 75.2,
        totalEquity: 75.2,
        isBalanced: true,
      });
      const balanceUrl = new URL(
        `/${E2E_LOCALE}/tools/${endpointToUrlSegment(balance.GET)}`,
        fixtures.baseUrl,
      );
      balanceUrl.search = new URLSearchParams(balanceParams).toString();
      await fixtures.page.goto(balanceUrl.href, {
        waitUntil: "domcontentloaded",
      });
      await fixtures.page
        .getByRole("button", { name: /Fixture bank/u })
        .waitFor({ timeout: 15_000 });
    },
  );
});
