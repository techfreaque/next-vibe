/**
 * Pricelist Create Repository
 * A new default pricelist replaces the company's previous default in the
 * same currency.
 */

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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { salesPricelists } from "../../db";
import { isSalesCurrency } from "../../order/shared/orders";
import { scopedTranslation } from "../i18n";
import {
  authorizePricelistCompany,
  clearOtherDefaults,
  pricelistSummary,
} from "../shared/access";
import type {
  PricelistCreateRequestOutput,
  PricelistCreateResponseOutput,
} from "./definition";

export class PricelistCreateRepository {
  static async createPricelist(
    userId: string,
    data: PricelistCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PricelistCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizePricelistCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const row = await db.transaction(async (tx) => {
        // The company lock serialises default changes per company.
        const [company] = await tx
          .select({ currency: companies.currency })
          .from(companies)
          .where(eq(companies.id, data.companyId))
          .for("update");
        const currency = data.currency ?? company?.currency ?? "EUR";
        if (!isSalesCurrency(currency)) {
          return null;
        }
        const [created] = await tx
          .insert(salesPricelists)
          .values({
            companyId: data.companyId,
            name: data.name.trim(),
            currency,
            isDefault: data.isDefault,
          })
          .returning();
        if (created?.isDefault) {
          await clearOtherDefaults(tx, data.companyId, currency, created.id);
        }
        return created ?? null;
      });
      if (!row) {
        return fail({
          message: t("errors.invalidCurrency"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      logger.info("Pricelist created", {
        pricelistId: row.id,
        companyId: row.companyId,
        isDefault: row.isDefault,
      });
      return success({ pricelist: pricelistSummary(row) });
    } catch (error) {
      logger.error("Failed to create pricelist", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
