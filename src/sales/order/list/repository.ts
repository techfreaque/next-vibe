/**
 * Sales Order List Repository
 * Pages one company's orders; without a company it opens the caller's first
 * company by name.
 */

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  lt,
  max,
  min,
  or,
  type SQL,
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
  countFigure,
  coveredDays,
  currencyTable,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { nextBucket, utcDay } from "next-vibe/unified-ui/analytics/window";
import {
  sumResourceColumn,
  toResourceDecimal,
} from "next-vibe/unified-ui/templates/collection/list-totals";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";

import { salesOrders } from "../../db";
import { SalesInvoiceStatus, SalesOrderStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type {
  SalesOrderListRequestOutput,
  SalesOrderListResponseOutput,
} from "./definition";
import { salesOrdersDashboard } from "./layout";

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}

export class SalesOrderListRepository {
  static async openDashboard(
    data: SalesOrderListRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SalesOrderListResponseOutput>> {
    const report = await this.listOrders(user.id, data, logger, locale);
    if (!report.success || !report.data.selectedCompanyId) {
      return report;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const {
      figures,
      range,
      status,
      invoiceStatus,
      partnerId,
      search,
      page,
      pageSize,
    } = data;
    if (figures?.length) {
      const totals = wantsFigure(figures, "visibleOrderValue")
        ? currencyTable(
            sumResourceColumn(
              report.data.orders.map((order) => {
                const amount = toResourceDecimal(order.total);
                return amount === undefined
                  ? undefined
                  : { amount, currency: order.currency };
              }),
            ),
            { currency: t("response.currency"), value: t("response.total") },
          )
        : undefined;
      return success({
        ...report.data,
        matchingOrders: wantsFigure(figures, "matchingOrders")
          ? countFigure(report.data.total, { range })
          : undefined,
        visibleOrderValue: totals && {
          ...totals,
          range: range && coveredDays(range),
          note: `${t("fields.page.label")} ${report.data.currentPage}`,
        },
      });
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: salesOrdersDashboard,
      title: t("orderList.title"),
      companyId: report.data.selectedCompanyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        report.data.selectedCompanyId,
        logger,
        locale,
      ),
      range,
      defaultRange: report.data.orderWindow,
      sourceParams: {
        page,
        pageSize,
        ...(status ? { status } : {}),
        ...(invoiceStatus ? { invoiceStatus } : {}),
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

  static async listOrders(
    userId: string,
    data: SalesOrderListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const pageSize = data.pageSize;
    const empty = {
      selectedCompanyId: null,
      canWrite: false,
      total: 0,
      currentPage: 1,
      pageSizeApplied: pageSize,
      orders: [],
    };
    try {
      let companyId = data.companyId;
      if (!companyId) {
        const [first] = await db
          .select({ companyId: companyMembers.companyId })
          .from(companyMembers)
          .innerJoin(companies, eq(companies.id, companyMembers.companyId))
          .where(
            and(
              eq(companyMembers.userId, userId),
              activeCompanyOperationsMembership(),
              eq(companies.isActive, true),
            ),
          )
          .orderBy(asc(companies.name))
          .limit(1);
        if (!first) {
          return success(empty);
        }
        companyId = first.companyId;
      }
      const access = await CompanyAuthRepository.requireMember(
        userId,
        companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const conditions: (SQL | undefined)[] = [
        eq(salesOrders.companyId, companyId),
        data.range ? gte(salesOrders.orderDate, data.range.from) : undefined,
        data.range ? lt(salesOrders.orderDate, data.range.to) : undefined,
        data.status ? eq(salesOrders.status, data.status) : undefined,
        data.invoiceStatus
          ? eq(salesOrders.invoiceStatus, data.invoiceStatus)
          : undefined,
        data.partnerId ? eq(salesOrders.partnerId, data.partnerId) : undefined,
      ];
      const search = data.search?.trim();
      if (search) {
        const pattern = `%${escapeLike(search)}%`;
        conditions.push(
          or(
            ilike(salesOrders.orderNumber, pattern),
            ilike(salesOrders.customerReference, pattern),
            ilike(contactPartners.name, pattern),
          ),
        );
      }
      const where = and(...conditions);
      const [{ value: total, first, last }] = await db
        .select({
          value: count(),
          first: min(salesOrders.orderDate),
          last: max(salesOrders.orderDate),
        })
        .from(salesOrders)
        .innerJoin(
          contactPartners,
          eq(contactPartners.id, salesOrders.partnerId),
        )
        .where(where);
      const lastPage = Math.max(1, Math.ceil(total / pageSize));
      const currentPage = Math.min(data.page, lastPage);
      const rows = await db
        .select({
          id: salesOrders.id,
          orderNumber: salesOrders.orderNumber,
          partnerId: salesOrders.partnerId,
          partnerName: contactPartners.name,
          customerReference: salesOrders.customerReference,
          orderDate: salesOrders.orderDate,
          commitmentDate: salesOrders.commitmentDate,
          total: salesOrders.total,
          currency: salesOrders.currency,
          status: salesOrders.status,
          invoiceStatus: salesOrders.invoiceStatus,
        })
        .from(salesOrders)
        .innerJoin(
          contactPartners,
          eq(contactPartners.id, salesOrders.partnerId),
        )
        .where(where)
        .orderBy(desc(salesOrders.orderDate), desc(salesOrders.orderNumber))
        .limit(pageSize)
        .offset((currentPage - 1) * pageSize);

      const canWrite = WRITE_ROLES.includes(access.data.role);
      return success({
        selectedCompanyId: companyId,
        canWrite,
        total,
        orderWindow:
          first && last
            ? { from: utcDay(first), to: nextBucket(utcDay(last), "day") }
            : undefined,
        currentPage,
        pageSizeApplied: pageSize,
        orders: rows.map((row) => {
          const draft = row.status === SalesOrderStatus.DRAFT;
          return {
            ...row,
            canConfirm: canWrite && draft,
            canInvoice:
              canWrite &&
              !draft &&
              row.status !== SalesOrderStatus.CANCELLED &&
              row.invoiceStatus === SalesInvoiceStatus.TO_INVOICE,
            canCancel:
              canWrite && (draft || row.status === SalesOrderStatus.CONFIRMED),
          };
        }),
      });
    } catch (error) {
      logger.error("Failed to list sales orders", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
