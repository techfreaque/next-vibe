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

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { productCategories } from "../../../db";
import { scopedTranslation } from "../../i18n";
import { categoryInScope } from "../../shared/scope";
import type {
  CategoryUpdateRequest,
  CategoryUpdateResponse,
} from "./definition";

export class CategoryUpdateRepository {
  static async update(
    categoryId: string,
    data: CategoryUpdateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CategoryUpdateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const missing = fail({
      message: t("post.errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [category] = await db
        .select({
          companyId: productCategories.companyId,
          ownerUserId: productCategories.ownerUserId,
        })
        .from(productCategories)
        .where(eq(productCategories.id, categoryId))
        .limit(1);
      if (!category) {
        return missing;
      }
      if (category.companyId) {
        const auth = await CompanyAuthRepository.requireMember(
          userId,
          category.companyId,
          CompanyMemberRole.ADMIN,
          logger,
          locale,
        );
        if (!auth.success) {
          return auth;
        }
      } else if (category.ownerUserId !== userId) {
        return missing;
      }
      if (!(await categoryInScope(data.parentId, category.companyId, userId))) {
        return fail({
          message: t("post.errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (data.parentId && (await this.isBelow(data.parentId, categoryId))) {
        return fail({
          message: t("patch.loop"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const [updated] = await db
        .update(productCategories)
        .set({
          name: data.name,
          parentId: data.parentId,
          sortOrder: data.sortOrder ?? undefined,
          isActive: data.isActive,
          updatedAt: new Date(),
        })
        .where(eq(productCategories.id, categoryId))
        .returning({ name: productCategories.name });
      return updated ? success({ updatedName: updated.name }) : missing;
    } catch (error) {
      logger.error("Product category could not be saved", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Is `categoryId` the category `aboveId` itself or somewhere under it? */
  private static async isBelow(
    categoryId: string,
    aboveId: string,
  ): Promise<boolean> {
    const seen = new Set<string>();
    let current: string | null = categoryId;
    while (current && !seen.has(current)) {
      if (current === aboveId) {
        return true;
      }
      seen.add(current);
      const [row]: { parentId: string | null }[] = await db
        .select({ parentId: productCategories.parentId })
        .from(productCategories)
        .where(eq(productCategories.id, current))
        .limit(1);
      current = row?.parentId ?? null;
    }
    return false;
  }
}
