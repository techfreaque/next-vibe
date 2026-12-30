/**
 * Single Favorite Repository
 * Database operations for individual favorite management
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import {
  ensureUniqueSlug,
  formatSkillId,
  generateFavoriteSlug,
  isSkillVariantId,
  isUuid,
  parseSkillId,
} from "../../../chat/slugify";
import { CortexRevisionSource } from "../../../cortex/revisions/enum";
import { cortexActor, type CortexOrigin } from "../../../cortex/store/store";
import { refuseLoosenedGuardrails } from "../../[id]/guardrail-changes";
import { scopedTranslation as charactersScopedTranslation } from "../../i18n";
import { SkillsRepository } from "../../repository";
import { resolveSkillGuardrails } from "../../resolve/resolver";
import { storedTools } from "../../resolve/stored-tools";
import { pickSkillVariant } from "../../variants/pick-variant";
import { FavoritesCreateRepository } from "../create/repository";
import { chatFavorites } from "../db";
import { publishFavoritesListChange } from "../list-invalidation";
import { ChatFavoritesRepository } from "../repository";
import { markCompanionsSubset, reconcileVariantsMode } from "../variants-mode";
import favoriteByIdDefinitions, {
  type FavoriteDeleteResponseOutput,
  type FavoriteDeleteUrlVariablesOutput,
  type FavoriteGetResponseOutput,
  type FavoriteGetUrlVariablesOutput,
  type FavoriteUpdateRequestOutput,
  type FavoriteUpdateResponseOutput,
  type FavoriteUpdateUrlVariablesOutput,
} from "./definition";
import { type FavoriteByIdT, scopedTranslation } from "./i18n";

/**
 * Single Favorite Repository
 */
export class SingleFavoriteRepository {
  /**
   * Resolve a favorite by slug, UUID, or merged skillSlug__variantId within a user's favorites.
   *
   * Supported formats:
   *   - UUID: direct DB id lookup
   *   - "thea-brilliant": favorite's own slug lookup
   *   - "thea__brilliant": look up by skillId+variantId (merged skill format)
   *   - "thea": look up by skillId with null variantId
   */
  static resolveFavoriteCondition(
    favoriteId: string,
    userId: string,
  ): ReturnType<typeof and> {
    if (isUuid(favoriteId)) {
      return and(
        eq(chatFavorites.id, favoriteId),
        eq(chatFavorites.userId, userId),
      );
    }
    // Merged "skillSlug__variantId" format - look up by the skill identity
    if (isSkillVariantId(favoriteId)) {
      const { skillId, variantId } = parseSkillId(favoriteId);
      return and(
        eq(chatFavorites.skillId, skillId),
        variantId !== null
          ? eq(chatFavorites.variantId, variantId)
          : sql`${chatFavorites.variantId} IS NULL`,
        eq(chatFavorites.userId, userId),
      );
    }
    // Plain slug - favorite's own slug
    return and(
      eq(chatFavorites.slug, favoriteId),
      eq(chatFavorites.userId, userId),
    );
  }

