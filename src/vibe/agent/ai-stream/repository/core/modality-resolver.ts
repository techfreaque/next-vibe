/**
 * Modality Resolver
 * Resolves bridge models via cascade: favorite → skill → system default
 */
import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { UNKNOWN_NAME_LIMIT } from "next-vibe/execute-tool/repository/closest-names";
import { isAgentAccessSuspended } from "next-vibe/identity/auth/account-access";
import { scopedTranslation as authTranslation } from "next-vibe/identity/auth/i18n";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import { isUuid, parseSkillId } from "../../../chat/slugify";
import { type AgentEnvAvailability } from "../../../env-availability";
import { getEnvAvailability } from "../../../env-availability";
import { DEFAULT_IMAGE_GEN_MODEL_SELECTION } from "../../../image-generation/constants";
import type { ImageGenModelSelection } from "../../../image-generation/models";
import {
  type StudioImageDefaults,
  inheritedMediaModel,
  type MediaModelSource,
  studioImageModelSelection,
  type StudioVideoDefaults,
  studioVideoModelSelection,
} from "../../../media-studio/defaults/apply";
import type { Modality } from "../../../models/enum";
import {
  ApiProvider,
  isModelOptionTokenBased,
  isModelProviderAvailable,
  type ModelOptionTokenBased,
} from "../../../models/models";
import { DEFAULT_MUSIC_GEN_MODEL_SELECTION } from "../../../music-generation/constants";
import type { MusicGenModelSelection } from "../../../music-generation/models";
import { DEFAULT_SKILLS, type SkillVariant } from "../../../skills/config";
import { NO_SKILL_ID, SKILLS_LIST_ALIAS } from "../../../skills/constants";
import { ModelSelectionType } from "../../../skills/enum";
import type {
  ChatFavorite,
  FavoriteConfig,
} from "../../../skills/favorites/db";
import {
  buildFavoriteConfig,
  resolveFavoriteConfig,
} from "../../../skills/favorites/repository";
import { resolveFavorite, resolveSkillVariant } from "../../../skills/resolver";
import { skillIdForName, skillNamesFor } from "../../../skills/skill-names";
import { DEFAULT_STT_MODEL_SELECTION } from "../../../speech-to-text/constants";
import {
  getBestSttModel,
  type SttModelId,
  type SttModelOption,
  type SttModelSelection,
} from "../../../speech-to-text/models";
import { DEFAULT_TTS_MODEL_SELECTION } from "../../../text-to-speech/constants";
import {
  type TtsModelId,
  type VoiceModelSelection,
} from "../../../text-to-speech/models";
import { DEFAULT_VIDEO_GEN_MODEL_SELECTION } from "../../../video-generation/constants";
import type { VideoGenModelSelection } from "../../../video-generation/models";
import {
  DEFAULT_AUDIO_VISION_MODEL_SELECTION,
  DEFAULT_IMAGE_VISION_MODEL_SELECTION,
  DEFAULT_VIDEO_VISION_MODEL_SELECTION,
  FORMER_DEFAULT_VISION_MODEL_IDS,
  IMAGE_VISION_SERVABLE_DEFAULT_IDS,
  VIDEO_VISION_SERVABLE_DEFAULT_IDS,
} from "../../constants";
import {
  chatModelDefinitions,
  ChatModelId,
  chatModelOptionsPool,
  getBestChatModel,
  isRetiredChatModel,
  pickedChatModelId,
  resolveChatModelForUser,
  resolveChatModelSuccessor,
} from "../../models";
import { isOpenRouterTextOnlyCatalogEndpoint } from "../../providers/openrouter/routing";
import type { AiStreamT } from "../../stream/i18n";
import {
  type AudioVisionModelId,
  type AudioVisionModelOption,
  filterAudioVisionModels,
  filterImageVisionModels,
  filterVideoVisionModels,
  getBestAudioVisionModel,
  type ImageVisionModelId,
  type ImageVisionModelOption,
  type VideoVisionModelId,
  type VideoVisionModelOption,
} from "../../vision-models";
import {
  alternativeModels,
  pickSameModelRoute,
} from "../handlers/vision-fallback";

/**
 * Fields read from an active skill variant for bridge model resolution.
 * All modality fields use ModelSelection types (same as favorites).
 * Resolved from the active SkillVariant at runtime by stream-setup.
 * modelSelection is optional: custom skills without a matched variant have no model selection.
 */
