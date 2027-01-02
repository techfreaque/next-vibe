/**
 * Estimate List Repository
 * Lists estimates for a company with optional status filter and pagination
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
  max,
  min,
  ne,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  coveredDays,
  currencyTable,
} from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { nextBucket, utcDay } from "next-vibe/unified-ui/analytics/window";
import {
  sumResourceColumn,
  toResourceDecimal,
} from "next-vibe/unified-ui/templates/collection/list-totals";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { getDocumentCompanies } from "@/finance/document-company-scope";
import {
  documentAmountMatch,
  documentPage,
  documentSearchPattern,
} from "@/finance/document-list";
import { salesOrders } from "@/sales/db";
import { SalesOrderStatus } from "@/sales/enum";

import { paymentEstimateLines, paymentEstimates } from "../../db";
import { EstimateStatus } from "../../enum";
import type {
  EstimateListRequestOutput,
  EstimateListResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { estimateListDashboard } from "./layout";

export class EstimateListRepository {
  static async openDashboard(
    data: EstimateListRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EstimateListResponseOutput>> {
    const report = await this.listEstimates(user.id, data, logger, locale);
    if (!report.success) {
      return report;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const {
      figures,
      range,
      status,
      customerId,
      partnerId,
      search,
      page,
      pageSize,
    } = data;
    if (figures?.length) {
      const totals = sumResourceColumn(
        report.data.estimates.map((estimate) => {
          const amount = toResourceDecimal(estimate.total);
          return amount === undefined
            ? undefined
            : { amount, currency: estimate.currency };
        }),
      );
      return success({
        ...report.data,
        estimatePageTotal: {
          ...currencyTable(totals, {
            currency: t("get.response.currency"),
            value: t("get.response.total"),
          }),
          range: range && coveredDays(range),
          note: `${t("page.label")} ${report.data.currentPage}`,
        },
      });
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: estimateListDashboard,
      title: t("widget.title"),
      companyId: report.data.selectedCompanyId ?? null,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        report.data.selectedCompanyId,
        logger,
        locale,
      ),
      range,
      defaultRange: report.data.estimateWindow,
      sourceParams: {
        page,
        pageSize,
        ...(status ? { status } : {}),
        ...(customerId ? { customerId } : {}),
        ...(partnerId ? { partnerId } : {}),
        ...(search ? { search } : {}),
      },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async listEstimates(
    userId: string,
    data: EstimateListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<EstimateListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      if (data.companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          data.companyId,
          CompanyMemberRole.VIEWER,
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
          estimates: [],
          ...documentPage(0, data.page, pageSize),
          hasFilters,
          selectedCompanyId: null,
          selectedCompanyName: null,
        });
      }

      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const where = and(
        inArray(paymentEstimates.companyId, [...companyNames.keys()]),
        data.range
          ? gte(paymentEstimates.createdAt, data.range.from)
          : undefined,
        data.range ? lt(paymentEstimates.createdAt, data.range.to) : undefined,
        data.status ? eq(paymentEstimates.status, data.status) : undefined,
        data.customerId
          ? eq(paymentEstimates.customerId, data.customerId)
          : undefined,
        data.partnerId
          ? eq(paymentEstimates.partnerId, data.partnerId)
          : undefined,
        pattern
          ? or(
              ilike(paymentEstimates.estimateNumber, pattern),
              documentAmountMatch(
                paymentEstimates.total,
                data.search,
                locale,
                2,
              ),
              ilike(paymentEstimates.customerName, pattern),
              ilike(paymentEstimates.customerEmail, pattern),
              ilike(paymentEstimates.title, pattern),
              ilike(sql`${paymentEstimates.id}::text`, pattern),
            )
          : undefined,
      );
      const [{ value: total, first, last }] = await db
        .select({
          value: count(),
          first: min(paymentEstimates.createdAt),
          last: max(paymentEstimates.createdAt),
        })
        .from(paymentEstimates)
        .where(where);
      const pagination = documentPage(total, data.page, pageSize);
      const offset = (pagination.currentPage - 1) * pageSize;

      const rows = await db
        .select()
        .from(paymentEstimates)
        .where(where)
        .orderBy(desc(paymentEstimates.createdAt), paymentEstimates.id)
        .limit(pageSize)
        .offset(offset);

      // Get line counts for all estimates in this batch
      const estimateIds = rows.map((r) => r.id);
      const lineCounts =
        estimateIds.length > 0
          ? await db
              .select({
                estimateId: paymentEstimateLines.estimateId,
                cnt: count(),
              })
              .from(paymentEstimateLines)
              .where(inArray(paymentEstimateLines.estimateId, estimateIds))
              .groupBy(paymentEstimateLines.estimateId)
          : [];

      const activeOrders =
        estimateIds.length > 0
          ? await db
              .select({
                id: salesOrders.id,
                estimateId: salesOrders.estimateId,
              })
              .from(salesOrders)
              .where(
                and(
                  inArray(salesOrders.estimateId, estimateIds),
                  inArray(salesOrders.companyId, [...companyNames.keys()]),
                  ne(salesOrders.status, SalesOrderStatus.CANCELLED),
                ),
              )
          : [];
      const orderIdsByEstimate = new Map(
        activeOrders.map(({ id, estimateId }) => [estimateId, id]),
      );

      // Current contact name wins over the name typed on the quote.
      const partnerIds = [
        ...new Set(
          rows.flatMap((row) => (row.partnerId ? [row.partnerId] : [])),
        ),
      ];
      const partnerNames = new Map(
        partnerIds.length > 0
          ? (
              await db
                .select({ id: contactPartners.id, name: contactPartners.name })
                .from(contactPartners)
                .where(
                  and(
                    inArray(contactPartners.id, partnerIds),
                    inArray(contactPartners.companyId, [
                      ...companyNames.keys(),
                    ]),
                  ),
                )
            ).map((row) => [row.id, row.name])
          : [],
      );

      const lineCountMap = new Map(
        lineCounts.map((lc) => [lc.estimateId, lc.cnt]),
      );

      logger.debug("Estimates listed", {
        companyId: data.companyId,
        total,
        page: pagination.currentPage,
      });

      const selectedCompanyId =
        data.companyId ??
        (selectedCompanies.length === 1 ? selectedCompanies[0]?.id : undefined);
      return success({
        total,
        ...pagination,
        estimateWindow:
          first && last
            ? { from: utcDay(first), to: nextBucket(utcDay(last), "day") }
            : undefined,
        hasFilters,
        selectedCompanyId: selectedCompanyId ?? null,
        selectedCompanyName: selectedCompanyId
          ? (companyNames.get(selectedCompanyId) ?? null)
          : null,
        estimates: rows.map((e) => ({
          id: e.id,
          companyId: e.companyId,
          companyName: companyNames.get(e.companyId) ?? null,
          estimateNumber: e.estimateNumber,
          status: e.status,
          customerId: e.customerId ?? null,
          partnerId: e.partnerId ?? null,
          customerName:
            (e.partnerId ? partnerNames.get(e.partnerId) : undefined) ??
            e.customerName ??
            null,
          currency: e.currency,
          total: e.total,
          validUntil: e.validUntil ?? null,
          orderId: orderIdsByEstimate.get(e.id) ?? null,
          canConvert:
            !e.invoiceId &&
            !orderIdsByEstimate.has(e.id) &&
            (e.status === EstimateStatus.SENT ||
              e.status === EstimateStatus.ACCEPTED),
          lineCount: lineCountMap.get(e.id) ?? 0,
          createdAt: e.createdAt,
          updatedAt: e.updatedAt,
        })),
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to list estimates", { error: parsed.message });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
