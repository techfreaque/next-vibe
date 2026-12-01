/**
 * Favorites Create Repository
 * Database operations for creating new favorites
 */

import "server-only";

import { and, eq, max, sql } from "drizzle-orm";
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
import type { EndpointLogger } from "next-vibe/logger/types";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import {
  ensureUniqueSlug,
  formatSkillId,
  generateFavoriteSlug,
  parseSkillId,
} from "../../../chat/slugify";
import { DEFAULT_IMAGE_GEN_MODEL_SELECTION } from "../../../image-generation/constants";
import type { ImageGenModelSelection } from "../../../image-generation/models";
import { DEFAULT_STT_MODEL_SELECTION } from "../../../speech-to-text/constants";
import type { SttModelSelection } from "../../../speech-to-text/models";
import { DEFAULT_TTS_MODEL_SELECTION } from "../../../text-to-speech/constants";
import type { VoiceModelSelection } from "../../../text-to-speech/models";
import { DEFAULT_SKILLS } from "../../config";
import { pickSkillVariant } from "../../pick-variant";
import { SkillsRepository } from "../../repository";
import { chatFavorites } from "../db";
import { reconcileVariantsMode } from "../variants-mode";
import createDefinitions, {
  type FavoriteCreateRequestOutput,
  type FavoriteCreateResponseOutput,
} from "./definition";
import { type FavoriteCreateT, scopedTranslation } from "./i18n";

function isSelectionEqual<T>(a: T, b: T): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function normalizeTtsSelection(
  sel: VoiceModelSelection | null,
): VoiceModelSelection | null {
  if (!sel) {
    return null;
  }
  if (isSelectionEqual(sel, DEFAULT_TTS_MODEL_SELECTION)) {
    return null;
  }
  return sel;
}

function normalizeSttSelection(
  sel: SttModelSelection | null,
): SttModelSelection | null {
  if (!sel) {
    return null;
  }
  if (isSelectionEqual(sel, DEFAULT_STT_MODEL_SELECTION)) {
    return null;
  }
  return sel;
}

