/**
 * POS Order Get Repository
 * Retrieves a single order with items and payments, verifying company membership
 */

import { eq } from "drizzle-orm";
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
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import {
  posOrderItems,
  posOrders,
  posPayments,
  posSessions,
  posTerminals,
} from "../../../db";
import { PosOrderStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { posSettlementAmounts } from "../../shared/settlement-amounts";
import type { PosOrderGetResponseOutput } from "./definition";

export class PosOrderGetRepository {
  static async getOrder(
    orderId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PosOrderGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [order] = await db
        .select()
        .from(posOrders)
        .where(eq(posOrders.id, orderId))
        .limit(1);

      if (!order) {
        return fail({
          message: t("orderGet.get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Verify company membership via session → terminal → company
      const [session] = await db
        .select({ terminalId: posSessions.terminalId })
        .from(posSessions)
        .where(eq(posSessions.id, order.sessionId))
        .limit(1);

      if (!session) {
        return fail({
          message: t("orderGet.get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const [terminal] = await db
        .select({ companyId: posTerminals.companyId, name: posTerminals.name })
        .from(posTerminals)
        .where(eq(posTerminals.id, session.terminalId))
        .limit(1);

      if (!terminal) {
        return fail({
          message: t("orderGet.get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        terminal.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );

      if (!authResult.success) {
        return authResult;
      }

      const items = await db
        .select()
        .from(posOrderItems)
        .where(eq(posOrderItems.orderId, orderId))
        .orderBy(posOrderItems.sortOrder);

      const payments = await db
        .select()
        .from(posPayments)
        .where(eq(posPayments.orderId, orderId));

      const totals =
        order.status === PosOrderStatus.OPEN && payments.length === 0
          ? posSettlementAmounts(order.total, order.taxAmount)
          : {
              subtotal: order.subtotal,
              taxAmount: order.taxAmount,
              total: order.total,
            };

      return success({
        result: {
          id: order.id,
          companyId: terminal.companyId,
          terminalName: terminal.name,
          orderNumber: order.orderNumber,
          sessionId: order.sessionId,
          customerId: order.customerId ?? null,
          status: order.status,
          currency: order.currency,
          ...totals,
          taxExemptionNotice: order.taxExemptionNotice,
          lineSettlement: order.lineSettlement,
          journalEntryId: order.journalEntryId ?? null,
          createdAt: order.createdAt,
          completedAt:
            order.status === PosOrderStatus.COMPLETED
              ? order.updatedAt
              : undefined,
          items: items.map((item) => ({
            itemId: item.id,
            productId: item.productId ?? null,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            taxRate: item.taxRate,
            taxAmountItem: item.taxAmount,
            lineTotal: item.lineTotal,
          })),
          payments: payments.map((pmt) => ({
            paymentId: pmt.id,
            method: pmt.method,
            amount: pmt.amount,
            change: pmt.change,
            reference: pmt.reference ?? null,
          })),
        },
      });
    } catch (error) {
      logger.error("Error getting POS order", parseError(error));
      return fail({
        message: t("orderGet.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
