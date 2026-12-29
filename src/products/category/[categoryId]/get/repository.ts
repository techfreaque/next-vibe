import "server-only";

import { eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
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
import { CompanyAuthRepository } from "@/companies/repository";

import { catalogProducts, productCategories } from "../../../db";
import { scopedTranslation } from "../../i18n";
import { mayEditCategories } from "../../shared/access";
import type { CategoryRecord } from "./definition";

const parent = alias(productCategories, "parent_category");

export class CategoryRepository {
  static async get(
    categoryId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CategoryRecord>> {
    const { t } = scopedTranslation.scopedT(locale);
    const missing = fail({
      message: t("post.errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [row] = await db
        .select({
          companyId: productCategories.companyId,
          ownerUserId: productCategories.ownerUserId,
          name: productCategories.name,
          parentId: productCategories.parentId,
          parentName: parent.name,
          sortOrder: productCategories.sortOrder,
          isActive: productCategories.isActive,
          productCount: db.$count(
            catalogProducts,
            eq(catalogProducts.categoryId, productCategories.id),
          ),
        })
        .from(productCategories)
        .leftJoin(parent, eq(parent.id, productCategories.parentId))
        .where(eq(productCategories.id, categoryId))
        .limit(1);
      if (!row) {
        return missing;
      }
      const { companyId, ownerUserId, ...category } = row;
      let canWrite = ownerUserId === userId;
      if (companyId) {
        const auth = await CompanyAuthRepository.requireMember(
          userId,
          companyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!auth.success) {
          return missing;
        }
        canWrite = mayEditCategories(auth.data.role);
      } else if (!canWrite) {
        return missing;
      }
      return success({
        ...category,
        companyId,
        sortOrder: category.sortOrder ?? 0,
        canWrite,
      });
    } catch (error) {
      logger.error("Product category could not be read", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
