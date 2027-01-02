/**
 * Purchase Order List Repository
 * Lists purchase orders for a company (or all user's companies) with optional status filter
 */

import "server-only";

import {
  and,
  count,
  desc,
  eq,
  exists,
  gte,
  ilike,
  inArray,
  lt,
  notInArray,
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
  countFigure,
  coveredDays,
  currencyTable,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatQuantity } from "next-vibe/unified-ui/_shared/format-money";
import { nextBucket, utcDay } from "next-vibe/unified-ui/analytics/window";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { documentSearchPattern } from "@/finance/document-list";

import { purchaseOrderLines, purchaseOrders } from "../../db";
import {
  PURCHASE_ORDER_AWAITING_DELIVERY_STATUSES,
  PURCHASE_ORDER_BILLABLE_STATUSES,
  PurchaseOrderStatus,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  outstandingOrderItems,
  outstandingOrderValue,
} from "../delivery-value";
import { isPurchaseDeliveryOverdue } from "../status";
import type {
  OrderListRequestOutput,
  OrderListResponseOutput,
} from "./definition";
import { purchaseOrderDashboard } from "./layout";

export class OrderListRepository {
  static async openDashboard(
    data: OrderListRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<OrderListResponseOutput>> {
    const report = await this.listOrders(user.id, data, logger, locale);
    if (!report.success) {
      return report;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const orders = report.data.result ?? [];
    const {
      eligibleStatuses,
      readyToBill,
      outstanding,
      overdue,
      status,
      vendorId,
      search,
      figures,
      range,
    } = data;
    if (figures?.length) {
      const ready = orders.filter((order) => order.readyToBill);
      const late = orders.filter(
        ({ status: orderStatus, expectedDeliveryDate }) =>
          (orderStatus === PurchaseOrderStatus.CONFIRMED ||
            orderStatus === PurchaseOrderStatus.PARTIALLY_RECEIVED) &&
          isPurchaseDeliveryOverdue(expectedDeliveryDate, orderStatus),
      );
      const attention = [...new Set([...ready, ...late])];
      const single = attention.length === 1 ? attention[0] : undefined;
      const label =
        single &&
        t("orderList.get.widget.openAttentionOrder", {
          reference: single.poNumber,
        });
      const extras = { range, better: "lower" as const };
      return success({
        ...report.data,
        ordersNeedingAttention: wantsFigure(figures, "ordersNeedingAttention")
          ? countFigure(attention.length, {
              ...extras,
              note: label,
              link: single
                ? {
                    tool: "purchasing_order_poId_get_GET",
                    urlPathParams: { poId: single.id },
                    label,
                  }
                : undefined,
            })
          : undefined,
        ordersReadyToBill: wantsFigure(figures, "ordersReadyToBill")
          ? countFigure(ready.length, extras)
          : undefined,
        overdueOrders: wantsFigure(figures, "overdueOrders")
          ? countFigure(late.length, extras)
          : undefined,
        orderTotalsByCurrency: wantsFigure(figures, "orderTotalsByCurrency")
          ? {
              ...currencyTable(report.data.totals ?? [], {
                currency: t("orderList.get.response.currency"),
                value: t("orderList.get.response.total"),
              }),
              range: range && coveredDays(range),
            }
          : undefined,
      });
    }
    const first = orders.at(-1)?.createdAt;
    const last = orders[0]?.createdAt;
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: purchaseOrderDashboard,
      title: t("orderList.get.title"),
      companyId: report.data.selectedCompanyId ?? null,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        report.data.selectedCompanyId,
        logger,
        locale,
      ),
      defaultRange:
        first && last
          ? { from: utcDay(first), to: nextBucket(utcDay(last), "day") }
          : undefined,
      sourceParams: {
        ...(eligibleStatuses ? { eligibleStatuses } : {}),
        ...(readyToBill ? { readyToBill } : {}),
        ...(outstanding ? { outstanding } : {}),
        ...(overdue ? { overdue } : {}),
        ...(status ? { status } : {}),
        ...(vendorId ? { vendorId } : {}),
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
    data: OrderListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<OrderListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      let companyIds: string[];

      if (data.companyId) {
        // Single company — verify membership
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          data.companyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!authResult.success) {
          return fail({
            message: t("orderList.get.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        companyIds = [data.companyId];
      } else {
        // All companies the user is a member of
        const memberRows = await db
          .select({ companyId: companyMembers.companyId })
          .from(companyMembers)
          .innerJoin(companies, eq(companies.id, companyMembers.companyId))
          .where(
            and(
              eq(companyMembers.userId, userId),
              activeCompanyOperationsMembership(),
              // Deactivated companies stay out of "all my companies" lists.
              eq(companies.isActive, true),
            ),
          );

        companyIds = memberRows.map((r) => r.companyId);
        if (companyIds.length === 0) {
          return success({
            selectedCompanyId: null,
            totals: [],
            statusCounts: {},
            result: [],
          });
        }
      }

      const conditions = [inArray(purchaseOrders.companyId, companyIds)];
      if (data.range) {
        conditions.push(
          gte(purchaseOrders.createdAt, data.range.from),
          lt(purchaseOrders.createdAt, data.range.to),
        );
      }
      if (data.eligibleStatuses) {
        conditions.push(inArray(purchaseOrders.status, data.eligibleStatuses));
      }
      if (data.outstanding) {
        conditions.push(
          inArray(
            purchaseOrders.status,
            PURCHASE_ORDER_AWAITING_DELIVERY_STATUSES,
          ),
        );
      }
      const unbilledReceipt = db
        .select({ id: purchaseOrderLines.id })
        .from(purchaseOrderLines)
        .where(
          and(
            eq(purchaseOrderLines.poId, purchaseOrders.id),
            sql`least(${purchaseOrderLines.quantityReceived}, ${purchaseOrderLines.quantity}) > ${purchaseOrderLines.quantityBilled}`,
          ),
        );
      const readyToBill = sql<boolean>`
        ${inArray(purchaseOrders.status, PURCHASE_ORDER_BILLABLE_STATUSES)}
        and ${exists(unbilledReceipt)}
      `;
      if (data.readyToBill) {
        conditions.push(readyToBill);
      }
      if (data.vendorId) {
        conditions.push(eq(purchaseOrders.vendorId, data.vendorId));
      }
      if (data.overdue) {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        conditions.push(
          lt(purchaseOrders.expectedDeliveryDate, today),
          notInArray(purchaseOrders.status, [
            PurchaseOrderStatus.RECEIVED,
            PurchaseOrderStatus.BILLED,
            PurchaseOrderStatus.CANCELLED,
          ]),
        );
      }
      const search = data.search?.trim();
      if (search) {
        const pattern = documentSearchPattern(search);
        const match = or(
          ilike(purchaseOrders.poNumber, pattern),
          ilike(contactPartners.name, pattern),
          exists(
            db
              .select({ id: purchaseOrderLines.id })
              .from(purchaseOrderLines)
              .where(
                and(
                  eq(purchaseOrderLines.poId, purchaseOrders.id),
                  ilike(purchaseOrderLines.description, pattern),
                ),
              ),
          ),
        );
        if (match) {
          conditions.push(match);
        }
      }

      // Kanban columns count every status under the other filters.
      const countRows = await db
        .select({ status: purchaseOrders.status, count: count() })
        .from(purchaseOrders)
        .leftJoin(
          contactPartners,
          eq(purchaseOrders.vendorId, contactPartners.id),
        )
        .where(and(...conditions))
        .groupBy(purchaseOrders.status);
      if (data.status) {
        conditions.push(eq(purchaseOrders.status, data.status));
      }

      const rows = await db
        .select({
          id: purchaseOrders.id,
          poNumber: purchaseOrders.poNumber,
          vendorId: purchaseOrders.vendorId,
          vendorName: contactPartners.name,
          status: purchaseOrders.status,
          readyToBill,
          currency: purchaseOrders.currency,
          total: purchaseOrders.total,
          outstandingValue: outstandingOrderValue,
          outstandingItems: outstandingOrderItems,
          expectedDeliveryDate: purchaseOrders.expectedDeliveryDate,
          createdAt: purchaseOrders.createdAt,
        })
        .from(purchaseOrders)
        .leftJoin(
          contactPartners,
          eq(purchaseOrders.vendorId, contactPartners.id),
        )
        .where(and(...conditions))
        .orderBy(desc(purchaseOrders.createdAt));

      // Cancelled orders commit no money: they stay out of the totals unless
      // the user filters on that status.
      const totals = new Map<string, number>();
      for (const row of rows) {
        if (
          row.status === PurchaseOrderStatus.CANCELLED &&
          data.status !== PurchaseOrderStatus.CANCELLED
        ) {
          continue;
        }
        // Whole ten-thousandths, like the numeric(14, 4) column.
        totals.set(
          row.currency,
          (totals.get(row.currency) ?? 0) + Math.round(row.total * 10_000),
        );
      }

      return success({
        selectedCompanyId: data.companyId ?? null,
        statusCounts: Object.fromEntries(
          countRows.map((row) => [row.status, row.count]),
        ),
        totals: [...totals]
          .toSorted(([a], [b]) => a.localeCompare(b))
          .map(([currency, amount]) => ({
            currency,
            amount: (amount / 10_000).toFixed(4),
          })),
        result: rows.map((row) => {
          const pending = PURCHASE_ORDER_AWAITING_DELIVERY_STATUSES.some(
            (status) => status === row.status,
          );
          const items = row.outstandingItems
            .slice(0, 2)
            .map(
              ({ description, quantity }) =>
                `${formatQuantity(quantity, locale)} × ${description}`,
            );
          if (row.outstandingItems.length > 2) {
            items.push(t("deliveryProgress.moreItems"));
          }
          return {
            id: row.id,
            poNumber: row.poNumber,
            vendorId: row.vendorId,
            vendorName: row.vendorName ?? "",
            status: row.status,
            readyToBill: row.readyToBill,
            currency: row.currency,
            total: row.total,
            outstandingValue: pending ? row.outstandingValue : undefined,
            outstandingItems:
              pending && items.length > 0 ? items.join(" · ") : undefined,
            expectedDeliveryDate: row.expectedDeliveryDate,
            createdAt: row.createdAt,
          };
        }),
      });
    } catch (error) {
      logger.error("Failed to list purchase orders", parseError(error));
      return fail({
        message: t("orderList.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
