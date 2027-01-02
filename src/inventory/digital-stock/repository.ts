/**
 * Digital stock - Repository
 * Read-only. Derives the company's digital stock on read, from the one source
 * per concept:
 * - provider wallets: finance_provider_snapshots (balance, hourly), supplier
 *   top-up bills, bank lines and the usage ledger (see compute.ts)
 * - digital products: catalog_products (generated from the plan/pack config by
 *   the platform catalog sync) with their invoice lines for units sold
 * Nothing is copied into stock tables, so there is no second balance to drift.
 * Server-only.
 */

import "server-only";

import {
  and,
  asc,
  eq,
  gte,
  inArray,
  isNotNull,
  lt,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  ledgerEntryStatuses,
  LineType,
} from "@/chart-of-accounts/enum";
import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import {
  listedCreditsToProviderCostUsd,
  resolveModelProvider,
} from "@/finance/cost-providers";
import { financeProviderSnapshots, financeThresholds } from "@/finance/db";
import { type FinanceSourceValue, ProviderSources } from "@/finance/enum";
import {
  AUTO_TOP_UP_THRESHOLDS,
  CREDIT_BALANCE_THRESHOLDS,
  resolveThresholds,
  type Thresholds,
  USD_BALANCE_FLOOR_SOURCES,
} from "@/finance/logic";
import { roundToTwoDecimals } from "@/finance/money";
import { PROVIDER_ADAPTERS } from "@/finance/sources/providers";
import {
  supplierEvidenceRecords,
  supplierProviderBindings,
} from "@/finance/supplier-evidence/db";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { catalogProducts, productPrices } from "@/products/db";
import { ProductType } from "@/products/enum";

