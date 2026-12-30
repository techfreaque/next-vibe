/**
 * AP Bill List Repository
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
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  collectionSummaryAmounts,
  collectionSummaryDays,
  collectionSummaryPeriod,
  collectionSummaryResult,
  openCollectionSummary,
} from "next-vibe/dataflow/dashboard/collection-summary";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  COLLECTION_EXPORT_LIMIT,
  collectionExport,
} from "next-vibe/unified-ui/templates/collection/model";

import {
  accountingDay,
  nextAccountingDay,
} from "@/chart-of-accounts/shared/journal-validation";
import { CompanyAuthRepository } from "@/companies/repository";
import { getBillPaymentsSubquery } from "@/finance/document-balance";
import {
  canManageDocumentsInCompanySelection,
  getDocumentCompanies,
} from "@/finance/document-company-scope";
import {
  documentAmountMatch,
  documentPage,
  documentSearchPattern,
} from "@/finance/document-list";

import { paymentBills } from "../../db";
import { BillStatus } from "../../enum";
import { decimalToUnits } from "../../settlement";
import { BillDuplicateReviewRepository } from "../duplicate-review/repository";
import {
  billActualCost,
  billCreditAmounts,
  readBillCreditNotes,
  readBillWriteOffUnits,
} from "../shared/credit-cost";
import { readBillDuplicates } from "../shared/duplicates";
import { UNPAID_BILL } from "../shared/unpaid";
import {
  billCollectionColumns,
  billCollectionRow,
  billCollectionScope,
} from "./collection";
import type {
  BillListRequestOutput,
  BillListResponseOutput,
} from "./definition";
import summaryDefinition from "./definition";
import { scopedTranslation } from "./i18n";

export class BillListRepository {
  static async openDashboard(
    data: BillListRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BillListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const actor = { user, locale };
    const range = collectionSummaryPeriod(data);
    const days = range && collectionSummaryDays(range);
    if (data.duplicateReview || data.collection?.export) {
      return await BillListRepository.listBills(user.id, data, logger, locale);
    }
    return await openCollectionSummary({
      read: () =>
        BillListRepository.listBills(
          user.id,
          {
            ...data,
            ...(days ? { dateFrom: days.from, dateTo: days.to } : {}),
          },
          logger,
          locale,
        ),
      responseSchema: summaryDefinition.GET.responseSchema,
      request: data,
      alias: "payment-bill-list",
      title: t("get.title"),
      actor,
      companyId: (result) => result.selectedCompanyId ?? null,
      sourceParams: {
        ...(data.search === undefined ? {} : { search: data.search }),
        ...(data.status === undefined ? {} : { status: data.status }),
        ...(data.unpaid === undefined ? {} : { unpaid: data.unpaid }),
        ...(data.needsReview === undefined
          ? {}
          : { needsReview: data.needsReview }),
        ...(data.page === undefined ? {} : { page: data.page }),
        ...(data.pageSize === undefined ? {} : { pageSize: data.pageSize }),
        ...(data.dueInSevenDays === undefined
          ? {}
          : { dueInSevenDays: data.dueInSevenDays }),
        ...(data.billIds === undefined ? {} : { billIds: data.billIds }),
        ...(data.dateFrom === undefined ? {} : { dateFrom: data.dateFrom }),
        ...(data.dateTo === undefined ? {} : { dateTo: data.dateTo }),
      },
      logger,
      result: (result) =>
        collectionSummaryResult({
          locale,
          labels: {
            billTotal: t("get.response.billTotal"),
            openAmount: t("get.response.openAmount"),
            pageBilled: t("get.response.billTotal"),
          },
          range,
          amounts: collectionSummaryAmounts(result.bills, result.totalCount, [
            {
              id: "billTotal",
              currency: "currency",
              server: result.collectionTotals,
            },
            { id: "openAmount", currency: "currency" },
            {
              id: "billTotal",
              key: "pageBilled",
              currency: "currency",
              pageOnly: true,
            },
          ]),
        }),
    });
  }

  static async listBills(
    userId: string,
    data: BillListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<BillListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      if (data.companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          data.companyId,
          null,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
      }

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
        data.dueInSevenDays ||
        data.dateFrom ||
        data.dateTo ||
        data.needsReview ||
        data.unpaid,
      );
      const collectionScope = billCollectionScope(data);
      const collectionCompanyIds = [...companyNames.keys()].toSorted();
      const pageSize = data.pageSize;
      if (companyNames.size === 0) {
        if (data.companyId) {
          return fail({
            message: t("get.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        return success({
          totalCount: 0,
          collectionScope,
          collectionCompanyIds,
          collectionTotals: [],
          collectionExport: data.collection?.export
            ? collectionExport([], billCollectionColumns, data.collection, {
                source: "payment-bill-list",
                scope: "companies",
                companyIds: "[]",
                timezone: "UTC",
                currency: "per-row",
                filters: collectionScope,
              })
            : undefined,
          bills: [],
          ...documentPage(0, data.page, pageSize),
          hasFilters,
          selectedCompanyId: null,
          selectedCompanyName: null,
        });
      }

      const selectedCompanyId =
        data.companyId ??
        (selectedCompanies.length === 1 ? selectedCompanies[0]?.id : undefined);
      const selectedCompanyName = selectedCompanyId
        ? (companyNames.get(selectedCompanyId) ?? null)
        : null;
      const canReviewDuplicates = await canManageDocumentsInCompanySelection(
        userId,
        selectedCompanyId,
      );
      if (data.duplicateReview) {
        if (!canReviewDuplicates) {
          return fail({
            message: t("get.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const [duplicateReport, scheduledDuplicateReport] = selectedCompanyId
          ? await Promise.all([
              readBillDuplicates(db, {
                companyId: selectedCompanyId,
                limit: pageSize,
                offset: (data.page - 1) * pageSize,
              }),
              BillDuplicateReviewRepository.read(selectedCompanyId),
            ])
          : [];
        return success({
          duplicateReport,
          scheduledDuplicateReport,
          canReviewDuplicates,
          totalCount: 0,
          currentPage: data.page,
          pageSizeApplied: pageSize,
          pageCount: 1,
          hasFilters,
          selectedCompanyId: selectedCompanyId ?? null,
          selectedCompanyName,
          bills: [],
        });
      }

      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      const weekEnd = new Date(today);
      weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);
      const dueFrom = today.toISOString().slice(0, 10);
      const dueToExclusive = weekEnd.toISOString().slice(0, 10);
      const payable = inArray(paymentBills.status, [
        BillStatus.RECEIVED,
        BillStatus.APPROVED,
      ]);
      const dueThisWeek = sql`${paymentBills.dueDate} >= ${dueFrom}::date and ${paymentBills.dueDate} < ${dueToExclusive}::date`;
      const priority = sql`case
        when ${payable} and ${paymentBills.dueDate} < ${dueFrom}::date then 0
        when ${payable} and ${dueThisWeek} then 1
        when ${paymentBills.status} = ${BillStatus.DRAFT} then 2
        else 3
      end`;
      const where = and(
        inArray(paymentBills.companyId, [...companyNames.keys()]),
        data.status ? eq(paymentBills.status, data.status) : undefined,
        data.billIds ? inArray(paymentBills.id, data.billIds) : undefined,
        data.unpaid ? inArray(paymentBills.status, UNPAID_BILL) : undefined,
        data.needsReview
          ? inArray(paymentBills.status, [
              BillStatus.DRAFT,
              BillStatus.RECEIVED,
            ])
          : undefined,
        data.dateFrom
          ? gte(paymentBills.billDate, accountingDay(new Date(data.dateFrom)))
          : undefined,
        data.dateTo
          ? lt(paymentBills.billDate, nextAccountingDay(new Date(data.dateTo)))
          : undefined,
        data.dueInSevenDays ? and(payable, dueThisWeek) : undefined,
        pattern
          ? or(
              ilike(paymentBills.billNumber, pattern),
              documentAmountMatch(paymentBills.total, data.search, locale, 2),
              ilike(paymentBills.supplierName, pattern),
              ilike(paymentBills.supplierVatNumber, pattern),
              ilike(sql`${paymentBills.id}::text`, pattern),
            )
          : undefined,
      );
      const currencyRows = await db
        .select({
          count: count(),
          currency: paymentBills.currency,
          amount: sql<string>`sum(${paymentBills.total})::text`,
        })
        .from(paymentBills)
        .where(where)
        .groupBy(paymentBills.currency)
        .orderBy(paymentBills.currency);
      const total = currencyRows.reduce((sum, row) => sum + row.count, 0);
      const pagination = documentPage(total, data.page, pageSize);
      const offset = (pagination.currentPage - 1) * pageSize;

      const sortColumns = {
        reference: paymentBills.billNumber,
        supplier: paymentBills.supplierName,
        billed: paymentBills.billDate,
        due: paymentBills.dueDate,
        status: paymentBills.status,
        amount: paymentBills.total,
        currency: paymentBills.currency,
        id: paymentBills.id,
      };
      const sort = data.collection?.sort;
      const column = Object.entries(sortColumns).find(
        ([id]) => id === sort?.column,
      )?.[1];
      const primary = column
        ? sort?.direction === "asc"
          ? sql`${column} asc nulls last`
          : sql`${column} desc nulls last`
        : sql`${priority}, (case when ${priority} < 2 then ${paymentBills.dueDate} end) asc nulls last, ${desc(paymentBills.billDate)}`;
      // oxlint-disable-next-line typescript/explicit-function-return-type -- inferred Drizzle selection preserves the projected column types
      const billRows = () =>
        db
          .select({
            id: paymentBills.id,
            companyId: paymentBills.companyId,
            supplierName: paymentBills.supplierName,
            billNumber: paymentBills.billNumber,
            billDate: paymentBills.billDate,
            dueDate: paymentBills.dueDate,
            currency: paymentBills.currency,
            totalExact: sql<string>`${paymentBills.total}::text`,
            status: paymentBills.status,
            createdAt: paymentBills.createdAt,
          })
          .from(paymentBills)
          .where(where)
          .orderBy(primary, paymentBills.id);
      const collection = data.collection;
      const [rows, exportRows] = await Promise.all([
        billRows().limit(pageSize).offset(offset),
        collection?.export
          ? billRows().limit(COLLECTION_EXPORT_LIMIT + 1)
          : undefined,
      ]);
      // Open amount per approved/paid bill on this page, read through the
      // shared payment helper so partial payments and bank splits count.
      const paidByBill = new Map<string, number>();
      const settlingRows = rows.filter(
        (row) =>
          row.status === BillStatus.APPROVED || row.status === BillStatus.PAID,
      );
      const credits = await readBillCreditNotes(
        settlingRows.map(({ id }) => id),
      );
      const creditedRows = settlingRows.flatMap((bill) => {
        const { costCreditUnits } = billCreditAmounts(bill, credits);
        return costCreditUnits > 0 ? [{ ...bill, costCreditUnits }] : [];
      });
      const writeOffs = await readBillWriteOffUnits(
        creditedRows.map(({ id }) => id),
      );
      const costs = new Map(
        creditedRows.map((row) => [
          row.id,
          billActualCost(
            decimalToUnits(row.totalExact),
            row.costCreditUnits,
            writeOffs.get(row.id) ?? 0,
          ),
        ]),
      );
      for (const companyId of new Set(settlingRows.map((r) => r.companyId))) {
        const payments = getBillPaymentsSubquery(db, companyId);
        const ids = settlingRows
          .filter((row) => row.companyId === companyId)
          .map((row) => row.id);
        const paidRows = await db
          .select({
            billId: payments.billId,
            currency: payments.currency,
            paid: payments.paid,
          })
          .from(payments)
          .where(
            sql`${payments.billId} in (${sql.join(
              ids.map((id) => sql`${id}`),
              sql`, `,
            )})`,
          );
        for (const paidRow of paidRows) {
          const bill = settlingRows.find((row) => row.id === paidRow.billId);
          if (bill && bill.currency === paidRow.currency) {
            paidByBill.set(bill.id, Math.round(Number(paidRow.paid) * 10_000));
          }
        }
      }

      return success({
        totalCount: total,
        canReviewDuplicates,
        collectionScope,
        collectionCompanyIds,
        collectionTotals: currencyRows.map(({ currency, amount }) => ({
          currency,
          amount,
        })),
        collectionExport:
          exportRows && collection
            ? collectionExport(
                exportRows.map((row) =>
                  billCollectionRow({
                    ...row,
                    billTotal: row.totalExact,
                    companyName: companyNames.get(row.companyId) ?? null,
                  }),
                ),
                billCollectionColumns,
                collection,
                {
                  source: "payment-bill-list",
                  scope: selectedCompanyId ? "company" : "companies",
                  companyIds: JSON.stringify(collectionCompanyIds),
                  currency: "per-row",
                  timezone: "UTC",
                  filters: collectionScope,
                  ...(data.dueInSevenDays && {
                    from: dueFrom,
                    toExclusive: dueToExclusive,
                  }),
                },
              )
            : undefined,
        ...pagination,
        hasFilters,
        selectedCompanyId: selectedCompanyId ?? null,
        selectedCompanyName,
        bills: rows.map(({ totalExact, ...row }) => ({
          ...row,
          approvalIntent:
            canReviewDuplicates && row.status === BillStatus.RECEIVED
              ? BillStatus.RECEIVED
              : null,
          billTotal: Number(totalExact),
          actualCost: costs.get(row.id),
          openAmount:
            row.status === BillStatus.RECEIVED ||
            row.status === BillStatus.APPROVED ||
            row.status === BillStatus.PAID
              ? Math.max(
                  0,
                  Math.round(Number(totalExact) * 10_000) -
                    (paidByBill.get(row.id) ?? 0),
                ) / 10_000
              : null,
          companyName: companyNames.get(row.companyId) ?? null,
          isOverdue:
            (row.status === BillStatus.RECEIVED ||
              row.status === BillStatus.APPROVED) &&
            row.dueDate !== null &&
            row.dueDate < today,
        })),
      });
    } catch (error) {
      logger.error("Failed to list AP bills", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
