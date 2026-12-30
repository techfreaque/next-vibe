import "server-only";

import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  ne,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, type Platform } from "next-vibe/platforms/platforms";

import { journalEntries } from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  JournalSourceType,
  ledgerEntryStatuses,
} from "@/chart-of-accounts/enum";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import {
  checkSlovakVatId,
  isEuCountry,
  normalizeIdentifier,
} from "../compliance/identifiers";
import { getCountryProfile } from "../compliance/profiles";
import { companyTaxRegimes } from "../regime/db";
import { CompanyTaxRegime, type CompanyTaxRegimeValue } from "../regime/enum";
import type {
  EcFilingRequest,
  EcFilingResponse,
  EcReportRequest,
  EcReportResponse,
} from "./definition";
import {
  classifyEcInvoice,
  type EcInvoice,
  type EcSale,
  groupEcSales,
} from "./evidence";
import { scopedTranslation } from "./i18n";
import {
  calendarDay,
  dayString,
  type EcUnresolved,
  parseEcPeriod,
  quarterStart,
} from "./model";
import {
  filingIdentity,
  loadSlovakSchema,
  originalFilingRows,
  prepareSlovakFiling,
} from "./svdph";

const maxInvoices = 10_000;

async function loadSalesInvoices(
  tx: LedgerTransaction,
  companyId: string,
  from: string,
  to: string,
): Promise<EcInvoice[]> {
  const original = alias(paymentInvoices, "ec_original");
  const posting = alias(journalEntries, "ec_issue");
  const settlement = tx
    .select({
      invoiceId: paymentInvoiceLines.invoiceId,
      count: sql<number>`count(*)`.mapWith(Number).as("line_count"),
      grossUnits: sql<number>`sum(${paymentInvoiceLines.lineTotal} * 10000)`
        .mapWith(Number)
        .as("gross_units"),
      taxedCount:
        sql<number>`count(*) filter (where ${paymentInvoiceLines.taxRate} <> 0 or ${paymentInvoiceLines.taxAmount} <> 0)`
          .mapWith(Number)
          .as("taxed_count"),
    })
    .from(paymentInvoiceLines)
    .innerJoin(
      paymentInvoices,
      eq(paymentInvoices.id, paymentInvoiceLines.invoiceId),
    )
    .where(eq(paymentInvoices.companyId, companyId))
    .groupBy(paymentInvoiceLines.invoiceId)
    .as("ec_settlement");

  const receipts = tx
    .select({
      invoiceId: journalEntries.sourceId,
      firstOn: sql<Date>`min(${journalEntries.date})`
        .mapWith(journalEntries.date)
        .as("first_on"),
    })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        eq(journalEntries.sourceType, JournalSourceType.AR_PAYMENT),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversedById),
        isNull(journalEntries.reversalOfId),
      ),
    )
    .groupBy(journalEntries.sourceId)
    .as("ec_receipts");

  const creditId = sql`${paymentInvoices.metadata}->>'originalInvoiceId'`;
  const bookedDay = sql`to_char(coalesce(${posting.date}, ${paymentInvoices.invoiceDate}), 'YYYY-MM-DD')`;
  const supply = sql`${paymentInvoices.metadata}->'legal'->>'supplyDate'`;
  const updatedDay = sql`to_char(${paymentInvoices.updatedAt}, 'YYYY-MM-DD')`;
  const paidDay = sql`to_char(${paymentInvoices.paidAt}, 'YYYY-MM-DD')`;
  const legacyFrom = sql`to_char(${from}::date - interval '1 day', 'YYYY-MM-DD')`;
  const legacyThrough = sql`to_char(${to}::date + interval '1 day', 'YYYY-MM-DD')`;
  // A supply can move into the following month. An older credit can be
  // notified later. The civil-date buffer is applied again in classification.
  return tx
    .select({
      id: paymentInvoices.id,
      number: paymentInvoices.invoiceNumber,
      metadata: paymentInvoices.metadata,
      status: paymentInvoices.status,
      amount: paymentInvoices.amount,
      currency: paymentInvoices.currency,
      createdAt: paymentInvoices.createdAt,
      updatedAt: paymentInvoices.updatedAt,
      paidAt: paymentInvoices.paidAt,
      issuePostedOn: posting.date,
      firstReceiptOn: receipts.firstOn,
      originalId: original.id,
      originalMetadata: original.metadata,
      originalStatus: original.status,
      originalCurrency: original.currency,
      lineCount: sql<number>`coalesce(${settlement.count}, 0)`.mapWith(Number),
      grossUnits: sql<number>`coalesce(${settlement.grossUnits}, 0)`.mapWith(
        Number,
      ),
      taxedLineCount:
        sql<number>`coalesce(${settlement.taxedCount}, 0)`.mapWith(Number),
    })
    .from(paymentInvoices)
    .leftJoin(
      original,
      and(
        eq(original.companyId, companyId),
        sql`${original.id} = case when ${creditId} ~* '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$' then (${creditId})::uuid end`,
      ),
    )
    .leftJoin(
      posting,
      and(
        eq(posting.id, paymentInvoices.journalEntryId),
        eq(posting.companyId, companyId),
        eq(posting.sourceType, JournalSourceType.AR_INVOICE),
        eq(posting.sourceId, paymentInvoices.id),
        inArray(posting.status, ledgerEntryStatuses),
        isNull(posting.reversalOfId),
      ),
    )
    .leftJoin(settlement, eq(settlement.invoiceId, paymentInvoices.id))
    .leftJoin(receipts, eq(receipts.invoiceId, paymentInvoices.id))
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        ne(paymentInvoices.status, InvoiceStatus.DRAFT),
        sql`(${paymentInvoices.status} <> ${InvoiceStatus.VOID}
        or ${paymentInvoices.metadata}->'legal' is not null
        or ${isNotNull(paymentInvoices.journalEntryId)})`,
        sql`(
        (${bookedDay} >= to_char(${from}::date - interval '1 month 2 days', 'YYYY-MM-DD')
          and ${bookedDay} <= to_char(${to}::date + interval '2 days', 'YYYY-MM-DD'))
        or (${posting.id} is null and ${updatedDay} between ${legacyFrom} and ${legacyThrough})
        or (${receipts.firstOn} is null and ${paidDay} between ${legacyFrom} and ${legacyThrough})
        or (${supply} >= to_char(${from}::date - interval '1 month', 'YYYY-MM-DD')
          and ${supply} < ${to})
        or (to_char(${receipts.firstOn}, 'YYYY-MM-DD') >= ${from}
          and to_char(${receipts.firstOn}, 'YYYY-MM-DD') < ${to})
        or ((${paymentInvoices.amount} < 0 or ${creditId} is not null) and ${bookedDay} < ${to})
      )`,
      ),
    )
    .orderBy(paymentInvoices.createdAt, paymentInvoices.id)
    .limit(maxInvoices + 1);
}

