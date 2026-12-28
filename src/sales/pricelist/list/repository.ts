/**
 * Pricelist List Repository
 * Active pricelists of one company: defaults first, then by name.
 */

import "server-only";

import { and, asc, count, desc, eq } from "drizzle-orm";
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

import { salesPricelistItems, salesPricelists } from "../../db";
import { scopedTranslation } from "../i18n";
import {
  canWritePricelists,
  pricelistSummary,
  resolvePricelistCompany,
} from "../shared/access";
import type {
  PricelistListRequestOutput,
  PricelistListResponseOutput,
} from "./definition";

export class PricelistListRepository {
  static async listPricelists(
    userId: string,
    data: PricelistListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PricelistListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolvePricelistCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return success({
          selectedCompanyId: null,
          canWrite: false,
          pricelists: [],
        });
      }
      const { companyId, role } = access.data;
      const rows = await db
        .select()
        .from(salesPricelists)
        .where(
          and(
            eq(salesPricelists.companyId, companyId),
            eq(salesPricelists.isActive, true),
          ),
        )
        .orderBy(desc(salesPricelists.isDefault), asc(salesPricelists.name));
      const counts = await db
        .select({
          pricelistId: salesPricelistItems.pricelistId,
          value: count(),
        })
        .from(salesPricelistItems)
        .innerJoin(
          salesPricelists,
          eq(salesPricelists.id, salesPricelistItems.pricelistId),
        )
        .where(eq(salesPricelists.companyId, companyId))
        .groupBy(salesPricelistItems.pricelistId);
      const byList = new Map(counts.map((row) => [row.pricelistId, row.value]));
      return success({
        selectedCompanyId: companyId,
        canWrite: canWritePricelists(role),
        pricelists: rows.map((row) => ({
          ...pricelistSummary(row),
          itemCount: byList.get(row.id) ?? 0,
        })),
      });
    } catch (error) {
      logger.error("Failed to list pricelists", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
