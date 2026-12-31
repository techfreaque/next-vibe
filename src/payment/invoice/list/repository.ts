/**
 * Invoice List Repository
 * Paginated list of AR invoices for a company
 */

import "server-only";

import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  lt,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { CurrenciesArr, defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  collectionSummaryAmounts,
  collectionSummaryPeriod,
  collectionSummaryResult,
  openCollectionSummary,
} from "next-vibe/dataflow/dashboard/collection-summary";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import {
  canManageCompanyDocuments,
  canManageDocumentsInCompanySelection,
  getDocumentCompanies,
} from "@/finance/document-company-scope";
import {
  documentAmountMatch,
  documentPage,
  documentSearchPattern,
} from "@/finance/document-list";

import { paymentInvoiceLines, paymentInvoices } from "../../db";
import { findInvoiceMailGaps } from "../../document-delivery/mail-state";
import { InvoiceStatus } from "../../enum";
import type {
  InvoiceListRequestOutput,
  InvoiceListResponseOutput,
} from "./definition";
import summaryDefinition from "./definition";
import { deriveInvoiceDisplayStatus } from "./display-status";
import { OVERDUE_INVOICE_FILTER } from "./filters";
import { scopedTranslation } from "./i18n";

export class InvoiceListRepository {
  static async openDashboard(
    data: InvoiceListRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InvoiceListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const actor = { user, locale };
    const range = collectionSummaryPeriod(data);

    return await openCollectionSummary({
      read: () =>
        InvoiceListRepository.listInvoices(
          user.id,
          { ...data, range },
          logger,
          locale,
        ),
      responseSchema: summaryDefinition.GET.responseSchema,
      request: data,
      alias: "payment-invoice-list",
      title: t("get.title"),
      actor,
      companyId: (result) => result.selectedCompanyId ?? null,
      canShare: ({ selectedCompanyId: companyId }) =>
        CompanyAuthRepository.managesCompany(
          user.id,
          companyId,
          logger,
          locale,
        ),
      sourceParams: {
        ...(data.search === undefined ? {} : { search: data.search }),
        ...(data.status === undefined ? {} : { status: data.status }),
        ...(data.selection === undefined ? {} : { selection: data.selection }),
        ...(data.customerId === undefined
          ? {}
          : { customerId: data.customerId }),
        ...(data.partnerId === undefined ? {} : { partnerId: data.partnerId }),
        ...(data.page === undefined ? {} : { page: data.page }),
        ...(data.pageSize === undefined ? {} : { pageSize: data.pageSize }),
      },
      logger,
      result: (result) =>
        collectionSummaryResult({
          locale,
          labels: {
            amount: t("get.response.amount"),
            amountDue: t("get.response.amountDue"),
          },
          range,
          amounts: collectionSummaryAmounts(result.invoices, result.total, [
            {
              id: "amount",
              currency: "currency",
              server: result.collectionTotals,
            },
            {
              id: "amountDue",
              currency: "currency",
              server: result.collectionOpenTotals,
            },
          ]),
        }),
    });
  }