export type BridgeSkill = Partial<Pick<SkillVariant, "modelSelection">> &
  Pick<
    SkillVariant,
    | "voiceModelSelection"
    | "sttModelSelection"
    | "imageVisionModelSelection"
    | "videoVisionModelSelection"
    | "audioVisionModelSelection"
    | "imageGenModelSelection"
    | "musicGenModelSelection"
    | "videoGenModelSelection"
  > & {
    /** The skill belongs to the account that runs it (not built-in, not someone else's). */
    ownedByUser?: boolean;
  };

/** Fields read from favorite DB row for bridge model resolution (DB uses ModelSelectionSimple JSONB) */
export type BridgeFavorite = Pick<
  ChatFavorite,
  | "skillId"
  | "voiceModelSelection"
  | "sttModelSelection"
  | "imageVisionModelSelection"
  | "videoVisionModelSelection"
  | "audioVisionModelSelection"
  | "imageGenModelSelection"
  | "musicGenModelSelection"
  | "videoGenModelSelection"
>;

/** A media model selection and where it comes from. */
export interface MediaModelPick<T> {
  selection: T;
  source: MediaModelSource;
}

export interface BridgeContext {
  skill: BridgeSkill | null;
  favorite: BridgeFavorite | null;
  /**
   * The account's saved Studio default models. They rank after the user's own
   * favorite and own skill, and before the pick of a built-in or shared skill
   * (inheritedMediaModel in media-studio/defaults).
   */
  studioImageModel?: StudioImageDefaults["model"];
  studioVideoModel?: StudioVideoDefaults["model"];
}

/**
 * A type alias, NOT an interface: this rides an endpoint payload (message
 * metadata), so it must be assignable to `WidgetData`, whose record arm is
 * `{ [key: string]: WidgetData }`. TypeScript grants an implicit index signature
 * to object type aliases but never to interfaces, so an interface here is
 * unassignable at every erased payload boundary.
 */
// eslint-disable-next-line typescript/consistent-type-definitions, @typescript-eslint/consistent-type-definitions -- Must be a type alias, not an interface: only aliases get the implicit index signature that makes this assignable to WidgetData on an endpoint payload. See above.
export type MessageVariant = {
  modality: Modality;
  content: string; // text content or storage URL
  modelId:
    | ChatModelId
    | SttModelId
    | TtsModelId
    | ImageVisionModelId
    | VideoVisionModelId
    | AudioVisionModelId;
  creditCost?: number;
  createdAt: string; // ISO timestamp
  bridgeType?: BridgeType; // set for gap-fill variants so the UI can pick the right label/icon
  /** Attachment this text variant describes (bridged attachments only). */
  attachmentId?: string;
};

export type BridgeType = "stt" | "vision" | "translation" | "tts";

/**
 * Resolve the chat model ID from already-loaded favorite + skill data.
 * Priority: favorite.modelSelection → skill variant.modelSelection → null.
 * without it being pre-computed on toolExecutionContext.
 */
/**
 * Resolve chat model ID from already-loaded favorite config and skill variant.
 * No DB access - callers must resolve favorite/skill data before calling.
 * Cascade: favorite.modelSelection → skillVariant.modelSelection → null.
 */
