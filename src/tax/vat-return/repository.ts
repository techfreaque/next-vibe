import "server-only";

import { and, eq, gte, inArray, lt, sql } from "drizzle-orm";
import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountType,
  JournalSourceType,
  ledgerEntryStatuses,
} from "@/chart-of-accounts/enum";
import { scopedTranslation as ledgerTranslation } from "@/chart-of-accounts/i18n";
import {
  ledgerNetDebitUnits,
  ledgerProfitLossConditions,
  resolveLedgerReportScope,
} from "@/chart-of-accounts/shared/report-currency";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { roundToTwoDecimals } from "@/finance/money";
import { loadWaitingVatCorrections } from "@/payment/bill/shared/vat-correction";
import {
  paymentBillLines,
  paymentBills,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import { shiftWeekendToMonday, vatPeriodDeadline } from "../calendar/model";
import { VatTreatment } from "../compliance/enum";
import { normalizeIdentifier, vatIdCountry } from "../compliance/identifiers";
import {
  type DocumentMetadata,
  readLegalSnapshot,
} from "../compliance/legal-snapshot";
import { getCountryProfile } from "../compliance/profiles";
import { readSaleVat } from "../compliance/sale-vat-record";
import { CompanyTaxRegime } from "../regime/enum";
import { getCompanyTaxRegime } from "../regime/policy";
import {
  TaxReportDirection,
  type TaxReportDirectionValue,
} from "../report/enum";
import { TaxReportRepository } from "../report/repository";
import { buildAtUva } from "./at-uva";
import { loadBankReverseCharge } from "./bank-reverse-charge";
import { loadGermanReverseCharge, loadGermanVatPayments } from "./de-purchases";
import {
  buildDeAnnual,
  buildDeSmallBusinessAnnual,
  buildDeUstva,
  buildSmallBusinessEurSummary,
  type EurAccountRow,
} from "./de-ustva";
import type {
  VatReturnRequestOutput,
  VatReturnResponseOutput,
} from "./definition";
import {
  loadForeignCurrencySales,
  mergeSalesRows,
} from "./foreign-currency-sales";
import { buildGenericVatReturn, summarizeVatRows } from "./generic-vat";
import { scopedTranslation } from "./i18n";
import { countTaxWithoutDocument } from "./ledger-tax";
import { parseVatPeriod } from "./period";
import { reconcileVat } from "./reconciliation";
import {
  buildSkDphReturn,
  type SalesWithoutVat,
  SK_DPH_WORKSHEET_VALID_FROM,
  type VatReportRow,
} from "./sk-dph";
import {
  buildKvDphXml,
  type KvCorrectionRow,
  type KvDphInput,
  type KvInvoiceRow,
  type KvReverseChargeIssued,
  type KvTotals,
} from "./sk-kvdph";
import {
  loadSlovakExpenseReceipts,
  loadSlovakSupplierCredits,
} from "./sk-purchase-credits";
import { NO_VAT_XML_EXPORT, prepareVatXmlExport } from "./xml-validation";

const DIRECTIONS: Record<
  typeof TaxReportDirectionValue,
  VatReportRow["direction"]
> = {
  [TaxReportDirection.SALES]: "sales",
  [TaxReportDirection.POS_SALES]: "posSales",
  [TaxReportDirection.CREDIT_NOTES]: "creditNotes",
  [TaxReportDirection.REVERSE_CHARGE]: "reverseCharge",
  [TaxReportDirection.PURCHASES]: "purchases",
  [TaxReportDirection.NON_DEDUCTIBLE]: "nonDeductible",
};

const percent = (rate: number): number => Math.round(rate * 100);

function isSlovakVatId(value: string | null | undefined): value is string {
  return vatIdCountry(value) === "SK";
}

function emptyTotals(): KvTotals {
  return { turnover: 0, base: 0, tax: 0, reducedBase: 0, reducedTax: 0 };
}

function addTotals(
  totals: KvTotals,
  rate: number,
  base: number,
  tax: number,
): void {
  if (percent(rate) === 23) {
    totals.base += base;
    totals.tax += tax;
  } else {
    totals.reducedBase += base;
    totals.reducedTax += tax;
  }
  totals.turnover = (totals.turnover ?? 0) + base + tax;
}

async function loadEurAccounts(
  companyId: string,
  currency: string,
  start: Date,
  end: Date,
): Promise<EurAccountRow[] | null> {
  const conditions = ledgerProfitLossConditions(companyId, start, end);
  const scope = await resolveLedgerReportScope(currency, conditions);
  if (!scope || scope.reportCurrency !== currency) {
    return null;
  }
  if (scope.filterCurrency) {
    conditions.push(eq(journalEntryLines.currency, scope.filterCurrency));
  }
  const rows = await db
    .select({
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      debitUnits: ledgerNetDebitUnits(scope),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(
      accountNodes,
      and(
        eq(journalEntryLines.accountId, accountNodes.id),
        eq(accountNodes.companyId, companyId),
      ),
    )
    .where(and(...conditions))
    .groupBy(accountNodes.code, accountNodes.name, accountNodes.type)
    .orderBy(accountNodes.code);

  return rows.map((row) => ({
    code: row.code,
    name: row.name,
    kind: row.type === AccountType.REVENUE ? "revenue" : "expense",
    amount:
      ((row.type === AccountType.REVENUE ? -1 : 1) * Number(row.debitUnits)) /
      10_000,
  }));
}

/** The sale a credit note corrects. */
function originalInvoiceId(metadata: DocumentMetadata): string | null {
  return (
    z.object({ originalInvoiceId: z.uuid() }).safeParse(metadata).data
      ?.originalInvoiceId ?? null
  );
}

/** The amounts a warning speaks of, so that nobody has to search for them. */
function warningRows(
  rows: readonly VatReportRow[],
): VatReturnResponseOutput["warnings"][number]["rows"] {
  return rows.map(({ direction, rate, taxableAmount, taxAmount }) => ({
    direction,
    rate,
    taxableAmount,
    taxAmount,
  }));
}

export class VatReturnRepository {
  static async prepare(
    data: VatReturnRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    includeDocuments = false,
  ): Promise<ResponseType<VatReturnResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
      const [company] = await db
        .select()
        .from(companies)
        .where(eq(companies.id, data.companyId))
        .limit(1);
      if (!company) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const period = parseVatPeriod(data.period);
      if (!period) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const { start, end } = period;
      const lastDay = new Date(end.getTime() - 86_400_000);
      const periodFrom = start.toISOString().slice(0, 10);
      const periodTo = lastDay.toISOString().slice(0, 10);

      const profile = getCountryProfile(company.country);
      const country = (company.country ?? profile.country).trim().toUpperCase();
      const currency = (company.currency ?? "EUR").trim().toUpperCase();
      const regime = await getCompanyTaxRegime(db, company.id, lastDay);

      const isGerman = profile.vatReturn === "DE_USTVA";
      const germanSmall =
        isGerman && regime.code === CompanyTaxRegime.DE_SMALL_BUSINESS;
      const austrianSmall =
        profile.vatReturn === "AT_UVA" &&
        regime.code === CompanyTaxRegime.AT_SMALL_BUSINESS;
      if ((period.annual && !isGerman) || (isGerman && currency !== "EUR")) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const reconciliation = await reconcileVat(
        company.id,
        profile,
        start,
        end,
      );
      const deBills = isGerman
        ? await loadGermanReverseCharge(company.id, start, end)
        : { rows: [], bookedExpense: 0 };
      const bankCharges = await loadBankReverseCharge({
        companyId: company.id,
        companyCountry: country,
        companyCurrency: currency,
        profile,
        deductible: !regime.exempt,
        smallBusiness: regime.exempt,
        start,
        end,
      });
      const deCharges = isGerman
        ? {
            rows: [...deBills.rows, ...bankCharges.rows],
            bookedExpense: deBills.bookedExpense,
          }
        : deBills;
      const deIdentity = {
        companyName: company.name,
        steuernummer: company.taxId,
        vatId: normalizeIdentifier(company.vatNumber),
        street: company.addressLine1,
        postalCode: company.postalCode,
        city: company.city,
        region: company.region,
        phone: company.phone,
        email: company.email,
      };

      if (germanSmall || austrianSmall) {
        const eurAccounts = await loadEurAccounts(
          company.id,
          currency,
          start,
          end,
        );
        if (!eurAccounts) {
          return fail({
            message: ledgerTranslation
              .scopedT(locale)
              .t("reports.mixedCurrency"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (germanSmall) {
          const { paid, refunded } = await loadGermanVatPayments(
            company.id,
            start,
            end,
          );
          if (deCharges.bookedExpense !== 0) {
            eurAccounts.push({
              code: "§ 13b UStG",
              name: "Korrektur für gebuchte §-13b-Umsatzsteuer",
              kind: "expense",
              amount: -deCharges.bookedExpense,
            });
          }
          if (paid > 0) {
            eurAccounts.push({
              code: "EÜR 59",
              name: "An das Finanzamt gezahlte Umsatzsteuer",
              kind: "expense",
              amount: paid,
            });
          }
          if (refunded > 0) {
            eurAccounts.push({
              code: "EÜR 17",
              name: "Vom Finanzamt erstattete Umsatzsteuer",
              kind: "revenue",
              amount: refunded,
            });
          }
        }
        const eur = buildSmallBusinessEurSummary(
          eurAccounts,
          data.period,
          profile.country,
        );
        const common = {
          returnCompanyId: company.id,
          reconciliation,
          returnCompanyName: company.name,
          annualReturn: isGerman,
          country,
          currency,
          returnPeriod: data.period,
          periodFrom,
          periodTo,
          sections: [],
        };
        if (germanSmall && deCharges.rows.length > 0) {
          const annual = period.annual
            ? buildDeSmallBusinessAnnual(deCharges.rows, data.period)
            : null;
          const ustva = annual
            ? null
            : buildDeUstva(
                deCharges.rows,
                {
                  euGoods: 0,
                  exports: 0,
                  otherExempt: 0,
                  euServicesReverseCharge: 0,
                  taxableAbroad: 0,
                },
                deIdentity,
                period.kv,
                data.period,
              );
          const filing = annual ?? ustva;
          if (filing) {
            const warnings: VatReturnResponseOutput["warnings"] = [];
            const unmapped = annual?.unmapped ?? ustva?.unmapped.length ?? 0;
            if (unmapped) {
              warnings.push({
                code: "warnings.unclassifiedReverseCharge",
                count: unmapped,
              });
            }
            if (!company.taxId) {
              warnings.push({ code: "warnings.noTaxId" });
            } else if (ustva?.taxNumber === "unreadable") {
              warnings.push({ code: "warnings.taxNumberState" });
            }
            return success({
              ...common,
              filingFormat: annual ? "DE_UST_ANNUAL" : "DE_USTVA",
              smallBusinessExempt: false,
              headline: summarizeVatRows(deCharges.rows, ustva?.unmapped ?? []),
              lines: filing.lines,
              warnings,
              ...(ustva
                ? await prepareVatXmlExport(
                    profile,
                    periodFrom,
                    periodTo,
                    () => ({
                      xml: ustva.elsterXml,
                      fileName: ustva.elsterFileName,
                    }),
                  )
                : NO_VAT_XML_EXPORT),
              exportCsv: filing.csv,
              exportCsvFileName: filing.csvFileName,
              eurCsv: eur.csv,
              eurFileName: eur.csvFileName,
            });
          }
        }
        return success({
          ...common,
          filingFormat: germanSmall
            ? "DE_EUR_SMALL_BUSINESS"
            : "AT_EA_SMALL_BUSINESS",
          smallBusinessExempt: true,
          lines: eur.lines,
          warnings: [],
          ...NO_VAT_XML_EXPORT,
          exportCsv: eur.csv,
          exportCsvFileName: eur.csvFileName,
        });
      }

      const reportCurrency = CurrenciesArr.find((c) => c === currency) ?? "EUR";
      const report = await TaxReportRepository.getReport(
        {
          companyId: company.id,
          currency: reportCurrency,
          dateFrom: start,
          dateTo: lastDay,
          includeDocuments,
        },
        userId,
        logger,
        locale,
      );
      if (!report.success) {
        return report;
      }
      let rows: VatReportRow[] = [
        ...report.data.rows.map((row) => ({
          direction: DIRECTIONS[row.direction],
          rate: row.rate,
          taxableAmount: row.taxableAmount,
          taxAmount: row.taxAmount,
        })),
        ...(isGerman ? [] : bankCharges.rows),
      ];
      const foreign = await loadForeignCurrencySales({
        company: { id: company.id, currency },
        profile,
        start,
        end,
        report: async (saleCurrency, dateFrom, dateTo) => {
          const month = await TaxReportRepository.getReport(
            {
              companyId: company.id,
              currency: saleCurrency,
              dateFrom,
              dateTo,
              includeDocuments: false,
            },
            userId,
            logger,
            locale,
          );
          return month.success ? month.data.rows : null;
        },
      });
      if (!foreign) {
        return fail({
          message: t("errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      rows.push(...foreign.rows);

      const sourceDocuments = (
        unmapped: readonly VatReportRow[] = [],
      ): VatReturnResponseOutput["documents"] =>
        report.data.documents?.map((sourceRow) => {
          const direction = DIRECTIONS[sourceRow.direction];
          const treatment =
            direction === "reverseCharge"
              ? "separate"
              : direction === "nonDeductible" ||
                  unmapped.some(
                    (row) =>
                      row.direction === direction &&
                      row.rate === sourceRow.rate,
                  )
                ? "excluded"
                : "included";
          return { ...sourceRow, treatment };
        });

      // ---- Issued documents (for zero-rated classification & SK KV) ----
      // Provider sales are not joined here: their invoice date is the payment day,
      // while createdAt can be a later import.
      const documentDate = sql<Date>`coalesce(${journalEntries.date}, ${paymentInvoices.invoiceDate})`;
      const invoiceRows = await db
        .select({
          id: paymentInvoices.id,
          number: paymentInvoices.invoiceNumber,
          providerInvoiceId: paymentInvoices.providerInvoiceId,
          currency: paymentInvoices.currency,
          metadata: paymentInvoices.metadata,
          // The stored day as written: a Date would read it in the server's zone.
          date: documentDate.mapWith((value: string) => value.slice(0, 10)),
          rate: paymentInvoiceLines.taxRate,
          base: sql<number>`sum(${paymentInvoiceLines.lineTotal} - ${paymentInvoiceLines.taxAmount})`.mapWith(
            Number,
          ),
          tax: sql<number>`sum(${paymentInvoiceLines.taxAmount})`.mapWith(
            Number,
          ),
        })
        .from(paymentInvoiceLines)
        .innerJoin(
          paymentInvoices,
          eq(paymentInvoiceLines.invoiceId, paymentInvoices.id),
        )
        .leftJoin(
          journalEntries,
          and(
            eq(paymentInvoices.journalEntryId, journalEntries.id),
            eq(journalEntries.companyId, company.id),
            eq(journalEntries.sourceId, paymentInvoices.id),
            eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
            inArray(journalEntries.status, ledgerEntryStatuses),
          ),
        )
        .where(
          and(
            eq(paymentInvoices.companyId, company.id),
            inArray(sql`${paymentInvoices.currency}`, [
              currency,
              ...foreign.currencies,
            ]),
            inArray(paymentInvoices.status, [
              InvoiceStatus.OPEN,
              InvoiceStatus.PAID,
              InvoiceStatus.UNCOLLECTIBLE,
            ]),
            gte(documentDate, start.toISOString()),
            lt(documentDate, end.toISOString()),
          ),
        )
        .groupBy(
          paymentInvoices.id,
          paymentInvoices.invoiceNumber,
          paymentInvoices.providerInvoiceId,
          paymentInvoices.currency,
          paymentInvoices.metadata,
          documentDate,
          paymentInvoiceLines.taxRate,
        );

      const originalIds = [
        ...new Set(
          invoiceRows.flatMap((row) => originalInvoiceId(row.metadata) ?? []),
        ),
      ];
      const originals =
        originalIds.length > 0
          ? await db
              .select({
                id: paymentInvoices.id,
                number: paymentInvoices.invoiceNumber,
                providerInvoiceId: paymentInvoices.providerInvoiceId,
                metadata: paymentInvoices.metadata,
              })
              .from(paymentInvoices)
              .where(
                and(
                  eq(paymentInvoices.companyId, company.id),
                  inArray(paymentInvoices.id, originalIds),
                ),
              )
          : [];
      const originalById = new Map(originals.map((row) => [row.id, row]));

      const zeroRated: SalesWithoutVat = {
        euGoods: 0,
        exports: 0,
        otherExempt: 0,
        euServicesReverseCharge: 0,
        taxableAbroad: 0,
      };
      let exemptDocuments = 0;
      for (const row of invoiceRows) {
        // The Slovak return lists corrections in its own section.
        if (
          profile.vatReturn === "SK_DPH" &&
          row.providerInvoiceId.startsWith("CN-")
        ) {
          continue;
        }
        const convert = foreign.toCompanyCurrency.get(
          `${row.currency}:${row.date.slice(0, 7)}`,
        );
        const factor = row.currency === currency ? 1 : convert;
        if (factor === undefined) {
          continue;
        }
        const own = readSaleVat(row.metadata);
        // A credit note lowers the line of the sale it corrects.
        const original = originalById.get(
          originalInvoiceId(row.metadata) ?? "",
        )?.metadata;
        const legal = readLegalSnapshot(original ?? row.metadata);
        const treatment =
          own?.treatment ?? legal?.treatment ?? VatTreatment.DOMESTIC;
        const base = roundToTwoDecimals(
          (own ? own.netMinor / 100 : row.base) * factor,
        );
        if (own?.restated && own.taxMinor !== 0) {
          // Issued without VAT under the earlier scheme; the VAT inside the
          // price is owed now.
          if (treatment !== VatTreatment.EU_OSS) {
            rows.push({
              direction: base < 0 ? "creditNotes" : "sales",
              rate: own.rate,
              taxableAmount: base,
              taxAmount: roundToTwoDecimals((own.taxMinor / 100) * factor),
            });
          }
        } else if (
          !own &&
          !regime.exempt &&
          legal &&
          legal.regime !== CompanyTaxRegime.STANDARD
        ) {
          exemptDocuments += 1;
        }
        if (treatment === VatTreatment.EU_OSS) {
          // Declared in the OSS return, not here.
          zeroRated.taxableAbroad += base;
          if (row.rate > 0) {
            rows.push({
              direction: row.providerInvoiceId.startsWith("CN-")
                ? "creditNotes"
                : "sales",
              rate: row.rate,
              taxableAmount: -base,
              taxAmount: -roundToTwoDecimals(row.tax * factor),
            });
          }
        } else if (row.rate === 0) {
          if (treatment === VatTreatment.EU_GOODS_EXEMPT) {
            zeroRated.euGoods += base;
          } else if (treatment === VatTreatment.EXPORT_EXEMPT) {
            zeroRated.exports += base;
          } else if (treatment === VatTreatment.EU_SERVICES_REVERSE_CHARGE) {
            zeroRated.euServicesReverseCharge += base;
          } else if (treatment === VatTreatment.SERVICES_OUTSIDE_EU) {
            zeroRated.taxableAbroad += base;
          } else if (treatment === VatTreatment.EXEMPT) {
            zeroRated.otherExempt += base;
          }
        }
      }
      rows = mergeSalesRows(rows);
      const withoutDocument = await countTaxWithoutDocument(
        company.id,
        start,
        end,
      );
      const ledgerWarnings: VatReturnResponseOutput["warnings"] =
        withoutDocument > 0
          ? [{ code: "warnings.taxWithoutDocument", count: withoutDocument }]
          : [];
      const saleWarnings: VatReturnResponseOutput["warnings"] = [
        ...ledgerWarnings,
        ...(exemptDocuments > 0
          ? [
              {
                code: "warnings.exemptDocuments" as const,
                count: exemptDocuments,
              },
            ]
          : []),
        ...(foreign.missingRates > 0
          ? [
              {
                code: "warnings.missingRates" as const,
                count: foreign.missingRates,
              },
            ]
          : []),
      ];

      // ---- German UStVA adapter ----
      if (profile.vatReturn === "DE_USTVA") {
        const ustvaRows = [
          ...rows.filter((row) => row.direction !== "reverseCharge"),
          ...deCharges.rows,
        ];
        const ustva = buildDeUstva(
          ustvaRows,
          zeroRated,
          deIdentity,
          period.kv,
          data.period,
        );
        const annual = period.annual ? buildDeAnnual(ustva) : null;
        const warnings: VatReturnResponseOutput["warnings"] = [...saleWarnings];
        if (ustva.taxNumber !== "usable") {
          warnings.push({
            code:
              ustva.taxNumber === "missing"
                ? "warnings.noTaxId"
                : "warnings.taxNumberState",
          });
        }
        const unclassified = ustva.unmapped.filter(
          (row) => row.direction === "reverseCharge",
        ).length;
        if (unclassified > 0) {
          warnings.push({
            code: "warnings.unclassifiedReverseCharge",
            count: unclassified,
            rows: warningRows(
              ustva.unmapped.filter((row) => row.direction === "reverseCharge"),
            ),
          });
        }
        const unmappedRates = ustva.unmapped.length - unclassified;
        if (unmappedRates > 0) {
          warnings.push({
            code: "warnings.unmappedRates",
            count: unmappedRates,
            rows: warningRows(
              ustva.unmapped.filter((row) => row.direction !== "reverseCharge"),
            ),
          });
        }
        return success({
          returnCompanyId: company.id,
          reconciliation,
          returnCompanyName: company.name,
          country,
          currency,
          annualReturn: true,
          filingFormat: annual ? "DE_UST_ANNUAL" : "DE_USTVA",
          smallBusinessExempt: false,
          // § 149 Abs. 2 AO: seven months after the year, without an adviser.
          filingDueDate: annual
            ? shiftWeekendToMonday(`${period.kv.year + 1}-07-31`).dueDate
            : vatPeriodDeadline("DE", periodTo),
          returnPeriod: data.period,
          periodFrom,
          periodTo,
          headline: summarizeVatRows(ustvaRows, ustva.unmapped),
          documents: sourceDocuments(ustva.unmapped),
          lines: annual?.lines ?? ustva.lines,
          sections: [],
          warnings,
          ...(annual
            ? NO_VAT_XML_EXPORT
            : await prepareVatXmlExport(profile, periodFrom, periodTo, () => ({
                xml: ustva.elsterXml,
                fileName: ustva.elsterFileName,
              }))),
          exportCsv: annual?.csv ?? ustva.csv,
          exportCsvFileName: annual?.csvFileName ?? ustva.csvFileName,
        });
      }

      // ---- Austrian UVA (U30) adapter ----
      if (profile.vatReturn === "AT_UVA") {
        const uva = buildAtUva(
          rows,
          zeroRated,
          {
            companyName: company.name,
            taxId: company.taxId,
            vatId: normalizeIdentifier(company.vatNumber),
          },
          period.kv,
          data.period,
        );
        const warnings: VatReturnResponseOutput["warnings"] = [...saleWarnings];
        if (uva.missingVatId) {
          warnings.push({ code: "warnings.noVatId" });
        }
        if (uva.unmapped.length > 0) {
          warnings.push({
            code: "warnings.unmappedRates",
            count: uva.unmapped.length,
            rows: warningRows(uva.unmapped),
          });
        }
        return success({
          returnCompanyId: company.id,
          reconciliation,
          returnCompanyName: company.name,
          country,
          currency,
          filingFormat: "AT_UVA",
          smallBusinessExempt: false,
          filingDueDate: vatPeriodDeadline("AT", periodTo),
          returnPeriod: data.period,
          periodFrom,
          periodTo,
          headline: summarizeVatRows(rows, uva.unmapped),
          documents: sourceDocuments(uva.unmapped),
          lines: uva.lines,
          sections: [],
          warnings,
          ...(await prepareVatXmlExport(profile, periodFrom, periodTo, () => ({
            xml: uva.xml,
            fileName: uva.xmlFileName,
          }))),
          exportCsv: uva.csv,
          exportCsvFileName: uva.csvFileName,
        });
      }

      // ---- Generic country VAT summary adapter ----
      if (profile.vatReturn !== "SK_DPH") {
        const generic = buildGenericVatReturn(
          rows,
          zeroRated,
          country,
          currency,
          data.period,
        );
        return success({
          returnCompanyId: company.id,
          reconciliation,
          returnCompanyName: company.name,
          country,
          currency,
          filingFormat: "GENERIC_VAT",
          smallBusinessExempt: false,
          returnPeriod: data.period,
          periodFrom,
          periodTo,
          headline: summarizeVatRows(rows),
          documents: sourceDocuments(),
          lines: generic.lines,
          sections: [],
          warnings: saleWarnings,
          ...NO_VAT_XML_EXPORT,
          exportCsv: generic.csv,
          exportCsvFileName: generic.csvFileName,
        });
      }

      // ---- Slovak DPHv25 + KVDPHv25 adapter ----
      const a1: KvInvoiceRow[] = [];
      const a2: KvReverseChargeIssued[] = [];
      const c1: KvCorrectionRow[] = [];
      const d2 = emptyTotals();
      let missingCustomerVatIds = 0;

      for (const row of invoiceRows) {
        const isCredit = row.providerInvoiceId.startsWith("CN-");
        const original = isCredit
          ? originalById.get(originalInvoiceId(row.metadata) ?? "")
          : undefined;
        const legal = readLegalSnapshot(original?.metadata ?? row.metadata);
        const treatment = legal?.treatment ?? VatTreatment.DOMESTIC;
        const partnerVatId = normalizeIdentifier(legal?.customer?.vatNumber);
        const number = row.number ?? row.providerInvoiceId;
        const base = roundToTwoDecimals(row.base);
        const tax = roundToTwoDecimals(row.tax);
        if (isCredit) {
          c1.push({
            partnerVatId: isSlovakVatId(partnerVatId) ? partnerVatId : null,
            number,
            originalNumber:
              original?.number ?? original?.providerInvoiceId ?? number,
            baseDifference: base,
            taxDifference: tax,
            ratePercent: percent(row.rate > 1 ? row.rate / 100 : row.rate),
          });
          continue;
        }
        if (row.rate === 0) {
          if (
            treatment === VatTreatment.REVERSE_CHARGE_DOMESTIC &&
            isSlovakVatId(partnerVatId)
          ) {
            a2.push({
              partnerVatId,
              number,
              date: legal?.supplyDate ?? row.date,
              base,
            });
          }
          continue;
        }
        if (isSlovakVatId(partnerVatId)) {
          a1.push({
            partnerVatId,
            number,
            date: legal?.supplyDate ?? row.date,
            base,
            tax,
            ratePercent: percent(row.rate),
          });
        } else {
          if (legal?.customer && !partnerVatId) {
            missingCustomerVatIds += 1;
          }
          addTotals(d2, row.rate, base, tax);
        }
      }

      // ---- Received bills ----
      const billRows = await db
        .select({
          id: paymentBills.id,
          number: paymentBills.billNumber,
          supplierVatId: paymentBills.supplierVatNumber,
          date: paymentBills.billDate,
          metadata: paymentBills.metadata,
          rate: paymentBillLines.taxRate,
          base: sql<number>`sum(${paymentBillLines.lineTotal} - ${paymentBillLines.taxAmount})`.mapWith(
            Number,
          ),
          tax: sql<number>`sum(${paymentBillLines.taxAmount})`.mapWith(Number),
        })
        .from(paymentBillLines)
        .innerJoin(paymentBills, eq(paymentBillLines.billId, paymentBills.id))
        .where(
          and(
            eq(paymentBills.companyId, company.id),
            eq(paymentBills.currency, "EUR"),
            inArray(paymentBills.status, [
              BillStatus.RECEIVED,
              BillStatus.APPROVED,
              BillStatus.PAID,
              BillStatus.DISPUTED,
            ]),
            gte(paymentBills.billDate, start),
            lt(paymentBills.billDate, end),
          ),
        )
        .groupBy(
          paymentBills.id,
          paymentBills.billNumber,
          paymentBills.supplierVatNumber,
          paymentBills.billDate,
          paymentBills.metadata,
          paymentBillLines.taxRate,
        );
      const billMeta = z.object({
        inputVatDeductible: z.boolean().optional(),
        reverseCharge: z
          .object({
            base: z.number(),
            ratePercent: z.number(),
            amount: z.number(),
          })
          .optional(),
      });
      const b1: KvInvoiceRow[] = [];
      const b2: KvInvoiceRow[] = [];
      const b31 = { base: 0, tax: 0, deducted: 0 };
      const reverseSeen = new Set<string>();
      for (const row of billRows) {
        const meta = billMeta.safeParse(row.metadata);
        const deductible = meta.data?.inputVatDeductible !== false;
        const number = row.number ?? row.id.slice(0, 8);
        const date = row.date.toISOString().slice(0, 10);
        const supplierVatId = normalizeIdentifier(row.supplierVatId);
        const reverse = meta.data?.reverseCharge;
        if (reverse) {
          if (!reverseSeen.has(row.id)) {
            reverseSeen.add(row.id);
            b1.push({
              partnerVatId: supplierVatId,
              number,
              date,
              base: reverse.base,
              tax: reverse.amount,
              ratePercent: Math.round(reverse.ratePercent),
              deducted: deductible ? reverse.amount : 0,
            });
          }
          continue;
        }
        if (row.tax === 0) {
          continue;
        }
        const tax = roundToTwoDecimals(row.tax);
        const base = roundToTwoDecimals(row.base);
        if (isSlovakVatId(supplierVatId)) {
          b2.push({
            partnerVatId: supplierVatId,
            number,
            date,
            base,
            tax,
            ratePercent: percent(row.rate),
            deducted: deductible ? tax : 0,
          });
        } else {
          b31.base += base;
          b31.tax += tax;
          b31.deducted += deductible ? tax : 0;
        }
      }

      // Received supplier credit notes: B.1 negatives, C.2, B.3.1 totals.
      const credits = await loadSlovakSupplierCredits(company.id, start, end);
      b1.push(...credits.b1);
      b31.base = roundToTwoDecimals(b31.base + credits.b31.base);
      b31.tax = roundToTwoDecimals(b31.tax + credits.b31.tax);
      b31.deducted = roundToTwoDecimals(b31.deducted + credits.b31.deducted);
      // Expense report receipts are simplified documents without a supplier
      // VAT id: B.3.1 totals.
      const receipts = await loadSlovakExpenseReceipts(company.id, start, end);
      b31.base = roundToTwoDecimals(b31.base + receipts.base);
      b31.tax = roundToTwoDecimals(b31.tax + receipts.tax);
      b31.deducted = roundToTwoDecimals(b31.deducted + receipts.deducted);

      const d1 = emptyTotals();
      for (const row of rows) {
        if (row.direction === "posSales" && row.rate !== null) {
          addTotals(d1, row.rate, row.taxableAmount, row.taxAmount);
        }
      }

      const dph = buildSkDphReturn(rows, zeroRated, credits.corrections);
      const vatId = normalizeIdentifier(company.vatNumber);
      const kvInput: KvDphInput = {
        identity: {
          vatId: vatId ?? "",
          name: company.name,
          country: "SK",
          city: company.city ?? "",
          postalCode: company.postalCode,
          street: company.addressLine1,
          email: company.email,
        },
        period: period.kv,
        a1,
        a2,
        b1,
        b2,
        b31: b31.tax !== 0 ? b31 : null,
        c1,
        c2: credits.c2,
        d1: d1.turnover ? d1 : null,
        d2: d2.turnover ? d2 : null,
      };
      const warnings: VatReturnResponseOutput["warnings"] = [...ledgerWarnings];
      if (!isSlovakVatId(vatId)) {
        warnings.push({ code: "warnings.noVatId" });
      }
      if (missingCustomerVatIds > 0) {
        warnings.push({
          code: "warnings.customerVatIds",
          count: missingCustomerVatIds,
        });
      }
      if (dph.unmapped.length > 0) {
        warnings.push({
          code: "warnings.unmappedRates",
          count: dph.unmapped.length,
          rows: warningRows(dph.unmapped),
        });
      }
      if (b31.tax >= 3000) {
        warnings.push({ code: "warnings.b32Required" });
      }
      const waiting = (
        await loadWaitingVatCorrections(db, { companyId: company.id })
      ).filter(({ paidOn }) => paidOn <= periodTo).length;
      if (waiting > 0) {
        warnings.push({
          code: "warnings.waitingCorrections",
          count: waiting,
        });
      }
      if (credits.withoutDocument > 0) {
        warnings.push({
          code: "warnings.correctionsWithoutDocument",
          count: credits.withoutDocument,
        });
      }

      const skCsv = [
        "line;meaning;amount",
        ...dph.lines.map(
          (l) => `${l.line};"${t(`lines.${l.line}`)}";${l.amount.toFixed(2)}`,
        ),
      ].join("\n");

      return success({
        returnCompanyId: company.id,
        reconciliation,
        returnCompanyName: company.name,
        country: "SK",
        currency: "EUR",
        filingFormat: "SK_DPH",
        smallBusinessExempt: false,
        filingDueDate: vatPeriodDeadline("SK", periodTo),
        headline: summarizeVatRows(rows, dph.unmapped),
        documents: sourceDocuments(dph.unmapped),
        returnPeriod: data.period,
        periodFrom,
        periodTo,
        worksheetOutOfPeriod: periodFrom < SK_DPH_WORKSHEET_VALID_FROM,
        lines: dph.lines.map((l) => ({
          line: l.line,
          label: t(`lines.${l.line}`),
          amount: l.amount,
          isTotal: l.line === "r17" || l.line === "r32" || l.line === "r33",
        })),
        sections: [
          { section: "A1", count: a1.length },
          { section: "A2", count: a2.length },
          { section: "B1", count: b1.length },
          { section: "B2", count: b2.length },
          { section: "B31", count: kvInput.b31 ? 1 : 0 },
          { section: "C1", count: c1.length },
          { section: "C2", count: credits.c2.length },
          { section: "D1", count: kvInput.d1 ? 1 : 0 },
          { section: "D2", count: kvInput.d2 ? 1 : 0 },
        ],
        warnings,
        // KV DPH applies to VAT payers. Registration under § 7 or § 7a
        // alone does not make the company a VAT payer for the control statement.
        // https://www.financnasprava.sk/sk/podnikatelia/dane/dan-z-pridanej-hodnoty/kontrolny-vykaz-dph
        ...(regime.code === CompanyTaxRegime.STANDARD
          ? await prepareVatXmlExport(profile, periodFrom, periodTo, () => ({
              xml: buildKvDphXml(kvInput),
              fileName: `KVDPH_${vatId ?? "SK"}_${data.period}.xml`,
            }))
          : NO_VAT_XML_EXPORT),
        exportCsv: skCsv,
        exportCsvFileName: `DPH_${data.period}.csv`,
      });
    } catch (error) {
      logger.error("Could not prepare the VAT return", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