  static async listInvoices(
    userId: string,
    data: InvoiceListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InvoiceListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const selectedCompanies = await getDocumentCompanies(
        userId,
        data.companyId,
      );
      const companyNames = new Map(
        selectedCompanies.map((company) => [company.id, company.name]),
      );
      const hasFilters = Boolean(
        data.companyId ||
        data.status ||
        data.search ||
        data.customerId ||
        data.partnerId,
      );
      const pageSize = data.pageSize;
      if (companyNames.size === 0) {
        if (data.companyId) {
          return fail({
            message: t("get.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        return success({
          total: 0,
          invoices: [],
          collectionTotals: [],
          ...documentPage(0, data.page, pageSize),
          hasFilters,
          selectedCompanyId: null,
          selectedCompanyName: null,
          canCreateInvoice: false,
        });
      }

      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const overdueOnly = data.status === OVERDUE_INVOICE_FILTER;
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const {
        payments,
        credits,
        paymentJoin,
        creditJoin,
        amountPaid: paymentSum,
        openAmount,
      } = getInvoiceOpenBalanceParts(db, data.companyId);
      const customerId = sql<string | null>`case
        when jsonb_typeof(${paymentInvoices.metadata}->'customerId') = 'string'
        then ${paymentInvoices.metadata}->>'customerId'
      end`;
      const customerSnapshot = sql<string | null>`case
        when jsonb_typeof(${paymentInvoices.metadata}->'customerName') = 'string'
        then nullif(btrim(${paymentInvoices.metadata}->>'customerName'), '')
      end`;
      const linkedCustomerName = sql<
        string | null
      >`coalesce(nullif(btrim(${users.publicName}), ''), nullif(btrim(${users.privateName}), ''))`;
      const customerJoin = sql`${users.id}::text = ${customerId}`;
      const partnerName = sql<
        string | null
      >`nullif(btrim(${contactPartners.name}), '')`;
      const selectedStatus =
        data.status === OVERDUE_INVOICE_FILTER
          ? InvoiceStatus.OPEN
          : data.status;
      const openList = selectedStatus === InvoiceStatus.OPEN;
      const where = and(
        inArray(paymentInvoices.companyId, [...companyNames.keys()]),
        data.selection === "credit"
          ? and(
              inArray(paymentInvoices.status, [
                InvoiceStatus.OPEN,
                InvoiceStatus.PAID,
              ]),
              sql`round(${paymentInvoices.amount}, 2) > round(coalesce(${credits.credited}, 0), 2)`,
            )
          : undefined,
        selectedStatus ? eq(paymentInvoices.status, selectedStatus) : undefined,
        data.range
          ? gte(
              paymentInvoices.invoiceDate,
              data.range.from.toISOString().slice(0, 10),
            )
          : undefined,
        data.range
          ? lt(
              paymentInvoices.invoiceDate,
              data.range.to.toISOString().slice(0, 10),
            )
          : undefined,
        openList ? sql`${openAmount} > 0` : undefined,
        overdueOnly ? lt(paymentInvoices.dueDate, today) : undefined,
        data.customerId ? sql`${customerId} = ${data.customerId}` : undefined,
        data.partnerId
          ? eq(paymentInvoices.partnerId, data.partnerId)
          : undefined,
        pattern
          ? or(
              ilike(paymentInvoices.invoiceNumber, pattern),
              documentAmountMatch(
                paymentInvoices.amount,
                data.search,
                locale,
                2,
              ),
              documentAmountMatch(
                sql`nullif(${openAmount}, 0)`,
                data.search,
                locale,
                2,
              ),
              ilike(
                sql`${paymentInvoices.invoiceSequenceNumber}::text`,
                pattern,
              ),
              ilike(
                sql`'INV-' || ${paymentInvoices.invoiceSequenceNumber}::text`,
                pattern,
              ),
              ilike(sql`${paymentInvoices.id}::text`, pattern),
              ilike(customerId, pattern),
              ilike(linkedCustomerName, pattern),
              ilike(partnerName, pattern),
              ilike(customerSnapshot, pattern),
            )
          : undefined,
      );

      const filteredInvoices = db.$with("filtered_invoice_rows").as(
        db
          .select({
            id: paymentInvoices.id,
            companyId: paymentInvoices.companyId,
            invoiceNumber: paymentInvoices.invoiceNumber,
            invoiceSequenceNumber: paymentInvoices.invoiceSequenceNumber,
            customerId: customerId.as("customer_id"),
            partnerId: paymentInvoices.partnerId,
            customerName: sql<
              string | null
            >`coalesce(${partnerName}, ${linkedCustomerName}, ${customerSnapshot})`.as(
              "customer_name",
            ),
            currency: paymentInvoices.currency,
            status: paymentInvoices.status,
            amount: paymentInvoices.amount,
            recordedPayments: paymentSum.as("recorded_payments"),
            openAmount: openAmount.as("open_amount"),
            invoiceDate: paymentInvoices.invoiceDate,
            dueDate: paymentInvoices.dueDate,
            notes: paymentInvoices.notes,
            createdAt: paymentInvoices.createdAt,
            updatedAt: paymentInvoices.updatedAt,
          })
          .from(paymentInvoices)
          .leftJoin(payments, paymentJoin)
          .leftJoin(credits, creditJoin)
          .leftJoin(users, customerJoin)
          .leftJoin(
            contactPartners,
            and(
              eq(contactPartners.id, paymentInvoices.partnerId),
              eq(contactPartners.companyId, paymentInvoices.companyId),
            ),
          )
          .where(where),
      );
      const currencyRows = await db
        .with(filteredInvoices)
        .select({
          currency: filteredInvoices.currency,
          amount: sql<string>`sum(${filteredInvoices.amount})::text`,
          open: sql<string>`coalesce(sum(${filteredInvoices.openAmount}) filter (where ${filteredInvoices.status} = ${InvoiceStatus.OPEN}), 0)::text`,
          count: count(),
        })
        .from(filteredInvoices)
        .groupBy(filteredInvoices.currency)
        .orderBy(filteredInvoices.currency);
      const total = currencyRows.reduce((sum, row) => sum + row.count, 0);
      const pagination = documentPage(total, data.page, pageSize);
      const offset = (pagination.currentPage - 1) * pageSize;
      const rows = await db
        .with(filteredInvoices)
        .select()
        .from(filteredInvoices)
        .orderBy(
          ...(openList
            ? [sql`${filteredInvoices.dueDate} asc nulls last`]
            : []),
          desc(filteredInvoices.invoiceDate),
          desc(filteredInvoices.invoiceSequenceNumber),
          desc(filteredInvoices.createdAt),
          desc(filteredInvoices.id),
        )
        .limit(pageSize)
        .offset(offset);

      const invoiceIds = rows.map((row) => row.id);
      const counts =
        invoiceIds.length === 0
          ? []
          : await db
              .select({ id: paymentInvoiceLines.invoiceId, value: count() })
              .from(paymentInvoiceLines)
              .where(inArray(paymentInvoiceLines.invoiceId, invoiceIds))
              .groupBy(paymentInvoiceLines.invoiceId);
      const lineCounts = new Map(counts.map(({ id, value }) => [id, value]));
      const selectedCompanyId =
        data.companyId ??
        (selectedCompanies.length === 1 ? selectedCompanies[0]?.id : undefined);
      const selectedCompany = selectedCompanies.find(
        (company) => company.id === selectedCompanyId,
      );
      const [selectedPartner] = data.partnerId
        ? await db
            .select({ id: contactPartners.id, name: contactPartners.name })
            .from(contactPartners)
            .where(
              and(
                eq(contactPartners.id, data.partnerId),
                inArray(contactPartners.companyId, [...companyNames.keys()]),
              ),
            )
            .limit(1)
        : [];
      const selectedCompanyCurrency = z
        .enum(CurrenciesArr)
        .safeParse(selectedCompany?.currency);
      const canCreateInvoice = await canManageDocumentsInCompanySelection(
        userId,
        selectedCompanyId,
      );
      const manageableCompanies = new Set(
        selectedCompanies
          .filter(({ role }) => canManageCompanyDocuments(role))
          .map(({ id }) => id),
      );
      const mailGaps = await findInvoiceMailGaps(
        rows
          .filter(
            (row) =>
              row.companyId &&
              manageableCompanies.has(row.companyId) &&
              (row.status === InvoiceStatus.OPEN ||
                row.status === InvoiceStatus.PAID),
          )
          .map(({ id }) => id),
      );
      const invoiceList = rows.map(
        ({ recordedPayments, openAmount: balance, ...row }) => {
          const totalAmount = Number(row.amount);
          const amountPaid =
            row.status === InvoiceStatus.PAID && Number(recordedPayments) === 0
              ? Math.max(0, totalAmount)
              : Number(recordedPayments);
          const amountDue =
            row.status === InvoiceStatus.OPEN ? Number(balance) : 0;
          const isOverdue =
            amountDue > 0 && row.dueDate !== null && row.dueDate < today;

          return {
            ...row,
            mailGap: mailGaps.get(row.id),
            invoiceDate: new Date(`${row.invoiceDate}T00:00:00.000Z`),
            companyName: companyNames.get(row.companyId ?? "") ?? null,
            lineCount: lineCounts.get(row.id) ?? 0,
            amountPaid,
            amountDue,
            isOverdue,
            canRemind: Boolean(canCreateInvoice && row.companyId && isOverdue),
            displayStatus: deriveInvoiceDisplayStatus({
              status: row.status,
              amount: row.amount,
              amountPaid,
              amountDue,
              isOverdue,
            }),
          };
        },
      );

      return success({
        total,
        collectionTotals: currencyRows.map(({ currency, amount }) => ({
          currency,
          amount,
        })),
        collectionOpenTotals: currencyRows.map(({ currency, open }) => ({
          currency,
          amount: open,
        })),
        ...pagination,
        hasFilters,
        selectedCompanyId: selectedCompanyId ?? null,
        selectedCompanyCurrency: selectedCompanyCurrency.success
          ? selectedCompanyCurrency.data
          : null,
        selectedCompanyName: selectedCompanyId
          ? (companyNames.get(selectedCompanyId) ?? null)
          : null,
        selectedPartnerId: selectedPartner?.id,
        selectedPartnerName: selectedPartner?.name,
        canCreateInvoice,
        invoices: invoiceList,
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to list invoices", { error: parsed.message });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
