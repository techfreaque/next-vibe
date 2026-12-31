/**
 * POS Order List Repository
 * Lists orders for a session with optional status filter and pagination
 */

import "server-only";

import {
  and,
  count,
  desc,
  eq,
  ilike,
  inArray,
  ne,
  sql,
  sum,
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
  collectionSummaryPeriod,
  collectionSummaryResult,
  openCollectionSummary,
} from "next-vibe/dataflow/dashboard/collection-summary";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { inWindowSql } from "next-vibe/unified-ui/analytics/window-sql";
import { collectionAmounts } from "next-vibe/unified-ui/templates/collection/model";

import {
  activeCompanyOperationsMembership,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import {
  posOrderItems,
  posOrders,
  posRefunds,
  posSessions,
  posTerminals,
} from "../../db";
import { PosOrderStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { orderTotalsByCurrency } from "../shared/display-totals";
import { POS_ORDER_LIST_ALIAS } from "./constants";
import type {
  PosOrderListRequestOutput,
  PosOrderListResponseOutput,
} from "./definition";
import summaryDefinition from "./definition";

export class PosOrderListRepository {
  static async openDashboard(
    data: PosOrderListRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PosOrderListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const actor = { user, locale };
    const range = collectionSummaryPeriod(data);
    const input = {
      status: data.input?.status ?? data.summaryStatus,
      sessionId: data.input?.sessionId ?? data.summarySessionId,
    };

    return await openCollectionSummary({
      read: () =>
        this.listOrders({ ...data, input, range }, user.id, logger, locale),
      responseSchema: summaryDefinition.GET.responseSchema,
      request: data,
      alias: POS_ORDER_LIST_ALIAS,
      title: t("orderList.get.title"),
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
        ...(input.sessionId ? { summarySessionId: input.sessionId } : {}),
        ...(input.status ? { summaryStatus: input.status } : {}),
        ...(data.receiptNumber ? { receiptNumber: data.receiptNumber } : {}),
        ...(data.completedOn ? { completedOn: data.completedOn } : {}),
        ...(data.page ? { page: data.page } : {}),
        ...(data.pageSize ? { pageSize: data.pageSize } : {}),
      },
      logger,
      result: ({ count: orderCount, totals, orders }) =>
        collectionSummaryResult({
          locale,
          range,
          currencyPrecision: 4,
          labels: {
            total: t("orderList.get.response.total"),
            page: t("orderList.get.response.total"),
          },
          counts: [
            {
              key: "orders",
              label: t("orderList.get.response.count"),
              value: orderCount,
            },
          ],
          amounts: {
            scope: "mixed",
            cells: {
              total: { scope: "all", sums: totals ?? [] },
              page: {
                scope: "page",
                sums: orderTotalsByCurrency(orders).map(
                  ({ currency, amount }) => ({
                    currency,
                    amount: String(amount),
                  }),
                ),
              },
            },
          },
        }),
    });
  }

  static async listOrders(
    data: PosOrderListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PosOrderListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const sessionId = data.input?.sessionId;
      const conditions = [];

      if (sessionId) {
        // Verify company membership via session -> terminal -> company
        const [owner] = await db
          .select({ companyId: posTerminals.companyId })
          .from(posSessions)
          .innerJoin(posTerminals, eq(posTerminals.id, posSessions.terminalId))
          .where(eq(posSessions.id, sessionId))
          .limit(1);
        if (!owner) {
          return fail({
            message: t("orderList.get.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          owner.companyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
        conditions.push(eq(posOrders.sessionId, sessionId));
        if (data.companyId) {
          conditions.push(eq(posTerminals.companyId, data.companyId));
        }
      } else if (data.companyId) {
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
        conditions.push(eq(posTerminals.companyId, data.companyId));
      } else {
        // Sales history across every company the user belongs to.
        const memberships = await db
          .select({ companyId: companyMembers.companyId })
          .from(companyMembers)
          .where(
            and(
              eq(companyMembers.userId, userId),
              activeCompanyOperationsMembership(),
            ),
          );
        if (memberships.length === 0) {
          return success({
            count: 0,
            selectedCompanyId: null,
            totals: [],
            statusCounts: {},
            orders: [],
          });
        }
        conditions.push(
          inArray(
            posTerminals.companyId,
            memberships.map((membership) => membership.companyId),
          ),
        );
      }

      const receiptNumber = data.receiptNumber?.replace(/^#/u, "").trim();
      if (receiptNumber) {
        const pattern = receiptNumber.replaceAll(
          /[\\%_]/gu,
          (char) => `\\${char}`,
        );
        conditions.push(ilike(posOrders.orderNumber, pattern));
      }
      if (data.completedOn) {
        const from = new Date(`${data.completedOn}T00:00:00.000Z`);
        conditions.push(
          eq(posOrders.status, PosOrderStatus.COMPLETED),
          inWindowSql(posOrders.updatedAt, {
            from,
            to: new Date(from.getTime() + 86_400_000),
          }),
        );
      }

      if (data.range) {
        conditions.push(inWindowSql(posOrders.createdAt, data.range));
      }

      // Status counts ignore the status filter, so every group keeps its count.
      const statusRows = await db
        .select({ status: posOrders.status, value: count() })
        .from(posOrders)
        .innerJoin(posSessions, eq(posSessions.id, posOrders.sessionId))
        .innerJoin(posTerminals, eq(posTerminals.id, posSessions.terminalId))
        .where(and(...conditions))
        .groupBy(posOrders.status);
      const statusCounts: Record<string, number> = {};
      for (const row of statusRows) {
        statusCounts[row.status] = row.value;
      }

      const status = data.input?.status;
      if (status) {
        conditions.push(eq(posOrders.status, status));
      }
      const where = and(...conditions);

      // Voided sales stay out of the totals unless that status is picked.
      const totalRows = await db
        .select({ currency: posOrders.currency, amount: sum(posOrders.total) })
        .from(posOrders)
        .innerJoin(posSessions, eq(posSessions.id, posOrders.sessionId))
        .innerJoin(posTerminals, eq(posTerminals.id, posSessions.terminalId))
        .where(
          status
            ? where
            : and(where, ne(posOrders.status, PosOrderStatus.VOIDED)),
        )
        .groupBy(posOrders.currency);

      const [{ value: total }] = await db
        .select({ value: count() })
        .from(posOrders)
        .innerJoin(posSessions, eq(posSessions.id, posOrders.sessionId))
        .innerJoin(posTerminals, eq(posTerminals.id, posSessions.terminalId))
        .where(where);

      const page = data.page ?? 1;
      const pageSize = data.pageSize ?? 20;
      const offset = (page - 1) * pageSize;

      const rows = await db
        .select({
          id: posOrders.id,
          orderNumber: posOrders.orderNumber,
          sessionId: posOrders.sessionId,
          status: posOrders.status,
          currency: posOrders.currency,
          total: posOrders.total,
          createdAt: posOrders.createdAt,
          updatedAt: posOrders.updatedAt,
          terminalName: posTerminals.name,
          products: sql<string[]>`array(
            select ${posOrderItems.description} from ${posOrderItems}
            where ${posOrderItems.orderId} = ${posOrders.id}
            order by ${posOrderItems.createdAt}, ${posOrderItems.id} limit 3
          )`,
          refundedTotal: sql`(select sum(${posRefunds.total}) from ${posRefunds}
            where ${posRefunds.orderId} = ${posOrders.id})`.mapWith(Number),
        })
        .from(posOrders)
        .innerJoin(posSessions, eq(posSessions.id, posOrders.sessionId))
        .innerJoin(posTerminals, eq(posTerminals.id, posSessions.terminalId))
        .where(where)
        .orderBy(
          desc(data.completedOn ? posOrders.updatedAt : posOrders.createdAt),
          desc(posOrders.id),
        )
        .limit(pageSize)
        .offset(offset);

      return success({
        count: total ?? 0,
        selectedCompanyId: data.companyId ?? null,
        totals: collectionAmounts(
          totalRows.flatMap(({ currency, amount }) =>
            amount === null ? [] : [{ currency, amount }],
          ),
        ),
        statusCounts,
        orders: rows.map(({ updatedAt, products, refundedTotal, ...row }) => ({
          ...row,
          products: products.length
            ? products.slice(0, 2).join(" · ") +
              (products.length > 2 ? " …" : "")
            : undefined,
          refundedTotal: refundedTotal || undefined,
          completedAt:
            row.status === PosOrderStatus.COMPLETED ? updatedAt : undefined,
        })),
      });
    } catch (error) {
      logger.error("Error listing POS orders", parseError(error));
      return fail({
        message: t("orderList.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