import {
  PROVIDER_BANK_PATTERNS,
  providerPatternKey,
  type WalletDatedAmount,
  walletMonths,
  walletStatus,
} from "./compute";
import type {
  DigitalStockRequestOutput,
  DigitalStockResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { digitalStockDashboard } from "./layout";

type ProviderSource = (typeof ProviderSources)[number];

/** Evidence kinds that put money on a provider wallet. */
const TOP_UP_KINDS = ["fund", "fundBill"];
/** A rise of at least this much USD between two readings counts as a top-up. */
const TOP_UP_MIN_USD = 0.5;

function isProviderSource(value: string | null): value is ProviderSource {
  return ProviderSources.some((source) => source === value);
}

/** Reorder point in wallet units: the low-balance floor the finance monitor alerts on. */
function reorderPointUnits(
  source: typeof FinanceSourceValue,
  thresholds: Thresholds,
  unitUsd: number | null,
): number | null {
  const toUnits = (usd: number): number | null =>
    unitUsd && unitUsd > 0 ? usd / unitUsd : null;
  const autoTopUp = AUTO_TOP_UP_THRESHOLDS[source];
  if (autoTopUp) {
    return toUnits(thresholds[autoTopUp.floorUsd]);
  }
  const credit = CREDIT_BALANCE_THRESHOLDS[source];
  if (credit) {
    return USD_BALANCE_FLOOR_SOURCES.has(source)
      ? toUnits(thresholds[credit])
      : thresholds[credit];
  }
  if (source === "enums.source.uncensoredAi") {
    return toUnits(thresholds.uncensoredAiLowBalanceUsd);
  }
  return null;
}

export class DigitalStockRepository {
  static async open(
    data: DigitalStockRequestOutput,
    actor: { user: JwtPrivatePayloadType; locale: CountryLanguage },
    logger: EndpointLogger,
  ): Promise<ResponseType<DigitalStockResponseOutput>> {
    const report = await this.getDigitalStock(
      data,
      actor.user.id,
      logger,
      actor.locale,
    );
    if (!report.success) {
      return report;
    }
    const { t } = scopedTranslation.scopedT(actor.locale);
    const { yearOut } = report.data;
    const dashboard = await SenseDashboardRepository.open({
      shipped: digitalStockDashboard,
      title: t("get.title"),
      actor,
      companyId: data.companyId,
      canShare: await CompanyAuthRepository.managesCompany(
        actor.user.id,
        data.companyId,
        logger,
        actor.locale,
      ),
      period: data.period,
      defaultRange: {
        from: new Date(Date.UTC(yearOut, 0, 1)),
        to: new Date(Date.UTC(yearOut + 1, 0, 1)),
      },
      sourceParams: {
        ...(data.provider ? { digitalStockProvider: data.provider } : {}),
        ...(data.productPage
          ? { digitalStockProductPage: data.productPage }
          : {}),
      },
      defaultSourceParams: { digitalStockYear: yearOut },
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async getDigitalStock(
    data: DigitalStockRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DigitalStockResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(
          and(eq(companies.id, data.companyId), eq(companies.isActive, true)),
        );
      if (!company) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const currency = company.currency ?? "EUR";
      const now = new Date();
      const year = data.year ?? now.getUTCFullYear();
      const yearStart = new Date(Date.UTC(year, 0, 1));
      const yearEnd = new Date(Date.UTC(year + 1, 0, 1));
      const until = yearEnd < now ? new Date(yearEnd.getTime() - 1) : now;

      const rateCache = new Map<string, Promise<number | null>>();
      const rate = (
        from: string,
        to: string,
        at: Date,
      ): Promise<number | null> => {
        const day = at.toISOString().slice(0, 10);
        const key = `${from}:${to}:${day}`;
        let hit = rateCache.get(key);
        if (!hit) {
          hit = lookupExchangeRate(db, from, to, day, data.companyId).then(
            (resolved) => resolved?.rate ?? null,
          );
          rateCache.set(key, hit);
        }
        return hit;
      };

      const [wallets, products] = await Promise.all([
        DigitalStockRepository.wallets(
          data.companyId,
          currency,
          yearStart,
          until,
          rate,
        ),
        DigitalStockRepository.products(data.companyId, yearStart, yearEnd),
      ]);

      const prepaid = await DigitalStockRepository.prepaidLedgerBalance(
        data.companyId,
        until,
      );
      const walletValue = roundToTwoDecimals(
        wallets.list.reduce((sum, w) => sum + (w.value ?? 0), 0),
      );

      return success({
        scopeCompanyId: data.companyId,
        yearOut: year,
        currency,
        walletValue,
        prepaidLedgerBalance: roundToTwoDecimals(prepaid),
        unbookedPrepaid: roundToTwoDecimals(walletValue - prepaid),
        lowCount: wallets.list.filter(
          (w) => w.status === "low" || w.status === "out",
        ).length,
        wallets: wallets.list,
        movements: wallets.movements,
        products,
      });
    } catch (error) {
      logger.error("Failed to derive digital stock", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Provider wallets the company holds: it is bound to at least one provider. */
  private static async wallets(
    companyId: string,
    currency: string,
    yearStart: Date,
    until: Date,
    rate: (from: string, to: string, at: Date) => Promise<number | null>,
  ): Promise<{
    list: DigitalStockResponseOutput["wallets"];
    movements: DigitalStockResponseOutput["movements"];
  }> {
    const bindings = await db
      .select({ provider: supplierProviderBindings.provider })
      .from(supplierProviderBindings)
      .where(eq(supplierProviderBindings.companyId, companyId));
    if (bindings.length === 0) {
      return { list: [], movements: [] };
    }

    const providers = bindings.map(({ provider }) => provider);
    const adapters = PROVIDER_ADAPTERS.filter(({ source }) =>
      providers.some((provider) => provider === source),
    );

    const [snapshotRows, thresholdRows, evidenceRows, bankRows] =
      await Promise.all([
        db
          .select({
            provider: financeProviderSnapshots.provider,
            at: financeProviderSnapshots.bucketAt,
            capturedAt: financeProviderSnapshots.capturedAt,
            balance: financeProviderSnapshots.balanceNative,
            balanceUsd: financeProviderSnapshots.balanceUsd,
            unit: financeProviderSnapshots.unit,
            spendUsd: financeProviderSnapshots.spendUsd,
            spendNative: financeProviderSnapshots.spendNative,
            spendEvidence: financeProviderSnapshots.spendEvidence,
          })
          .from(financeProviderSnapshots)
          .where(
            and(
              inArray(financeProviderSnapshots.provider, providers),
              gte(financeProviderSnapshots.bucketAt, yearStart),
              lt(financeProviderSnapshots.bucketAt, until),
              isNotNull(financeProviderSnapshots.balanceNative),
            ),
          )
          .orderBy(asc(financeProviderSnapshots.bucketAt)),
        db.select().from(financeThresholds),
        db
          .select({
            provider: supplierEvidenceRecords.provider,
            vendorName: contactPartners.name,
            date: supplierEvidenceRecords.date,
            gross: supplierEvidenceRecords.grossAmount,
            currency: supplierEvidenceRecords.currency,
          })
          .from(supplierEvidenceRecords)
          .leftJoin(
            contactPartners,
            eq(contactPartners.id, supplierEvidenceRecords.vendorId),
          )
          .where(
            and(
              eq(supplierEvidenceRecords.companyId, companyId),
              inArray(supplierEvidenceRecords.kind, TOP_UP_KINDS),
              gte(supplierEvidenceRecords.date, yearStart),
              lt(supplierEvidenceRecords.date, until),
            ),
          ),
        db
          .select({
            date: journalEntries.date,
            text: sql<string>`coalesce(${journalEntryLines.description}, ${journalEntries.description}, '')`,
            amount: journalEntryLines.amount,
            lineCurrency: journalEntryLines.currency,
          })
          .from(journalEntryLines)
          .innerJoin(
            journalEntries,
            eq(journalEntries.id, journalEntryLines.journalEntryId),
          )
          .innerJoin(
            accountNodes,
            eq(accountNodes.id, journalEntryLines.accountId),
          )
          .where(
            and(
              eq(journalEntries.companyId, companyId),
              eq(
                journalEntries.sourceType,
                JournalSourceType.BANK_RECONCILIATION,
              ),
              inArray(journalEntries.status, ledgerEntryStatuses),
              gte(journalEntries.date, yearStart),
              lt(journalEntries.date, until),
              eq(journalEntryLines.type, LineType.DEBIT),
              or(
                eq(accountNodes.type, AccountType.EXPENSE),
                eq(accountNodes.subtype, AccountSubtype.PREPAID),
              ),
            ),
          ),
      ]);
    const thresholds = resolveThresholds(thresholdRows);

    const firstSnapshot = new Map<string, Date>();
    for (const row of snapshotRows) {
      if (!firstSnapshot.has(row.provider)) {
        firstSnapshot.set(row.provider, row.at);
      }
    }
    const estimatedUntil = [...firstSnapshot.values()].reduce(
      (max, at) => (at > max ? at : max),
      yearStart,
    );
    const usageBySource = await DigitalStockRepository.ledgerUsage(
      yearStart,
      firstSnapshot.size === adapters.length ? estimatedUntil : until,
    );

    const toUsd = async (
      amount: number,
      from: string,
      at: Date,
    ): Promise<number | null> => {
      if (from.toUpperCase() === "USD") {
        return amount;
      }
      const fx = await rate(from, "USD", at);
      return fx === null ? null : amount * fx;
    };

    const list: DigitalStockResponseOutput["wallets"] = [];
    const movements: DigitalStockResponseOutput["movements"] = [];
    const usdToCompany = await rate("USD", currency, until);

    for (const adapter of adapters) {
      const source = adapter.source;
      const pattern = PROVIDER_BANK_PATTERNS[providerPatternKey(source)];
      const rows = snapshotRows.filter((row) => row.provider === source);
      const last = rows.at(-1);
      const unit = last?.unit ?? "usd";
      const sameUnit = rows.filter((row) => row.unit === unit);
      const unitUsd =
        unit === "usd"
          ? 1
          : last?.balanceUsd && last.balance
            ? last.balanceUsd / last.balance
            : null;

      const billed: WalletDatedAmount[] = [];
      for (const row of evidenceRows) {
        const matches = isProviderSource(row.provider)
          ? row.provider === source
          : pattern !== undefined && pattern.test(row.vendorName ?? "");
        const amount = Number(row.gross);
        if (!matches || !(amount > 0)) {
          continue;
        }
        const usd = await toUsd(amount, row.currency, row.date);
        if (usd !== null) {
          billed.push({ at: row.date, usd });
        }
      }
      const bank: WalletDatedAmount[] = [];
      if (pattern) {
        for (const row of bankRows) {
          if (!pattern.test(row.text) || !(row.amount > 0)) {
            continue;
          }
          const usd = await toUsd(row.amount, row.lineCurrency, row.date);
          if (usd !== null) {
            bank.push({ at: row.date, usd });
          }
        }
      }
      const usage = usageBySource.get(source) ?? [];
      if (
        sameUnit.length === 0 &&
        billed.length === 0 &&
        bank.length === 0 &&
        usage.length === 0
      ) {
        continue;
      }

      const months = walletMonths({
        yearStart,
        until,
        snapshots: sameUnit.flatMap((row) =>
          row.balance === null
            ? []
            : [
                {
                  at: row.at,
                  balance: row.balance,
                  // Only a provider-side count; our own estimate never splits.
                  spend:
                    row.spendEvidence === "counter" ||
                    row.spendEvidence === "balance-delta"
                      ? unit === "usd"
                        ? (row.spendUsd ?? row.spendNative)
                        : row.spendNative
                      : null,
                },
              ],
        ),
        unitUsd,
        billedTopUps: billed,
        bankTopUps: bank,
        ledgerUsage: usage,
        topUpMinUnits: unitUsd ? TOP_UP_MIN_USD / unitUsd : 1,
      });
      const balance = last?.balance ?? null;
      const reorderPoint = reorderPointUnits(source, thresholds, unitUsd);
      const valueOf = (
        units: number,
        rateToCompany: number | null,
      ): number | null =>
        unitUsd !== null && rateToCompany !== null
          ? roundToTwoDecimals(units * unitUsd * rateToCompany)
          : null;
      list.push({
        source,
        label: adapter.label,
        unit,
        balance,
        balanceUsd: last?.balanceUsd ?? null,
        unitCost:
          unitUsd !== null && usdToCompany !== null
            ? Math.round(unitUsd * usdToCompany * 10_000) / 10_000
            : null,
        value: balance === null ? null : valueOf(balance, usdToCompany),
        reorderPoint:
          reorderPoint === null ? null : Math.round(reorderPoint * 100) / 100,
        status: walletStatus(balance, reorderPoint),
        autoTopUp: AUTO_TOP_UP_THRESHOLDS[source] !== undefined,
        lastReadingAt: last ? last.capturedAt.toISOString() : null,
        receipts: roundToTwoDecimals(
          months.reduce((sum, m) => sum + m.receipts, 0),
        ),
        issues: roundToTwoDecimals(
          months.reduce((sum, m) => sum + m.issues, 0),
        ),
      });
      for (const month of months) {
        const monthEnd = new Date(`${month.month}-01T00:00:00Z`);
        monthEnd.setUTCMonth(monthEnd.getUTCMonth() + 1);
        const closingRate = await rate(
          "USD",
          currency,
          monthEnd < until ? new Date(monthEnd.getTime() - 1) : until,
        );
        movements.push({
          source,
          label: adapter.label,
          unit,
          ...month,
          closingValue: valueOf(month.closing, closingRate),
        });
      }
    }
    return { list, movements };
  }

  /**
   * Upstream cost per provider per day from the usage ledger: the recorded
   * provider cost where a row has one, else the listed price without markup.
   */
  private static async ledgerUsage(
    from: Date,
    to: Date,
  ): Promise<Map<string, WalletDatedAmount[]>> {
    const result = new Map<string, WalletDatedAmount[]>();
    if (to <= from) {
      return result;
    }
    const upstream = sql`(${creditTransactions.metadata}->>'upstreamCostUsd')::numeric`;
    const fallback = sql`(${creditTransactions.metadata}->>'fallbackCostUsd')::numeric`;
    const rows = await db
      .select({
        day: sql<string>`to_char(${creditTransactions.createdAt}, 'YYYY-MM-DD')`,
        stamped: sql<
          string | null
        >`nullif(${creditTransactions.metadata}->>'apiProvider', '')`,
        modelId: creditTransactions.modelId,
        recordedUsd: sql<string>`coalesce(sum(coalesce(${upstream}, 0) + coalesce(${fallback}, 0)), 0)`,
        unrecordedCredits: sql<string>`coalesce(sum(case when ${upstream} is null and ${fallback} is null then -${creditTransactions.amount} else 0 end), 0)`,
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          lt(creditTransactions.amount, 0),
          gte(creditTransactions.createdAt, from),
          lt(creditTransactions.createdAt, to),
        ),
      )
      .groupBy(sql`1`, sql`2`, creditTransactions.modelId);
    const sourceByApiProvider = new Map<string, typeof FinanceSourceValue>();
    for (const adapter of PROVIDER_ADAPTERS) {
      for (const apiProvider of adapter.apiProviders) {
        sourceByApiProvider.set(apiProvider, adapter.source);
      }
    }
    const perDay = new Map<string, number>();
    for (const row of rows) {
      const apiProvider = row.stamped ?? resolveModelProvider(row.modelId);
      const source = sourceByApiProvider.get(apiProvider);
      if (!source) {
        continue;
      }
      const usd =
        Number(row.recordedUsd) +
        listedCreditsToProviderCostUsd(Number(row.unrecordedCredits));
      const key = `${source}|${row.day}`;
      perDay.set(key, (perDay.get(key) ?? 0) + usd);
    }
    for (const [key, usd] of perDay) {
      const [source, day] = key.split("|");
      if (!source || !day || !(usd > 0)) {
        continue;
      }
      const list = result.get(source) ?? [];
      list.push({ at: new Date(`${day}T12:00:00Z`), usd });
      result.set(source, list);
    }
    return result;
  }

  /** Balance of the prepaid asset accounts, in the company currency. */
  private static async prepaidLedgerBalance(
    companyId: string,
    until: Date,
  ): Promise<number> {
    const [row] = await db
      .select({
        balance: sql<string>`coalesce(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT}
          then coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})
          else -coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount}) end), 0)`,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntries.id, journalEntryLines.journalEntryId),
      )
      .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
      .where(
        and(
          eq(journalEntries.companyId, companyId),
          inArray(journalEntries.status, ledgerEntryStatuses),
          lt(journalEntries.date, until),
          eq(accountNodes.companyId, companyId),
          eq(accountNodes.type, AccountType.ASSET),
          eq(accountNodes.subtype, AccountSubtype.PREPAID),
        ),
      );
    return Number(row?.balance ?? 0);
  }

  /** Digital catalog products with their prices and the year's paid sales. */
  private static async products(
    companyId: string,
    yearStart: Date,
    yearEnd: Date,
  ): Promise<DigitalStockResponseOutput["products"]> {
    const rows = await db
      .select({
        id: catalogProducts.id,
        name: catalogProducts.name,
        sku: catalogProducts.sku,
        isActive: catalogProducts.isActive,
        billingInterval: catalogProducts.billingInterval,
      })
      .from(catalogProducts)
      .where(
        and(
          eq(catalogProducts.companyId, companyId),
          eq(catalogProducts.type, ProductType.DIGITAL),
        ),
      )
      .orderBy(asc(catalogProducts.basePrice), asc(catalogProducts.name));
    if (rows.length === 0) {
      return [];
    }
    const ids = rows.map((row) => row.id);
    const [prices, sales] = await Promise.all([
      db
        .select({
          productId: productPrices.productId,
          currency: productPrices.currency,
          price: productPrices.price,
        })
        .from(productPrices)
        .where(
          and(
            inArray(productPrices.productId, ids),
            eq(productPrices.isActive, true),
          ),
        )
        .orderBy(asc(productPrices.currency)),
      db
        .select({
          productId: paymentInvoiceLines.productId,
          currency: paymentInvoices.currency,
          units: sql<string>`coalesce(sum(${paymentInvoiceLines.quantity}), 0)`,
          revenue: sql<string>`coalesce(sum(${paymentInvoiceLines.lineTotal}), 0)`,
          lastSold: sql<string | null>`max(${paymentInvoices.invoiceDate})`,
        })
        .from(paymentInvoiceLines)
        .innerJoin(
          paymentInvoices,
          eq(paymentInvoices.id, paymentInvoiceLines.invoiceId),
        )
        .where(
          and(
            eq(paymentInvoices.companyId, companyId),
            eq(paymentInvoices.status, InvoiceStatus.PAID),
            inArray(paymentInvoiceLines.productId, ids),
            gte(
              paymentInvoices.invoiceDate,
              yearStart.toISOString().slice(0, 10),
            ),
            lt(paymentInvoices.invoiceDate, yearEnd.toISOString().slice(0, 10)),
          ),
        )
        .groupBy(paymentInvoiceLines.productId, paymentInvoices.currency),
    ]);
    return rows.map((row) => {
      const own = sales.filter((s) => s.productId === row.id);
      return {
        productId: row.id,
        name: row.name,
        sku: row.sku,
        isActive: row.isActive,
        billingInterval: row.billingInterval,
        prices: prices
          .filter((p) => p.productId === row.id)
          .map((p) => ({ currency: p.currency, amount: p.price })),
        unitsSold: own.reduce((sum, s) => sum + Number(s.units), 0),
        revenue: own.map((s) => ({
          currency: s.currency,
          amount: roundToTwoDecimals(Number(s.revenue)),
        })),
        lastSoldOn: own.reduce<string | null>(
          (max, s) =>
            s.lastSold && (!max || s.lastSold > max) ? s.lastSold : max,
          null,
        ),
      };
    });
  }
}