function normalizeImageGenSelection(
  sel: ImageGenModelSelection | null,
): ImageGenModelSelection | null {
  if (!sel) {
    return null;
  }
  if (isSelectionEqual(sel, DEFAULT_IMAGE_GEN_MODEL_SELECTION)) {
    return null;
  }
  return sel;
}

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

  /** First free `baseSlug`, `baseSlug-2`, ... within this user's favorites. */
  static async nextFreeSlug(userId: string, baseSlug: string): Promise<string> {
    const existingSlugs = await db
      .select({ slug: chatFavorites.slug })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, userId),
          sql`${chatFavorites.slug} LIKE ${`${baseSlug}%`}`,
        ),
      );
    return ensureUniqueSlug(
      baseSlug,
      existingSlugs.map((r) => r.slug),
    );
  }

  /**
   * Insert a new favorite row. A concurrent create can claim the same free
   * slug between the slug lookup and the insert (e.g. a double click on
   * "add"); on that (userId, slug) conflict the next free slug is taken
   * instead of failing the create.
   */
  private static async insertWithFreeSlug(
    values: typeof chatFavorites.$inferInsert & { userId: string },
    baseSlug: string,
  ): Promise<(typeof chatFavorites.$inferSelect)[]> {
    const maxAttempts = 5;
    let slug = values.slug ?? baseSlug;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const inserted = await db
        .insert(chatFavorites)
        .values({ ...values, slug })
        .onConflictDoNothing({
          target: [chatFavorites.userId, chatFavorites.slug],
        })
        .returning();
      if (inserted.length > 0 || attempt === maxAttempts) {
        return inserted;
      }
      slug = await FavoritesCreateRepository.nextFreeSlug(
        values.userId,
        baseSlug,
      );
    }
    return [];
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

      // Store model selections normalized: null = not set / cascade to skill variant or platform default
      let voiceToStore = normalizeTtsSelection(
        data.voiceModelSelection ?? null,
      );
      let sttModelSelectionToStore = normalizeSttSelection(
        data.sttModelSelection ?? null,
      );
      let imageVisionModelSelectionToStore =
        data.imageVisionModelSelection ?? null;
      let videoVisionModelSelectionToStore =
        data.videoVisionModelSelection ?? null;
      let audioVisionModelSelectionToStore =
        data.audioVisionModelSelection ?? null;

      let imageGenModelSelectionToStore = normalizeImageGenSelection(
        data.imageGenModelSelection ?? null,
      );
      let musicGenModelSelectionToStore = data.musicGenModelSelection ?? null;
      let videoGenModelSelectionToStore = data.videoGenModelSelection ?? null;
      // A favorite of a skill is a thin pointer: its PRIMARY chat model resolves
      // through the skill→variant cascade at read time (resolveFavorite). So a
      // chat selection that merely echoes the skill's (resolved) variant is
      // nulled here — the favorite stays a pointer and never freezes a stale
      // model. A genuinely-overriding selection is kept as provided.
      let modelSelectionToStore = data.modelSelection ?? null;
      if (modelSelectionToStore && character) {
        const skillVariant = pickSkillVariant(
          character.variants,
          effectiveVariantId,
        );
        if (
          skillVariant?.modelSelection &&
          JSON.stringify(modelSelectionToStore) ===
            JSON.stringify(skillVariant.modelSelection)
        ) {
          modelSelectionToStore = null;
        }
      }
      if (effectiveVariantId && resolvedSkillId) {
        const skillResult = await SkillsRepository.getSkillById(
          { id: resolvedSkillId },
          user,
          logger,
          locale,
          "favorite-create",
        );
        if (skillResult.success) {
          const variant = skillResult.data.variants.find(
            (v) => v.id === effectiveVariantId,
          );
          if (variant) {
            // Seed per-modality selections from variant if not explicitly provided
            if (!voiceToStore && variant.voiceModelSelection) {
              voiceToStore = normalizeTtsSelection(variant.voiceModelSelection);
            }
            if (!sttModelSelectionToStore && variant.sttModelSelection) {
              sttModelSelectionToStore = normalizeSttSelection(
                variant.sttModelSelection,
              );
            }
            if (
              !imageVisionModelSelectionToStore &&
              variant.imageVisionModelSelection
            ) {
              imageVisionModelSelectionToStore =
                variant.imageVisionModelSelection;
            }
            if (
              !videoVisionModelSelectionToStore &&
              variant.videoVisionModelSelection
            ) {
              videoVisionModelSelectionToStore =
                variant.videoVisionModelSelection;
            }
            if (
              !audioVisionModelSelectionToStore &&
              variant.audioVisionModelSelection
            ) {
              audioVisionModelSelectionToStore =
                variant.audioVisionModelSelection;
            }
            if (
              !imageGenModelSelectionToStore &&
              variant.imageGenModelSelection
            ) {
              imageGenModelSelectionToStore = normalizeImageGenSelection(
                variant.imageGenModelSelection,
              );
            }
            if (
              !musicGenModelSelectionToStore &&
              variant.musicGenModelSelection
            ) {
              musicGenModelSelectionToStore = variant.musicGenModelSelection;
            }
            if (
              !videoGenModelSelectionToStore &&
              variant.videoGenModelSelection
            ) {
              videoGenModelSelectionToStore = variant.videoGenModelSelection;
            }
          }
        }
      }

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
      const slug =
        forcedSlug ??
        (await FavoritesCreateRepository.nextFreeSlug(userId, baseSlug));

      // Normalize skillId to its canonical slug form (never store UUIDs)
      const canonicalSkillId =
        await SkillsRepository.resolveCanonicalSkillId(resolvedSkillId);

      const insertValues = {
        userId,
        slug,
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
      } satisfies typeof chatFavorites.$inferInsert;

      // When relaying a remote create, the slug is forced to match the origin instance.
      // Use upsert so a pre-existing stale row with the same slug gets refreshed rather
      // than throwing a unique-constraint violation.
      const [favorite] = forcedSlug
        ? await db
            .insert(chatFavorites)
            .values(insertValues)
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
        : await FavoritesCreateRepository.insertWithFreeSlug(
            insertValues,
            baseSlug,
          );

      if (!favorite) {
        return fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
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
