/**
 * Inventory Stock Adjust Repository
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { scopedTranslation } from "../../i18n";
import { recordValuedStockMovement } from "../manual-movement";
import { getWarehouseCompanyId } from "../shared-helpers";
import type { StockValuation } from "../valuation-enum";
import type { InventoryStockAdjustRequestOutput } from "./definition";

export class InventoryStockAdjustRepository {
  static async adjustStock(
    data: InventoryStockAdjustRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<
    ResponseType<{
      result: {
        movementId: string;
        warehouseId: string;
        productId: string;
        quantityOnHand: number;
        quantityAvailable: number;
        valuation: StockValuation;
      };
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const companyId = await getWarehouseCompanyId(data.warehouseId);
      if (!companyId) {
        return fail({
          message: t("stockAdjust.post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const result = await recordValuedStockMovement({
        companyId,
        warehouseId: data.warehouseId,
        productId: data.productId,
        type: "ADJUSTMENT",
        quantity: data.quantity,
        unitCost: data.unitCost,
        notes: data.reason,
        counterAccountId: data.counterAccountId,
        description: `Stock adjustment${data.reason ? `: ${data.reason}` : ""}`,
        userId,
        logger,
        locale,
        insufficientStockError: t("stockAdjust.post.errors.conflict.title"),
        serverError: t("stockAdjust.post.errors.server.title"),
      });

      if (!result.success) {
        return result;
      }

      return {
        success: true,
        data: {
          result: {
            movementId: result.data.movementId,
            warehouseId: data.warehouseId,
            productId: data.productId,
            quantityOnHand: result.data.quantityOnHand,
            quantityAvailable: result.data.quantityAvailable,
            valuation: result.data.valuation,
          },
        },
      };
    } catch (error) {
      logger.error("Error adjusting stock", parseError(error));
      return fail({
        message: t("stockAdjust.post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
