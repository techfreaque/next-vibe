/**
 * Inventory Stock Receive Repository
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
import type { InventoryStockReceiveRequestOutput } from "./definition";

export class InventoryStockReceiveRepository {
  static async receiveStock(
    data: InventoryStockReceiveRequestOutput,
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
        unitCost: number | null;
        valuation: StockValuation;
      };
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const companyId = await getWarehouseCompanyId(data.warehouseId);
      if (!companyId) {
        return fail({
          message: t("stockReceive.post.errors.notFound.title"),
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
        type: "RECEIPT",
        quantity: data.quantity,
        unitCost: data.unitCost,
        reference: data.reference,
        counterAccountId: data.counterAccountId,
        description: `Stock receipt${data.reference ? ` ${data.reference}` : ""}`,
        userId,
        logger,
        locale,
        insufficientStockError: t("stockReceive.post.errors.conflict.title"),
        serverError: t("stockReceive.post.errors.server.title"),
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
            unitCost: result.data.unitCost,
            valuation: result.data.valuation,
          },
        },
      };
    } catch (error) {
      logger.error("Error receiving stock", parseError(error));
      return fail({
        message: t("stockReceive.post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
