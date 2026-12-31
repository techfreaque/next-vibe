/**
 * Image Generation Repository
 * Handles image generation via multiple AI providers
 */

import "server-only";

import {
  DefaultFolderId,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { CREDIT_VALUE_USD } from "@/products/constants";
import { formatCreditPrice } from "@/products/credit-money";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../../ai-stream/constants";
import { chatModelOptionsIndex } from "../../ai-stream/models";
import {
  recordAbsorbedProviderCharge,
  trackOpenRouterFetch,
} from "../../ai-stream/provider-costs/recorder";
import { AiStreamRepository } from "../../ai-stream/repository";
import { headlessCreditCost } from "../../ai-stream/repository/run-result";
import { isStreamAbort } from "../../ai-stream/repository/run-state/constants";
import type { HeadlessAiStreamResult } from "../../ai-stream/repository/setup/setup";
import type { AiStreamPostRequestOutput } from "../../ai-stream/stream/definition";
import { scopedTranslation as aiStreamScopedTranslation } from "../../ai-stream/stream/i18n";
import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { getEnvAvailability } from "../../availability/env-availability";
import { ChatMessageRole } from "../../chat/enum";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageUrl } from "../../chat/storage/url-utils";
import { ModelUtility } from "../../models/enum";
import { scopedTranslation as modelsScopedTranslation } from "../../models/i18n";
import { formatPromptChars } from "../../models/limits/prompt-limits";
import {
  ApiProvider,
  isModelOptionImageBased,
  isModelProviderAvailable,
  type ModelOptionImageBased,
  type ModelOptionTokenBased,
  servableModelNames,
} from "../../models/models";
import {
  mediaRefusalCredits,
  mediaRefusalProvider,
} from "../../models/pricing/media-refusal";
import {
  noModelChosenMessage,
  retiredModelMessage,
  unavailableModelMessage,
} from "../../models/selection/unavailable-model-message";
import { UncensoredConsentRepository } from "../../models/uncensored-consent/repository";
import { NO_SKILL_ID } from "../../skills/constants";
import { ContentLevel, ModelSelectionType } from "../../skills/enum";
import { buildFavoriteConfig } from "../../skills/favorites/repository";
import {
  fitImageDefaults,
  imageRouteSupport,
  type StudioImageDefaults,
} from "../media-studio/defaults/apply";
import { StudioDefaultsRepository } from "../media-studio/defaults/repository";
import {
  MediaStudioRepository,
  type ProviderJobIdRecorder,
  type StudioProgress,
} from "../media-studio/repository";
import { toStudioSettings } from "../media-studio/settings";
import { aimlapiSafetyIdentifier } from "../shared/aimlapi-safety-identifier";
import { ASPECT_RATIO_AUTO } from "../shared/aspect-ratio-presets";
import {
  type MediaDownload,
  readDeliveredMedia,
} from "../shared/delivered-media";
import { IMAGE_TOOL_MAX_PIXELS } from "../shared/image-format";
import { canDecodeImage } from "../shared/image-ops";
import {
  chargeMediaGeneration,
  checkMediaBalance,
  deductMediaCredits,
  keepsExplicitMediaModel,
  lessFilteredModelNames,
  mediaSourceUrl,
  type ResolvedMediaSource,
  resolveMediaSource,
  withStoredFilesHint,
} from "../shared/media-generation";
import { normalizeReferenceImageSource } from "../shared/media-input-normalize";
import {
  providerJobFailures,
  type SlowProviderJob,
} from "../shared/media-route-failover";
import {
  isMediaFailureLogged,
  type MediaProviderAttempt,
  type MediaReferenceTiming,
  recordMediaToolTiming,
  timeMediaReference,
} from "../shared/media-tool-timing";
import { normalizeProviderJobId } from "../shared/provider-job-id";
import { labelAiGeneratedImage } from "./ai-label";
import {
  aspectRatioToImageSize,
  describeAspectRatio,
  parseAspectRatio,
  snapAspectRatio,
} from "./aspect-ratio";
import { isAllBlackImage } from "./blank-image";
import { IMAGE_GEN_ALIAS } from "./constants";
import {
  type ImageGenerationPostRequestInput,
  type ImageGenerationPostRequestOutput,
  type ImageGenerationPostResponseOutput,
} from "./definition";
import {
  ImageQuality,
  type ImageQualityValue,
  ImageSize,
  type ImageSizeValue,
} from "./enum";
import type { ImageGenerationT } from "./i18n";
import { type ImageDimensions, readImageDimensions } from "./image-dimensions";
import {
  filterImageGenModels,
  getImageGenModelById,
  getImageGenModelDefinition,
  getImageGenRoutes,
  getImageModelRetirement,
  type ImageGenModelId,
  type ImageGenModelOption,
  type ImageGenModelSelection,
} from "./models";
import { priceImageGeneration } from "./pricing";
import { getImagePromptLimit } from "./prompt-limits";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
  isProviderModelUnderMaintenance,
  isRouteUnavailable,
} from "./provider-error";
import {
  AIMLAPI_IMAGE_ACCOUNT_POLICY,
  generateWithAimlapi,
} from "./providers/aimlapi";
import { generateWithFalAi } from "./providers/fal-ai";
import { generateImageWithModelsLab } from "./providers/modelslab";
import { generateWithOpenAI } from "./providers/openai";
import { generateWithOpenRouter } from "./providers/openrouter";
import { generateWithReplicate } from "./providers/replicate";
import { generateImageWithUnbottled } from "./providers/unbottled";
import {
  generateWithVenice,
  type VeniceImageResponseEvidence,
} from "./providers/venice";
import { checkReferenceLimits, formatAspectRatio } from "./reference-limits";
import {
  findUnusableReference,
  prepareExternalReference,
  sniffReferenceImageType,
} from "./reference-probe";
import { imageReferenceRefusal } from "./reference-refusal";

/** Plain-language size hint for token-based (headless) image models. */
const HEADLESS_SIZE_HINT: Record<typeof ImageSizeValue, string> = {
  [ImageSize.SQUARE_1024]: "square 1024x1024",
  [ImageSize.LANDSCAPE_1792]: "landscape 1792x1024",
  [ImageSize.PORTRAIT_1792]: "portrait 1024x1792",
};

/** Plain-language quality hint for token-based (headless) image models. */
const HEADLESS_QUALITY_HINT: Record<typeof ImageQualityValue, string> = {
  [ImageQuality.STANDARD]: "standard",
  [ImageQuality.HD]: "high detail",
};

/**
 * The size facts of a delivered file for the tool result. The AI must
 * describe the image by these, never by the ratio it asked for.
 */
function deliveredSize(dimensions: ImageDimensions | null): {
  width?: number;
  height?: number;
  outputAspectRatio?: string;
} {
  if (!dimensions) {
    return {};
  }
  return {
    width: dimensions.width,
    height: dimensions.height,
    outputAspectRatio: describeAspectRatio(dimensions.width, dimensions.height),
  };
}

/**
 * Log when a provider delivered a clearly different ratio than requested
 * (more than ~15 % off): that provider ignores or caps the ratio parameter.
 */
function logRatioMismatch(
  logger: EndpointLogger,
  model: string,
  provider: ApiProvider,
  requested: string | undefined,
  dimensions: ImageDimensions | null,
  generation: {
    operation: "create" | "edit";
    configuredSize?: string;
    originalAspectRatio?: string;
    originalSize?: string;
    providerStepEvidence?: {
      model: string;
      providerJobId?: string;
      providerEdgeId?: string;
      submittedSize?: string;
    };
  },
): void {
  if (!requested || !dimensions) {
    return;
  }
  const wanted = parseAspectRatio(requested);
  if (wanted === null) {
    return;
  }
  const got = dimensions.width / dimensions.height;
  if (Math.abs(Math.log(got) - Math.log(wanted)) > 0.15) {
    const submittedSize = generation.providerStepEvidence?.submittedSize;
    const submitted = submittedSize
      ? parseAspectRatio(submittedSize.replace(/x/i, ":"))
      : null;
    logger.warn("[ImageGen] Provider delivered a different aspect ratio", {
      model,
      provider,
      requested,
      delivered: describeAspectRatio(dimensions.width, dimensions.height),
      width: dimensions.width,
      height: dimensions.height,
      ...generation,
      ratioEvidence: {
        submittedAspectRatio: submitted,
        outputMatchesSubmitted:
          submitted !== null
            ? Math.abs(Math.log(got / submitted)) <= 0.15
            : null,
        submittedMatchesSelected:
          submitted !== null
            ? Math.abs(Math.log(submitted / wanted)) <= 0.15
            : null,
      },
    });
  }
}

/**
 * Clear user-facing refusal naming the model that refused and which
 * uncensored models can handle the request (filtered to image-input models
 * when editing a reference). Never labels OPEN/filtered models as uncensored.
 */
function formatContentPolicyRefusal(
  model: { id: string; name: string; content: string },
  hasReference: boolean,
  user: JwtPayloadType,
  environment: Awaited<ReturnType<typeof getEnvAvailability>>,
  t: ImageGenerationT,
): string {
  const uncensored = filterImageGenModels(null, user, environment).filter(
    (candidate) => candidate.content === ContentLevel.UNCENSORED,
  );
  const pool = hasReference
    ? uncensored.filter((candidate) => candidate.inputs.includes("image"))
    : uncensored;
  const alternatives = lessFilteredModelNames(
    pool.length > 0 ? pool : uncensored,
    model,
  );
  return alternatives
    ? t("post.errors.modelRefusedWithAlternatives", {
        model: model.name,
        models: alternatives,
      })
    : t("post.errors.modelRefused", { model: model.name });
}

