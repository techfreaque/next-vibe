/**
 * Sales Order Create Repository
 * Creates a draft order with an SO-YYYY-NNNN number and server-side totals.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { withTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { resolveDocumentCustomer } from "@/contacts/partner/shared/document-customer";

import { scopedTranslation } from "../../i18n";
import { resolveOrderLineUnitPrice } from "../../pricelist/shared/pricing";
import {
  insertSalesOrder,
  isSalesCurrency,
  validSalesReferences,
} from "../shared/orders";
import type {
  SalesOrderCreateRequestOutput,
  SalesOrderCreateResponseOutput,
} from "./definition";

export class SalesOrderCreateRepository {
  static async createOrder(
    userId: string,
    data: SalesOrderCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      let rolledBack: ResponseType<SalesOrderCreateResponseOutput> | null =
        null;
      return await withTransaction<
        ResponseType<SalesOrderCreateResponseOutput>
      >(
        logger,
        async (tx) => {
          const [company] = await tx
            .select({ currency: companies.currency })
            .from(companies)
            .where(
              and(
                eq(companies.id, data.companyId),
                eq(companies.isActive, true),
              ),
            )
            .for("update");
          // A picked platform account resolves to its linked contact record,
          // and ordering makes a contact a customer.
          const partnerId = (
            await resolveDocumentCustomer(tx, data.partnerId, data.companyId)
          )?.id;
          if (
            !company ||
            !partnerId ||
            !(await validSalesReferences(tx, data.companyId, userId, {
              partnerId,
              deliveryPartnerId: data.deliveryPartnerId,
              warehouseId: data.warehouseId,
              projectId: data.projectId,
              productIds: data.lines.map((line) => line.productId),
            }))
          ) {
            return fail({
              message: t("errors.invalidReference"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          const currency = data.currency ?? company.currency ?? "EUR";
          if (!isSalesCurrency(currency)) {
            return fail({
              message: t("errors.invalidCurrency"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const lines = [];
          for (const line of data.lines) {
            const unitPrice = await resolveOrderLineUnitPrice(tx, {
              companyId: data.companyId,
              userId,
              partnerId,
              productId: line.productId,
              quantity: line.quantity,
              currency,
              unitPrice: line.unitPrice,
            });
            if (unitPrice === undefined) {
              return fail({
                message: t("errors.invalidLine"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            lines.push({ ...line, unitPrice });
          }
          const order = await insertSalesOrder(tx, {
            companyId: data.companyId,
            partnerId,
            deliveryPartnerId: data.deliveryPartnerId ?? null,
            warehouseId: data.warehouseId ?? null,
            currency,
            commitmentDate: data.commitmentDate ?? null,
            customerReference: data.customerReference || null,
            paymentTermsDays: data.paymentTermsDays ?? null,
            notes: data.notes || null,
            estimateId: null,
            projectId: data.projectId ?? null,
            createdByUserId: userId,
            confirmed: false,
            lines,
          });
          if (!order) {
            rolledBack = fail({
              message: t("errors.invalidLine"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
            return tx.rollback();
          }
          logger.info("Sales order created", {
            orderId: order.id,
            orderNumber: order.orderNumber,
          });
          return success({
            order: {
              id: order.id,
              orderNumber: order.orderNumber,
              status: order.status,
              invoiceStatus: order.invoiceStatus,
              currency: order.currency,
              subtotal: order.subtotal,
              taxAmount: order.taxAmount,
              total: order.total,
              createdAt: order.createdAt,
            },
          });
        },
        () =>
          rolledBack ??
          fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          }),
      );
    } catch (error) {
      logger.error("Failed to create sales order", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