export function resolveChatModelId(
  favoriteModelSelection: ChatFavorite["modelSelection"] | undefined,
  skillVariantModelSelection: SkillVariant["modelSelection"] | undefined,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ChatModelId | null {
  // A MANUAL pick is that model (or its successor), never a filter match:
  // the stream refuses an unservable pick by name before any charge (prod
  // e2e 2026-12-18: the Uncensored variant's uncensored-lm pick ran as
  // glm-5.3-uncensored where uncensored.ai had no key).
  const favoritePick = pickedChatModelId(
    favoriteModelSelection,
    user,
    availability,
  );
  if (favoritePick) {
    return favoritePick;
  }
  // Try favorite's modelSelection first
  if (favoriteModelSelection) {
    const best = getBestChatModel(favoriteModelSelection, user, availability);
    if (best) {
      return best.id;
    }
  }

  const variantPick = pickedChatModelId(
    skillVariantModelSelection,
    user,
    availability,
  );
  if (variantPick) {
    return variantPick;
  }
  // Fall back to skill variant's modelSelection
  if (skillVariantModelSelection) {
    const best = getBestChatModel(
      skillVariantModelSelection,
      user,
      availability,
    );
    if (best) {
      return best.id;
    }
  }

  return null;
}

/**
 * THE canonical model+skill resolver for every AI-stream entry (interactive,
 * ai-run, revival, task-completion). Callers must supply EXACTLY ONE source:
 *
 *   1. Explicit `model` (+ `skill`, defaulting to NO_SKILL_ID) — the frontend
 *      path: the client already resolved its model, so pass it through.
 *   2. A favorite (`favoriteId` or a pre-loaded `favoriteConfig`) — resolves the
 *      model from the favorite's modelSelection, falling back to its skill
 *      variant's model; the skill is the favorite's skillId.
 *   3. A skill variant id alone (`skill`) — resolves the model from that
 *      variant's modelSelection.
 *
 * Passing an explicit `model` together with a favorite/skill-variant source is
 * ambiguous (two model sources) → error. Passing none → error. Exactly one wins.
 */
function isChatModelIdString(id: string): id is ChatModelId {
  return Object.hasOwn(chatModelDefinitions, id);
}

export async function resolveModelSkill(params: {
  model: ChatModelId | undefined;
  /** Source 1: skill ID (no variant) accompanying an explicit model.
   *  Source 3: a skill-VARIANT id used ALONE to resolve the model. */
  skill: string | undefined;
  favoriteId: string | undefined;
  favoriteConfig: FavoriteConfig | null;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  t: AiStreamT;
  /** A model's own tool call (ai-run via the AI loop) gets refusals back as
   *  its tool result; only those refusals are model outcomes, not warnings. */
  modelCaller?: boolean;
}): Promise<
  ResponseType<{
    model: ChatModelId;
    skill: string;
    favoriteConfig: FavoriteConfig | null;
  }>
> {
  const { model, skill, favoriteId, favoriteConfig, user, locale, logger, t } =
    params;
  if (await isAgentAccessSuspended(user)) {
    const { t: authT } = authTranslation.scopedT(locale);
    return fail({
      message: authT("errors.invalid_session"),
      errorType: ErrorResponseTypes.UNAUTHORIZED,
    });
  }

  // ── Exclusivity guard: EXACTLY ONE *model source*. The three sources are
  //   1. explicit `model` (+ its own `skill` id),
  //   2. `favoriteId` (resolve the model from that favorite),
  //   3. a `skill` variant id ALONE.
  // These three are mutually exclusive: model+favoriteId, favoriteId+skill, and
  // model+skill(as a variant) are all ambiguous. NOTE: `favoriteConfig` is NOT a
  // model source here — it is downstream context (tools/prompt) that a caller may
  // pass alongside an explicit `model`; only `favoriteId` triggers favorite-based
  // resolution. (A pre-loaded favoriteConfig with NO favoriteId/model/skill is the
  // sub-agent override path — handled as a resolution fallback below.)
  const modelSources = [
    Boolean(model),
    Boolean(favoriteId),
    Boolean(skill) && !model,
  ].filter(Boolean).length;
  if (modelSources > 1) {
    logger.error(
      "[resolveModelSkill] Ambiguous — more than one model source provided",
      {
        model,
        skill,
        favoriteId,
      },
    );
    return fail({
      message: t("headless.errors.ambiguousModel"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }

  // ── 1. Explicit model + its skill id (frontend already resolved both).
  // favoriteConfig rides through untouched as downstream context.
  // A legacy id (stale settings/thread default, API caller) resolves to its
  // successor when the successor is servable — otherwise it is kept as-is.
  if (model) {
    const resolvedModel =
      resolveChatModelSuccessor(model) === model
        ? model
        : resolveChatModelForUser(model, user, await getEnvAvailability());
    if (isRetiredChatModel(resolvedModel)) {
      return retiredModelError(resolvedModel, t);
    }
    if (resolvedModel !== model) {
      logger.debug("[resolveModelSkill] Legacy model resolved to successor", {
        from: model,
        to: resolvedModel,
      });
    }
    return success({
      model: resolvedModel,
      skill: skill ?? NO_SKILL_ID,
      favoriteConfig,
    });
  }

  const availability = await getEnvAvailability();

  // ── 2. Favorite → model (favorite modelSelection, skill-variant fallback) ─
  {
    if (favoriteId && !user.isPublic && user.id) {
      // Built-in skill or skill__variant passed as favoriteId without an
      // explicit skill (prod 2026-12-14 lBxFuSbES08I3irP: "thea__hacker"):
      // check whether the user actually owns a matching favorite, and if not,
      // route it through step 3 as a skill instead of failing with 404.
      const builtInSkillInFavoriteId =
        !skill &&
        !isUuid(favoriteId) &&
        DEFAULT_SKILLS.some(
          (entry) => entry.id === parseSkillId(favoriteId).skillId,
        );
      if (
        builtInSkillInFavoriteId &&
        (await resolveFavoriteConfig(favoriteId, user.id)) === null
      ) {
        logger.info(
          "[resolveModelSkill] Built-in skill passed as favoriteId, using it as the skill",
          {
            favoriteId,
            isPublic: user.isPublic,
          },
        );
        return resolveModelSkill({
          ...params,
          favoriteId: undefined,
          skill: favoriteId,
        });
      }
      const resolved = await resolveFavorite(
        favoriteId,
        user.id,
        user,
        logger,
        locale,
        skill,
      );
      if (!resolved) {
        if (!skill) {
          return withRouteFailureSource(
            fail({
              message: t("headless.errors.favoriteNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            }),
            "handler-result",
            "model-source-favorite-not-found",
          );
        }
        // Scheduled pulse tasks (e.g. Dreaming) may hold a deleted favorite or
        // legacy skill slug in favoriteId alongside an explicit skill; fall
        // through to step 3 so the skill still runs.
      } else {
        if (isRetiredChatModel(resolved.model)) {
          return retiredModelError(resolved.model, t);
        }
        return success({
          model: resolved.model,
          skill: resolved.skill,
          favoriteConfig: resolved.favoriteConfig,
        });
      }
    }
    if (favoriteConfig) {
      const skillVariant = await resolveSkillVariant(
        undefined,
        // Prefer the favorite's own variantId column; fall back to a variant
        // merged into its skillId. A bare (config-loaded) skillId carries no
        // variant, so parsing alone picked the skill's DEFAULT variant.
        favoriteConfig.variantId ??
          parseSkillId(favoriteConfig.skillId).variantId,
      );
      const resolvedModel = resolveChatModelId(
        favoriteConfig.modelSelection ?? undefined,
        skillVariant?.modelSelection ?? undefined,
        user,
        availability,
      );
      if (resolvedModel) {
        return success({
          model: resolvedModel,
          skill: favoriteConfig.skillId,
          favoriteConfig,
        });
      }
    }
  }

  // ── 3. Skill variant id alone → its model + a skill-derived favoriteConfig.
  // The favoriteConfig is resolved FROM the skill (not passed) so downstream
  // setup gets the skill's identity for its tool/model cascades.
  if (skill) {
    const skillVariant = await resolveSkillVariant(skill, null);
    if (!skillVariant && isChatModelIdString(skill)) {
      // A model id passed as the skill (prod 2026-11-27: skill
      // "gemini-4-carbon"): the caller meant that model. Run it as an
      // explicit model with no skill instead of refusing the turn.
      logger.info(
        "[resolveModelSkill] Model id passed as skill, using it as the model",
        {
          skill,
          isPublic: user.isPublic,
        },
      );
      return resolveModelSkill({ ...params, model: skill, skill: undefined });
    }
    if (!skillVariant && params.modelCaller) {
      // A model often passes the shown name ("Contract Reviewer") or a
      // favorite's slug. Both name exactly one thing the caller can run.
      const namedSkill = await skillIdForName(skill, user);
      if (namedSkill) {
        return resolveModelSkill({ ...params, skill: namedSkill });
      }
      if (
        !favoriteId &&
        !user.isPublic &&
        user.id &&
        (await resolveFavoriteConfig(skill, user.id))
      ) {
        return resolveModelSkill({
          ...params,
          favoriteId: skill,
          skill: undefined,
        });
      }
    }
    if (!skillVariant) {
      // Unknown skill id (AI callers invent ones like "chatgpt"): say so, so
      // the caller can pick a real one instead of reading "model or skill
      // required" although it passed a skill.
      // A model calling ai-run reads this refusal as its tool result and can
      // pick a real skill (prod 12-08 02:14: GLM invented "manga-hunter").
      const missingSkillLog = params.modelCaller
        ? (message: string, metadata: Record<string, LoggerMetadata>): void =>
            logger.info(OperationalOutcome.MODEL_SKILL_LOOKUP_REFUSED, {
              reason: message,
              ...metadata,
            })
        : (message: string, metadata: Record<string, LoggerMetadata>): void =>
            logger.warn(message, metadata);
      missingSkillLog("[resolveModelSkill] Skill not found", {
        skill,
        isPublic: user.isPublic,
        refusalDetail: {
          hasExplicitModel: model !== undefined,
          requestedVariant: parseSkillId(skill).variantId !== null,
          skillLength: skill.length,
          resolution: "skill-variant-lookup",
        },
      });
      return withRouteFailureSource(
        fail({
          message: t("run.post.skillNotFound", {
            skill: skill.slice(0, UNKNOWN_NAME_LIMIT),
            skills: (await skillNamesFor(skill, user)).join(", "),
            skillsTool: SKILLS_LIST_ALIAS,
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "model-source-skill-not-found",
        { requestedVariant: parseSkillId(skill).variantId !== null },
      );
    }
    const resolvedModel = resolveChatModelId(
      undefined,
      skillVariant?.modelSelection ?? undefined,
      user,
      availability,
    );
    if (resolvedModel) {
      return success({
        model: resolvedModel,
        skill,
        favoriteConfig: buildFavoriteConfig({ id: skill, skillId: skill }),
      });
    }
  }

  // ── None resolvable ────────────────────────────────────────────────────
  // Caller input problem (returned as a validation error), not a server bug.
  // Public users skip favorite lookup above, so log who asked.
  logger.warn(
    "[resolveModelSkill] No model could be resolved — need model, favorite, or skill",
    {
      hasModel: Boolean(model),
      favoriteId,
      skill,
      // A favoriteConfig / skill that WAS passed but yields no servable model
      // (env without that provider, model selection filtered out) reads very
      // differently from a caller that sent nothing at all.
      hasFavoriteConfig: Boolean(favoriteConfig),
      favoriteConfigSkillId: favoriteConfig?.skillId,
      hasFavoriteId: Boolean(favoriteId),
      favoriteLookupAvailable: !user.isPublic,
      reason:
        skill || favoriteConfig
          ? "no servable model for the given skill/favorite"
          : "caller sent no model, favorite or skill",
      isPublic: user.isPublic,
    },
  );
  return fail({
    message: t("headless.errors.missingModelOrSkill"),
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
}

function retiredModelError(
  model: ChatModelId,
  t: AiStreamT,
): ResponseType<never> {
  return fail({
    message: t("errors.modelRetired", {
      model: chatModelDefinitions[model].name,
    }),
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
}

/** Compares a catalog id with a role-pool id (different enums, same values). */
function isSameId(a: string, b: string): boolean {
  return a === b;
}

export class ModalityResolver {
  /**
   * Cascade: favorite → skill (selection) → system default
   * Used by bridge models (STT, TTS, vision). A level with a MANUAL pick ends
   * the cascade: the pick runs or nothing does (null, refused by name). It is
   * never replaced by the next level's model or the system default (Max
   * 2026-12-18: never substitute).
   */
  private static cascadeBridgeModel<
    TSelection extends { selectionType: string },
    TOption,
  >(
    favoriteSelection: TSelection | null | undefined,
    skillSelection: TSelection | null | undefined,
    defaultSelection: TSelection,
    getBest: (
      sel: TSelection,
      user: JwtPayloadType,
      availability: AgentEnvAvailability,
    ) => TOption | null,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): TOption | null {
    for (const selection of [favoriteSelection, skillSelection]) {
      if (!selection) {
        continue;
      }
      const resolved = getBest(selection, user, availability);
      if (resolved || selection.selectionType === ModelSelectionType.MANUAL) {
        return resolved;
      }
    }
    return getBest(defaultSelection, user, availability);
  }

  /** Resolve STT model: favorite → skill variant → system default */
  static resolveSttModel(
    ctx: BridgeContext,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): SttModelOption | null {
    return this.cascadeBridgeModel(
      ctx.favorite?.sttModelSelection,
      ctx.skill?.sttModelSelection,
      DEFAULT_STT_MODEL_SELECTION,
      (sel, u, avail) => getBestSttModel(sel, u, avail),
      user,
      availability,
    );
  }

  /**
   * The system's own pick when no selection resolves (the default model is
   * not servable on this instance): the first servable model of `priority`.
   * Only for a turn where nobody picked a model; never after a failure.
   */
  private static servableDefault<
    TId extends string,
    TOption extends { id: TId },
  >(priority: readonly TId[], available: TOption[]): TOption | null {
    for (const id of priority) {
      const option = available.find((m) => m.id === id);
      if (option) {
        return option;
      }
    }
    return null;
  }

  /**
   * Another servable route of the SAME model after the routes in `tried`
   * failed or refused (same-model provider failover). Never another model
   * (Max 2026-12-18); null when no route of this model is left.
   */
  static nextSameModelRoute<TOption extends ModelOptionTokenBased>(
    model: TOption,
    tried: readonly ModelOptionTokenBased[],
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
    routeOk: (route: ModelOptionTokenBased) => boolean = () => true,
  ): TOption | null {
    const isAdmin =
      !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
    const modelId: string = model.id;
    const routes = chatModelOptionsPool.filter(
      (option): option is Extract<typeof option, ModelOptionTokenBased> =>
        isSameId(option.id, modelId) &&
        isModelOptionTokenBased(option) &&
        (option.adminOnly !== true || isAdmin) &&
        isModelProviderAvailable(option, availability) &&
        routeOk(option),
    );
    const next = pickSameModelRoute({ modelId, routes, tried });
    return next ? { ...model, ...next, id: model.id } : null;
  }

  /**
   * Model-facing reason when no vision model resolves: names an unservable
   * pick and the models that can take this modality, else says none is set.
   */
  static noVisionModelReason(
    modality: Modality,
    ctx: BridgeContext,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): string {
    const pick = this.unservableVisionPick(modality, ctx, user, availability);
    if (!pick) {
      return `no ${modality} vision model configured — add one in favorite settings`;
    }
    const models = this.alternativeVisionModelNames(
      modality,
      pick.id,
      user,
      availability,
    );
    return `${pick.name} is the picked ${modality} vision model but cannot run on this instance, and it is not replaced by another model. Models that can describe ${modality}: ${models || "none available"}. The user can pick one of them in the favorite settings and send the ${modality} again`;
  }

  /**
   * Names of the other models that can describe this modality, least
   * filtered first, for the message after `failedId` refused or failed.
   */
  static alternativeVisionModelNames(
    modality: Modality,
    failedId: string,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): string {
    const pool: readonly (
      | ImageVisionModelOption
      | VideoVisionModelOption
      | AudioVisionModelOption
    )[] =
      modality === "video"
        ? filterVideoVisionModels(null, user, availability).filter(
            this.isVideoVisionRoute,
          )
        : modality === "audio"
          ? filterAudioVisionModels(null, user, availability)
          : filterImageVisionModels(null, user, availability).filter(
              this.isVisionRoute,
            );
    return alternativeModels(pool, failedId)
      .map((model) => model.name)
      .join(", ");
  }

  /**
   * The bridge context with stored copies of a former system default that
   * can no longer run removed (FORMER_DEFAULT_VISION_MODEL_IDS), so the
   * cascade goes on to the skill and today's default instead of turning the
   * copy into its selection's filter match.
   */
  private static withoutStaleDefaultCopies(
    modality: "image" | "video" | "audio",
    ctx: BridgeContext,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): BridgeContext {
    /** Manual id and first servable id of one level's selection. */
    const probe = (
      level: BridgeFavorite | BridgeSkill | null,
    ): { pickedId: string; firstId: string | undefined } | null => {
      if (modality === "video") {
        const selection = level?.videoVisionModelSelection;
        return selection?.selectionType === ModelSelectionType.MANUAL
          ? {
              pickedId: selection.manualModelId,
              firstId: filterVideoVisionModels(
                selection,
                user,
                availability,
              ).find(this.isVideoVisionRoute)?.id,
            }
          : null;
      }
      if (modality === "audio") {
        const selection = level?.audioVisionModelSelection;
        return selection?.selectionType === ModelSelectionType.MANUAL
          ? {
              pickedId: selection.manualModelId,
              firstId: filterAudioVisionModels(selection, user, availability)[0]
                ?.id,
            }
          : null;
      }
      const selection = level?.imageVisionModelSelection;
      return selection?.selectionType === ModelSelectionType.MANUAL
        ? {
            pickedId: selection.manualModelId,
            firstId: filterImageVisionModels(
              selection,
              user,
              availability,
            ).find(this.isVisionRoute)?.id,
          }
        : null;
    };
    const stale = (level: BridgeFavorite | BridgeSkill | null): boolean => {
      const found = probe(level);
      if (
        !found ||
        !FORMER_DEFAULT_VISION_MODEL_IDS[modality].includes(found.pickedId)
      ) {
        return false;
      }
      const chatId = z.enum(ChatModelId).safeParse(found.pickedId).data;
      const successorId: string | undefined = chatId
        ? resolveChatModelSuccessor(chatId)
        : undefined;
      return found.firstId !== found.pickedId && found.firstId !== successorId;
    };
    const field =
      modality === "video"
        ? "videoVisionModelSelection"
        : modality === "audio"
          ? "audioVisionModelSelection"
          : "imageVisionModelSelection";
    return {
      ...ctx,
      favorite:
        ctx.favorite && stale(ctx.favorite)
          ? { ...ctx.favorite, [field]: null }
          : ctx.favorite,
      skill:
        ctx.skill && stale(ctx.skill)
          ? { ...ctx.skill, [field]: null }
          : ctx.skill,
    };
  }

  /**
   * A MANUAL vision pick (the favorite's, else the skill's, in cascade
   * order) that cannot run on this instance. The resolvers then return null
   * and the caller refuses by name with the models that can (Max
   * 2026-12-18: never substitute); before, a MANUAL pick that could not run
   * quietly became its selection's filter match or the system default.
   * Null when the pick runs (itself or its catalog successor), when a
   * filter selection resolves, or when nothing was picked.
   */
  static unservableVisionPick(
    modality: Modality,
    ctx: BridgeContext,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): { id: string; name: string } | null {
    const levels =
      modality === "video"
        ? [
            ctx.favorite?.videoVisionModelSelection,
            ctx.skill?.videoVisionModelSelection,
          ].map((selection) => ({
            selection,
            first: (): string | undefined =>
              selection
                ? filterVideoVisionModels(selection, user, availability).find(
                    this.isVideoVisionRoute,
                  )?.id
                : undefined,
          }))
        : modality === "audio"
          ? [
              ctx.favorite?.audioVisionModelSelection,
              ctx.skill?.audioVisionModelSelection,
            ].map((selection) => ({
              selection,
              first: (): string | undefined =>
                selection
                  ? filterAudioVisionModels(selection, user, availability)[0]
                      ?.id
                  : undefined,
            }))
          : [
              ctx.favorite?.imageVisionModelSelection,
              ctx.skill?.imageVisionModelSelection,
            ].map((selection) => ({
              selection,
              first: (): string | undefined =>
                selection
                  ? filterImageVisionModels(selection, user, availability).find(
                      this.isVisionRoute,
                    )?.id
                  : undefined,
            }));
    for (const { selection, first } of levels) {
      if (!selection) {
        continue;
      }
      const resolvedId = first();
      if (selection.selectionType !== ModelSelectionType.MANUAL) {
        if (resolvedId) {
          return null;
        }
        continue;
      }
      const pickedId: string = selection.manualModelId;
      const chatId = z.enum(ChatModelId).safeParse(pickedId).data;
      const successorId: string | undefined = chatId
        ? resolveChatModelSuccessor(chatId)
        : undefined;
      if (
        resolvedId !== undefined &&
        (resolvedId === pickedId || resolvedId === successorId)
      ) {
        return null;
      }
      if (
        modality !== "text" &&
        FORMER_DEFAULT_VISION_MODEL_IDS[modality].includes(pickedId)
      ) {
        // A stored copy of a former system default, not the user's choice:
        // the next level (skill, then today's default) decides.
        continue;
      }
      return {
        id: pickedId,
        name: (chatId && chatModelDefinitions[chatId]?.name) ?? pickedId,
      };
    }
    return null;
  }

  /** Resolve image vision model: favorite → skill variant → system default */
  static resolveImageVisionModel(
    ctx: BridgeContext,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): ImageVisionModelOption | null {
    if (this.unservableVisionPick("image", ctx, user, availability)) {
      return null;
    }
    const context = this.withoutStaleDefaultCopies(
      "image",
      ctx,
      user,
      availability,
    );
    return (
      this.cascadeBridgeModel(
        context.favorite?.imageVisionModelSelection,
        context.skill?.imageVisionModelSelection,
        DEFAULT_IMAGE_VISION_MODEL_SELECTION,
        (sel, u, avail) =>
          filterImageVisionModels(sel, u, avail).find(this.isVisionRoute) ??
          null,
        user,
        availability,
      ) ??
      this.servableDefault(
        IMAGE_VISION_SERVABLE_DEFAULT_IDS,
        filterImageVisionModels(null, user, availability).filter(
          this.isVisionRoute,
        ),
      )
    );
  }

  /** Resolve video vision model: favorite → skill variant → system default */
  static resolveVideoVisionModel(
    ctx: BridgeContext,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): VideoVisionModelOption | null {
    if (this.unservableVisionPick("video", ctx, user, availability)) {
      return null;
    }
    const context = this.withoutStaleDefaultCopies(
      "video",
      ctx,
      user,
      availability,
    );
    return (
      this.cascadeBridgeModel(
        context.favorite?.videoVisionModelSelection,
        context.skill?.videoVisionModelSelection,
        DEFAULT_VIDEO_VISION_MODEL_SELECTION,
        (sel, u, avail) =>
          filterVideoVisionModels(sel, u, avail).find(
            this.isVideoVisionRoute,
          ) ?? null,
        user,
        availability,
      ) ??
      this.servableDefault(
        VIDEO_VISION_SERVABLE_DEFAULT_IDS,
        filterVideoVisionModels(null, user, availability).filter(
          this.isVideoVisionRoute,
        ),
      )
    );
  }

  static isVisionRoute(
    this: void,
    model: Pick<VideoVisionModelOption, "apiProvider" | "providerModel">,
  ): boolean {
    return (
      model.apiProvider !== ApiProvider.OPENROUTER ||
      !isOpenRouterTextOnlyCatalogEndpoint(model.providerModel)
    );
  }

  static isVideoVisionRoute(
    this: void,
    model: Pick<VideoVisionModelOption, "apiProvider" | "providerModel">,
  ): boolean {
    return ModalityResolver.isVisionRoute(model);
  }

  /** Resolve audio vision model: favorite → skill variant → system default */
  static resolveAudioVisionModel(
    ctx: BridgeContext,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
  ): AudioVisionModelOption | null {
    if (this.unservableVisionPick("audio", ctx, user, availability)) {
      return null;
    }
    const context = this.withoutStaleDefaultCopies(
      "audio",
      ctx,
      user,
      availability,
    );
    return this.cascadeBridgeModel(
      context.favorite?.audioVisionModelSelection,
      context.skill?.audioVisionModelSelection,
      DEFAULT_AUDIO_VISION_MODEL_SELECTION,
      (sel, u, avail) => getBestAudioVisionModel(sel, u, avail),
      user,
      availability,
    );
  }

  /**
   * Resolve TTS model selection via cascade without resolving to a model.
   * Priority (bridge): favorite → skill → clientVoiceModelId → default.
   * Pass `clientVoiceModelId` when the request carries an explicit voice preference.
   */
  /** Resolve the TTS voice selection: favorite → skill → system default. */
  static resolveTtsSelection(ctx: BridgeContext): VoiceModelSelection {
    return (
      ctx.favorite?.voiceModelSelection ??
      ctx.skill?.voiceModelSelection ??
      DEFAULT_TTS_MODEL_SELECTION
    );
  }

  /** Resolve the STT tool selection: favorite → skill → system default. */
  static resolveSttSelection(ctx: BridgeContext): SttModelSelection {
    return (
      ctx.favorite?.sttModelSelection ??
      ctx.skill?.sttModelSelection ??
      DEFAULT_STT_MODEL_SELECTION
    );
  }

  /** The image model pick and where it comes from: favorite → own skill → Studio default → other skill → system. */
  static resolveImageGenPick(
    ctx: BridgeContext,
  ): MediaModelPick<ImageGenModelSelection> {
    return this.mediaModelPick<ImageGenModelSelection>(ctx, {
      favorite: ctx.favorite?.imageGenModelSelection,
      skill: ctx.skill?.imageGenModelSelection,
      studio: studioImageModelSelection(ctx.studioImageModel),
      system: DEFAULT_IMAGE_GEN_MODEL_SELECTION,
    });
  }

  /** The music model pick and where it comes from. The Studio saves no music default. */
  static resolveMusicGenPick(
    ctx: BridgeContext,
  ): MediaModelPick<MusicGenModelSelection> {
    return this.mediaModelPick<MusicGenModelSelection>(ctx, {
      favorite: ctx.favorite?.musicGenModelSelection,
      skill: ctx.skill?.musicGenModelSelection,
      system: DEFAULT_MUSIC_GEN_MODEL_SELECTION,
    });
  }

  /** The video model pick and where it comes from: same order as images. */
  static resolveVideoGenPick(
    ctx: BridgeContext,
  ): MediaModelPick<VideoGenModelSelection> {
    return this.mediaModelPick<VideoGenModelSelection>(ctx, {
      favorite: ctx.favorite?.videoGenModelSelection,
      skill: ctx.skill?.videoGenModelSelection,
      studio: studioVideoModelSelection(ctx.studioVideoModel),
      system: DEFAULT_VIDEO_GEN_MODEL_SELECTION,
    });
  }

  private static mediaModelPick<T>(
    ctx: BridgeContext,
    picks: {
      favorite: T | null | undefined;
      skill: T | null | undefined;
      studio?: T | undefined;
      system: T;
    },
  ): MediaModelPick<T> {
    return picks.favorite
      ? { selection: picks.favorite, source: "favorite" }
      : inheritedMediaModel<T>({
          skill: picks.skill,
          skillIsOwn: ctx.skill?.ownedByUser === true,
          studio: picks.studio,
          system: picks.system,
        });
  }

  static resolveImageGenSelection(ctx: BridgeContext): ImageGenModelSelection {
    return this.resolveImageGenPick(ctx).selection;
  }

  static resolveMusicGenSelection(ctx: BridgeContext): MusicGenModelSelection {
    return this.resolveMusicGenPick(ctx).selection;
  }

  static resolveVideoGenSelection(ctx: BridgeContext): VideoGenModelSelection {
    return this.resolveVideoGenPick(ctx).selection;
  }
}