function takesAdult(candidate: ImageGenModelOption): number {
  return candidate.utilities.includes(ModelUtility.ADULT_EXPLICIT) ? 1 : 0;
}

/**
 * What a black edit frame tells the user. The provider's answer (HTTP 200, no
 * policy flag) names no reason, and square, tall and wide references edit
 * fine too, so nothing tells such an edit apart before the call.
 * Two edit models of the same host returned it for the same picture (prod
 * 2026-12-22), so the message names models of other hosts, those that take
 * adult requests first, instead of asking for a repeat.
 */
function formatBlackEditMessage(
  model: { id: string; name: string },
  failedProvider: ApiProvider,
  user: JwtPayloadType,
  environment: Awaited<ReturnType<typeof getEnvAvailability>>,
  t: ImageGenerationT,
): ReturnType<ImageGenerationT> {
  const models = lessFilteredModelNames(
    filterImageGenModels(null, user, environment)
      .filter(
        (candidate) =>
          candidate.inputs.includes("image") &&
          candidate.apiProvider !== failedProvider,
      )
      .toSorted((a, b) => takesAdult(b) - takesAdult(a)),
    { id: model.id, content: ContentLevel.MAINSTREAM },
  );
  return models
    ? t("post.errors.blankImageEdit", { model: model.name, models })
    : t("post.errors.blankImage");
}

/**
 * A provider failure the user can act on: a content-filter refusal reads
 * differently from an outage (both used to say "Image generation failed").
 */
