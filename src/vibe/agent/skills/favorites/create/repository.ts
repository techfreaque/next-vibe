/**
 * Favorites Create Repository
 * Database operations for creating new favorites
 */

import "server-only";

import { isDeepStrictEqual } from "node:util";

import { asc, eq, max } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import {
  ensureUniqueSlug,
  formatSkillId,
  generateFavoriteSlug,
  parseSkillId,
} from "../../../chat/slugify";
import { DEFAULT_SKILLS } from "../../config";
import { SkillsRepository } from "../../repository";
import { pickSkillVariant } from "../../variants/pick-variant";
import { chatFavorites } from "../db";
import { isCompanionSkillId } from "../default-companion";
import { favoriteSettingsKey } from "../identical";
import { publishFavoritesListChange } from "../list-invalidation";
import { reconcileVariantsMode } from "../variants-mode";
import createDefinitions, {
  type FavoriteCreateRequestOutput,
  type FavoriteCreateResponseOutput,
} from "./definition";
import { type FavoriteCreateT, scopedTranslation } from "./i18n";

/**
 * Favorites Create Repository
 */
export class FavoritesCreateRepository {
  /**
   * Resolve the slug base to use for a skill in a favorite slug.
   * For default skills, use their config ID (e.g. "thea", "hermes").
   * For custom skills, the skillId is already the canonical slug - use it directly.
   */
  static resolveSkillSlug(skillId: string): string {
    // Default skills already have short IDs (e.g. "thea", "hermes", "default")
    const defaultSkill = DEFAULT_SKILLS.find((s) => s.id === skillId);
    if (defaultSkill) {
      return defaultSkill.id;
    }
    // Custom skill: skillId is already the canonical slug after resolveCanonicalSkillId
    if (skillId && skillId !== "favorite") {
      return skillId;
    }
    return "favorite";
  }
  /**
   * Emit `favorite-created` on the GET (list) endpoint with the COMPLETE list
   * cards for every row the user holds of this skill (the new favorite plus
   * any sibling variants the variants-mode reconcile back-added). The client
   * upserts them by id, so no card ever renders without its skill name,
   * tagline, icon and resolved variant model. fanOut:false: local delivery
   * only, the POST event owns the cross-instance relay.
   */
  static async emitFavoriteCardsCreated(params: {
    skillId: string;
    user: JwtPayloadType;
    logger: EndpointLogger;
    locale: CountryLanguage;
  }): Promise<void> {
    const { skillId, user, logger, locale } = params;
    if (!user.id) {
      return;
    }
    try {
      const [{ default: favoritesListDef }, { ChatFavoritesRepository }] =
        await Promise.all([import("../definition"), import("../repository")]);
      const favorites = await ChatFavoritesRepository.getFavoriteCardsForSkill({
        userId: user.id,
        skillId,
        user,
        logger,
        locale,
      });
      createEndpointEmitter(favoritesListDef.GET, logger, user, {
        fanOut: false,
      })("favorite-created", {
        payload: { skillId, favorites },
      });
    } catch (error) {
      // The favorite is already stored; a failed live update only delays the
      // card until the next list fetch, so it must not fail the create.
      logger.error(
        `Failed to emit favorite-created cards for skill ${skillId}`,
        parseError(error),
      );
    }
  }

