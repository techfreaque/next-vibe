import "server-only";

import {
  and,
  eq,
  gt,
  gte,
  inArray,
  like,
  lt,
  ne,
  notExists,
  or,
  type SQL,
  sql,
  type SQLWrapper,
} from "drizzle-orm";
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
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { journalEntries } from "@/chart-of-accounts/db";
import {
  JournalSourceType,
  ledgerEntryStatuses,
} from "@/chart-of-accounts/enum";
import {
  accountingDay,
  nextAccountingDay,
} from "@/chart-of-accounts/shared/journal-validation";
import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";
import { expenseLines, expenseReports } from "@/expenses/db";
import {
  paymentBillLines,
  paymentBills,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import {
  vendorCreditNoteLines,
  vendorCreditNotes,
} from "@/payment/vendor-credit/db";
import { VendorCreditStatus } from "@/payment/vendor-credit/enum";
import {
  posOrderItems,
  posOrders,
  posRefundLines,
  posRefunds,
  posSessions,
  posTerminals,
} from "@/pos/db";
import { PosOrderStatus } from "@/pos/enum";

import { scopedTranslation } from "../i18n";
import { companyTaxRegimes } from "../regime/db";
import { CompanyTaxRegime } from "../regime/enum";
import type {
  TaxReportDocument,
  TaxReportRequestOutput,
  TaxReportResponseOutput,
} from "./definition";
import { TaxReportDirection, type TaxReportDirectionValue } from "./enum";
import {
  expenseInputVatDeducted,
  expensePostingJoin,
  postedExpenseScope,
} from "./expense-vat";
import { taxReportDashboard } from "./layout";
import {
  billReverseChargeScope,
  billSettlementPostingJoin,
  billSettlementRest,
  billSettlementScope,
  billSettlementVatCorrection,
  billVatTotal,
  invoiceVatTotal,
  settlementPostingJoin,
  settlementScope,
  settlementVatCorrection,
} from "./settlement-vat";

export class TaxReportRepository {
  /** The report under the numbers people can arrange. */
  static async open(
    data: TaxReportRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaxReportResponseOutput>> {
    const report = await this.getReport(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const companyId = report.data.reportCompanyId;
    const dashboard = await SenseDashboardRepository.open({
      shipped: taxReportDashboard,
      title: scopedTranslation.scopedT(locale).t("report.title"),
      actor: { user, locale },
      companyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        companyId,
        logger,
        locale,
      ),
      defaultRange: {
        from: new Date(report.data.reportDateFrom),
        to: nextAccountingDay(new Date(report.data.reportDateTo)),
      },
      period: data.period,
      editing: data.editing,
      sourceParams: { currency: report.data.reportCurrency },
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async getReport(
    data: TaxReportRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaxReportResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const now = new Date();
      const start = data.dateFrom
        ? accountingDay(data.dateFrom)
        : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
      const lastDay = accountingDay(data.dateTo ?? now);
      const end = nextAccountingDay(lastDay);
      if (
        !Number.isFinite(start.getTime()) ||
        !Number.isFinite(end.getTime()) ||
        start >= end
      ) {
        return fail({
          message: t("report.errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const selection = {
        id: companies.id,
        name: companies.name,
        currency: companies.currency,
      };
      const companyId = data.companyId;
      if (companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          companyId,
          null,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
      }

      const matchingCompanies = companyId
        ? await db
            .select(selection)
            .from(companies)
            .where(eq(companies.id, companyId))
        : await db
            .select(selection)
            .from(companies)
            .innerJoin(
              companyMembers,
              eq(companies.id, companyMembers.companyId),
            )
            .where(
              and(
                eq(companyMembers.userId, userId),
                activeCompanyOperationsMembership(),
                eq(companies.isActive, true),
              ),
            )
            .limit(2);
      const [company] = matchingCompanies;
      if (!company || matchingCompanies.length > 1) {
        return fail({
          message: t("report.widget.selectCompany"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const currency =
        data.currency ??
        CurrenciesArr.find((code) => code === company.currency) ??
        "EUR";
      const creditNote = like(paymentInvoices.providerInvoiceId, "CN-%");
      const issuedStatuses = [
        InvoiceStatus.OPEN,
        InvoiceStatus.PAID,
        InvoiceStatus.UNCOLLECTIBLE,
      ];
      // Provider sales are not joined here: their invoice date is the payment day,
      // while createdAt can be a later import.
      const documentDate = sql<Date>`coalesce(${journalEntries.date}, ${paymentInvoices.invoiceDate})`;
      const invoiceBase = sql`(${paymentInvoiceLines.lineTotal} - ${paymentInvoiceLines.taxAmount})`;
      const savedRate = paymentInvoiceLines.taxRate;

      const documentFields = (
        kind: TaxReportDocument["kind"],
        id: SQLWrapper,
        reference: SQLWrapper,
        date: SQLWrapper,
      ): {
        documentKind: SQL.Aliased<TaxReportDocument["kind"] | null>;
        documentId: SQL.Aliased<string | null>;
        documentReference: SQL.Aliased<string | null>;
        documentDate: SQL.Aliased<string | null>;
      } => ({
        documentKind: sql<
          TaxReportDocument["kind"] | null
        >`${data.includeDocuments ? sql`${kind}::text` : sql`null::text`}`.as(
          "document_kind",
        ),
        documentId: sql<
          string | null
        >`${data.includeDocuments ? id : sql`null::uuid`}`.as("document_id"),
        documentReference: sql<
          string | null
        >`${data.includeDocuments ? reference : sql`null::text`}`.as(
          "document_reference",
        ),
        documentDate: sql<
          string | null
        >`${data.includeDocuments ? sql`to_char(${date}, 'YYYY-MM-DD')` : sql`null::text`}`.as(
          "document_date",
        ),
      });

      // Full credits copy fractional rates. Partial credits store percentage
      // points. Compare both interpretations against the persisted line tax.
      const fractionDifference = sql`abs(${invoiceBase} * ${savedRate} - ${paymentInvoiceLines.taxAmount})`;
      const percentDifference = sql`abs(${invoiceBase} * ${savedRate} / 100 - ${paymentInvoiceLines.taxAmount})`;
      const invoiceLines = db
        .select({
          ...documentFields(
            "invoice",
            paymentInvoices.id,
            sql`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.providerInvoiceId})`,
            documentDate,
          ),
          direction: sql<typeof TaxReportDirectionValue>`case when ${creditNote}
            then ${TaxReportDirection.CREDIT_NOTES} else ${TaxReportDirection.SALES}
          end`.as("direction"),
          rate: sql<number | null>`case
            when not ${creditNote} or ${savedRate} = 0 then ${savedRate}
            when ${savedRate} > 1 or ${percentDifference} < ${fractionDifference} then ${savedRate} / 100
            when ${fractionDifference} < ${percentDifference} then ${savedRate}
            else null
          end`
            .mapWith(Number)
            .as("rate"),
          taxableAmount: invoiceBase.as("taxable_amount"),
          taxAmount: sql`${paymentInvoiceLines.taxAmount}`.as("tax_amount"),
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
            eq(paymentInvoices.companyId, journalEntries.companyId),
            eq(paymentInvoices.id, journalEntries.sourceId),
            eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
            inArray(journalEntries.status, ledgerEntryStatuses),
          ),
        )
        .where(
          and(
            eq(paymentInvoices.companyId, company.id),
            eq(paymentInvoices.currency, currency),
            inArray(paymentInvoices.status, issuedStatuses),
            gte(documentDate, start.toISOString()),
            lt(documentDate, end.toISOString()),
          ),
        );

      // Approval records the tax treatment. Pending bills follow the election
      // effective on their bill date until they have a posting snapshot.
      const pendingExemption = sql`(
        ${paymentBills.status} in (${BillStatus.RECEIVED}, ${BillStatus.DISPUTED})
        and ${paymentBills.journalEntryId} is null
        and coalesce((
          select ${companyTaxRegimes.regime} from ${companyTaxRegimes}
          where ${companyTaxRegimes.companyId} = ${paymentBills.companyId}
            and ${companyTaxRegimes.effectiveFrom} <= ${paymentBills.billDate}::date
          order by ${companyTaxRegimes.effectiveFrom} desc limit 1
        ), ${CompanyTaxRegime.STANDARD}) <> ${CompanyTaxRegime.STANDARD}
      )`;
      const billLines = db
        .select({
          ...documentFields(
            "bill",
            paymentBills.id,
            sql`coalesce(${paymentBills.billNumber}, ${paymentBills.supplierName})`,
            paymentBills.billDate,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`case when coalesce((${paymentBills.metadata}->>'inputVatDeductible') = 'false', ${pendingExemption})
              then ${TaxReportDirection.NON_DEDUCTIBLE}::text else ${TaxReportDirection.PURCHASES}::text end`.as(
            "direction",
          ),
          rate: sql<number | null>`${paymentBillLines.taxRate}`
            .mapWith(Number)
            .as("rate"),
          taxableAmount:
            sql`${paymentBillLines.lineTotal} - ${paymentBillLines.taxAmount}`.as(
              "taxable_amount",
            ),
          taxAmount: sql`${paymentBillLines.taxAmount}`.as("tax_amount"),
        })
        .from(paymentBillLines)
        .innerJoin(paymentBills, eq(paymentBillLines.billId, paymentBills.id))
        .where(
          and(
            eq(paymentBills.companyId, company.id),
            eq(paymentBills.currency, currency),
            inArray(paymentBills.status, [
              BillStatus.RECEIVED,
              BillStatus.APPROVED,
              BillStatus.PAID,
              BillStatus.DISPUTED,
            ]),
            gte(paymentBills.billDate, start),
            lt(paymentBills.billDate, end),
          ),
        );

      const reverseChargeLines = db
        .select({
          ...documentFields(
            "bill",
            paymentBills.id,
            sql`coalesce(${paymentBills.billNumber}, ${paymentBills.supplierName})`,
            paymentBills.billDate,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`${TaxReportDirection.REVERSE_CHARGE}::text`.as("direction"),
          rate: sql<
            number | null
          >`(${paymentBills.metadata}->'reverseCharge'->>'ratePercent')::numeric / 100`
            .mapWith(Number)
            .as("rate"),
          taxableAmount:
            sql`(${paymentBills.metadata}->'reverseCharge'->>'base')::numeric`.as(
              "taxable_amount",
            ),
          taxAmount:
            sql`(${paymentBills.metadata}->'reverseCharge'->>'amount')::numeric`.as(
              "tax_amount",
            ),
        })
        .from(paymentBills)
        .where(
          and(
            eq(paymentBills.companyId, company.id),
            eq(paymentBills.currency, currency),
            inArray(paymentBills.status, [
              BillStatus.APPROVED,
              BillStatus.PAID,
            ]),
            sql`jsonb_typeof(${paymentBills.metadata}->'reverseCharge'->'amount') = 'number'`,
            gte(paymentBills.billDate, start),
            lt(paymentBills.billDate, end),
          ),
        );

      // Posted supplier credit notes give back input VAT in the period of
      // their issue date: negative purchase rows on the credited rate, and
      // negative reverse-charge rows for credited reverse-charge bills.
      const vendorCreditScope = and(
        eq(vendorCreditNotes.companyId, company.id),
        sql`${vendorCreditNotes.currency} = ${currency}`,
        eq(vendorCreditNotes.status, VendorCreditStatus.POSTED),
        gte(vendorCreditNotes.issueDate, start),
        lt(vendorCreditNotes.issueDate, end),
      );
      const vendorCreditLines = db
        .select({
          ...documentFields(
            "supplierCreditNote",
            vendorCreditNotes.id,
            vendorCreditNotes.creditNoteNumber,
            vendorCreditNotes.issueDate,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`case when (${vendorCreditNotes.metadata}->>'inputVatDeductible') = 'false'
              then ${TaxReportDirection.NON_DEDUCTIBLE}::text else ${TaxReportDirection.PURCHASES}::text end`.as(
            "direction",
          ),
          rate: sql<number | null>`${vendorCreditNoteLines.taxRate}`
            .mapWith(Number)
            .as("rate"),
          taxableAmount:
            sql`${vendorCreditNoteLines.taxAmount} - ${vendorCreditNoteLines.lineTotal}`.as(
              "taxable_amount",
            ),
          taxAmount: sql`-${vendorCreditNoteLines.taxAmount}`.as("tax_amount"),
        })
        .from(vendorCreditNoteLines)
        .innerJoin(
          vendorCreditNotes,
          eq(vendorCreditNoteLines.creditNoteId, vendorCreditNotes.id),
        )
        .where(vendorCreditScope);
      const vendorCreditReverseCharge = db
        .select({
          ...documentFields(
            "supplierCreditNote",
            vendorCreditNotes.id,
            vendorCreditNotes.creditNoteNumber,
            vendorCreditNotes.issueDate,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`${TaxReportDirection.REVERSE_CHARGE}::text`.as("direction"),
          rate: sql<
            number | null
          >`(${vendorCreditNotes.metadata}->'reverseCharge'->>'ratePercent')::numeric / 100`
            .mapWith(Number)
            .as("rate"),
          taxableAmount:
            sql`-(${vendorCreditNotes.metadata}->'reverseCharge'->>'base')::numeric`.as(
              "taxable_amount",
            ),
          taxAmount:
            sql`-(${vendorCreditNotes.metadata}->'reverseCharge'->>'amount')::numeric`.as(
              "tax_amount",
            ),
        })
        .from(vendorCreditNotes)
        .where(
          and(
            vendorCreditScope,
            sql`jsonb_typeof(${vendorCreditNotes.metadata}->'reverseCharge'->'amount') = 'number'`,
          ),
        );

      // Posted expense reports: receipt VAT in the period of the posting,
      // deductible when the posting deducted it. Rates are stored in
      // percentage points.
      const expenseRows = db
        .select({
          ...documentFields(
            "expenseReport",
            expenseReports.id,
            expenseReports.reportNumber,
            journalEntries.date,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`case when ${expenseInputVatDeducted}
              then ${TaxReportDirection.PURCHASES}::text else ${TaxReportDirection.NON_DEDUCTIBLE}::text end`.as(
            "direction",
          ),
          rate: sql<number | null>`${expenseLines.taxRate} / 100`
            .mapWith(Number)
            .as("rate"),
          taxableAmount:
            sql`${expenseLines.amount} - ${expenseLines.taxAmount}`.as(
              "taxable_amount",
            ),
          taxAmount: sql`${expenseLines.taxAmount}`.as("tax_amount"),
        })
        .from(expenseLines)
        .innerJoin(expenseReports, eq(expenseLines.reportId, expenseReports.id))
        .innerJoin(journalEntries, expensePostingJoin)
        .where(postedExpenseScope(company.id, currency, start, end));

      // Discounts and write-offs at settlement give output VAT back in the
      // payment period, per rate of the invoice (e.g. DE § 17 UStG).
      const correctedTax = sql`- ${settlementVatCorrection} * ${paymentInvoiceLines.taxAmount} / ${invoiceVatTotal}`;
      const settlementRows = db
        .select({
          ...documentFields(
            "invoice",
            paymentInvoices.id,
            sql`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.providerInvoiceId})`,
            journalEntries.date,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`${TaxReportDirection.SALES}::text`.as("direction"),
          rate: sql<number | null>`${savedRate}`.mapWith(Number).as("rate"),
          taxableAmount:
            sql`round(${correctedTax} / case when ${savedRate} > 1 then ${savedRate} / 100 else ${savedRate} end, 4)`.as(
              "taxable_amount",
            ),
          taxAmount: sql`round(${correctedTax}, 4)`.as("tax_amount"),
        })
        .from(paymentInvoiceLines)
        .innerJoin(
          paymentInvoices,
          eq(paymentInvoiceLines.invoiceId, paymentInvoices.id),
        )
        .innerJoin(journalEntries, settlementPostingJoin)
        .where(
          and(
            settlementScope(company.id, currency, start, end),
            sql`not coalesce(${creditNote}, false)`,
          ),
        );

      // The same for supplier bills: a discount at payment gives deducted
      // input VAT back in the payment period, per rate of the bill.
      const billCorrectedTax = sql`- ${billSettlementVatCorrection} * ${paymentBillLines.taxAmount} / ${billVatTotal}`;
      const billSettlementRows = db
        .select({
          ...documentFields(
            "bill",
            paymentBills.id,
            sql`coalesce(${paymentBills.billNumber}, ${paymentBills.supplierName})`,
            journalEntries.date,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`${TaxReportDirection.PURCHASES}::text`.as("direction"),
          rate: sql<number | null>`${paymentBillLines.taxRate}`
            .mapWith(Number)
            .as("rate"),
          taxableAmount:
            sql`round(${billCorrectedTax} / case when ${paymentBillLines.taxRate} > 1 then ${paymentBillLines.taxRate} / 100 else ${paymentBillLines.taxRate} end, 4)`.as(
              "taxable_amount",
            ),
          taxAmount: sql`round(${billCorrectedTax}, 4)`.as("tax_amount"),
        })
        .from(paymentBillLines)
        .innerJoin(paymentBills, eq(paymentBillLines.billId, paymentBills.id))
        .innerJoin(journalEntries, billSettlementPostingJoin)
        .where(billSettlementScope(company.id, currency, start, end));

      // A reverse-charge bill settled for less lowers what the buyer owes.
      const reverseChargeSettlementRows = db
        .select({
          ...documentFields(
            "bill",
            paymentBills.id,
            sql`coalesce(${paymentBills.billNumber}, ${paymentBills.supplierName})`,
            journalEntries.date,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`${TaxReportDirection.REVERSE_CHARGE}::text`.as("direction"),
          rate: sql<
            number | null
          >`(${paymentBills.metadata}->'reverseCharge'->>'ratePercent')::numeric / 100`
            .mapWith(Number)
            .as("rate"),
          taxableAmount:
            sql`round(- ${billSettlementRest} * (${paymentBills.metadata}->'reverseCharge'->>'base')::numeric / ${paymentBills.total}, 2)`.as(
              "taxable_amount",
            ),
          taxAmount:
            sql`round(- ${billSettlementRest} * (${paymentBills.metadata}->'reverseCharge'->>'amount')::numeric / ${paymentBills.total}, 2)`.as(
              "tax_amount",
            ),
        })
        .from(paymentBills)
        .innerJoin(journalEntries, billSettlementPostingJoin)
        .where(
          and(
            billReverseChargeScope(company.id, start, end),
            eq(paymentBills.currency, currency),
          ),
        );

      // An issued invoice with saved lines is the document for a shared sale.
      // The exact journal link avoids guessing from dates or amounts.
      const linkedInvoice = db
        .select({ id: paymentInvoices.id })
        .from(paymentInvoices)
        .innerJoin(
          paymentInvoiceLines,
          eq(paymentInvoiceLines.invoiceId, paymentInvoices.id),
        )
        .where(
          and(
            eq(paymentInvoices.journalEntryId, posOrders.journalEntryId),
            eq(paymentInvoices.companyId, company.id),
            eq(paymentInvoices.currency, currency),
            inArray(paymentInvoices.status, issuedStatuses),
            sql`not coalesce(${creditNote}, false)`,
          ),
        );
      const posLines = db
        .select({
          ...documentFields(
            "tillSale",
            posOrders.id,
            posOrders.orderNumber,
            posOrders.updatedAt,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`${TaxReportDirection.POS_SALES}::text`.as("direction"),
          rate: sql<number | null>`${posOrderItems.taxRate}`
            .mapWith(Number)
            .as("rate"),
          taxableAmount:
            sql`${posOrderItems.lineTotal} - ${posOrderItems.taxAmount}`.as(
              "taxable_amount",
            ),
          taxAmount: sql`${posOrderItems.taxAmount}`.as("tax_amount"),
        })
        .from(posOrderItems)
        .innerJoin(posOrders, eq(posOrderItems.orderId, posOrders.id))
        .innerJoin(posSessions, eq(posOrders.sessionId, posSessions.id))
        .innerJoin(posTerminals, eq(posSessions.terminalId, posTerminals.id))
        .where(
          and(
            eq(posTerminals.companyId, company.id),
            eq(posOrders.currency, currency),
            eq(posOrders.status, PosOrderStatus.COMPLETED),
            // Completion updates this timestamp atomically. Other order
            // writes require an open order.
            gte(posOrders.updatedAt, start),
            lt(posOrders.updatedAt, end),
            or(gt(posOrderItems.taxRate, 0), ne(posOrderItems.taxAmount, 0)),
            notExists(linkedInvoice),
          ),
        );

      // POS refunds give back output VAT in the period of the refund, on
      // the rate of the refunded sale line.
      const posRefundRows = db
        .select({
          ...documentFields(
            "tillSale",
            posOrders.id,
            posRefunds.refundNumber,
            posRefunds.createdAt,
          ),
          direction: sql<
            typeof TaxReportDirectionValue
          >`${TaxReportDirection.POS_SALES}::text`.as("direction"),
          rate: sql<number | null>`${posOrderItems.taxRate}`
            .mapWith(Number)
            .as("rate"),
          taxableAmount:
            sql`${posRefundLines.taxAmount} - ${posRefundLines.lineTotal}`.as(
              "taxable_amount",
            ),
          taxAmount: sql`-${posRefundLines.taxAmount}`.as("tax_amount"),
        })
        .from(posRefundLines)
        .innerJoin(posRefunds, eq(posRefundLines.refundId, posRefunds.id))
        .innerJoin(
          posOrderItems,
          eq(posRefundLines.orderItemId, posOrderItems.id),
        )
        .innerJoin(posOrders, eq(posRefunds.orderId, posOrders.id))
        .innerJoin(posSessions, eq(posOrders.sessionId, posSessions.id))
        .innerJoin(posTerminals, eq(posSessions.terminalId, posTerminals.id))
        .where(
          and(
            eq(posTerminals.companyId, company.id),
            eq(posRefunds.currency, currency),
            gte(posRefunds.createdAt, start),
            lt(posRefunds.createdAt, end),
            or(gt(posOrderItems.taxRate, 0), ne(posRefundLines.taxAmount, 0)),
            notExists(linkedInvoice),
          ),
        );

      const lines = invoiceLines
        .unionAll(billLines)
        .unionAll(reverseChargeLines)
        .unionAll(vendorCreditLines)
        .unionAll(vendorCreditReverseCharge)
        .unionAll(expenseRows)
        .unionAll(settlementRows)
        .unionAll(billSettlementRows)
        .unionAll(reverseChargeSettlementRows)
        .unionAll(posLines)
        .unionAll(posRefundRows)
        .as("document_lines");
      const documentGroup = sql`${lines.documentKind}, ${lines.documentId}, ${lines.documentReference}, ${lines.documentDate}`;
      const grouping = data.includeDocuments
        ? sql`grouping sets ((${lines.direction}, ${lines.rate}), (${lines.direction}, ${lines.rate}, ${documentGroup}))`
        : sql`${lines.direction}, ${lines.rate}, ${documentGroup}`;
      const partition = data.includeDocuments
        ? sql`${lines.direction}, grouping(${lines.documentId})`
        : lines.direction;
      const grouped = await db
        .select({
          documentKind: lines.documentKind,
          documentId: lines.documentId,
          documentReference: lines.documentReference,
          documentDate: lines.documentDate,
          direction: lines.direction,
          rate: lines.rate,
          taxableAmount: sql`sum(${lines.taxableAmount})`.mapWith(Number),
          taxAmount: sql`sum(${lines.taxAmount})`.mapWith(Number),
          directionTax:
            sql`sum(sum(${lines.taxAmount})) over (partition by ${partition})`.mapWith(
              Number,
            ),
          directionBase:
            sql`sum(sum(${lines.taxableAmount})) over (partition by ${partition})`.mapWith(
              Number,
            ),
        })
        .from(lines)
        .groupBy(grouping)
        .orderBy(
          sql`${lines.documentDate} desc nulls first`,
          lines.direction,
          lines.rate,
          lines.documentId,
        );
      const summary = grouped.filter((row) => row.documentId === null);

      const totals = [
        ...new Map(
          summary.map((row) => [
            row.direction,
            {
              direction: row.direction,
              taxableAmount: row.directionBase,
              taxAmount: row.directionTax,
            },
          ]),
        ).values(),
      ];
      const rows = summary.map(
        ({ direction, rate, taxableAmount, taxAmount }) => ({
          direction,
          rate,
          taxableAmount,
          taxAmount,
        }),
      );

      const documents = data.includeDocuments
        ? grouped.flatMap<TaxReportDocument>((row) =>
            row.documentId && row.documentKind && row.documentDate
              ? [
                  {
                    kind: row.documentKind,
                    id: row.documentId,
                    reference: row.documentReference,
                    date: row.documentDate,
                    direction: row.direction,
                    rate: row.rate,
                    taxAmount: row.taxAmount,
                    taxableAmount: row.taxableAmount,
                  },
                ]
              : [],
          )
        : undefined;

      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        reportCurrency: currency,
        reportDateFrom: start.toISOString().slice(0, 10),
        reportDateTo: lastDay.toISOString().slice(0, 10),
        rows,
        totals,
        ...(documents && { documents }),
      });
    } catch (error) {
      logger.error("Failed to generate tax report", parseError(error));
      return fail({
        message: t("report.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
