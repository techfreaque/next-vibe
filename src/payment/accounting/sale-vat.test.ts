/**
 * VAT inside platform sales (own PostgreSQL database, test-db.sh).
 *
 * A small business sells to Germany, France and the USA, then charges VAT
 * from the first day: the preview changes nothing, the switch books the VAT
 * inside the old prices, and new sales, refunds, lost disputes and the German
 * VAT return follow. All dates are in 2019, where no seeded data interferes.
 */

import "server-only";

import { and, eq, like, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  accountingPeriods,
  accountNodes,
  exchangeRates,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  LineType,
} from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";
import { VatTreatment } from "@/tax/compliance/enum";
import { readLegalSnapshot } from "@/tax/compliance/legal-snapshot";
import { readSaleVat } from "@/tax/compliance/sale-vat-record";
import { companyTaxRegimes } from "@/tax/regime/db";
import type { CompanyRegimeResponse } from "@/tax/regime/definition";
import { CompanyTaxRegime } from "@/tax/regime/enum";
import { CompanyTaxRegimeRepository } from "@/tax/regime/repository";
import { VatReturnRepository } from "@/tax/vat-return/repository";

import {
  paymentInvoiceLines,
  paymentInvoices,
  paymentTransactions,
  paymentWebhooks,
} from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import { minorToDecimal } from "../money";
import {
  paymentAccountingEvidence,
  paymentAccountingOffers,
  paymentAccountingPostings,
} from "./db";
import { SalesAccountingRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const key = crypto.randomUUID().replaceAll("-", "").slice(0, 16);
const merchantId = `whop:biz_vat${key}`;
const offerId = `plan_vat_${key}`;
const companyId = crypto.randomUUID();

let owner: TestUser;
let buyer: TestUser;

async function pay(input: {
  id: string;
  day: string;
  grossMinor: number;
  country?: string;
  currency?: "EUR" | "USD";
  userId?: string;
}): Promise<string> {
  const paymentId = `pay_${input.id}_${key}`;
  const currency = input.currency ?? "EUR";
  const paidAt = new Date(`${input.day}T12:00:00.000Z`);
  await db.insert(paymentTransactions).values({
    userId: input.userId ?? buyer.user.id,
    amount: minorToDecimal(input.grossMinor),
    currency,
    provider: PaymentProvider.WHOP,
    providerPaymentIntentId: paymentId,
    status: PaymentStatus.SUCCEEDED,
    mode: CheckoutMode.SUBSCRIPTION,
  });
  if (input.country) {
    await db.insert(paymentWebhooks).values({
      providerEventId: `whop_payment_${paymentId}`,
      eventType: "invoice.paid",
      processed: true,
      data: { data: { billing_address: { country: input.country } } },
    });
  }
  return book({
    sourceKind: "sale",
    externalId: paymentId,
    paymentIntentId: paymentId,
    offerId,
    currency,
    grossMinor: input.grossMinor,
    sourceDate: paidAt,
  });
}

/** Records the provider evidence, books it and returns the document id. */
async function book(
  values: Omit<
    typeof paymentAccountingEvidence.$inferInsert,
    "provider" | "merchantId"
  >,
): Promise<string> {
  const [row] = await db
    .insert(paymentAccountingEvidence)
    .values({ ...values, provider: PaymentProvider.WHOP, merchantId })
    .returning({ id: paymentAccountingEvidence.id });
  const result = await SalesAccountingRepository.reconcile(
    owner.user.id,
    companyId,
    row.id,
    false,
    logger,
    defaultLocale,
  );
  expect(result.status).toBe("posted");
  const [document] = await db
    .select({ id: paymentInvoices.id })
    .from(paymentInvoices)
    .where(eq(paymentInvoices.providerInvoiceId, `accounting:${row.id}`));
  return document?.id ?? "";
}

/** Credit balance per account code. */
async function balances(): Promise<Record<string, number>> {
  const rows = await db
    .select({
      code: accountNodes.code,
      credit:
        sql<number>`sum(case when ${journalEntryLines.type} = ${LineType.CREDIT} then 1 else -1 end * coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount}))`.mapWith(
          Number,
        ),
    })
    .from(journalEntryLines)
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(eq(accountNodes.companyId, companyId))
    .groupBy(accountNodes.code);
  return Object.fromEntries(
    rows.map((row) => [row.code, Math.round(row.credit * 100) / 100]),
  );
}

async function document(
  id: string,
): Promise<typeof paymentInvoices.$inferSelect> {
  const [row] = await db
    .select()
    .from(paymentInvoices)
    .where(eq(paymentInvoices.id, id));
  return row;
}

async function elect(options: {
  dryRun: boolean;
  restatePastSales: boolean;
}): Promise<CompanyRegimeResponse> {
  const result = await CompanyTaxRegimeRepository.set(
    {
      companyId,
      election: CompanyTaxRegime.STANDARD,
      effectiveFrom: new Date("2019-01-01T00:00:00.000Z"),
      ...options,
    },
    owner.user.id,
    logger,
    defaultLocale,
  );
  if (!result.success) {
    return expect.unreachable(result.message);
  }
  return result.data;
}

const documents: Record<string, string> = {};

describe("VAT inside platform sales", () => {
  beforeAll(async () => {
    const [a, b] = await Promise.all([
      createTestUser(`vat-owner-${key}@example.com`),
      createTestUser(`vat-buyer-${key}@example.com`),
    ]);
    if (!a.success || !b.success) {
      expect.fail("test users not created");
      return;
    }
    owner = a.data;
    buyer = b.data;
    await db.insert(companies).values({
      id: companyId,
      name: "VAT switch fixture",
      type: CompanyType.B2B,
      ownerUserId: owner.user.id,
      currency: "EUR",
      country: "DE",
    });
    await db.insert(companyMembers).values({
      companyId,
      userId: owner.user.id,
      role: CompanyMemberRole.OWNER,
    });
    await db.insert(companyTaxRegimes).values({
      companyId,
      effectiveFrom: "2019-01-01",
      regime: CompanyTaxRegime.DE_SMALL_BUSINESS,
    });
    const account = (
      code: string,
      type: (typeof accountNodes.$inferInsert)["type"],
      subtype: (typeof accountNodes.$inferInsert)["subtype"],
    ): typeof accountNodes.$inferInsert => ({
      companyId,
      name: code,
      code,
      type,
      subtype,
    });
    const nodes = await db
      .insert(accountNodes)
      .values([
        account("1400", AccountType.ASSET, AccountSubtype.ACCOUNTS_RECEIVABLE),
        account("1360", AccountType.ASSET, AccountSubtype.CURRENT_ASSET),
        account("4185", AccountType.REVENUE, AccountSubtype.REVENUE_SERVICE),
        account("4000", AccountType.REVENUE, AccountSubtype.REVENUE_SALES),
        account("4400", AccountType.REVENUE, AccountSubtype.REVENUE_SERVICE),
        account("1740", AccountType.LIABILITY, AccountSubtype.VAT_PAYABLE),
        account("7700", AccountType.EXPENSE, AccountSubtype.FINANCIAL_EXPENSE),
      ])
      .returning({ id: accountNodes.id, code: accountNodes.code });
    const id = (code: string): string =>
      nodes.find((node) => node.code === code)?.id ?? "";
    await db.insert(accountingPeriods).values({
      companyId,
      name: "2019",
      startDate: new Date("2019-01-01T00:00:00.000Z"),
      endDate: new Date("2019-12-31T00:00:00.000Z"),
    });
    await db.insert(exchangeRates).values(
      ["2019-05-02", "2019-05-15"].map((rateDate) => ({
        baseCurrency: "EUR",
        quoteCurrency: "USD",
        rate: 1.25,
        rateDate,
        source: "ECB" as const,
      })),
    );
    const [product] = await db
      .insert(catalogProducts)
      .values({
        companyId,
        ownerUserId: owner.user.id,
        name: "Fixture plan",
        sku: offerId,
        type: ProductType.SERVICE,
        currency: "EUR",
        defaultTaxRate: 0,
      })
      .returning({ id: catalogProducts.id });
    await db.insert(paymentAccountingOffers).values(
      ["EUR", "USD"].map((currency) => ({
        companyId,
        productId: product.id,
        provider: PaymentProvider.WHOP,
        merchantId,
        offerId,
        currency,
        recognition: "immediate" as const,
        receivableAccountId: id("1400"),
        clearingAccountId: id("1360"),
        considerationAccountId: id("4185"),
        vatAccountId: id("1740"),
        expenseAccountId: id("7700"),
        allowUnstatedZeroTax: true,
        active: true,
      })),
    );
  }, 60_000);

  afterAll(async () => {
    await db
      .delete(paymentWebhooks)
      .where(like(paymentWebhooks.providerEventId, `%_${key}`));
    await db
      .delete(paymentAccountingPostings)
      .where(eq(paymentAccountingPostings.companyId, companyId));
    await db
      .delete(paymentAccountingEvidence)
      .where(eq(paymentAccountingEvidence.merchantId, merchantId));
    await db
      .delete(paymentInvoices)
      .where(eq(paymentInvoices.companyId, companyId));
    await db
      .delete(journalEntries)
      .where(eq(journalEntries.companyId, companyId));
    await db
      .delete(paymentAccountingOffers)
      .where(eq(paymentAccountingOffers.companyId, companyId));
    await db
      .delete(catalogProducts)
      .where(eq(catalogProducts.companyId, companyId));
    await db.delete(accountNodes).where(eq(accountNodes.companyId, companyId));
    await db
      .delete(accountingPeriods)
      .where(eq(accountingPeriods.companyId, companyId));
    await db
      .delete(exchangeRates)
      .where(
        and(
          eq(exchangeRates.quoteCurrency, "USD"),
          like(sql`${exchangeRates.rateDate}::text`, "2019-05-%"),
        ),
      );
    await db.delete(companies).where(eq(companies.id, companyId));
    for (const user of [owner, buyer]) {
      if (user) {
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.userId, user.user.id));
        await deleteTestUser(user.user.id);
      }
    }
  }, 60_000);

  it("books a small business without VAT", async () => {
    documents.de = await pay({
      id: "de",
      day: "2019-05-02",
      grossMinor: 2_000,
      country: "DE",
    });
    documents.fr = await pay({
      id: "fr",
      day: "2019-05-03",
      grossMinor: 1_190,
      country: "FR",
    });
    documents.us = await pay({
      id: "us",
      day: "2019-05-04",
      grossMinor: 10_000,
      country: "US",
      currency: "USD",
    });
    documents.unknown = await pay({
      id: "unknown",
      day: "2019-05-05",
      grossMinor: 238,
    });
    expect(await balances()).toEqual({ "1360": -114.28, "4185": 114.28 });
  }, 60_000);

  it("shows the effect of charging VAT from the first day without a change", async () => {
    const before = await document(documents.de);
    const preview = await elect({ dryRun: true, restatePastSales: true });
    expect(preview.preview).toBe(true);
    expect(preview.pastSales).toMatchObject({
      applied: false,
      documents: 4,
      blocked: null,
    });
    expect(
      preview.pastSales?.groups.map((group) => [
        group.quarter,
        group.basis,
        group.documents,
        group.grossCents,
        group.vatCents,
      ]),
    ).toEqual([
      ["2019-Q2", "countryUnknown", 1, 238, 38],
      ["2019-Q2", "euConsumerBelowThreshold", 1, 1_190, 190],
      ["2019-Q2", "home", 1, 2_000, 319],
      ["2019-Q2", "outsideEu", 1, 8_000, 0],
    ]);
    expect(await document(documents.de)).toEqual(before);
    const [regime] = await db
      .select({ regime: companyTaxRegimes.regime })
      .from(companyTaxRegimes)
      .where(eq(companyTaxRegimes.companyId, companyId));
    expect(regime.regime).toBe(CompanyTaxRegime.DE_SMALL_BUSINESS);
    // Without the past sales the used date stays refused.
    const refused = await CompanyTaxRegimeRepository.set(
      {
        companyId,
        election: CompanyTaxRegime.STANDARD,
        effectiveFrom: new Date("2019-01-01T00:00:00.000Z"),
        dryRun: false,
        restatePastSales: false,
      },
      owner.user.id,
      logger,
      defaultLocale,
    );
    expect(refused.success).toBe(false);
  }, 60_000);

  it("books the VAT of the past and leaves the issued documents alone", async () => {
    const before = await document(documents.de);
    const result = await elect({ dryRun: false, restatePastSales: true });
    expect(result).toMatchObject({
      preview: false,
      resultRegime: CompanyTaxRegime.STANDARD,
      pastSales: { applied: true, documents: 4 },
    });
    // 20.00 + 11.90 + 2.38 with VAT inside, 80.00 outside the EU.
    expect(await balances()).toEqual({
      "1360": -114.28,
      "4185": 0,
      "4000": 28.81,
      "4400": 80,
      "1740": 5.47,
    });
    const after = await document(documents.de);
    expect(after.amount).toBe(before.amount);
    expect(readLegalSnapshot(after.metadata)).toEqual(
      readLegalSnapshot(before.metadata),
    );
    expect(readSaleVat(after.metadata)).toMatchObject({
      treatment: VatTreatment.DOMESTIC,
      taxCountry: "DE",
      netMinor: 1_681,
      taxMinor: 319,
      restated: { fromRegime: CompanyTaxRegime.DE_SMALL_BUSINESS },
    });
    // Done once: nothing is left to restate.
    const again = await elect({ dryRun: false, restatePastSales: true });
    expect(again.pastSales).toBeNull();
  }, 60_000);

  it("takes the VAT out of the unchanged price of a new sale, its refund and a lost dispute", async () => {
    documents.next = await pay({
      id: "next",
      day: "2019-05-20",
      grossMinor: 2_000,
      country: "DE",
    });
    const sale = await document(documents.next);
    expect(sale.amount).toBe("20.00");
    expect(sale.metadata).not.toHaveProperty("taxExemptionNotice");
    expect(readLegalSnapshot(sale.metadata)).toMatchObject({
      regime: CompanyTaxRegime.STANDARD,
      treatment: VatTreatment.DOMESTIC,
      customer: { country: "DE" },
    });
    const [line] = await db
      .select()
      .from(paymentInvoiceLines)
      .where(eq(paymentInvoiceLines.invoiceId, sale.id));
    expect(line).toMatchObject({
      unitPrice: 16.81,
      taxRate: 0.19,
      taxAmount: 3.19,
      lineTotal: 20,
    });
    // Half of the new sale goes back, and the bank takes back the French one.
    await book({
      sourceKind: "refund",
      externalId: `rf_next_${key}`,
      paymentIntentId: `pay_next_${key}`,
      currency: "EUR",
      grossMinor: 1_000,
      sourceDate: new Date("2019-05-21T12:00:00.000Z"),
    });
    await book({
      sourceKind: "chargeback",
      externalId: `dspt_fr_${key}`,
      paymentIntentId: `pay_fr_${key}`,
      currency: "EUR",
      grossMinor: 1_190,
      sourceDate: new Date("2019-05-22T12:00:00.000Z"),
    });
    // VAT: 5.47 + 3.19 - 1.60 - 1.90
    expect(await balances()).toMatchObject({
      "4185": 0,
      "4000": 27.22,
      "4400": 80,
      "1740": 5.16,
    });
  }, 60_000);

  it("reports it in the German return", async () => {
    const result = await VatReturnRepository.prepare(
      { companyId, period: "2019-Q2" },
      owner.user.id,
      logger,
      defaultLocale,
    );
    if (!result.success) {
      return expect.unreachable(result.message);
    }
    const line = (name: string): { base?: number; amount: number } | undefined =>
      result.data.lines.find((row) => row.line === name);
    // Net: 16.81 + 10.00 + 2.00 + 16.81 - 8.40 - 10.00
    expect(line("Kz 81")).toMatchObject({ base: 27, amount: 5.16 });
    expect(line("Kz 45")).toMatchObject({ base: 80 });
    expect(line("Kz 21")).toMatchObject({ base: 0 });
    expect(line("Kz 83")).toMatchObject({ amount: 5.16 });
    // Neither the restated documents nor the VAT inside new prices is a finding.
    expect(result.data.reconciliation?.findings ?? []).toEqual([]);
    expect(
      result.data.warnings.map((warning) => warning.code),
    ).not.toContain("warnings.exemptDocuments");
  }, 60_000);

  it("treats a French sale above EUR 10,000 as OSS and an American one as untaxed", async () => {
    const big = await document(
      await pay({
        id: "big",
        day: "2019-06-03",
        grossMinor: 1_200_000,
        country: "FR",
      }),
    );
    expect(readSaleVat(big.metadata)).toMatchObject({
      treatment: VatTreatment.EU_OSS,
      rate: 0.2,
      taxMinor: 200_000,
    });
    const us = await document(
      await pay({
        id: "us2",
        day: "2019-06-04",
        grossMinor: 5_000,
        country: "US",
      }),
    );
    expect(readSaleVat(us.metadata)).toMatchObject({
      treatment: VatTreatment.SERVICES_OUTSIDE_EU,
      taxMinor: 0,
    });
    const result = await VatReturnRepository.prepare(
      { companyId, period: "2019-Q2" },
      owner.user.id,
      logger,
      defaultLocale,
    );
    if (!result.success) {
      return expect.unreachable(result.message);
    }
    const line = (name: string): { base?: number; amount: number } | undefined =>
      result.data.lines.find((row) => row.line === name);
    expect(line("Kz 81")).toMatchObject({ base: 27, amount: 5.16 });
    expect(line("Kz 45")).toMatchObject({ base: 10_130 });
  }, 60_000);
});
