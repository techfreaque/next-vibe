import "server-only";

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

import { purchaseRequisitionLines, purchaseRequisitions } from "../../db";
import { RequisitionStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { centsToDecimal, lineAmountCents } from "../../scoring";
import {
  isCompanyVendor,
  lockCompany,
  nextRequisitionNumber,
  sourcingCompany,
  validProducts,
} from "../../server";
import type {
  RequisitionCreateRequest,
  RequisitionCreateResponse,
} from "./definition";

export class RequisitionCreateRepository {
  static async create(
    data: RequisitionCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RequisitionCreateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await sourcingCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      if (data.lines.length === 0) {
        return fail({
          message: t("errors.noLines"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const currency = data.currency ?? company.data.currency;
      const estimatedCents = data.lines.reduce(
        (sum, line) =>
          sum + lineAmountCents(line.quantity, line.estimatedUnitPrice ?? 0),
        BigInt(0),
      );

      return await db.transaction(async (tx) => {
        await lockCompany(tx, data.companyId);
        if (
          data.suggestedVendorId &&
          !(await isCompanyVendor(
            tx,
            data.companyId,
            userId,
            data.suggestedVendorId,
          ))
        ) {
          return fail({
            message: t("errors.vendorInvalid"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const productIds = data.lines
          .map((line) => line.productId)
          .filter((id): id is string => id !== undefined);
        if (!(await validProducts(tx, data.companyId, userId, productIds))) {
          return fail({
            message: t("errors.productInvalid"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const requisitionNumber = await nextRequisitionNumber(
          tx,
          data.companyId,
        );
        const [created] = await tx
          .insert(purchaseRequisitions)
          .values({
            companyId: data.companyId,
            requisitionNumber,
            title: data.title,
            justification: data.justification?.trim() || null,
            requestedByUserId: userId,
            neededBy: data.neededBy ?? null,
            suggestedVendorId: data.suggestedVendorId ?? null,
            currency,
            estimatedTotal: centsToDecimal(estimatedCents),
            status: RequisitionStatus.SUBMITTED,
          })
          .returning({ id: purchaseRequisitions.id });
        if (!created) {
          tx.rollback();
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        await tx.insert(purchaseRequisitionLines).values(
          data.lines.map((line, index) => ({
            requisitionId: created.id,
            productId: line.productId ?? null,
            description: line.description,
            quantity: String(line.quantity),
            unit: line.unit?.trim() || null,
            estimatedUnitPrice:
              line.estimatedUnitPrice === undefined
                ? null
                : String(line.estimatedUnitPrice),
            sortOrder: index,
          })),
        );
        logger.info("Purchase requisition submitted", {
          requisitionId: created.id,
          requisitionNumber,
        });
        return success({
          requisitionId: created.id,
          requisitionNumber,
          statusOut: RequisitionStatus.SUBMITTED,
          estimatedTotal: centsToDecimal(estimatedCents),
          currencyOut: currency,
        });
      });
    } catch (error) {
      logger.error(
        "Failed to submit a purchase requisition",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
