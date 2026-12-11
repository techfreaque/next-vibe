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
import { sourcingCompany } from "../../server";
import {
  findRfq,
  loadRfqHeaders,
  loadRfqLines,
  loadRfqVendors,
} from "../server";
import type { RfqDetailResponse } from "./definition";

export class RfqDetailRepository {
  static async get(
    rfqId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RfqDetailResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const row = await findRfq(db, rfqId, false);
      if (!row) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const company = await sourcingCompany(
        userId,
        row.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const [[header], lines, vendors] = await Promise.all([
        loadRfqHeaders(db, row.companyId, { ids: [row.id] }),
        loadRfqLines(db, row.id),
        loadRfqVendors(db, row.id),
      ]);
      if (!header) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success({
        rfq: {
          ...header,
          companyId: row.companyId,
          notes: row.notes,
          requisitionId: row.requisitionId,
          purchaseOrderId: row.purchaseOrderId,
          awardedVendorId: row.awardedVendorId,
        },
        lines: lines.map((line) => ({
          id: line.id,
          productId: line.productId,
          description: line.description,
          quantity: line.quantity,
          unit: line.unit,
        })),
        vendors: vendors.map((vendor) => ({
          vendorId: vendor.vendorId,
          vendorName: vendor.vendorName,
          status: vendor.status,
          respondedAt: vendor.respondedAt?.toISOString() ?? null,
          validUntil: vendor.validUntil,
          leadTimeDays: vendor.leadTimeDays,
          quoteTotal: vendor.quoteTotal,
          revision: vendor.revision,
          notes: vendor.notes,
          prices: [...vendor.prices.entries()].map(
            ([rfqLineId, unitPrice]) => ({
              rfqLineId,
              unitPrice,
            }),
          ),
        })),
        canBuy: company.data.canBuy,
      });
    } catch (error) {
      logger.error("Failed to load a request for quotation", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
