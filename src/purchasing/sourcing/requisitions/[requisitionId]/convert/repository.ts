import "server-only";

import { eq } from "drizzle-orm";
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
import { vendorPriceForLine } from "@/purchasing/vendor-price/line-price";

import { purchaseRequisitions } from "../../../db";
import { ConvertTarget, RequisitionStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { insertRfq } from "../../../rfqs/server";
import {
  createDraftOrder,
  dateFromIso,
  isCompanyVendor,
  lockCompany,
  sourcingCompany,
} from "../../../server";
import { findRequisition, loadRequisitionLines } from "../../server";
import type {
  RequisitionConvertRequest,
  RequisitionConvertResponse,
} from "./definition";

export class RequisitionConvertRepository {
  static async convert(
    requisitionId: string,
    data: RequisitionConvertRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RequisitionConvertResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const owner = await findRequisition(db, requisitionId, false);
      if (!owner || (data.companyId && data.companyId !== owner.companyId)) {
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
        const row = await findRequisition(tx, requisitionId, true);
        if (!row || row.status !== RequisitionStatus.APPROVED) {
          return fail({
            message: t("errors.notApproved"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const lines = await loadRequisitionLines(tx, row.id);
        const vendorId = data.vendorId ?? row.suggestedVendorId;

        if (data.target === ConvertTarget.ORDER) {
          if (
            !vendorId ||
            !(await isCompanyVendor(tx, companyId, userId, vendorId))
          ) {
            return fail({
              message: t("errors.vendorRequired"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          // Price per line: the supplier's price list first, else the estimate.
          const orderLines = [];
          for (const line of lines) {
            const listed = line.productId
              ? await vendorPriceForLine(tx, {
                  companyId,
                  vendorId,
                  productId: line.productId,
                  currency: row.currency,
                  quantity: Number(line.quantity),
                })
              : undefined;
            const unitPrice =
              listed ??
              (line.estimatedUnitPrice === null
                ? undefined
                : Number(line.estimatedUnitPrice));
            if (unitPrice === undefined) {
              return fail({
                message: t("errors.priceMissing", { item: line.description }),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            orderLines.push({
              productId: line.productId,
              description: line.description,
              quantity: Number(line.quantity),
              unitPrice,
            });
          }
          const order = await createDraftOrder(tx, {
            companyId,
            vendorId,
            currency: row.currency,
            userId,
            notes: `${row.requisitionNumber}: ${row.title}`,
            expectedDeliveryDate: dateFromIso(row.neededBy),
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
            .update(purchaseRequisitions)
            .set({
              status: RequisitionStatus.ORDERED,
              purchaseOrderId: order.id,
              updatedAt: new Date(),
            })
            .where(eq(purchaseRequisitions.id, row.id));
          logger.info("Requisition converted to a purchase order", {
            requisitionId: row.id,
            poNumber: order.poNumber,
          });
          return success({
            documentId: order.id,
            documentNumber: order.poNumber,
            targetOut: ConvertTarget.ORDER,
          });
        }

        if (
          vendorId &&
          !(await isCompanyVendor(tx, companyId, userId, vendorId))
        ) {
          return fail({
            message: t("errors.vendorInvalid"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const rfq = await insertRfq(tx, {
          companyId,
          title: row.title,
          currency: row.currency,
          responseDue: data.responseDue ?? null,
          notes: row.justification,
          requisitionId: row.id,
          userId,
          lines: lines.map((line) => ({
            productId: line.productId,
            description: line.description,
            quantity: line.quantity,
            unit: line.unit,
          })),
          vendorIds: vendorId ? [vendorId] : [],
        });
        if (!rfq) {
          tx.rollback();
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        await tx
          .update(purchaseRequisitions)
          .set({ status: RequisitionStatus.SOURCING, updatedAt: new Date() })
          .where(eq(purchaseRequisitions.id, row.id));
        logger.info("Requisition converted to a request for quotation", {
          requisitionId: row.id,
          rfqNumber: rfq.rfqNumber,
        });
        return success({
          documentId: rfq.id,
          documentNumber: rfq.rfqNumber,
          targetOut: ConvertTarget.RFQ,
        });
      });
    } catch (error) {
      logger.error(
        "Failed to convert a purchase requisition",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
