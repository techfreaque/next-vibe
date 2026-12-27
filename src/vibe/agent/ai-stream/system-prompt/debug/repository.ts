import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type DefaultFolderId,
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "../../../../core/execution-context";
import {
  CHAT_MESSAGE_COLUMNS,
  chatFolders,
  chatMessages,
  chatThreads,
} from "../../../chat/db";
import { canViewThread } from "../../../chat/permissions/permissions";
import { chatSettings } from "../../../chat/settings/db";
import { isSkillVariantId, isUuid, parseSkillId } from "../../../chat/slugify";
import { loadRawEmbeddingScores } from "../../../cortex/system-prompt";
import { getEnvAvailability } from "../../../env-availability";
import {
  getBestImageGenModel,
  type ImageGenModelSelection,
  imageGenReferenceSupport,
} from "../../../image-generation/models";
import { IMAGE_PROMPT_LIMITS } from "../../../image-generation/prompt-limits";
import { StudioDefaultsRepository } from "../../../media-studio/defaults/repository";
import { mediaRefusalQuote } from "../../../models/media-refusal";
import { getModelPrice } from "../../../models/models";
import {
  getBestMusicGenModel,
  type MusicGenModelSelection,
} from "../../../music-generation/models";
import { getMusicPromptLimit } from "../../../music-generation/prompt-limits";
import {
  chatFavorites,
  FAVORITE_CONFIG_COLUMNS,
  type FavoriteConfig,
} from "../../../skills/favorites/db";
import { resolveSkillFavoriteContext } from "../../../skills/resolver";
import {
  getBestVideoGenModel,
  videoGenModelRequiresImage,
  type VideoGenModelSelection,
} from "../../../video-generation/models";
import { getVideoPromptLimit } from "../../../video-generation/prompt-limits";
import {
  type BridgeContext,
  ModalityResolver,
} from "../../repository/core/modality-resolver";
import { buildSystemPrompt, createMetadataSystemMessage } from "../builder";
import type { SystemPromptDebugResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

async function loadActiveFavorite(
  userId: string,
): Promise<FavoriteConfig | null> {
  const [settingsRow] = await db
    .select({ activeFavoriteId: chatSettings.activeFavoriteId })
    .from(chatSettings)
    .where(eq(chatSettings.userId, userId))
    .limit(1);
  const effectiveFavoriteId = settingsRow?.activeFavoriteId;
  if (!effectiveFavoriteId) {
    return null;
  }
  const { skillId: sid, variantId } = isSkillVariantId(effectiveFavoriteId)
    ? parseSkillId(effectiveFavoriteId)
    : { skillId: null, variantId: null };
  const favIdCondition = isUuid(effectiveFavoriteId)
    ? eq(chatFavorites.id, effectiveFavoriteId)
    : sid !== null
      ? and(
          eq(chatFavorites.skillId, sid),
          variantId !== null
            ? eq(chatFavorites.variantId, variantId)
            : sql`${chatFavorites.variantId} IS NULL`,
        )
      : eq(chatFavorites.slug, effectiveFavoriteId);
  const [favRow] = await db
    .select(FAVORITE_CONFIG_COLUMNS)
    .from(chatFavorites)
    .where(and(favIdCondition, eq(chatFavorites.userId, userId)))
    .limit(1);
  return favRow ?? null;
}

export async function buildDebugSystemPrompt({
  rootFolderId,
  userMessage,
  threadId,
  skillId,
  subFolderId,
  imageGenModelSelection,
  musicGenModelSelection,
  videoGenModelSelection,
  user,
  locale,
  logger,
  toolExecutionContext,
}: {
  rootFolderId: DefaultFolderId;
  userMessage?: string;
  threadId?: string;
  skillId?: string;
  subFolderId?: string;
  imageGenModelSelection: ImageGenModelSelection | null;
  musicGenModelSelection: MusicGenModelSelection | null;
  videoGenModelSelection: VideoGenModelSelection | null;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  /** Request context — carries the E2E fixture scope to provider calls. */
  toolExecutionContext: ToolExecutionContext;
}): Promise<ResponseType<SystemPromptDebugResponseOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  try {
    // A thread's messages feed the response (messageContextLines) — only for
    // threads the caller may read, never someone else's by guessing an id.
    if (threadId) {
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);
      const [folder] = thread?.folderId
        ? await db
            .select()
            .from(chatFolders)
            .where(eq(chatFolders.id, thread.folderId))
            .limit(1)
        : [];
      if (
        !thread ||
        !(await canViewThread(user, thread, folder ?? null, logger, locale))
      ) {
        return fail({
          message: t("get.errors.threadNotFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
    }

    // Load user's active favorite for cascade resolution (same as stream setup)
    const userId = user.isPublic ? undefined : user.id;
    const [favorite, availability] = await Promise.all([
      userId ? loadActiveFavorite(userId) : Promise.resolve(null),
      getEnvAvailability(),
    ]);

    const [{ skill }, studioModels] = await Promise.all([
      resolveSkillFavoriteContext({
        favoriteId: null,
        skillId,
        userId,
        favorite,
        restrictToVisible: true,
      }),
      userId ? StudioDefaultsRepository.load(userId, logger) : undefined,
    ]);
    const bridgeContext: BridgeContext = {
      skill,
      favorite,
      studioImageModel: studioModels?.image.model,
      studioVideoModel: studioModels?.video.model,
    };
    const effectiveImageGenModel = getBestImageGenModel(
      imageGenModelSelection ??
        ModalityResolver.resolveImageGenSelection(bridgeContext),
      user,
      availability,
    );
    const effectiveMusicGenModel = getBestMusicGenModel(
      musicGenModelSelection ??
        ModalityResolver.resolveMusicGenSelection(bridgeContext),
      user,
      availability,
    );
    const effectiveVideoGenModel = getBestVideoGenModel(
      videoGenModelSelection ??
        ModalityResolver.resolveVideoGenSelection(bridgeContext),
      user,
      availability,
    );

    const [{ systemPrompt, trailingSystemMessage }, rawScores, threadMsgs] =
      await Promise.all([
        buildSystemPrompt({
          // Thread-less, but keeps an E2E fixture scope for any provider call.
          toolExecutionContext: {
            ...rootlessToolExecutionContext(),
            fixtureScopeId: toolExecutionContext.fixtureScopeId,
          },
          skillId: skillId ?? null,
          user,
          logger,
          locale,
          rootFolderId,
          subFolderId: subFolderId ?? null,
          callMode: false,
          headless: false,
          subAgentDepth: 0,
          threadId: threadId ?? null,
          threadlessPreview: !threadId,
          mediaCapabilities: {
            nativeOutputs: [],
            imageGenModelName: effectiveImageGenModel?.name ?? null,
            musicGenModelName: effectiveMusicGenModel?.name ?? null,
            videoGenModelName: effectiveVideoGenModel?.name ?? null,
            modelSources: {
              image: imageGenModelSelection
                ? "favorite"
                : ModalityResolver.resolveImageGenPick(bridgeContext).source,
              music: musicGenModelSelection
                ? "favorite"
                : ModalityResolver.resolveMusicGenPick(bridgeContext).source,
              video: videoGenModelSelection
                ? "favorite"
                : ModalityResolver.resolveVideoGenPick(bridgeContext).source,
            },
            imageGenCreditCost: effectiveImageGenModel
              ? getModelPrice(effectiveImageGenModel)
              : null,
            musicGenCreditCost: effectiveMusicGenModel
              ? getModelPrice(effectiveMusicGenModel)
              : null,
            videoGenCreditCost: effectiveVideoGenModel
              ? getModelPrice(effectiveVideoGenModel)
              : null,
            imageGenPromptLimit: effectiveImageGenModel
              ? IMAGE_PROMPT_LIMITS[effectiveImageGenModel.id]
              : null,
            imageGenReference: effectiveImageGenModel
              ? imageGenReferenceSupport(effectiveImageGenModel)
              : null,
            musicGenPromptLimit: effectiveMusicGenModel
              ? getMusicPromptLimit(effectiveMusicGenModel.id)
              : null,
            videoGenPromptLimit: effectiveVideoGenModel
              ? getVideoPromptLimit(effectiveVideoGenModel.id)
              : null,
            imageGenIsSameAsChatModel: false,
            musicGenIsSameAsChatModel: false,
            videoGenIsSameAsChatModel: false,
            videoGenCapabilities: effectiveVideoGenModel
              ? {
                  requiresImage: videoGenModelRequiresImage(
                    effectiveVideoGenModel.id,
                  ),
                  supportedDurations: effectiveVideoGenModel.supportedDurations,
                  supportedAspectRatios:
                    effectiveVideoGenModel.supportedAspectRatios,
                  supportedResolutions:
                    effectiveVideoGenModel.supportedResolutions,
                  supportedFrameImages:
                    effectiveVideoGenModel.supportedFrameImages,
                  allowedPassthroughParameters:
                    effectiveVideoGenModel.allowedPassthroughParameters,
                  billedRefusal: mediaRefusalQuote(effectiveVideoGenModel),
                }
              : null,
          },
        }),
        userMessage && user.id
          ? loadRawEmbeddingScores(
              user.id,
              userMessage,
              logger,
              toolExecutionContext,
            )
          : Promise.resolve(undefined),
        threadId
          ? db
              .select(CHAT_MESSAGE_COLUMNS)
              .from(chatMessages)
              .where(eq(chatMessages.threadId, threadId))
          : Promise.resolve([] as (typeof chatMessages.$inferSelect)[]),
      ]);

    const timezone = "UTC";
    const messageContextLines: Record<string, string> = {};
    for (const msg of threadMsgs) {
      messageContextLines[msg.id] = createMetadataSystemMessage(
        msg,
        rootFolderId,
        timezone,
        logger,
      );
    }

    const totalChars = systemPrompt.length + trailingSystemMessage.length;

    return success({
      systemPrompt,
      trailingSystemMessage,
      charCount: totalChars,
      tokenEstimate: Math.ceil(totalChars / 4),
      cortexDiagnostics: rawScores
        ? {
            embeddingGenerated: rawScores.embeddingGenerated,
            topScores: rawScores.scores,
          }
        : undefined,
      messageContextLines:
        Object.keys(messageContextLines).length > 0
          ? messageContextLines
          : undefined,
    });
  } catch (error) {
    logger.error("Failed to build debug system prompt", parseError(error));
    return fail({
      message: t("get.errors.server.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
