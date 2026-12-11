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

import { scopedTranslation } from "../../i18n";
import {
  isCompanyVendor,
  lockCompany,
  sourcingCompany,
  validProducts,
} from "../../server";
import { insertRfq } from "../server";
import type { RfqCreateRequest, RfqCreateResponse } from "./definition";

export class RfqCreateRepository {
  static async create(
    data: RfqCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RfqCreateResponse>> {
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
      const vendorIds = [...new Set(data.vendorIds ?? [])];
      return await db.transaction(async (tx) => {
        await lockCompany(tx, data.companyId);
        for (const vendorId of vendorIds) {
          if (!(await isCompanyVendor(tx, data.companyId, userId, vendorId))) {
            return fail({
              message: t("errors.vendorInvalid"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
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
        const rfq = await insertRfq(tx, {
          companyId: data.companyId,
          title: data.title,
          currency: data.currency ?? company.data.currency,
          responseDue: data.responseDue ?? null,
          notes: data.notes?.trim() || null,
          requisitionId: null,
          userId,
          lines: data.lines.map((line) => ({
            productId: line.productId ?? null,
            description: line.description,
            quantity: String(line.quantity),
            unit: line.unit?.trim() || null,
          })),
          vendorIds,
        });
        if (!rfq) {
          tx.rollback();
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        logger.info("Request for quotation created", {
          rfqId: rfq.id,
          rfqNumber: rfq.rfqNumber,
        });
        return success({
          rfqId: rfq.id,
          rfqNumber: rfq.rfqNumber,
          invited: vendorIds.length,
        });
      });
    } catch (error) {
      logger.error(
        "Failed to create a request for quotation",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
