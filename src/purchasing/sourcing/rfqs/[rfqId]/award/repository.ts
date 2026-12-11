import "server-only";

import { and, eq } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { purchasingVendorPrices } from "@/purchasing/db";

import { purchaseRequisitions, purchaseRfqs } from "../../../db";
import { RequisitionStatus, RfqStatus, RfqVendorStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { centsToDecimal, lineAmountCents } from "../../../scoring";
import {
  createDraftOrder,
  dateFromIso,
  lockCompany,
  sourcingCompany,
} from "../../../server";
import { findRfq, loadRfqLines, loadRfqVendors } from "../../server";
import type { RfqAwardRequest, RfqAwardResponse } from "./definition";

export class RfqAwardRepository {
  /**
   * Awards the RFQ to one supplier with a complete quote: a draft purchase
   * order at the quoted prices, the RFQ closed and its requisition ordered.
   * Optionally the quoted prices become the supplier's list prices.
   */
  static async award(
    rfqId: string,
    data: RfqAwardRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RfqAwardResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const owner = await findRfq(db, rfqId, false);
      if (!owner) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const company = await sourcingCompany(
        userId,
        owner.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const companyId = owner.companyId;
      return await db.transaction(async (tx) => {
        await lockCompany(tx, companyId);
        const rfq = await findRfq(tx, rfqId, true);
        if (!rfq || rfq.status !== RfqStatus.OPEN) {
          return fail({
            message: t("errors.rfqClosed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const [lines, vendors] = await Promise.all([
          loadRfqLines(tx, rfq.id),
          loadRfqVendors(tx, rfq.id),
        ]);
        const vendor = vendors.find(
          (entry) => entry.vendorId === data.vendorId,
        );
        if (
          !vendor ||
          vendor.status !== RfqVendorStatus.QUOTED ||
          lines.some((line) => !vendor.prices.has(line.id))
        ) {
          return fail({
            message: t("errors.quoteIncomplete"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        let totalCents = BigInt(0);
        const orderLines = lines.map((line) => {
          const price = vendor.prices.get(line.id) ?? "0";
          totalCents += lineAmountCents(line.quantity, price);
          return {
            productId: line.productId,
            description: line.description,
            quantity: Number(line.quantity),
            unitPrice: Number(price),
          };
        });
        const expected =
          vendor.leadTimeDays === null
            ? null
            : new Date(Date.now() + vendor.leadTimeDays * 86_400_000);
        const order = await createDraftOrder(tx, {
          companyId,
          vendorId: vendor.vendorId,
          currency: rfq.currency,
          userId,
          notes: `${rfq.rfqNumber}: ${rfq.title}`,
          expectedDeliveryDate: expected
            ? dateFromIso(expected.toISOString().slice(0, 10))
            : null,
          lines: orderLines,
        });
        if (!order) {
          tx.rollback();
          return fail({
            message: t("errors.amountOutOfRange"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        await tx
          .update(purchaseRfqs)
          .set({
            status: RfqStatus.AWARDED,
            awardedVendorId: vendor.vendorId,
            awardedByUserId: userId,
            awardedAt: new Date(),
            purchaseOrderId: order.id,
            notes: data.note?.trim()
              ? [rfq.notes, data.note.trim()].filter(Boolean).join("\n")
              : rfq.notes,
            updatedAt: new Date(),
          })
          .where(eq(purchaseRfqs.id, rfq.id));
        if (rfq.requisitionId) {
          await tx
            .update(purchaseRequisitions)
            .set({
              status: RequisitionStatus.ORDERED,
              purchaseOrderId: order.id,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(purchaseRequisitions.id, rfq.requisitionId),
                eq(purchaseRequisitions.status, RequisitionStatus.SOURCING),
              ),
            );
        }

        let pricesSaved = 0;
        if (data.savePrices) {
          const validTo = vendor.validUntil
            ? new Date(`${vendor.validUntil}T23:59:59.000Z`)
            : null;
          for (const line of lines) {
            const price = vendor.prices.get(line.id);
            if (!line.productId || price === undefined) {
              continue;
            }
            const [listed] = await tx
              .select({ id: purchasingVendorPrices.id })
              .from(purchasingVendorPrices)
              .where(
                and(
                  eq(purchasingVendorPrices.companyId, companyId),
                  eq(purchasingVendorPrices.vendorId, vendor.vendorId),
                  eq(purchasingVendorPrices.productId, line.productId),
                  eq(purchasingVendorPrices.currency, rfq.currency),
                  eq(purchasingVendorPrices.minQuantity, 1),
                  eq(purchasingVendorPrices.isActive, true),
                ),
              )
              .limit(1);
            const values = {
              price: Number(price),
              leadTimeDays: vendor.leadTimeDays ?? 0,
              validTo,
              updatedAt: new Date(),
            };
            if (listed) {
              await tx
                .update(purchasingVendorPrices)
                .set(values)
                .where(eq(purchasingVendorPrices.id, listed.id));
            } else {
              await tx.insert(purchasingVendorPrices).values({
                companyId,
                vendorId: vendor.vendorId,
                productId: line.productId,
                currency: rfq.currency,
                minQuantity: 1,
                ...values,
              });
            }
            pricesSaved += 1;
          }
        }
        logger.info("Request for quotation awarded", {
          rfqId: rfq.id,
          poNumber: order.poNumber,
          pricesSaved,
        });
        return success({
          vendorName: vendor.vendorName,
          purchaseOrderId: order.id,
          purchaseOrderNumber: order.poNumber,
          total: centsToDecimal(totalCents),
          currencyOut: rfq.currency,
          pricesSaved,
        });
      });
    } catch (error) {
      logger.error(
        "Failed to award a request for quotation",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
