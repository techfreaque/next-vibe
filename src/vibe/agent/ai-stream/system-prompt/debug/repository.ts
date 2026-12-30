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
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type DefaultFolderId,
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "../../../../core/execution-context";
import { getEnvAvailability } from "../../../availability/env-availability";
import {
  CHAT_MESSAGE_COLUMNS,
  chatFolders,
  chatMessages,
  chatThreads,
} from "../../../chat/db";
import { canViewThread } from "../../../chat/permissions/permissions";
import { getMemoryBudget } from "../../../cortex/memory-budget";
import { loadRawEmbeddingScores } from "../../../cortex/system-prompt";
import {
  getBestImageGenModel,
  type ImageGenModelSelection,
  imageGenReferenceSupport,
} from "../../../media/image-generation/models";
import { IMAGE_PROMPT_LIMITS } from "../../../media/image-generation/prompt-limits";
import { StudioDefaultsRepository } from "../../../media/media-studio/defaults/repository";
import {
  getBestMusicGenModel,
  type MusicGenModelSelection,
} from "../../../media/music-generation/models";
import { getMusicPromptLimit } from "../../../media/music-generation/prompt-limits";
import {
  getBestVideoGenModel,
  videoGenModelRequiresImage,
  type VideoGenModelSelection,
} from "../../../media/video-generation/models";
import { getVideoPromptLimit } from "../../../media/video-generation/prompt-limits";
import { getModelPrice } from "../../../models/models";
import { mediaRefusalQuote } from "../../../models/pricing/media-refusal";
import { resolveSkillFavoriteContext } from "../../../skills/resolve/resolver";
import { resolveTurnSlot } from "../../../skills/resolve/turn-slot";
import { type ChatModelId, getChatModelById } from "../../models";
import {
  type BridgeContext,
  ModalityResolver,
} from "../../repository/model-choice/modality-resolver";
import { resolveEffectiveCompactTrigger } from "../../repository/setup/compact-trigger";
import { buildSystemPrompt, createMetadataSystemMessage } from "../builder";
import type { SystemPromptDebugResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export async function buildDebugSystemPrompt({
  rootFolderId,
  memoryDisabled,
  memoryLimit,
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
  memoryDisabled?: boolean;
  /** Already held to the model that asks (a chat in a remote folder). */
  memoryLimit?: number;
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
    let threadModel: ChatModelId | undefined;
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
      threadModel = thread.defaultModel ?? undefined;
    }

    // The slot the next message in this chat would run with.
    const userId = user.isPublic ? undefined : user.id;
    const [favorite, availability] = await Promise.all([
      resolveTurnSlot({
        user,
        favoriteIdOverride: undefined,
        clientFavorite: null,
        threadId,
        isIncognito: false,
        hasHistory: false,
        interactive: true,
        skill: skillId,
        model: threadModel,
        logger,
      }),
      getEnvAvailability(),
    ]);

    const [{ skill, customSkill }, studioModels] = await Promise.all([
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

    const chosenMemory =
      favorite?.memoryLimit ?? customSkill?.memoryLimit ?? null;
    const chatModel = threadModel ? getChatModelById(threadModel) : undefined;
    const chatMemoryLimit = chatModel
      ? getMemoryBudget({
          memoryLimit: chosenMemory,
          conversationLength: resolveEffectiveCompactTrigger({
            modelConfig: chatModel,
            favorite,
            customSkill,
            skill: skillId,
          }),
          model: chatModel,
        }).usedTokens
      : chosenMemory;
    const memoryOff = memoryDisabled || favorite?.memoryEnabled === false;
    const [{ systemPrompt, trailingSystemMessage }, rawScores, threadMsgs] =
      await Promise.all([
        buildSystemPrompt({
          // Thread-less, but keeps an E2E fixture scope for any provider call.
          toolExecutionContext: {
            ...rootlessToolExecutionContext(),
            memoryDisabled: memoryOff,
            fixtureScopeId: toolExecutionContext.fixtureScopeId,
          },
          skillId: skillId ?? null,
          excludeMemories: memoryOff,
          memoryLimit: memoryLimit ?? chatMemoryLimit,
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
