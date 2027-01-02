/**
 * Catalog Product List Repository
 * Fetches catalog products with optional filters and pagination
 */

import { and, asc, count, eq, ilike, isNull, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CustomFieldEntity } from "@/companies/custom-fields/enum";
import {
  customColumnsForList,
  customFieldFilterCondition,
} from "@/companies/custom-fields/repository";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { documentAmountMatch } from "@/finance/document-list";
import { categoryNameInScope } from "@/products/category/shared/scope";

import { catalogProducts } from "../../db";
import { groupPriceAfterChange } from "../bulk-update/price-adjustment";
import type {
  CatalogListGetRequestOutput,
  CatalogListGetResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

function escapeLike(value: string): string {
  return value.replaceAll(/[\\%_]/gu, (match) => `\\${match}`);
}

export class CatalogListRepository {
  static async listProducts(
    data: CatalogListGetRequestOutput,
    logger: EndpointLogger,
    userId: string,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<CatalogListGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const { filters } = data;

      // Verify VIEWER+ company membership when filtering by companyId
      if (filters?.companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          filters.companyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
      }

      const conditions = [
        filters?.companyId
          ? eq(catalogProducts.companyId, filters.companyId)
          : // Without a company filter only personal products: company products need membership.
            and(
              eq(catalogProducts.ownerUserId, userId),
              isNull(catalogProducts.companyId),
            ),
      ];
      if (filters?.search) {
        const term = `%${escapeLike(filters.search)}%`;
        const match = or(
          ilike(catalogProducts.name, term),
          ilike(catalogProducts.sku, term),
          ilike(catalogProducts.ean, term),
          documentAmountMatch(
            catalogProducts.basePrice,
            filters.search,
            locale,
            2,
          ),
        );
        if (match) {
          conditions.push(match);
        }
      }
      if (filters?.categoryId) {
        conditions.push(eq(catalogProducts.categoryId, filters.categoryId));
      }
      // Counts per type ignore the type filter, so every group keeps its total.
      const typeWhere = and(...conditions);
      if (filters?.type) {
        conditions.push(eq(catalogProducts.type, filters.type));
      }
      if (filters?.isActive !== undefined) {
        conditions.push(eq(catalogProducts.isActive, filters.isActive));
      }
      // Custom fields belong to a company; personal products have none.
      conditions.push(
        await customFieldFilterCondition(
          filters?.companyId ?? null,
          CustomFieldEntity.PRODUCT,
          catalogProducts.id,
          filters?.customFilters,
        ),
      );

      const where = and(...conditions);
      const typeRows = await db
        .select({ type: catalogProducts.type, value: count() })
        .from(catalogProducts)
        .where(
          and(
            typeWhere,
            filters?.isActive === undefined
              ? undefined
              : eq(catalogProducts.isActive, filters.isActive),
          ),
        )
        .groupBy(catalogProducts.type);
      const typeCounts = Object.fromEntries(
        typeRows.map(({ type, value }) => [type, value]),
      );

      const [{ value: total }] = await db
        .select({ value: count() })
        .from(catalogProducts)
        .where(where);

      const page = data.page ?? 1;
      const pageSize = data.pageSize ?? 20;
      const offset = (page - 1) * pageSize;

      const rows = await db
        .select({
          id: catalogProducts.id,
          name: catalogProducts.name,
          type: catalogProducts.type,
          sku: catalogProducts.sku,
          basePrice: catalogProducts.basePrice,
          defaultTaxRate: catalogProducts.defaultTaxRate,
          previewPrice:
            data.priceChangeRate === undefined
              ? sql<number | null>`null`
              : groupPriceAfterChange(data.priceChangeRate),
          currency: catalogProducts.currency,
          unit: catalogProducts.unit,
          isActive: catalogProducts.isActive,
          isSubscription: catalogProducts.isSubscription,
          billingInterval: catalogProducts.billingInterval,
          categoryId: catalogProducts.categoryId,
          createdAt: catalogProducts.createdAt,
        })
        .from(catalogProducts)
        .where(where)
        .orderBy(asc(catalogProducts.name), asc(catalogProducts.id))
        .limit(pageSize)
        .offset(offset);

      const custom = await customColumnsForList(
        filters?.companyId ?? null,
        CustomFieldEntity.PRODUCT,
        rows.map((row) => row.id),
      );
      const products = rows.map((row) => ({
        ...row,
        isSubscription: row.isSubscription ?? false,
        custom: custom.valuesFor(row.id),
      }));

      const [company] = filters?.companyId
        ? await db
            .select({ name: companies.name })
            .from(companies)
            .where(eq(companies.id, filters.companyId))
            .limit(1)
        : [];
      const selectedCategoryName = filters?.categoryId
        ? await categoryNameInScope(
            filters.categoryId,
            filters.companyId,
            userId,
          )
        : undefined;
      return success({
        selectedCategoryId:
          selectedCategoryName === undefined ? undefined : filters?.categoryId,
        selectedCategoryName,
        total: total ?? 0,
        typeCounts,
        products,
        companyName: company?.name,
        customFields: custom.columns,
      });
    } catch (error) {
      logger.error("Error listing catalog products", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