interface ReportData {
  report: EcReportResponse;
  sales: EcSale[];
  preparedOn: string;
}

export class EcSalesRepository {
  private static async read(
    data: EcReportRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    forFiling: boolean,
  ): Promise<ResponseType<ReportData>> {
    const { t } = scopedTranslation.scopedT(locale);
    const period = parseEcPeriod(data.period);
    if (!period) {
      return fail({
        message: t("errors.validation"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      return await db.transaction(
        async (tx) => {
          const member = await CompanyAuthRepository.requireMember(
            userId,
            data.companyId,
            null,
            logger,
            locale,
            tx,
          );
          if (!member.success) {
            return member;
          }
          const canFile = canManageCompanyDocuments(member.data.role);
          if (forFiling && !canFile) {
            return fail({
              message: t("errors.forbidden"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }
          const [company] = await tx
            .select({
              name: companies.name,
              country: companies.country,
              vatNumber: companies.vatNumber,
            })
            .from(companies)
            .where(eq(companies.id, data.companyId))
            .limit(1);
          if (!company) {
            return fail({
              message: t("errors.notFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          const country = company.country?.trim().toUpperCase() ?? "";
          const countryProfile = getCountryProfile(country);
          const profile = countryProfile.ecSales;
          const from = dayString(period.start);
          const to = dayString(period.end);
          const through = dayString(
            new Date(period.end.getTime() - 86_400_000),
          );
          const elections = await tx
            .select({
              date: companyTaxRegimes.effectiveFrom,
              code: companyTaxRegimes.regime,
            })
            .from(companyTaxRegimes)
            .where(eq(companyTaxRegimes.companyId, data.companyId))
            .orderBy(desc(companyTaxRegimes.effectiveFrom));
          const regimeAt = (day: string): typeof CompanyTaxRegimeValue =>
            elections.find((row) => row.date <= day)?.code ??
            CompanyTaxRegime.STANDARD;
          const endRegime = regimeAt(through);
          const registrant =
            endRegime === CompanyTaxRegime.SK_REGISTERED_7 ||
            endRegime === CompanyTaxRegime.SK_REGISTERED_7A;
          const needsThreshold = Boolean(
            profile.filing && (period.kv.quarter || registrant),
          );
          const currentQuarter = dayString(quarterStart(from));
          const calculationStart = needsThreshold
            ? dayString(quarterStart(from, -4))
            : from;
          const calculationEnd =
            profile.filing && registrant && period.kv.month
              ? dayString(quarterStart(from, 1))
              : to;
          const today = calendarDay(new Date(), profile.timeZone);
          const jurisdiction = isEuCountry(country);
          const invoices = jurisdiction
            ? await loadSalesInvoices(
                tx,
                data.companyId,
                calculationStart,
                calculationEnd,
              )
            : [];
          if (invoices.length > maxInvoices) {
            return fail({
              message: t("errors.tooMany"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const issuerVatId =
            data.issuerVatId || normalizeIdentifier(company.vatNumber);
          const sales: EcSale[] = [];
          const unresolved: EcUnresolved[] = [];
          let uncertainQuarter = false;
          let triangularInQuarter = false;
          const quarterGoods = new Map<string, number>();
          for (const invoice of invoices) {
            const { sale, unresolved: issue } = classifyEcInvoice(invoice, {
              profile,
              country,
              legalCountry: countryProfile.country,
              from: calculationStart,
              to: calculationEnd,
              regimeAt,
            });
            if (
              issue &&
              (!data.issuerVatId ||
                !issue.issuerVatId ||
                issue.issuerVatId === data.issuerVatId ||
                issue.issue === "issuer")
            ) {
              if (!issue.date || (issue.date >= from && issue.date < to)) {
                unresolved.push(issue);
              }
              if (
                !issue.issuerVatId ||
                issue.issuerVatId === issuerVatId ||
                issue.issue === "issuer"
              ) {
                uncertainQuarter = true;
              }
            }
            if (!sale) {
              continue;
            }
            if (
              sale.date >= from &&
              sale.date < to &&
              (!data.issuerVatId || sale.issuerVatId === data.issuerVatId)
            ) {
              sales.push(sale);
              if (profile.filing && sale.currency !== "EUR") {
                unresolved.push({
                  ...sale.document,
                  issue: "currency",
                  issuerVatId: sale.issuerVatId,
                  recipientVatId: sale.recipientVatId,
                });
              }
            }
            if (
              sale.issuerVatId !== issuerVatId ||
              sale.category === "services" ||
              sale.cents < 0
            ) {
              continue;
            }
            if (sale.currency !== "EUR") {
              uncertainQuarter = true;
            } else {
              const quarter = dayString(quarterStart(sale.date));
              if (
                quarter === currentQuarter &&
                sale.category === "triangular"
              ) {
                triangularInQuarter = true;
              }
              quarterGoods.set(
                quarter,
                (quarterGoods.get(quarter) ?? 0) + sale.cents,
              );
            }
          }

          const eligible = sales.filter(
            (sale) => sale.issuerVatId === issuerVatId,
          );
          const filingRows = profile.filing
            ? originalFilingRows(eligible)
            : null;
          const firstEligible = eligible[0];
          if (profile.filing && firstEligible && !filingIdentity(eligible)) {
            unresolved.push({
              ...firstEligible.document,
              issue: "issuer",
              issuerVatId: firstEligible.issuerVatId,
              recipientVatId: firstEligible.recipientVatId,
            });
          }
          const blocking = unresolved.some(
            (row) =>
              !row.issuerVatId ||
              row.issuerVatId === issuerVatId ||
              row.issue === "issuer",
          );
          const thresholdExceeded = Boolean(
            profile.filing &&
            [...quarterGoods.values()].some(
              (cents) =>
                cents > (profile.filing?.quarterlyGoodsLimitCents ?? Infinity),
            ),
          );
          let availability: EcReportResponse["availability"] = "review";
          if (!jurisdiction) {
            availability = "jurisdiction";
          } else if (!profile.filing) {
            availability = "profile";
          } else if (
            from < profile.filing.validFrom ||
            through > profile.filing.validTo
          ) {
            availability = "period";
          } else if (through >= today) {
            availability = "open";
          } else if (
            checkSlovakVatId(issuerVatId) !== "ok" ||
            blocking ||
            (needsThreshold && uncertainQuarter)
          ) {
            availability = "unresolved";
          } else if (
            (period.kv.quarter && thresholdExceeded) ||
            (period.kv.month &&
              registrant &&
              (!triangularInQuarter || !thresholdExceeded)) ||
            eligible.some(
              (sale) => !profile.regimes[sale.category].includes(endRegime),
            )
          ) {
            availability = "frequency";
          } else if (eligible.length === 0) {
            availability = "empty";
          } else if (
            !filingRows?.rows.length ||
            filingRows.needsRoundingReview
          ) {
            availability = "roundingReview";
          } else if (!(await loadSlovakSchema())) {
            availability = "schema";
          }

          return success({
            sales: eligible,
            preparedOn: today,
            report: {
              reportCompanyId: data.companyId,
              companyName: company.name,
              country,
              reportPeriod: data.period,
              from,
              through,
              filingIssuerVatId: issuerVatId,
              filteredIssuerVatId: data.issuerVatId || null,
              availability,
              viesStatus: "unverified",
              canFile,
              groups: groupEcSales(sales).map(({ cents, ...row }) => ({
                ...row,
                amount: cents / 100,
              })),
              unresolved,
            },
          });
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
    } catch (error) {
      logger.error("EC sales evidence could not be loaded", parseError(error));
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async report(
    data: EcReportRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EcReportResponse>> {
    const result = await this.read(data, userId, logger, locale, false);
    return result.success ? success(result.data.report) : result;
  }

  static async filing(
    data: EcFilingRequest,
    userId: string,
    platform: Platform,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EcFilingResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (isAgentPlatform(platform)) {
      return fail({
        message: t("errors.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const result = await this.read(data, userId, logger, locale, true);
    if (!result.success) {
      return result;
    }
    const { report, sales, preparedOn } = result.data;
    const period = parseEcPeriod(report.reportPeriod);
    if (
      report.availability !== "review" ||
      !period ||
      !data.reviewed ||
      !data.workpaperReference
    ) {
      return fail({
        message:
          report.availability === "review"
            ? t("errors.review")
            : t(`availability.${report.availability}`),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const filing = await prepareSlovakFiling({
      sales,
      period: period.kv,
      preparedOn,
    });
    return filing
      ? success(filing)
      : fail({
          message: t("errors.xml"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
  }
}
