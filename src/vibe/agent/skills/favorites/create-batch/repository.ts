/**
 * Favorites Batch-Create Repository
 * One request adds every favorite in the list through the single create path
 * (FavoritesCreateRepository.createFavorite), so slugs, variants-mode, the
 * default companion, the live list update and the cross-instance relay
 * behave exactly as for one favorite at a time.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as createScopedTranslation } from "../create/i18n";
import { FavoritesCreateRepository } from "../create/repository";
import type {
  FavoritesCreateBatchRequestOutput,
  FavoritesCreateBatchResponseOutput,
} from "./definition";
import type { FavoritesCreateBatchT } from "./i18n";

export class FavoritesCreateBatchRepository {
  static async createFavorites(
    data: FavoritesCreateBatchRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: FavoritesCreateBatchT,
    locale: CountryLanguage,
  ): Promise<ResponseType<FavoritesCreateBatchResponseOutput>> {
    if (!user.id) {
      return fail({
        message: t("post.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const { t: createT } = createScopedTranslation.scopedT(locale);
    const result = await FavoritesCreateRepository.createFavorites(
      data.favorites,
      user,
      logger,
      createT,
      locale,
    );
    if (result.created.length === 0) {
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    logger.info("Favorites batch-created", {
      userId: user.id,
      created: result.created.length,
      failed: result.failed.length,
    });
    return success(result);
  }
}