  /**
   * Get a single favorite by ID
   */
  static async getFavorite(
    urlPathParams: FavoriteGetUrlVariablesOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: FavoriteByIdT,
    locale: CountryLanguage,
  ): Promise<ResponseType<FavoriteGetResponseOutput>> {
    const { t: charactersT } = charactersScopedTranslation.scopedT(locale);
    const userId = user.id;

    if (!userId) {
      return fail({
        message: t("get.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    try {
      logger.debug("Fetching favorite", {
        userId,
        favoriteId: urlPathParams.id,
      });

      const [favorite] = await db
        .select()
        .from(chatFavorites)
        .where(
          SingleFavoriteRepository.resolveFavoriteCondition(
            urlPathParams.id,
            userId,
          ),
        )
        .limit(1);

      if (!favorite) {
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const characterResult = await SkillsRepository.getSkillById(
        { id: favorite.skillId },
        user,
        logger,
        locale,
        "favorite-read",
      );

      if (!characterResult.success) {
        logger.error("Skill not found for favorite", {
          skillId: favorite.skillId,
          favoriteId: urlPathParams.id,
          userId,
        });
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const character = characterResult.data;

      // Build modelSelection response
      // If favorite has custom selection, return it; otherwise return null (use character defaults)
      // Normalize empty objects (legacy data) to null - they fail discriminated union validation
      const rawModelSelection = favorite.modelSelection;
      const modelSelection: FavoriteGetResponseOutput["modelSelection"] =
        rawModelSelection !== null &&
        rawModelSelection !== undefined &&
        "selectionType" in rawModelSelection
          ? rawModelSelection
          : null;

      // Resolve characterModelSelection from the specific variant via skill's variants list
      const variant = pickSkillVariant(character.variants, favorite.variantId);
      const characterModelSelection: FavoriteGetResponseOutput["characterModelSelection"] =
        variant?.modelSelection ?? null;

      // Merge customIcon with character icon (customIcon takes precedence)
      const displayIcon = favorite.customIcon ?? character?.icon ?? "bot";

      // Normalize skillId to canonical slug (legacy rows may store UUIDs)
      const canonicalSkillId = await SkillsRepository.resolveCanonicalSkillId(
        favorite.skillId,
      );

      // Flattened response
      return success<FavoriteGetResponseOutput>({
        skillId: formatSkillId(canonicalSkillId, favorite.variantId ?? null),
        customVariantName: favorite.customVariantName ?? null,
        icon: displayIcon,
        name: character?.name ?? charactersT("skills.default.name"),
        tagline: character?.tagline ?? charactersT("skills.default.tagline"),
        description:
          character?.description ?? charactersT("skills.default.description"),
        voiceModelSelection: favorite.voiceModelSelection ?? null,
        sttModelSelection: favorite.sttModelSelection ?? undefined,
        imageVisionModelSelection:
          favorite.imageVisionModelSelection ?? undefined,
        videoVisionModelSelection:
          favorite.videoVisionModelSelection ?? undefined,
        audioVisionModelSelection:
          favorite.audioVisionModelSelection ?? undefined,
        imageGenModelSelection: favorite.imageGenModelSelection ?? undefined,
        musicGenModelSelection: favorite.musicGenModelSelection ?? undefined,
        videoGenModelSelection: favorite.videoGenModelSelection ?? undefined,
        modelSelection,
        characterModelSelection,
        compactTrigger: favorite.compactTrigger ?? null,
        availableTools: storedTools(favorite.availableTools),
        pinnedTools: storedTools(favorite.pinnedTools),
        deniedTools: storedTools(favorite.deniedTools),
        promptAppend: favorite.promptAppend ?? null,
        memoryLimit: favorite.memoryLimit ?? null,
        memoryEnabled: favorite.memoryEnabled,
      });
    } catch (error) {
      logger.error("Failed to fetch favorite", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Update a favorite
   */
  static async updateFavorite(
    data: FavoriteUpdateRequestOutput,
    urlPathParams: FavoriteUpdateUrlVariablesOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: FavoriteByIdT,
    locale: CountryLanguage,
    /** Only the user may point a favorite away from a skill's rules. */
    origin: CortexOrigin,
    relayed = false,
  ): Promise<ResponseType<FavoriteUpdateResponseOutput>> {
    const userId = user.id;

    if (!userId) {
      return fail({
        message: t("patch.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    try {
      const favoriteId = urlPathParams.id;
      logger.debug("Updating favorite", { userId, favoriteId });

      // Validate skillId if provided
      if (data.skillId && data.skillId.trim() === "") {
        return fail({
          message: t("patch.errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // First, get the existing favorite (resolve by slug or UUID)
      const [existing] = await db
        .select()
        .from(chatFavorites)
        .where(
          SingleFavoriteRepository.resolveFavoriteCondition(favoriteId, userId),
        )
        .limit(1);

      if (!existing) {
        return fail({
          message: t("patch.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Get character to compare defaults
      let character = null;
      if (data.skillId ?? existing.skillId) {
        const characterResult = await SkillsRepository.getSkillById(
          { id: data.skillId ?? existing.skillId },
          user,
          logger,
          locale,
          "favorite-update",
        );
        if (characterResult.success) {
          character = characterResult.data;
        }
      }

      // Only store customIcon if different from character default
      const customIconToStore =
        character && data.icon === character.icon ? null : data.icon;

      // Null inherits the skill selection. Undefined leaves the existing override in place.

      // Regenerate slug if skill, variant, or customVariantName changed
      // Parse merged "skillSlug__variantId" format if provided
      const { skillId: parsedSkillId, variantId: parsedVariantId } =
        data.skillId
          ? parseSkillId(data.skillId)
          : { skillId: undefined, variantId: null };
      const newSkillId = parsedSkillId ?? existing.skillId;
      const newVariantId =
        parsedVariantId !== null
          ? parsedVariantId
          : data.skillId !== undefined
            ? existing.variantId // skillId was provided but no variant part - keep existing variantId
            : existing.variantId;
      const newCustomVariantName =
        data.customVariantName !== undefined
          ? data.customVariantName || null
          : existing.customVariantName;

      // Normalize skillId to its canonical slug form (never store UUIDs)
      const canonicalNewSkillId =
        await SkillsRepository.resolveCanonicalSkillId(newSkillId);

      if (canonicalNewSkillId !== existing.skillId) {
        const refusal = refuseLoosenedGuardrails(
          locale,
          cortexActor(origin),
          await resolveSkillGuardrails(existing.skillId),
          await resolveSkillGuardrails(canonicalNewSkillId),
        );
        if (refusal) {
          return refusal;
        }
      }

      let slugUpdate: string | undefined;
      if (
        !relayed &&
        (canonicalNewSkillId !== existing.skillId ||
          newVariantId !== existing.variantId ||
          newCustomVariantName !== existing.customVariantName)
      ) {
        const skillSlug =
          FavoritesCreateRepository.resolveSkillSlug(canonicalNewSkillId);
        const baseSlug = generateFavoriteSlug({
          customVariantName: newCustomVariantName,
          skillSlug,
          variantId: newVariantId,
        });
        const existingSlugs = await db
          .select({ slug: chatFavorites.slug })
          .from(chatFavorites)
          .where(
            and(
              eq(chatFavorites.userId, userId),
              sql`${chatFavorites.slug} LIKE ${`${baseSlug}%`}`,
              // Exclude the current favorite from collision check
              sql`${chatFavorites.id} != ${existing.id}`,
            ),
          );
        slugUpdate = ensureUniqueSlug(
          baseSlug || "favorite",
          existingSlugs.map((r) => r.slug),
        );
      }

      const [updated] = await db
        .update(chatFavorites)
        .set({
          ...(slugUpdate !== undefined ? { slug: slugUpdate } : {}),
          skillId: parsedSkillId ? canonicalNewSkillId : undefined,
          variantId: data.skillId !== undefined ? newVariantId : undefined,
          customVariantName:
            data.customVariantName !== undefined
              ? data.customVariantName || null
              : undefined,
          customIcon: customIconToStore,
          voiceModelSelection: data.voiceModelSelection,
          sttModelSelection: data.sttModelSelection,
          imageVisionModelSelection: data.imageVisionModelSelection,
          videoVisionModelSelection: data.videoVisionModelSelection,
          audioVisionModelSelection: data.audioVisionModelSelection,
          imageGenModelSelection: data.imageGenModelSelection,
          musicGenModelSelection: data.musicGenModelSelection,
          videoGenModelSelection: data.videoGenModelSelection,
          modelSelection: data.modelSelection,
          // Omitted fields stay as stored (PATCH); null clears them.
          compactTrigger: data.compactTrigger,
          ...(data.availableTools !== undefined
            ? { availableTools: data.availableTools }
            : {}),
          ...(data.pinnedTools !== undefined
            ? { pinnedTools: data.pinnedTools }
            : {}),
          ...(data.deniedTools !== undefined
            ? { deniedTools: data.deniedTools }
            : {}),
          promptAppend: data.promptAppend,
          memoryLimit: data.memoryLimit,
          memoryEnabled: data.memoryEnabled,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(chatFavorites.id, existing.id),
            eq(chatFavorites.userId, userId),
          ),
        )
        .returning();

      if (!updated) {
        return fail({
          message: t("patch.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      publishFavoritesListChange(userId, logger);

      // Fetch character data for response
      const updatedSkillResult = await SkillsRepository.getSkillById(
        { id: updated.skillId },
        user,
        logger,
        locale,
        "favorite-update",
      );

      const updatedSkill = updatedSkillResult.success
        ? updatedSkillResult.data
        : null;

      if (!updatedSkill) {
        logger.error("Skill not found after update", {
          skillId: updated.skillId,
          favoriteId,
          userId,
        });
      }

      // Maintain the per-companion variants-mode flag after the edit. Reconcile
      // the updated skill (its coverage may have changed) and, when the skill
      // itself changed, the previous skill too (losing a row may drop it below
      // full coverage). `character` holds the resolved (possibly new) skill.
      if (character && character.variants.length >= 2) {
        await reconcileVariantsMode({
          userId,
          skillId: updated.skillId,
          variantIds: character.variants.map((v) => v.id),
          logger,
        });
      }
      if (existing.skillId !== updated.skillId) {
        const prevSkillResult = await SkillsRepository.getSkillById(
          { id: existing.skillId },
          user,
          logger,
          locale,
          "favorite-update",
        );
        if (
          prevSkillResult.success &&
          prevSkillResult.data.variants.length >= 2
        ) {
          await reconcileVariantsMode({
            userId,
            skillId: existing.skillId,
            variantIds: prevSkillResult.data.variants.map((v) => v.id),
            logger,
          });
        }
      }

      // This op owns its `favorite-updated` event: the edit config the user
      // submitted plus the favorite id (requestFields). Locally its client onEvent
      // rebuilds the card and patches the list cache; cross-instance (remoteEvent)
      // the peer re-applies the edit. Suppressed when applying a relayed edit.
      if (!relayed) {
        createEndpointEmitter(favoriteByIdDefinitions.PATCH, logger, user, {
          // Use the original favoriteId (old slug) so the peer's onRemoteEvent can
          // find the row by slug — the peer never regenerates the slug on relay.
          urlPathParams: { id: favoriteId },
        })("favorite-updated", {
          requestData: {
            skillId: formatSkillId(
              await SkillsRepository.resolveCanonicalSkillId(updated.skillId),
              updated.variantId ?? null,
            ),
            customVariantName: updated.customVariantName ?? null,
            icon: data.icon,
            voiceModelSelection: updated.voiceModelSelection ?? null,
            sttModelSelection: updated.sttModelSelection ?? null,
            imageVisionModelSelection:
              updated.imageVisionModelSelection ?? null,
            videoVisionModelSelection:
              updated.videoVisionModelSelection ?? null,
            audioVisionModelSelection:
              updated.audioVisionModelSelection ?? null,
            imageGenModelSelection: updated.imageGenModelSelection ?? null,
            musicGenModelSelection: updated.musicGenModelSelection ?? null,
            videoGenModelSelection: updated.videoGenModelSelection ?? null,
            modelSelection: updated.modelSelection ?? null,
            compactTrigger: updated.compactTrigger ?? null,
            availableTools: storedTools(updated.availableTools),
            pinnedTools: storedTools(updated.pinnedTools),
            deniedTools: storedTools(updated.deniedTools),
            promptAppend: updated.promptAppend ?? null,
            memoryLimit: updated.memoryLimit ?? null,
            memoryEnabled: updated.memoryEnabled,
          },
        });
      }

      // Flattened response
      return success({
        success: t("patch.success.description"),
      });
    } catch (error) {
      logger.error("Failed to update favorite", parseError(error));
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Null when the caller may delete these favorites: without its favorite a chat
   * runs without the skill's rules.
   */
  static async refuseDelete(
    favoriteIds: readonly string[],
    userId: string,
    locale: CountryLanguage,
    origin: CortexOrigin,
  ): Promise<ErrorResponseType | null> {
    if (cortexActor(origin) === CortexRevisionSource.USER) {
      return null;
    }
    for (const id of favoriteIds) {
      const [favorite] = await db
        .select({ skillId: chatFavorites.skillId })
        .from(chatFavorites)
        .where(SingleFavoriteRepository.resolveFavoriteCondition(id, userId))
        .limit(1);
      const refusal = favorite
        ? refuseLoosenedGuardrails(
            locale,
            cortexActor(origin),
            await resolveSkillGuardrails(favorite.skillId),
            null,
          )
        : null;
      if (refusal) {
        return refusal;
      }
    }
    return null;
  }

  /**
   * Delete a favorite
   */
  static async deleteFavorite(
    urlPathParams: FavoriteDeleteUrlVariablesOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: FavoriteByIdT,
    locale: CountryLanguage,
    origin: CortexOrigin,
  ): Promise<ResponseType<FavoriteDeleteResponseOutput>> {
    const userId = user.id;

    if (!userId) {
      return fail({
        message: t("delete.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    try {
      logger.debug("Deleting favorite", {
        userId,
        favoriteId: urlPathParams.id,
      });

      const refusal = await SingleFavoriteRepository.refuseDelete(
        [urlPathParams.id],
        userId,
        locale,
        origin,
      );
      if (refusal) {
        return refusal;
      }

      const result = await db
        .delete(chatFavorites)
        .where(
          SingleFavoriteRepository.resolveFavoriteCondition(
            urlPathParams.id,
            userId,
          ),
        )
        .returning();

      if (result.length === 0) {
        return fail({
          message: t("delete.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const deleted = result[0];
      const deletedId = deleted.slug || deleted.id;
      // Partial removal = explicit subset; keeps the ALL reconcile from
      // re-adding the variant just removed.
      await markCompanionsSubset({ userId, skillIds: [deleted.skillId] });
      publishFavoritesListChange(userId, logger);

      // This op owns its `favorite-deleted` event, carrying the deleted id:
      //  1. DELETE — cross-instance relay (remoteEvent); the peer's onRemoteEvent
      //     removes the row by id and emits on its own GET for its browser.
      //  2. GET — the favorites page subscribes to the list endpoint, so the
      //     local browser drops the card from there.
      createEndpointEmitter(favoriteByIdDefinitions.DELETE, logger, user, {
        urlPathParams: { id: deletedId },
      })("favorite-deleted");
      await SingleFavoriteRepository.emitFavoriteDeletedToList({
        id: deletedId,
        user,
        logger,
      });

      return success({
        skillId: await SkillsRepository.resolveCanonicalSkillId(
          deleted.skillId,
        ),
        modelSelection: deleted.modelSelection,
        createdAt: deleted.createdAt,
        updatedAt: deleted.updatedAt,
      });
    } catch (error) {
      logger.error("Failed to delete favorite", parseError(error));
      return fail({
        message: t("delete.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Cross-instance applier for the `favorite-updated` remote event. A peer relayed
   * the edit the user submitted (gated by syncScope["favorites"]); re-run the same
   * update here so the favorite matches everywhere. Reuses updateFavorite so there
   * is one update code path. Server-to-server apply has no request locale; error
   * strings are only logged, so the platform default locale is fine.
   */
  static async applyRemoteFavoriteUpdate({
    requestData,
    urlPathParams,
    user,
    logger,
  }: RemoteEventHandlerProps<
    typeof favoriteByIdDefinitions.PATCH,
    "favorite-updated"
  >): Promise<void> {
    const locale = defaultLocale;
    const { t } = scopedTranslation.scopedT(locale);
    const result = await this.updateFavorite(
      requestData,
      { id: urlPathParams.id },
      user,
      logger,
      t,
      locale,
      // The peer applied the same rule before it relayed the change.
      CortexRevisionSource.USER,
      true,
    );
    if (!result.success) {
      logger.error("Failed to apply remote favorite update", {
        message: result.message,
      });
      return;
    }
    createEndpointEmitter(favoriteByIdDefinitions.PATCH, logger, user, {
      urlPathParams: { id: urlPathParams.id },
      fanOut: false,
    })("favorite-updated", {
      requestData,
    });
  }

  /**
   * Cross-instance applier for the `favorite-deleted` remote event. A peer relayed
   * a delete (gated by syncScope["favorites"]); remove the favorite here, keyed by
   * the slug on the event's urlPathParams, scoped to the user. The event is a
   * side-effect event (a delete has no request body), so `payload` is empty.
   */
  static async applyRemoteFavoriteDelete({
    urlPathParams,
    user,
    logger,
  }: RemoteEventHandlerProps<
    typeof favoriteByIdDefinitions.DELETE,
    "favorite-deleted"
  >): Promise<void> {
    await ChatFavoritesRepository.applyRemoteFavoriteDelete(
      [{ id: urlPathParams.id }],
      user.id,
      logger,
    );
    // Local delivery only (the list GET is what this instance's favorites page
    // subscribes to); fanOut:false on the GET emit, and no DELETE re-emit, so
    // the applied delete never relays back.
    await SingleFavoriteRepository.emitFavoriteDeletedToList({
      id: urlPathParams.id,
      user,
      logger,
    });
  }

  /**
   * Emit `favorite-deleted` on the favorites list GET so an open favorites page
   * drops the card live. fanOut:false: local delivery only — the DELETE event
   * owns the cross-instance relay.
   */
  private static async emitFavoriteDeletedToList({
    id,
    user,
    logger,
  }: {
    id: string;
    user: JwtPayloadType;
    logger: EndpointLogger;
  }): Promise<void> {
    const { default: favoritesListDef } = await import("../definition");
    createEndpointEmitter(favoritesListDef.GET, logger, user, {
      fanOut: false,
    })("favorite-deleted", { payload: { id } });
  }
}