function providerFailure(
  message: string,
  t: ImageGenerationT,
  logger: EndpointLogger,
  attempt: {
    model: string;
    apiProvider: ApiProvider;
    referenceCount: number;
    startedAt: Date;
    signal: AbortSignal;
  },
  /** lessFilteredModelNames: the models a content refusal offers. */
  lessFiltered: string,
): ResponseType<never> {
  const { signal, startedAt, ...modelEvidence } = attempt;
  const streamAbort =
    signal.reason instanceof Error && isStreamAbort(signal.reason)
      ? signal.reason
      : null;
  const evidence = {
    ...modelEvidence,
    elapsedMs: Date.now() - startedAt.getTime(),
    callerSignalAborted: signal.aborted,
    abortReason: streamAbort?.reason ?? null,
    cancelSource: streamAbort?.cancelSource ?? null,
  };
  const kind = classifyImageProviderError(message);
  // The templates add their own sentence break after {{error}}; a provider
  // reason ending in "." rendered as "moderation.. This is a refusal".
  const reason = message.replace(/[.\s]+$/u, "");
  if (kind === ImageProviderFailureKind.CONTENT_POLICY) {
    return withRouteFailureSource(
      fail({
        message: lessFiltered
          ? t("post.errors.contentRejected", {
              error: reason,
              models: lessFiltered,
            })
          : t("post.errors.contentRejectedNoAlternative", { error: reason }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      }),
      "handler-result",
      "image-provider-content-rejected",
      evidence,
    );
  }
  if (kind === ImageProviderFailureKind.PROVIDER_BALANCE) {
    // Our account with the vendor is out of funds: ours to fix, never the
    // user's wallet, so the vendor's "add more credits" is not shown.
    logger.error("[ImageGen] Provider account out of funds - not billed", {
      ...evidence,
      reason,
    });
    return fail({
      message: t("post.errors.providerAccountUnavailable"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
  return withRouteFailureSource(
    fail({
      message: t(
        kind === ImageProviderFailureKind.OUTAGE
          ? "post.errors.providerOutage"
          : "post.errors.generationFailedWithReason",
        { error: reason },
      ),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
    "handler-result",
    undefined,
    evidence,
  );
}

/** One route's generation result (any provider adapter). */
type ImageRouteResult = ResponseType<{
  imageUrl: string;
  /** Final credits to bill for a remote instance's result (UNBOTTLED). */
  creditCost?: number;
  /** Real upstream USD charge (no markup), when the provider reports one. */
  upstreamCostUsd?: number;
  /** Provider request/job/generation ID for dashboard charge matching. */
  providerJobId?: string;
  providerEdgeId?: string;
  providerResponseDate?: string;
  submittedSize?: string;
  responseHeadersMs?: number;
  firstBodyMs?: number;
  jobTiming?: MediaProviderAttempt["jobTiming"];
  veniceResponseEvidence?: VeniceImageResponseEvidence;
  refusal?: ImageGenerationPostResponseOutput["refusal"];
  /** The provider billed the refused request (see VeniceImageResult). */
  providerChargedRefusal?: boolean;
}>;

/**
 * A provider-side failure that another route of the same model can serve:
 * an outage (5xx, timeout, network, overload, "model unavailable"), never a
 * refusal (those are successes with `refusal`), an input error, a caller
 * abort or a remote instance's own verdict.
 */
function isImageRouteOutage(
  result: ImageRouteResult,
  route: ModelOptionImageBased,
  signal: AbortSignal | undefined,
): boolean {
  const denialCode = result.success
    ? undefined
    : httpFailureSource(result)?.denialCode;
  return (
    !result.success &&
    !signal?.aborted &&
    route.apiProvider !== ApiProvider.UNBOTTLED &&
    denialCode !== "modelslab-request-aborted" &&
    result.errorType?.errorKey ===
      ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey &&
    // A polled job the provider failed on its side (handed back by the
    // adapter instead of a resubmit), an account-level family restriction,
    // or an outage in the provider's words.
    (denialCode === AIMLAPI_IMAGE_ACCOUNT_POLICY ||
      providerJobFailures(result) !== undefined ||
      isRouteUnavailable(classifyImageProviderError(result.message)))
  );
}

export class ImageGenerationRepository {
  /**
   * Generate an image from a text prompt. Identical paid calls in one thread
   * run once (execute-tool/repository/paid-call-dedupe.ts).
   */
  static submit(
    data: ImageGenerationPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ImageGenerationT,
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
  ): Promise<ResponseType<ImageGenerationPostResponseOutput>> {
    return MediaStudioRepository.run({
      save: !toolExecutionContext.threadId && data.saveToStudio,
      kind: "image",
      model: data.model,
      title: data.prompt,
      settings: toStudioSettings(data),
      user,
      locale,
      logger,
      toolExecutionContext,
      generate: ({ progress, recordProviderJobId }) =>
        ImageGenerationRepository.generateImage(
          { ...data, saveToStudio: undefined },
          user,
          locale,
          logger,
          t,
          toolExecutionContext,
          platform,
          recordProviderJobId,
          progress,
        ),
    });
  }

  static async generateImage(
    data: ImageGenerationPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ImageGenerationT,
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
    onProviderJobId?: ProviderJobIdRecorder,
    onProgress?: StudioProgress,
  ): Promise<ResponseType<ImageGenerationPostResponseOutput>> {
    // "auto" = no ratio: nothing below (providers, remote instances) sees it.
    if (data.aspectRatio === ASPECT_RATIO_AUTO) {
      return ImageGenerationRepository.generateImage(
        { ...data, aspectRatio: undefined },
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
        platform,
        onProviderJobId,
        onProgress,
      );
    }
    // Model defaults normally come from the selected favorite or skill.
    const modelConfig = data.model
      ? getImageGenModelById(data.model)
      : undefined;
    const definition = data.model
      ? getImageGenModelDefinition(data.model)
      : undefined;
    if (!data.model || !definition || !modelConfig) {
      const retirement = data.model && getImageModelRetirement(data.model);
      if (retirement) {
        return fail({
          message: retiredModelMessage(locale, retirement),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const environment = await getEnvAvailability();
      return withRouteFailureSource(
        fail({
          message:
            data.model && definition
              ? unavailableModelMessage({
                  locale,
                  user,
                  modelId: data.model,
                  model: definition,
                  offered: filterImageGenModels(null, user, environment),
                  availability: environment,
                })
              : noModelChosenMessage(
                  locale,
                  filterImageGenModels(null, user, environment),
                ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        data.model
          ? "image-model-missing-from-catalog"
          : "image-model-not-resolved",
        { hasReference: Boolean(data.inputMediaUrl) },
      );
    }

    // Each model takes its own prompt length; the schema only caps at the
    // longest any model takes.
    const promptLimit = getImagePromptLimit(
      modelConfig.id,
      Boolean(data.inputMediaUrl),
    );
    if (data.prompt.length > promptLimit) {
      logger.debug("[ImageGen] Prompt exceeds the model's limit", {
        model: modelConfig.id,
        promptLength: data.prompt.length,
        promptLimit,
        hasReference: Boolean(data.inputMediaUrl),
      });
      return withRouteFailureSource(
        fail({
          message: t("post.errors.promptTooLong", {
            model: modelConfig.name,
            limit: formatPromptChars(promptLimit, locale),
            length: formatPromptChars(data.prompt.length, locale),
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "image-prompt-too-long-for-model",
        {
          model: modelConfig.id,
          promptLength: data.prompt.length,
          promptLimit,
          hasReference: Boolean(data.inputMediaUrl),
        },
      );
    }

    // Explicit adult image routes need consent even when their provider filters requests.
    const consentGate = await UncensoredConsentRepository.gate({
      content: modelConfig.content,
      utilities: modelConfig.utilities,
      modelName: modelConfig.name,
      user,
      locale,
      logger,
    });
    if (!consentGate.success) {
      return consentGate;
    }

    // Token-based multimodal model → use headless AI runner as polyfill
    // Credits are deducted by the AI stream itself (per-token pricing).
    if (!isModelOptionImageBased(modelConfig)) {
      return ImageGenerationRepository.generateViaHeadless(
        data,
        modelConfig,
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
      );
    }

    const environment = await getEnvAvailability();
    const catalogRoutes = getImageGenRoutes(modelConfig.id);
    const imageModel = isModelProviderAvailable(modelConfig, environment, user)
      ? modelConfig
      : (catalogRoutes.find(
          (route): route is ModelOptionImageBased & { id: ImageGenModelId } =>
            isModelOptionImageBased(route) &&
            route.apiProvider !== ApiProvider.UNBOTTLED &&
            (route.adminOnly !== true || modelConfig.adminOnly === true) &&
            isModelProviderAvailable(route, environment, user),
        ) ?? modelConfig);
    // An edit needs compatible suggestions even when the picked route is offline.
    if (data.inputMediaUrl && !imageModel.inputs.includes("image")) {
      return withRouteFailureSource(
        fail({
          message: imageReferenceRefusal(
            data.model,
            filterImageGenModels(null, user, environment),
            locale,
            t,
          ),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        }),
        "handler-result",
        "image-model-does-not-accept-reference",
        { model: imageModel.id },
      );
    }

    // No route of the picked model can run for this user: refuse by name
    // before any price or balance step, with the models that can.
    if (!isModelProviderAvailable(imageModel, environment, user)) {
      return fail({
        message: unavailableModelMessage({
          locale,
          user,
          modelId: modelConfig.id,
          model: definition,
          offered: filterImageGenModels(null, user, environment).filter(
            (candidate) =>
              !data.inputMediaUrl || candidate.inputs.includes("image"),
          ),
          availability: environment,
        }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    // A requested ratio picks the size for size-based providers (the AI
    // cannot set size; the default square would silently win) and is
    // snapped to the closest ratio the model supports for ratio-based ones.
    // size is hidden from AI/MCP callers and arrives UNSET there (the schema
    // default is not applied to hidden fields), so widen before checking.
    const requestedSize: typeof ImageSizeValue | undefined = data.size;
    const size =
      data.aspectRatio &&
      (requestedSize === undefined || requestedSize === ImageSize.SQUARE_1024)
        ? aspectRatioToImageSize(data.aspectRatio, imageModel.supportedSizes)
        : (requestedSize ?? ImageSize.SQUARE_1024);
    // Edit models that keep the reference's shape never get a ratio.
    const ratioIgnored =
      Boolean(data.inputMediaUrl) &&
      imageModel.editKeepsReferenceAspectRatio === true;
    const aspectRatio =
      data.aspectRatio && !ratioIgnored
        ? snapAspectRatio(data.aspectRatio, imageModel.supportedAspectRatios)
        : undefined;

    // Validate size against model capabilities
    if (
      imageModel.supportedSizes &&
      imageModel.supportedSizes.length > 0 &&
      !imageModel.supportedSizes.includes(size)
    ) {
      return fail({
        message: t("post.errors.unsupportedSize", {
          model: data.model,
          size,
          supported: imageModel.supportedSizes.join(", "),
        }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    // Validate quality against model capabilities
    if (
      imageModel.supportedQualities &&
      imageModel.supportedQualities.length > 0 &&
      !imageModel.supportedQualities.includes(data.quality)
    ) {
      return fail({
        message: t("post.errors.unsupportedQuality", {
          model: data.model,
          quality: data.quality,
          supported: imageModel.supportedQualities.join(", "),
        }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const { creditCost, catalogProviderCredits } = priceImageGeneration(
      imageModel,
      size,
      data.quality,
      Boolean(data.inputMediaUrl),
    );

    logger.debug("[ImageGen] Starting image generation", {
      model: data.model,
      provider: imageModel.apiProvider,
      creditCost,
      promptLength: data.prompt.length,
      requestedSize: data.size,
      size,
      requestedAspectRatio: data.aspectRatio ?? null,
      aspectRatio: aspectRatio ?? null,
      aspectRatioIgnoredForEdit: ratioIgnored && Boolean(data.aspectRatio),
    });

    const balanceCheck = await checkMediaBalance(
      user,
      creditCost,
      locale,
      logger,
      imageModel,
      // Hold the credits until the image is billed: inside a chat turn the
      // turn's model steps hold theirs too, so this tool never spends what
      // they already used (prod U72o8f8EsJhBPOsA, 2026-12-06).
      { reserve: true },
    );
    if (!balanceCheck.success) {
      return balanceCheck;
    }
    const { tCredits, holdId, releaseHold, publicCapReservationId } =
      balanceCheck.data;
    let holdSettled = false;
    let referenceMs = 0;
    const referenceTiming: MediaReferenceTiming = {};
    let deliveryMs = 0;
    let downloadMs: number | undefined;
    let imageProcessingMs: number | undefined;
    let storageMs: number | undefined;
    const providerAttempts: MediaProviderAttempt[] = [];

    try {
      // One fixture-aware fetch per generation - carries the repeat counter for
      // poll loops, so it must not be recreated per call.
      const fetchImpl = createFixtureFetch(toolExecutionContext, logger);

      // Reference image: own storage files are read here with the caller's
      // permissions and handed over as a data URI (providers have no session,
      // so a private-thread URL 404s for them); browser uploads already are one.
      let inputMediaUrl: string | undefined;
      let referenceSize: ImageDimensions | null = null;
      if (data.inputMediaUrl) {
        const referenceStartedAt = performance.now();
        const reference = await this.resolveReference(
          data,
          user,
          logger,
          locale,
          t,
          fetchImpl,
          imageModel,
          referenceTiming,
        );
        referenceMs = Math.round(performance.now() - referenceStartedAt);
        if (!reference.success) {
          return reference;
        }
        inputMediaUrl = mediaSourceUrl(reference.data.source);
        referenceSize = reference.data.dimensions;
      }

      // Same-model routes that can take over when the provider of this
      // route is DOWN or fails a polled job on its side. A remote unbottled
      // instance is another wallet and another price, never an in-flight
      // failover target (on a hosting instance without an inference
      // connection it is not available either).
      const failoverRoutes: Array<
        ModelOptionImageBased & { id: ImageGenModelId }
      > = [];
      if (catalogRoutes.length > 1) {
        for (const alternate of catalogRoutes) {
          if (
            isModelOptionImageBased(alternate) &&
            alternate.apiProvider !== ApiProvider.UNBOTTLED &&
            alternate.apiProvider !== imageModel.apiProvider &&
            !failoverRoutes.some(
              (route) => route.apiProvider === alternate.apiProvider,
            ) &&
            isModelProviderAvailable(alternate, environment, user) &&
            (alternate.supportedSizes === undefined ||
              alternate.supportedSizes.length === 0 ||
              alternate.supportedSizes.includes(size))
          ) {
            failoverRoutes.push(alternate);
          }
        }
      }

      // Reference limits: a route whose documented reference limits the
      // image breaks never gets the paid call (prod 2026-12-15: a 33:1 strip
      // answered by AI/ML API Seedream with HTTP 400). The model's next route
      // that accepts the image serves it; with none, the user hears what is
      // wrong before anything is charged. The image is never altered.
      let startRoute = imageModel;
      let startAspectRatio = aspectRatio;
      if (referenceSize) {
        const violation = checkReferenceLimits(
          referenceSize,
          imageModel.referenceImageLimits,
        );
        for (let index = failoverRoutes.length - 1; index >= 0; index--) {
          const alternate = failoverRoutes[index];
          if (
            alternate &&
            checkReferenceLimits(referenceSize, alternate.referenceImageLimits)
          ) {
            failoverRoutes.splice(index, 1);
          }
        }
        if (violation) {
          const accepting = failoverRoutes.shift();
          logger.info(OperationalOutcome.REFERENCE_IMAGE_OUT_OF_LIMITS, {
            tool: "generate-image",
            model: imageModel.id,
            provider: imageModel.apiProvider,
            providerModel: imageModel.providerModel,
            violation: violation.kind,
            width: referenceSize.width,
            height: referenceSize.height,
            aspectRatio:
              Math.round((referenceSize.width / referenceSize.height) * 100) /
              100,
            limitsSource: violation.limits.source,
            servedBy: accepting
              ? `${accepting.apiProvider}:${accepting.providerModel}`
              : null,
          });
          if (!accepting) {
            const { limits, dimensions } = violation;
            const shared = {
              model: imageModel.name,
              width: String(dimensions.width),
              height: String(dimensions.height),
            };
            const rejected = fail({
              message:
                violation.kind === "aspectRatio"
                  ? t("post.errors.referenceAspectRatio", {
                      ...shared,
                      shape: formatAspectRatio(violation.aspectRatio),
                      min: formatAspectRatio(limits.minAspectRatio),
                      max: formatAspectRatio(limits.maxAspectRatio),
                    })
                  : violation.kind === "tooSmall"
                    ? t("post.errors.referenceTooSmall", {
                        ...shared,
                        minSide: String(limits.minSidePx ?? 1),
                      })
                    : t("post.errors.referenceTooLarge", {
                        ...shared,
                        maxMegapixels: String(
                          Math.floor((limits.maxPixels ?? 0) / 1_000_000),
                        ),
                      }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
              expected: true,
            });
            return withRouteFailureSource(
              rejected,
              "handler-result",
              `image-reference-dimensions:${violation.kind}`,
            );
          }
          startRoute = accepting;
          startAspectRatio =
            data.aspectRatio && accepting.editKeepsReferenceAspectRatio !== true
              ? snapAspectRatio(
                  data.aspectRatio,
                  accepting.supportedAspectRatios,
                )
              : undefined;
        }
      }

      // The user sees which vendor is slow while the tool keeps waiting
      // (chat tool card; the job is never given up on a clock).
      const onSlowJob = (job: SlowProviderJob): void => {
        void toolExecutionContext
          .emitPartialToolResult?.({
            slowProvider: {
              vendor: job.vendor,
              waitedSeconds: Math.round(job.elapsedMs / 1000),
            },
          })
          .catch((error: Error) => {
            logger.warn("[ImageGen] Could not show the slow-provider notice", {
              vendor: job.vendor,
              providerJobId: job.jobId,
              error: error.message,
            });
          });
      };

      const dispatchedAt = new Date();
      const dispatchRoute = async (
        target: ModelOptionImageBased & { id: ImageGenModelId },
        targetAspectRatio: string | undefined,
        nextRouteAvailable: boolean,
        recordProviderJobId: (jobId: string) => void,
      ): Promise<ImageRouteResult> => {
        switch (target.apiProvider) {
          case ApiProvider.MODELSLAB:
            return await generateImageWithModelsLab({
              providerModel: target.providerModel,
              prompt: data.prompt,
              aspectRatio: targetAspectRatio,
              inputMediaUrl,
              onProviderJobId: recordProviderJobId,
              nextRouteAvailable,
              onSlowJob,
              logger,
              locale,
              signal: toolExecutionContext.abortSignal,
              fetchImpl,
            });

          case ApiProvider.OPENROUTER:
            // /api/v1/images takes aspect_ratio (every listed model supports at
            // least 1:1/3:2/2:3; most take 16:9 and 9:16). Quality has no knob.
            return await generateWithOpenRouter({
              providerModel: target.providerModel,
              prompt: data.prompt,
              aspectRatio: targetAspectRatio,
              inputMediaUrl,
              nextRouteAvailable,
              signal: toolExecutionContext.abortSignal,
              onProviderJobId: recordProviderJobId,
              logger,
              locale,
              // Records each billed call (aspect-ratio retry included).
              fetchImpl: trackOpenRouterFetch(fetchImpl, {
                logger,
                modelId: target.id,
                threadId: toolExecutionContext.threadId,
                messageId: toolExecutionContext.aiMessageId,
              }),
            });

          case ApiProvider.AIMLAPI:
            return await generateWithAimlapi({
              providerModel: target.providerModel,
              prompt: data.prompt,
              safetyIdentifier:
                toolExecutionContext.aimlapiSafetyIdentifier ??
                aimlapiSafetyIdentifier(user),
              aspectRatio: targetAspectRatio,
              inputMediaUrl,
              nextRouteAvailable,
              onProviderJobId: recordProviderJobId,
              logger,
              locale,
              fetchImpl,
            });

          case ApiProvider.FAL_AI:
            return await generateWithFalAi({
              providerModel: target.providerModel,
              prompt: data.prompt,
              size,
              inputMediaUrl,
              onProviderJobId: recordProviderJobId,
              logger,
              locale,
              fetchImpl,
            });

          case ApiProvider.OPENAI_IMAGES:
            return await generateWithOpenAI({
              providerModel: target.providerModel,
              prompt: data.prompt,
              size,
              quality: data.quality,
              inputMediaUrl,
              onProviderJobId: recordProviderJobId,
              logger,
              locale,
              fetchImpl,
            });

          case ApiProvider.REPLICATE:
            return await generateWithReplicate({
              providerModel: target.providerModel,
              prompt: data.prompt,
              size,
              inputMediaUrl,
              onProviderJobId: recordProviderJobId,
              logger,
              locale,
              fetchImpl,
            });

          case ApiProvider.VENICE_AI:
            return await generateWithVenice({
              providerModel:
                (inputMediaUrl ? target.editProviderModel : undefined) ??
                target.providerModel,
              prompt: data.prompt,
              size,
              aspectRatio: targetAspectRatio,
              inputMediaUrl,
              onProviderJobId: recordProviderJobId,
              logger,
              locale,
              fetchImpl,
              abortSignal: toolExecutionContext.abortSignal,
            });

          case ApiProvider.UNBOTTLED:
            return await generateImageWithUnbottled({
              // The remote instance cannot read our storage: send the resolved
              // reference (data URI for own files), never our portable path.
              input: inputMediaUrl ? { ...data, inputMediaUrl } : data,
              user,
              locale,
              logger,
              platform,
              // The media-gen context is a narrowed shape — rebuild a headless
              // context carrying its abort wiring + fixture chain for dispatch.
              toolExecutionContext: {
                ...makeHeadlessContext(
                  toolExecutionContext.abortSignal,
                  toolExecutionContext.threadId,
                  toolExecutionContext.timezone,
                ),
                // E2E fixture scope (dev/test only) must survive the rebuild, or
                // a browser-driven run escapes record/replay on this path.
                fixtureScopeId: toolExecutionContext.fixtureScopeId,
              },
            });

          default:
            return fail({
              message: t("post.errors.providerUnavailable", {
                label: target.apiProvider,
                url: "https://unbottled.ai",
              }),
              errorType: ErrorResponseTypes.BAD_REQUEST,
            });
        }
      };

      const dispatchMeasuredRoute = async (
        target: ModelOptionImageBased & { id: ImageGenModelId },
        targetAspectRatio: string | undefined,
        nextRouteAvailable: boolean,
      ): Promise<ImageRouteResult> => {
        const startedAt = performance.now();
        let submittedJobId: string | undefined;
        // A chat can move this call to the background while the provider is
        // still running. Freeze the provider wait when the chat lets go.
        recordMediaToolTiming(toolExecutionContext.callerToolCallId, () => ({
          tool: "generate_image",
          referenceMs,
          referenceTiming,
          deliveryMs,
          attempts: [
            ...providerAttempts,
            {
              provider: target.apiProvider,
              model: target.providerModel,
              elapsedMs: Math.round(performance.now() - startedAt),
              requestId: normalizeProviderJobId(submittedJobId)?.match(
                /^[a-z0-9_.:-]{1,160}$/i,
              )?.[0],
            },
          ],
        }));
        const result = await dispatchRoute(
          target,
          targetAspectRatio,
          nextRouteAvailable,
          (jobId) => {
            submittedJobId = jobId;
            void onProviderJobId?.(jobId);
          },
        );
        const response = result.success ? result.data : undefined;
        const requestId = normalizeProviderJobId(
          response?.providerJobId ?? submittedJobId,
        )?.match(/^[a-z0-9_.:-]{1,160}$/i)?.[0];
        providerAttempts.push({
          provider: target.apiProvider,
          model: target.providerModel,
          elapsedMs: Math.round(performance.now() - startedAt),
          requestId,
          edgeRequestId: response?.providerEdgeId,
          providerResponseDate: response?.providerResponseDate,
          outcome:
            response?.refusal?.kind === "contentPolicy"
              ? "content-refusal"
              : // The provider client logged this failure as its error row.
                !result.success && isMediaFailureLogged(result)
                ? "failed"
                : undefined,
          responseHeadersMs: response?.responseHeadersMs,
          firstBodyMs: response?.firstBodyMs,
          jobTiming: response?.jobTiming,
        });
        return result;
      };

      // Same-model route failover: when the provider of this route is DOWN
      // (5xx, timeout, model unavailable, overload) or failed a polled job on
      // its side, the same model runs on its next catalog route. Never on a
      // refusal (a success with refusal), a user/input error or a caller
      // abort. The user pays the price quoted for the model; the ledger
      // records the route that served it.
      let imageRoute = startRoute;
      let routeAspectRatio = startAspectRatio;
      await onProgress?.("running");
      let generationResult = await dispatchMeasuredRoute(
        startRoute,
        startAspectRatio,
        failoverRoutes.length > 0,
      );
      if (
        isImageRouteOutage(
          generationResult,
          startRoute,
          toolExecutionContext.abortSignal,
        )
      ) {
        for (const [routeIndex, alternate] of failoverRoutes.entries()) {
          const failed = generationResult;
          const alternateAspectRatio =
            data.aspectRatio &&
            !(
              Boolean(data.inputMediaUrl) &&
              alternate.editKeepsReferenceAspectRatio === true
            )
              ? snapAspectRatio(
                  data.aspectRatio,
                  alternate.supportedAspectRatios,
                )
              : undefined;
          const failedRoute = imageRoute;
          const failedRouteTiming = providerAttempts.at(-1);
          if (failedRouteTiming && failedRouteTiming.outcome === undefined) {
            // The failover row below is this failure's error row: its wait
            // is provider time, not a second "Slow upstream wait" row.
            failedRouteTiming.outcome = "failed";
          }
          generationResult = await dispatchMeasuredRoute(
            alternate,
            alternateAspectRatio,
            routeIndex + 1 < failoverRoutes.length,
          );
          imageRoute = alternate;
          routeAspectRatio = alternateAspectRatio;
          // The failed route stays an error naming its vendor, recovered or
          // not (provider failures stay errors after a recovery, 2026-12-11).
          logger.error(
            "[ImageGen] Provider route failed - same model retried on the next route",
            {
              model: imageModel.id,
              failedProvider: failedRoute.apiProvider,
              failedProviderModel: failedRoute.providerModel,
              failedProviderJobId: failedRouteTiming?.requestId,
              // Job id, stage, status and elapsed time of the failed job(s).
              failedJobs: failed.success
                ? null
                : (providerJobFailures(failed) ?? null),
              failedRouteElapsedMs: failedRouteTiming?.elapsedMs,
              failoverElapsedMs: providerAttempts.at(-1)?.elapsedMs,
              servingRoute: generationResult.success
                ? `${alternate.apiProvider}:${alternate.providerModel}`
                : null,
              failoverProvider: alternate.apiProvider,
              failoverProviderModel: alternate.providerModel,
              recovered: generationResult.success,
              failoverOutcome: generationResult.success
                ? generationResult.data.refusal
                  ? "refused"
                  : "served"
                : "failed",
              failureKind: failed.success
                ? null
                : classifyImageProviderError(failed.message),
              providerError: failed.success
                ? null
                : failed.message.slice(0, 300),
            },
          );
          if (
            !isImageRouteOutage(
              generationResult,
              alternate,
              toolExecutionContext.abortSignal,
            )
          ) {
            break;
          }
        }
      }

      // Provider tariff of the route that answered (refusal charges, Venice
      // ledger estimate).
      const routeCatalogCredits =
        imageRoute === imageModel
          ? catalogProviderCredits
          : priceImageGeneration(
              imageRoute,
              size,
              data.quality,
              Boolean(data.inputMediaUrl),
            ).catalogProviderCredits;

      if (!generationResult.success) {
        // Keep the accepted ModelsLab job's receipt or account-level restriction
        // message without re-wrapping or misclassifying it as a prompt refusal.
        if (
          httpFailureSource(generationResult)?.denialCode ===
            "modelslab-request-aborted" ||
          httpFailureSource(generationResult)?.denialCode ===
            AIMLAPI_IMAGE_ACCOUNT_POLICY
        ) {
          return generationResult;
        }
        if (
          imageRoute.apiProvider !== ApiProvider.UNBOTTLED &&
          classifyImageProviderError(generationResult.message) ===
            ImageProviderFailureKind.CONTENT_POLICY
        ) {
          return success(
            {
              imageUrl: "",
              modelUsed: imageRoute.id,
              creditCost: 0,
              refusal: {
                kind: "contentPolicy",
                message: formatContentPolicyRefusal(
                  imageRoute,
                  Boolean(inputMediaUrl),
                  user,
                  environment,
                  t,
                ),
              },
            },
            { isErrorResponse: true },
          );
        }
        // The remote instance runs this same repository: its message is
        // already classified (refusal vs outage), never wrap it twice.
        if (
          imageRoute.apiProvider === ApiProvider.UNBOTTLED ||
          imageRoute.apiProvider === ApiProvider.OPENROUTER
        ) {
          return generationResult;
        }
        // The adapter already localized the invalid input or unreachable link.
        if (
          generationResult.errorType?.errorKey ===
            ErrorResponseTypes.NOT_FOUND.errorKey ||
          generationResult.errorType?.errorKey ===
            ErrorResponseTypes.VALIDATION_ERROR.errorKey
        ) {
          return generationResult;
        }
        if (isProviderModelUnderMaintenance(generationResult.message)) {
          const offered = filterImageGenModels(null, user, environment).filter(
            (candidate) =>
              candidate.content === modelConfig.content &&
              (!inputMediaUrl || candidate.inputs.includes("image")),
          );
          if (servableModelNames(offered, modelConfig.id)) {
            const attempt = providerAttempts.at(-1);
            return withRouteFailureSource(
              fail({
                message: unavailableModelMessage({
                  locale,
                  user,
                  modelId: modelConfig.id,
                  model: definition,
                  offered,
                  availability: environment,
                }),
                errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
              }),
              "handler-result",
              "image-provider-maintenance",
              {
                apiProvider: imageRoute.apiProvider,
                providerModel: imageRoute.providerModel,
                providerJobId: attempt?.requestId ?? null,
                elapsedMs: attempt?.elapsedMs ?? null,
                routeAttempts: providerAttempts.length,
              },
            );
          }
        }
        // A third-party reference link the provider could not use (a web page,
        // a 404): name the link problem, not the provider's wording.
        const unusable = inputMediaUrl
          ? await findUnusableReference({
              urls: [inputMediaUrl],
              fetchImpl,
              logger,
              logTag: "ImageGen",
              model: imageRoute.id,
              provider: imageRoute.apiProvider,
              providerError: generationResult.message,
            })
          : null;
        if (unusable) {
          return withRouteFailureSource(
            fail({
              message:
                unusable.reason === "notMedia"
                  ? t("post.errors.referenceNotImage", { host: unusable.host })
                  : t("post.errors.referenceUnreachable", {
                      host: unusable.host,
                      status: String(unusable.status ?? "-"),
                    }),
              errorType: ErrorResponseTypes.BAD_REQUEST,
            }),
            "handler-result",
            unusable.reason === "notMedia"
              ? "image-reference-not-media"
              : "image-reference-unreachable",
            {
              publicHttpStatus: unusable.status,
              probeStage: unusable.probeStage,
            },
          );
        }
        return providerFailure(
          generationResult.message,
          t,
          logger,
          {
            model: imageRoute.id,
            apiProvider: imageRoute.apiProvider,
            referenceCount: inputMediaUrl ? 1 : 0,
            startedAt: dispatchedAt,
            signal: toolExecutionContext.abortSignal,
          },
          lessFilteredModelNames(
            filterImageGenModels(null, user, environment),
            modelConfig,
          ),
        );
      }

      const { refusal } = generationResult.data;
      if (refusal) {
        const reportedRefusalUsd = generationResult.data.upstreamCostUsd;
        if (
          !generationResult.data.providerChargedRefusal &&
          reportedRefusalUsd !== undefined &&
          reportedRefusalUsd > 0
        ) {
          // The provider reported a charge for the refused call (AI/ML API
          // meta.usage.usd_spent): absorbed, never billed to the user.
          await recordAbsorbedProviderCharge(
            {
              apiProvider: imageRoute.apiProvider,
              modelId: imageRoute.id,
              providerModel: imageRoute.providerModel,
              providerJobId: generationResult.data.providerJobId ?? null,
              httpStatus: 200,
              costUsd: reportedRefusalUsd,
              startedAt: dispatchedAt,
              costSource: "provider-reported",
            },
            logger,
          );
        }
        const provider = mediaRefusalProvider(imageModel);
        if (provider && generationResult.data.providerChargedRefusal) {
          const upstreamCostUsd = routeCatalogCredits * CREDIT_VALUE_USD;
          const refusalCredits = mediaRefusalCredits(
            upstreamCostUsd,
            imageRoute.apiProvider,
          );
          const deduction = await deductMediaCredits(
            user,
            refusalCredits,
            IMAGE_GEN_ALIAS,
            locale,
            logger,
            tCredits,
            {
              modelId: imageRoute.id,
              apiProvider: imageRoute.apiProvider,
              providerJobId: generationResult.data.providerJobId,
            },
            upstreamCostUsd,
            holdId ? [holdId] : undefined,
            publicCapReservationId,
            undefined,
            true,
          );
          if (!deduction.success) {
            await recordAbsorbedProviderCharge(
              {
                apiProvider: imageRoute.apiProvider,
                modelId: imageRoute.id,
                providerModel: imageRoute.providerModel,
                providerJobId: generationResult.data.providerJobId ?? null,
                httpStatus: 422,
                costUsd: upstreamCostUsd,
                startedAt: dispatchedAt,
              },
              logger,
            );
            return deduction;
          }
          holdSettled = true;
          return success(
            {
              imageUrl: "",
              creditCost: deduction.data.charged,
              modelUsed: imageRoute.id,
              refusal: {
                ...refusal,
                message: modelsScopedTranslation
                  .scopedT(locale)
                  .t("mediaRefusal.charged", {
                    provider,
                    credits: formatCreditPrice(deduction.data.charged, locale),
                  }),
              },
            },
            { isErrorResponse: true },
          );
        }
        const refusalMessage =
          refusal.kind === "contentPolicy" &&
          refusal.message === t("post.errors.providerPromptRejected")
            ? formatContentPolicyRefusal(
                imageRoute,
                Boolean(inputMediaUrl),
                user,
                environment,
                t,
              )
            : refusal.message;
        return success(
          {
            imageUrl: "",
            creditCost: generationResult.data.creditCost ?? 0,
            modelUsed: imageRoute.id,
            refusal: {
              ...refusal,
              message: refusalMessage,
            },
          },
          { isErrorResponse: true },
        );
      }

      await onProgress?.("saving");
      let { imageUrl } = generationResult.data;

      // Fetch image bytes and upload to storage. Incognito threads have no
      // server-side thread row — the file is owned by the caller's leadId and
      // served only to that lead (browser); inlining as a base64 data URI is
      // forbidden (it blows up the model context on subsequent turns).
      // Standalone calls (CLI, MCP, tool page: no thread) are re-hosted too:
      // providers like OpenRouter return the image as a base64 data URI, and a
      // data: URI must never reach a tool result. They get a fresh thread-less
      // namespace, owned by the account when logged in, by the lead for guests
      // (same rule as video generation).
      const scThreadId = toolExecutionContext.threadId ?? crypto.randomUUID();
      const isLeadOwned = toolExecutionContext.threadId
        ? toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO
        : user.isPublic;
      let dimensions: ImageDimensions | null = null;
      let undelivered: Extract<MediaDownload, { delivered: false }> | null =
        null;
      let blackImage: ImageDimensions | null = null;
      const deliveryStartedAt = performance.now();
      try {
        const download = await readDeliveredMedia(await fetchImpl(imageUrl));
        const downloadedAt = performance.now();
        downloadMs = Math.round(downloadedAt - deliveryStartedAt);
        if (!download.delivered) {
          // A 4xx/5xx or zero-byte image is no image: never bill for it. A
          // remote instance's own file URL is not readable from here (its
          // repository already verified delivery): keep its URL as before.
          if (
            download.reason === "empty" ||
            imageRoute.apiProvider !== ApiProvider.UNBOTTLED
          ) {
            undelivered = download;
          }
        } else if (await isAllBlackImage(download.buffer)) {
          blackImage = readImageDimensions(download.buffer) ?? {
            width: 0,
            height: 0,
          };
        } else {
          // IPTC "made by AI" label for models that ship none (ai-label.ts).
          const { bytes: imageBuffer, outcome: aiLabel } =
            labelAiGeneratedImage(download.buffer, imageRoute.name);
          logger.debug("[ImageGen] AI label", { aiLabel });
          dimensions = readImageDimensions(imageBuffer);
          // Detect format from magic bytes (providers often return PNG despite .jpg URL)
          const magic = imageBuffer.subarray(0, 4);
          const ext =
            magic[0] === 0x89 && magic[1] === 0x50
              ? "png"
              : magic[0] === 0xff && magic[1] === 0xd8
                ? "jpeg"
                : magic[0] === 0x52 && magic[1] === 0x49
                  ? "webp"
                  : "png";
          const storageStartedAt = performance.now();
          imageProcessingMs = Math.round(storageStartedAt - downloadedAt);
          const storage = getStorageAdapter();
          const uploadResult = await storage.uploadFile(imageBuffer, {
            filename: `generated-image-${Date.now()}.${ext}`,
            mimeType: `image/${ext}`,
            threadId: scThreadId,
            userId: isLeadOwned ? undefined : user.id,
            leadId: isLeadOwned ? user.leadId : undefined,
          });
          storageMs = Math.round(performance.now() - storageStartedAt);
          imageUrl = uploadResult.url;
        }
      } catch (uploadErr) {
        logger.error("[ImageGen] Failed to process image, using provider URL", {
          error:
            uploadErr instanceof Error ? uploadErr.message : String(uploadErr),
        });
      }
      deliveryMs = Math.round(performance.now() - deliveryStartedAt);
      if (undelivered) {
        logger.error("[ImageGen] Provider returned no image - not billed", {
          model: imageRoute.id,
          provider: imageRoute.apiProvider,
          reason: undelivered.reason,
          status: undelivered.status,
        });
        return withRouteFailureSource(
          fail({
            message: t("post.errors.noImageGenerated"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "image-provider-output-unavailable",
          {
            apiProvider: imageRoute.apiProvider,
            providerModel: imageRoute.providerModel,
            providerJobId: generationResult.data.providerJobId ?? null,
            downloadReason: undelivered.reason,
            downloadStatus: undelivered.status,
          },
        );
      }
      if (blackImage) {
        const { veniceResponseEvidence, providerJobId, submittedSize } =
          generationResult.data;
        if (
          imageRoute.apiProvider === ApiProvider.VENICE_AI &&
          veniceResponseEvidence?.contentViolation === true
        ) {
          logger.info(OperationalOutcome.VENICE_BLACK_IMAGE_REFUSED, {
            model: imageRoute.id,
            operation: data.inputMediaUrl ? "edit" : "create",
            providerJobId,
            submittedSize,
            status: veniceResponseEvidence.status,
            blurred: veniceResponseEvidence.blurred,
            ...blackImage,
          });
          return success(
            {
              imageUrl: "",
              creditCost: 0,
              modelUsed: modelConfig.id,
              refusal: {
                kind: "contentPolicy",
                message: formatContentPolicyRefusal(
                  modelConfig,
                  Boolean(data.inputMediaUrl),
                  user,
                  environment,
                  t,
                ),
              },
            },
            { isErrorResponse: true },
          );
        }
        logger.error(
          "[ImageGen] Provider returned an all-black image - not billed",
          {
            model: imageRoute.id,
            provider: imageRoute.apiProvider,
            operation: data.inputMediaUrl ? "edit" : "create",
            requestedAspectRatio: data.aspectRatio ?? null,
            submittedAspectRatio: routeAspectRatio ?? null,
            configuredSize: size,
            width: blackImage.width,
            height: blackImage.height,
            providerStepEvidence: {
              model: imageRoute.providerModel,
              providerJobId: generationResult.data.providerJobId,
              providerEdgeId: generationResult.data.providerEdgeId,
              submittedSize: generationResult.data.submittedSize,
              veniceResponse: generationResult.data.veniceResponseEvidence,
            },
          },
        );
        return withRouteFailureSource(
          fail({
            message: data.inputMediaUrl
              ? formatBlackEditMessage(
                  modelConfig,
                  imageRoute.apiProvider,
                  user,
                  environment,
                  t,
                )
              : t("post.errors.blankImage"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "image-provider-blank-output",
          {
            apiProvider: imageRoute.apiProvider,
            providerModel: imageRoute.providerModel,
            providerJobId: providerJobId ?? null,
            providerStatus: veniceResponseEvidence?.status ?? null,
            providerContentViolation:
              veniceResponseEvidence?.contentViolation ?? null,
            width: blackImage.width,
            height: blackImage.height,
          },
        );
      }
      // An inline data URI must never reach a tool result (it floods the model
      // context on every later turn): no stored file, no result.
      if (imageUrl.startsWith("data:")) {
        return withRouteFailureSource(
          fail({
            message: t("post.errors.generationFailed"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "image-delivery-inline-only",
          {
            apiProvider: imageRoute.apiProvider,
            providerModel: imageRoute.providerModel,
            providerJobId: generationResult.data.providerJobId ?? null,
          },
        );
      }

      // Remote instance: what it charged. Otherwise the provider's real cost x
      // markup when reported (OpenRouter usage.cost), else the listed price.
      // A failover route bills the price quoted for the model (we absorb any
      // difference); the ledger row records the serving route and its real
      // upstream cost.
      const finalCreditCost =
        generationResult.data.creditCost ??
        (imageRoute === imageModel
          ? chargeMediaGeneration({
              apiProvider: imageRoute.apiProvider,
              upstreamCostUsd: generationResult.data.upstreamCostUsd,
              listedCredits: creditCost,
              reportsUpstreamCost:
                imageRoute.apiProvider === ApiProvider.OPENROUTER ||
                imageRoute.apiProvider === ApiProvider.AIMLAPI,
              model: imageRoute.id,
              logTag: "ImageGen",
              logger,
            })
          : creditCost);

      // Billed only here, after the image is stored: a remote (UNBOTTLED)
      // result is billed at the remote's charge, never before these checks.
      const deductResult = await deductMediaCredits(
        user,
        finalCreditCost,
        IMAGE_GEN_ALIAS, // ledger id, translated when shown
        locale,
        logger,
        tCredits,
        {
          modelId: imageRoute.id,
          apiProvider: imageRoute.apiProvider,
          providerJobId: generationResult.data.providerJobId,
        },
        generationResult.data.upstreamCostUsd,
        holdId ? [holdId] : undefined,
        publicCapReservationId,
        imageRoute.apiProvider === ApiProvider.VENICE_AI
          ? routeCatalogCredits
          : undefined,
      );
      if (!deductResult.success) {
        return deductResult;
      }
      holdSettled = true;

      logger.debug("[ImageGen] Image generated successfully", {
        model: data.model,
        creditCost: finalCreditCost,
        width: dimensions?.width ?? null,
        height: dimensions?.height ?? null,
      });
      logRatioMismatch(
        logger,
        data.model,
        imageRoute.apiProvider,
        routeAspectRatio,
        dimensions,
        {
          operation: data.inputMediaUrl ? "edit" : "create",
          configuredSize: size,
          originalAspectRatio: data.aspectRatio,
          originalSize: requestedSize,
          providerStepEvidence: {
            model: imageRoute.providerModel,
            providerJobId: generationResult.data.providerJobId,
            providerEdgeId: generationResult.data.providerEdgeId,
            submittedSize: generationResult.data.submittedSize,
          },
        },
      );

      return success({
        imageUrl,
        creditCost: deductResult.data.charged,
        modelUsed: imageRoute.id,
        ...deliveredSize(dimensions),
      });
    } finally {
      // Reference preparation can account for the whole tool wait even when
      // it refuses before a paid provider attempt exists.
      if (data.inputMediaUrl || providerAttempts.length > 0) {
        recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
          tool: "generate_image",
          referenceMs,
          referenceTiming,
          deliveryMs,
          downloadMs,
          imageProcessingMs,
          storageMs,
          attempts: providerAttempts,
        });
      }
      await releaseHold?.(holdSettled);
    }
  }

  private static async resolveReference(
    data: ImageGenerationPostRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: ImageGenerationT,
    fetchImpl: typeof globalThis.fetch,
    model: ImageGenModelOption,
    timing?: MediaReferenceTiming,
  ): Promise<
    ResponseType<{
      source: ResolvedMediaSource;
      bytes: Buffer | null;
      dimensions: ImageDimensions | null;
    }>
  > {
    let referenceFailure = "unclassified";
    let ownFilePaths: readonly string[] = [];
    const resolved = await timeMediaReference(timing, "resolveMs", () =>
      resolveMediaSource(data.inputMediaUrl ?? "", user, logger, locale, {
        caller: IMAGE_GEN_ALIAS,
        onFailure: (reason, storedPaths) => {
          referenceFailure = reason;
          ownFilePaths = storedPaths ?? [];
        },
      }),
    );
    if (resolved) {
      // Own files are bytes already; a third-party link becomes bytes here
      // (CDNs that block the provider's fetch, prod 2026-12-15 fbcdn) or is
      // refused before dispatch when it holds no image.
      const prepared: Awaited<ReturnType<typeof prepareExternalReference>> =
        resolved.kind === "remote"
          ? await timeMediaReference(timing, "fetchMs", () =>
              prepareExternalReference({
                url: resolved.url,
                expected: "image",
                fetchImpl,
                logger,
                logTag: "ImageGen",
                model: model.id,
                provider: model.apiProvider,
              }),
            )
          : { usable: true, source: resolved };
      if (prepared.usable) {
        const normalized = await timeMediaReference(timing, "normalizeMs", () =>
          normalizeReferenceImageSource(prepared.source, logger),
        );
        const { source } = normalized;
        const bytes =
          normalized.bytes ??
          (source.kind === "remote"
            ? null
            : typeof source.data === "string"
              ? Buffer.from(source.data, "base64")
              : source.data);
        const dimensions =
          normalized.dimensions ?? (bytes ? readImageDimensions(bytes) : null);
        if (bytes && !normalized.normalized) {
          const type = sniffReferenceImageType(bytes);
          if (
            (type === "image/png" ||
              type === "image/jpeg" ||
              type === "image/webp") &&
            // Leave oversized files to the route's existing size checks.
            (!dimensions ||
              dimensions.width * dimensions.height <= IMAGE_TOOL_MAX_PIXELS) &&
            !(await timeMediaReference(timing, "validateMs", () =>
              canDecodeImage(bytes),
            ))
          ) {
            return fail({
              message: t("post.errors.referenceUnreadable", {
                model: model.name,
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
              expected: true,
            });
          }
        }
        return success({ source, bytes, dimensions });
      }
      const { failure } = prepared;
      return withRouteFailureSource(
        fail({
          message:
            failure.reason === "notMedia"
              ? t("post.errors.referenceNotImage", { host: failure.host })
              : t("post.errors.referenceUnreachable", {
                  host: failure.host,
                  status: String(failure.status ?? "-"),
                }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          expected: true,
        }),
        "handler-result",
        failure.reason === "notMedia"
          ? "image-reference-not-media"
          : "image-reference-unreachable",
        {
          publicHttpStatus: failure.status,
          probeStage: failure.probeStage,
          ...(failure.deadlineExceeded && { deadlineExceeded: true }),
        },
      );
    }
    return withRouteFailureSource(
      fail({
        message: withStoredFilesHint(
          t("post.errors.referenceUnavailable"),
          ownFilePaths,
          locale,
        ),
        errorType: ErrorResponseTypes.NOT_FOUND,
      }),
      "handler-result",
      "image-reference-unavailable",
      {
        model: data.model ?? null,
        referenceStage: "before-dispatch",
        referenceFailure,
        storedFilesShown: ownFilePaths.length,
      },
    );
  }

  /**
   * Headless AI runner polyfill for token-based multimodal models (e.g. GPT-5 Image, Gemini).
   * Runs the AI with no tools, no persistence, and a lean image-generation prompt.
   * The model natively outputs an image as a file part; credits are deducted per-token by the stream.
   */
  private static async generateViaHeadless(
    data: ImageGenerationPostRequestOutput,
    modelConfig: ModelOptionTokenBased & { id: ImageGenModelId },
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ImageGenerationT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<ImageGenerationPostResponseOutput>> {
    logger.debug("[ImageGen] Using headless AI runner for token-based model", {
      model: data.model,
      promptLength: data.prompt.length,
    });

    const { t: aiStreamT } = aiStreamScopedTranslation.scopedT(locale);

    // data.size / data.quality are i18n enum keys ("post.size.square1024") -
    // never put those in the model prompt; map them to plain-language hints.
    // A requested ratio replaces the size hint (the AI cannot set size).
    const sizeHint = data.aspectRatio
      ? ` Aspect ratio: ${data.aspectRatio}.`
      : data.size
        ? ` Output size: ${HEADLESS_SIZE_HINT[data.size]}.`
        : "";
    const qualityHint = data.quality
      ? ` Quality: ${HEADLESS_QUALITY_HINT[data.quality]}.`
      : "";
    // Reference image: attach the bytes so the model actually sees them. A
    // URL in the prompt text is invisible to the model, and a data URI there
    // would be megabytes of base64 prompt text.
    let refHint = "";
    let referenceAttachments: File[] | null = null;
    if (data.inputMediaUrl) {
      const reference = await this.resolveReference(
        data,
        user,
        logger,
        locale,
        t,
        createFixtureFetch(toolExecutionContext, logger),
        modelConfig,
      );
      if (!reference.success) {
        return reference;
      }
      const { source, bytes } = reference.data;
      if (source.kind === "remote") {
        refHint = ` Use this image as reference: ${source.url}`;
      } else if (bytes) {
        const extension = source.mimeType.split("/")[1] ?? "png";
        referenceAttachments = [
          new File([new Uint8Array(bytes)], `reference.${extension}`, {
            type: source.mimeType,
          }),
        ];
        refHint = " Use the attached image as reference.";
      }
    }

    const chatModel = chatModelOptionsIndex[modelConfig.id];
    // Synthetic request data — the headless intake phase inside createAiStream
    // derives operation/parent/userMessageId; this only supplies ingredients.
    // Always INCOGNITO (threadMode "none") — the outer AI stream persists the
    // tool result. Fresh threadId (reusing the outer one would supersede/abort
    // the outer stream); the sub-stream is linked to the caller via
    // parentThreadId below so it walks to the caller's fixture root.
    const syntheticData: AiStreamPostRequestOutput = {
      operation: "send", // placeholder — headlessIntake derives the real one
      rootFolderId: DefaultFolderId.INCOGNITO,
      subFolderId: null,
      threadId: crypto.randomUUID(),
      userMessageId: null,
      parentMessageId: null,
      content: `Generate an image: ${data.prompt}${sizeHint}${qualityHint}${refHint}`,
      role: ChatMessageRole.USER,
      // chatModel may be undefined when the image model isn't in the chat index —
      // fall back to the default chat model so the request is well-formed.
      model: chatModel?.id ?? DEFAULT_CHAT_MODEL_SELECTION.manualModelId,
      skill: NO_SKILL_ID,
      favoriteConfig: buildFavoriteConfig({
        id: "image-gen-headless",
        skillId: NO_SKILL_ID,
        availableTools: [],
        pinnedTools: [],
      }),
      toolConfirmations: null,
      messageHistory: [],
      voiceMode: { enabled: false },
      audioInput: { file: null },
      resumeToken: null,
      timezone: "UTC",
      attachments: referenceAttachments,
      executionContext: { mode: "local" as const },
    };
    const runHeadless = (
      threadId: string,
    ): Promise<ResponseType<HeadlessAiStreamResult>> =>
      AiStreamRepository.createAiStream({
        data: { ...syntheticData, threadId },
        locale,
        logger,
        user,
        request: undefined,
        t: aiStreamT,
        awaitResult: true,
        subAgentDepth: toolExecutionContext.subAgentDepth,
        extraInstructions:
          "You are an image generator. Output exactly one image based on the user's prompt. Do not output any text - only the image.",
        maxToolCalls: 1,
        parentAbortSignal: toolExecutionContext.abortSignal,
        // Link the sub-stream to the caller thread: provenance + the fixture
        // engine walks child → parent → root to record/replay in the run's folder
        // instead of going live under this fresh incognito id.
        parentThreadId: toolExecutionContext.threadId,
        // Browser E2E scope (no caller thread to walk to) — keeps the
        // sub-stream's model call under record/replay.
        fixtureScopeId: toolExecutionContext.fixtureScopeId,
      });

    const dispatchedAt = new Date();
    let result = await runHeadless(syntheticData.threadId);
    let attempts = 1;
    // Thinking image models (gemini-3-pro-image-preview, prod 2026-11-18)
    // sometimes end a turn with only their reasoning text and no image. One
    // fresh attempt usually draws it; a second empty answer is reported below.
    if (
      result.success &&
      !result.data.lastGeneratedMediaUrl &&
      !result.data.providerErrorText &&
      result.data.providerFailureFinishReason !== "content-filter" &&
      !result.data.cancelledBeforeOutput &&
      !toolExecutionContext.abortSignal.aborted
    ) {
      logger.info(
        "[ImageGen] Headless model answered without an image - retrying once",
        {
          imageModel: data.model,
          replyTextLength: result.data.lastAiMessageContent?.length ?? 0,
        },
      );
      result = await runHeadless(crypto.randomUUID());
      attempts = 2;
    }

    if (!result.success) {
      // The headless credit gate already recorded the refusal. Forward its
      // envelope so Studio can display the credit recovery actions.
      if (
        result.errorType.errorCode ===
        ErrorResponseTypes.PAYMENT_REQUIRED.errorCode
      ) {
        return result;
      }
      return fail({
        message: result.message,
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    let imageUrl = result.data.lastGeneratedMediaUrl;
    if (!imageUrl) {
      if (result.data.cancelledBeforeOutput) {
        return fail({
          message: aiStreamT("errors.userDeclinedTool"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // Use the typed finish so provider policy refusals follow the same
      // image result contract as direct provider calls.
      if (result.data.providerFailureFinishReason === "content-filter") {
        return success(
          {
            imageUrl: "",
            creditCost: headlessCreditCost(result.data) ?? 0,
            modelUsed: modelConfig.id,
            refusal: {
              kind: "contentPolicy",
              message: formatContentPolicyRefusal(
                modelConfig,
                Boolean(data.inputMediaUrl),
                user,
                await getEnvAvailability(),
                t,
              ),
            },
          },
          { isErrorResponse: true },
        );
      }

      // The headless sub-stream ran but produced no image. When it carries a
      // provider error part, surface the real upstream cause (e.g. a transient
      // `provider_unavailable` outage) instead of the generic "no image" — the
      // AI caller can then tell the user it is a temporary service issue and
      // retry/fall back, rather than treat it as a permanent dead-end.
      const providerError = result.data.providerErrorText;
      if (providerError) {
        return providerFailure(
          providerError,
          t,
          logger,
          {
            model: modelConfig.id,
            apiProvider: modelConfig.apiProvider,
            referenceCount: referenceAttachments?.length ?? 0,
            startedAt: dispatchedAt,
            signal: toolExecutionContext.abortSignal,
          },
          lessFilteredModelNames(
            filterImageGenModels(null, user, await getEnvAvailability()),
            modelConfig,
          ),
        );
      }
      // No image and no provider error: the model answered with text (a
      // refusal, a description of the image) or nothing. Log what it did say
      // so the next "did not generate an image" names the model and reply.
      logger.error("[ImageGen] Headless model produced no image", {
        imageModel: data.model,
        chatModel: syntheticData.model,
        size: data.size,
        quality: data.quality,
        hasReference: Boolean(data.inputMediaUrl),
        promptLength: data.prompt.length,
        replyTextLength: result.data.lastAiMessageContent?.length ?? 0,
        replyTextSample: result.data.lastAiMessageContent?.slice(0, 300),
        creditsDeducted: result.data.totalCreditsDeducted,
        attempts,
      });
      return fail({
        message: t("post.errors.noImageGenerated"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    // Re-upload from ephemeral storage to the real thread's storage so the
    // file-serving route can find it. Incognito threads have no server-side
    // thread row — the file is owned by the caller's leadId instead.
    // Standalone calls (CLI, MCP, tool page: no thread) are re-hosted too:
    // providers like OpenRouter return the image as a base64 data URI, and a
    // data: URI must never reach a tool result. They get a fresh thread-less
    // namespace, owned by the account when logged in, by the lead for guests
    // (same rule as video generation).
    const scThreadId = toolExecutionContext.threadId ?? crypto.randomUUID();
    const isLeadOwned = toolExecutionContext.threadId
      ? toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO
      : user.isPublic;
    let dimensions: ImageDimensions | null = null;
    {
      try {
        const storage = getStorageAdapter();
        // The ephemeral URL points to our file-serving API which requires DB thread lookup.
        // Read the file directly from storage instead of HTTP fetch.
        const parsed = parseStorageUrl(imageUrl);
        let imageBuffer: Buffer | null = null;
        if (parsed) {
          const stored = await storage.readFileBytes(
            parsed.fileId,
            parsed.threadId,
          );
          if (stored?.bytes.byteLength) {
            imageBuffer = stored.bytes;
          }
        }
        if (!imageBuffer) {
          // Fallback to HTTP fetch for external URLs
          const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
          const arrayBuf = await fetchImpl(imageUrl).then((r) =>
            r.arrayBuffer(),
          );
          imageBuffer = Buffer.from(new Uint8Array(arrayBuf));
        }
        const labelled = labelAiGeneratedImage(imageBuffer, modelConfig.name);
        logger.debug("[ImageGen] AI label", { aiLabel: labelled.outcome });
        imageBuffer = labelled.bytes;
        dimensions = readImageDimensions(imageBuffer);
        const ext = imageUrl.includes("webp")
          ? "webp"
          : imageUrl.includes("jpeg") || imageUrl.includes("jpg")
            ? "jpeg"
            : "png";
        const uploadResult = await storage.uploadFile(imageBuffer, {
          filename: `generated-image-${Date.now()}.${ext}`,
          mimeType: `image/${ext}`,
          threadId: scThreadId,
          userId: isLeadOwned ? undefined : user.id,
          leadId: isLeadOwned ? user.leadId : undefined,
        });
        imageUrl = uploadResult.url;
      } catch (uploadErr) {
        logger.error("[ImageGen] Failed to process headless image", {
          error:
            uploadErr instanceof Error ? uploadErr.message : String(uploadErr),
        });
        // Fall through with the ephemeral URL
      }
    }

    // Credits already deducted per-token by the headless AI stream - report the
    // actual cost so the UI displays it the same way as fixed-price image gen models.
    const creditCost = headlessCreditCost(result.data) ?? 0;
    logRatioMismatch(
      logger,
      modelConfig.id,
      modelConfig.apiProvider,
      data.aspectRatio,
      dimensions,
      {
        operation: "edit",
        providerStepEvidence: { model: modelConfig.providerModel },
      },
    );
    return success({
      imageUrl,
      creditCost,
      modelUsed: modelConfig.id,
      ...deliveredSize(dimensions),
    });
  }

  /**
   * An omitted model uses the favorite → saved Studio default → skill →
   * system cascade. Format fields
   * the call leaves out get the account's saved Studio defaults when the model
   * supports them; anything set in the call (incl. ratio "auto") stays.
   */
  static async getRequestDefaults(
    ctx: {
      user: JwtPayloadType;
      locale: CountryLanguage;
      toolExecutionContext: ToolExecutionContext;
      platform: Platform;
    },
    requestData: Partial<ImageGenerationPostRequestInput>,
  ): Promise<Partial<ImageGenerationPostRequestInput>> {
    const studio = await StudioDefaultsRepository.forUser(ctx.user, ctx.locale);
    const model = await ImageGenerationRepository.resolveRequestModel(
      ctx,
      requestData.model,
      studio.image.model,
    );
    const patch: Partial<ImageGenerationPostRequestInput> = model
      ? { model }
      : {};
    const fitted = fitImageDefaults(
      studio.image,
      imageRouteSupport(model ?? requestData.model),
      Boolean(requestData.inputMediaUrl),
    );
    if (requestData.aspectRatio === undefined && fitted.aspectRatio) {
      patch.aspectRatio = fitted.aspectRatio;
    }
    // size and quality are hidden from AI and MCP callers.
    if (ctx.platform !== Platform.AI && ctx.platform !== Platform.MCP) {
      if (requestData.size === undefined && fitted.size) {
        patch.size = fitted.size;
      }
      if (requestData.quality === undefined && fitted.quality) {
        patch.quality = fitted.quality;
      }
    }
    return patch;
  }

  /** The model to fill in, or undefined to keep the caller's pick. */
  private static async resolveRequestModel(
    ctx: {
      user: JwtPayloadType;
      toolExecutionContext: ToolExecutionContext;
      platform: Platform;
    },
    requestedModel: string | undefined,
    studioModel: StudioImageDefaults["model"],
  ): Promise<ImageGenModelId | undefined> {
    if (keepsExplicitMediaModel(requestedModel)) {
      return undefined;
    }
    const availability = await getEnvAvailability();
    const userId =
      ctx.user && !ctx.user.isPublic && "id" in ctx.user
        ? ctx.user.id
        : undefined;
    // The stream already resolved this (client favorite config -> favorite
    // -> own skill -> Studio default -> other skill -> default) in setup and
    // advertised it in
    // the system prompt. Re-querying the favorite from the DB diverged
    // whenever the client's favorite was not a saved row: a different model
    // generated than the one the user picked. Only stream-less callers
    // re-run the cascade.
    let sel: ImageGenModelSelection | undefined =
      ctx.toolExecutionContext.resolvedMediaSelections?.imageGenModelSelection;
    if (!sel && userId) {
      const { resolveSkillFavoriteContext } =
        await import("../../skills/resolve/resolver");
      const { ModalityResolver } =
        await import("../../ai-stream/repository/model-choice/modality-resolver");
      const { favorite, skill } = await resolveSkillFavoriteContext({
        favoriteId: ctx.toolExecutionContext.favoriteId ?? null,
        skillId: ctx.toolExecutionContext.skillId ?? null,
        userId,
      });
      sel = ModalityResolver.resolveImageGenSelection({
        favorite,
        skill,
        studioImageModel: studioModel,
      });
    }
    // A MANUAL pick is the request's model even when it cannot run here:
    // the run then refuses it by name, never with another model.
    return (
      filterImageGenModels(sel, ctx.user, availability)[0]?.id ??
      (sel?.selectionType === ModelSelectionType.MANUAL
        ? sel.manualModelId
        : undefined)
    );
  }
}