  /**
   * Save a new favorite, or return the user's entry that already has exactly
   * these settings: a double tap or a second import adds nothing. The user row
   * is locked, so two requests at once cannot both find nothing. A relayed
   * create does not take the lock and can still claim the slug in between;
   * then the next free slug is taken.
   */
  private static async insertOnce(
    values: Omit<typeof chatFavorites.$inferInsert, "slug"> & {
      userId: string;
    },
    baseSlug: string,
  ): Promise<{
    favorite: typeof chatFavorites.$inferSelect | undefined;
    created: boolean;
  }> {
    const key = favoriteSettingsKey(values);
    return db.transaction(async (tx) => {
      await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, values.userId))
        .for("no key update");
      const maxAttempts = 5;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const saved = await tx
          .select()
          .from(chatFavorites)
          .where(eq(chatFavorites.userId, values.userId))
          .orderBy(asc(chatFavorites.position));
        const identical = saved.find(
          (favorite) => favoriteSettingsKey(favorite) === key,
        );
        if (identical) {
          return { favorite: identical, created: false };
        }
        const [favorite] = await tx
          .insert(chatFavorites)
          .values({
            ...values,
            slug: ensureUniqueSlug(
              baseSlug,
              saved.map((row) => row.slug),
            ),
          })
          .onConflictDoNothing({
            target: [chatFavorites.userId, chatFavorites.slug],
          })
          .returning();
        if (favorite) {
          return { favorite, created: true };
        }
      }
      return { favorite: undefined, created: false };
    });
  }

  /**
   * Create a new favorite
   */
  static async createFavorite(
    data: FavoriteCreateRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: FavoriteCreateT,
    locale: CountryLanguage,
    relayed = false,
    forcedSlug?: string,
  ): Promise<ResponseType<FavoriteCreateResponseOutput>> {
    const userId = user.id;

    if (!userId) {
      return fail({
        message: t("post.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    try {
      logger.debug("Creating favorite", {
        userId,
        skillId: data.skillId,
      });

      // Validate skillId is not empty
      if (!data.skillId || data.skillId.trim() === "") {
        return fail({
          message: t("post.errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // Parse merged "skillSlug__variantId" format into separate parts
      const { skillId: resolvedSkillId, variantId: parsedVariantId } =
        parseSkillId(data.skillId);
      const effectiveVariantId = parsedVariantId;

      // Get character to compare defaults
      let character = null;
      if (resolvedSkillId) {
        const characterResult = await SkillsRepository.getSkillById(
          { id: resolvedSkillId },
          user,
          logger,
          locale,
          "favorite-create",
        );
        if (!characterResult.success) {
          return fail({
            message: t("post.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        character = characterResult.data;
      }

      const skillVariant = pickSkillVariant(
        character?.variants,
        effectiveVariantId,
      );

      // Favorite creation can echo a skill card's selections. Store overrides
      // only, so subsequent edits to an inherited selection reach the favorite.
      const modelSelectionToStore = isDeepStrictEqual(
        data.modelSelection,
        skillVariant?.modelSelection,
      )
        ? null
        : (data.modelSelection ?? null);
      const voiceToStore = isDeepStrictEqual(
        data.voiceModelSelection,
        skillVariant?.voiceModelSelection,
      )
        ? null
        : (data.voiceModelSelection ?? null);
      const sttModelSelectionToStore = isDeepStrictEqual(
        data.sttModelSelection,
        skillVariant?.sttModelSelection,
      )
        ? null
        : (data.sttModelSelection ?? null);
      const imageGenModelSelectionToStore = isDeepStrictEqual(
        data.imageGenModelSelection,
        skillVariant?.imageGenModelSelection,
      )
        ? null
        : (data.imageGenModelSelection ?? null);
      const musicGenModelSelectionToStore = isDeepStrictEqual(
        data.musicGenModelSelection,
        skillVariant?.musicGenModelSelection,
      )
        ? null
        : (data.musicGenModelSelection ?? null);
      const videoGenModelSelectionToStore = isDeepStrictEqual(
        data.videoGenModelSelection,
        skillVariant?.videoGenModelSelection,
      )
        ? null
        : (data.videoGenModelSelection ?? null);
      const exactVariant = character?.variants.find(
        (v) => v.id === effectiveVariantId,
      );
      const imageVisionModelSelectionToStore =
        data.imageVisionModelSelection ??
        exactVariant?.imageVisionModelSelection ??
        null;
      const videoVisionModelSelectionToStore =
        data.videoVisionModelSelection ??
        exactVariant?.videoVisionModelSelection ??
        null;
      const audioVisionModelSelectionToStore =
        data.audioVisionModelSelection ??
        exactVariant?.audioVisionModelSelection ??
        null;

      // Get current max position using database aggregation
      const [maxPositionResult] = await db
        .select({ maxPosition: max(chatFavorites.position) })
        .from(chatFavorites)
        .where(eq(chatFavorites.userId, userId));

      const nextPosition = (maxPositionResult?.maxPosition ?? -1) + 1;

      // Generate slug for this favorite — use the remote slug when relaying so
      // slugs stay identical across instances (required for cross-instance delete).
      const baseSlug =
        generateFavoriteSlug({
          customVariantName: data.customVariantName,
          skillSlug:
            FavoritesCreateRepository.resolveSkillSlug(resolvedSkillId),
          variantId: effectiveVariantId,
        }) || "favorite";

      // Normalize skillId to its canonical slug form (never store UUIDs)
      const canonicalSkillId =
        await SkillsRepository.resolveCanonicalSkillId(resolvedSkillId);

      const insertValues = {
        userId,
        skillId: canonicalSkillId,
        variantId: effectiveVariantId ?? null,
        customVariantName: data.customVariantName || null,
        customIcon: null,
        voiceModelSelection: voiceToStore,
        sttModelSelection: sttModelSelectionToStore,
        imageVisionModelSelection: imageVisionModelSelectionToStore,
        videoVisionModelSelection: videoVisionModelSelectionToStore,
        audioVisionModelSelection: audioVisionModelSelectionToStore,
        imageGenModelSelection: imageGenModelSelectionToStore,
        musicGenModelSelection: musicGenModelSelectionToStore,
        videoGenModelSelection: videoGenModelSelectionToStore,
        modelSelection: modelSelectionToStore,
        compactTrigger: data.compactTrigger ?? null,
        availableTools: data.availableTools ?? null,
        pinnedTools: data.pinnedTools ?? null,
        position: nextPosition,
        color: null,
        useCount: 0,
      } satisfies Omit<typeof chatFavorites.$inferInsert, "slug">;

      // When relaying a remote create, the slug is forced to match the origin instance.
      // Use upsert so a pre-existing stale row with the same slug gets refreshed rather
      // than throwing a unique-constraint violation.
      const relayedRows = forcedSlug
        ? await db
            .insert(chatFavorites)
            .values({ ...insertValues, slug: forcedSlug })
            .onConflictDoUpdate({
              target: [chatFavorites.userId, chatFavorites.slug],
              set: {
                skillId: insertValues.skillId,
                variantId: insertValues.variantId,
                customVariantName: insertValues.customVariantName,
                voiceModelSelection: insertValues.voiceModelSelection,
                sttModelSelection: insertValues.sttModelSelection,
                imageVisionModelSelection:
                  insertValues.imageVisionModelSelection,
                videoVisionModelSelection:
                  insertValues.videoVisionModelSelection,
                audioVisionModelSelection:
                  insertValues.audioVisionModelSelection,
                imageGenModelSelection: insertValues.imageGenModelSelection,
                musicGenModelSelection: insertValues.musicGenModelSelection,
                videoGenModelSelection: insertValues.videoGenModelSelection,
                modelSelection: insertValues.modelSelection,
                compactTrigger: insertValues.compactTrigger,
                availableTools: insertValues.availableTools,
                pinnedTools: insertValues.pinnedTools,
              },
            })
            .returning()
        : null;
      const { favorite, created } = relayedRows
        ? { favorite: relayedRows[0], created: true }
        : await FavoritesCreateRepository.insertOnce(insertValues, baseSlug);

      if (!favorite) {
        return fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      if (!created) {
        return success({ success: t("post.success.title"), id: favorite.slug });
      }

      // Maintain the per-companion variants-mode flag. Adding this favorite may
      // have completed the companion's full variant set (-> ALL, which also
      // back-adds any variant still missing), or it stays a subset (-> SOME).
      // Reuses the skill variant list already fetched above.
      if (character && character.variants.length >= 2) {
        await reconcileVariantsMode({
          userId,
          skillId: canonicalSkillId,
          variantIds: character.variants.map((v) => v.id),
          logger,
        });
      }

      publishFavoritesListChange(userId, logger);

      // Emit `favorite-created` on both endpoints:
      //  1. POST — triggers cross-instance relay (remoteEvent:true); the peer's
      //     onRemoteEvent applies the DB insert and emits on GET for its browser.
      //  2. GET  — updates the local browser's favorites list (GET is what the
      //     favorites page subscribes to via EndpointsPage).
      // Suppressed when applying a relayed create (avoids re-relay ping-pong).
      if (!relayed) {
        const mergedSkillId = formatSkillId(
          favorite.skillId,
          favorite.variantId ?? null,
        );
        const relayPayload = {
          responseData: { id: favorite.slug },
          requestData: {
            skillId: mergedSkillId,
            customVariantName: favorite.customVariantName ?? null,
            icon: data.icon,
            voiceModelSelection: voiceToStore,
            sttModelSelection: sttModelSelectionToStore,
            imageVisionModelSelection: imageVisionModelSelectionToStore,
            videoVisionModelSelection: videoVisionModelSelectionToStore,
            audioVisionModelSelection: audioVisionModelSelectionToStore,
            imageGenModelSelection: imageGenModelSelectionToStore,
            musicGenModelSelection: musicGenModelSelectionToStore,
            videoGenModelSelection: videoGenModelSelectionToStore,
            modelSelection: modelSelectionToStore ?? null,
            compactTrigger: data.compactTrigger ?? null,
            availableTools: data.availableTools ?? null,
            pinnedTools: data.pinnedTools ?? null,
          },
        };
        // 1. Relay cross-instance via POST event
        createEndpointEmitter(
          createDefinitions.POST,
          logger,
          user,
        )("favorite-created", relayPayload);
        // 2. Local browser update via GET event
        await FavoritesCreateRepository.emitFavoriteCardsCreated({
          skillId: canonicalSkillId,
          user,
          logger,
          locale,
        });
        // 3. A non-companion favorite on a set without any companion also
        //    gets the default companion (one create path: each companion
        //    card relays and emits through this same function). Relayed
        //    creates skip it: the origin instance relays its own companion
        //    creates.
        const { ensureDefaultCompanion } =
          await import("../ensure-default-companion");
        await ensureDefaultCompanion({
          addedSkillId: canonicalSkillId,
          user,
          logger,
          t,
          locale,
        });
      }

      return success({
        success: t("post.success.title"),
        id: favorite.slug,
      });
    } catch (error) {
      logger.error("Failed to create favorite", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Create several favorites in one server call (the onboarding seeder's
   * batch endpoint and the signup migration of a guest's local favorites).
   * Sequential, companions first (stable sort keeps the given order
   * otherwise): createFavorite adds the default companion on a non-companion
   * favorite only when no companion is stored yet, so a set without one gets
   * it exactly once and a set with one never gets a duplicate. One failed
   * favorite never stops the rest; its skill id comes back in `failed`.
   */
  static async createFavorites(
    items: readonly FavoriteCreateRequestOutput[],
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: FavoriteCreateT,
    locale: CountryLanguage,
  ): Promise<{
    created: { id: string; skillId: string }[];
    failed: string[];
  }> {
    const ordered = items.toSorted(
      (a, b) =>
        Number(!isCompanionSkillId(parseSkillId(a.skillId).skillId)) -
        Number(!isCompanionSkillId(parseSkillId(b.skillId).skillId)),
    );
    const created: { id: string; skillId: string }[] = [];
    const failed: string[] = [];
    for (const item of ordered) {
      const result = await FavoritesCreateRepository.createFavorite(
        item,
        user,
        logger,
        t,
        locale,
      );
      if (result.success) {
        created.push({ id: result.data.id, skillId: item.skillId });
      } else {
        failed.push(item.skillId);
        logger.error("Batch favorite create failed", {
          skillId: item.skillId,
          errorType: result.errorType.errorKey,
          reason: result.message,
        });
      }
    }
    return { created, failed };
  }

  /**
   * Cross-instance applier for the `favorite-created` remote event. A peer relayed
   * the create request the user submitted (gated by syncScope["favorites"]); we
   * re-run the same create on this instance so the favorite exists everywhere. The
   * relayed `id` is informational — the slug is regenerated locally; each instance
   * owns its own ids. Reuses createFavorite so there is one create code path.
   */
  static async applyRemoteFavoriteCreate({
    requestData,
    responseData,
    user,
    logger,
  }: RemoteEventHandlerProps<
    typeof createDefinitions.POST,
    "favorite-created"
  >): Promise<void> {
    // Server-to-server apply has no request locale; error strings here are only
    // logged, so the platform default locale is fine.
    const locale = defaultLocale;
    const { t } = scopedTranslation.scopedT(locale);
    // Use the remote slug so slugs stay identical across instances — cross-instance
    // deletes key on slug, so mismatched slugs would silently fail to remove the card.
    const remoteSlug = responseData?.id;
    const result = await this.createFavorite(
      requestData,
      user,
      logger,
      t,
      locale,
      true,
      remoteSlug,
    );
    if (!result.success) {
      logger.error("Failed to apply remote favorite create", {
        message: result.message,
      });
      return;
    }
    // Emit on the GET (list) endpoint — that's what the favorites page subscribes
    // to. The GET's `favorite-created` onEvent upserts the cards into the
    // browser list cache. fanOut:false prevents re-relay (the POST already
    // handled cross-instance relay).
    await FavoritesCreateRepository.emitFavoriteCardsCreated({
      skillId: await SkillsRepository.resolveCanonicalSkillId(
        parseSkillId(requestData.skillId).skillId,
      ),
      user,
      logger,
      locale,
    });
  }
}
