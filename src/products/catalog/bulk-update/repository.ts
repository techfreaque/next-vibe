/**
 * Catalog Product Bulk Update Repository
 * Runs the normal product update once per selected product, so every
 * product gets its own ownership and company permission check.
 */

import "server-only";

import { runBulkEdit } from "next-vibe/core/definition/custom-columns";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CatalogUpdateRepository } from "../[productId]/update/repository";
import type {
  ProductBulkUpdateRequestOutput,
  ProductBulkUpdateResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class ProductBulkUpdateRepository {
  static async bulkUpdate(
    userId: string,
    data: ProductBulkUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProductBulkUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const { ids, ...change } = data;
      const fields = Object.fromEntries(
        Object.entries(change).filter(([, value]) => value !== undefined),
      );
      if (Object.keys(fields).length === 0) {
        return fail({
          message: t("errors.noChange"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const results = await runBulkEdit(ids, async (id) => {
        const updated = await CatalogUpdateRepository.updateProduct(
          id,
          userId,
          { fields: change },
          logger,
          locale,
        );
        return updated.success
          ? { success: true }
          : { success: false, message: updated.message };
      });
      const updated = results.filter((result) => result.ok).length;
      logger.info("Products bulk updated", {
        fields: Object.keys(fields).join(","),
        updated,
        failed: results.length - updated,
      });
      return success({ updated, failed: results.length - updated, results });
    } catch (error) {
      logger.error("Failed to bulk update products", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
