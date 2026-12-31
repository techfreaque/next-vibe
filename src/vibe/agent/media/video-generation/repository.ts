/**
 * Video Generation Repository
 * Handles video generation via multiple AI providers
 */

import "server-only";

import {
  DefaultFolderId,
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
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { formatCreditPrice } from "@/products/credit-money";

import {
  settleRefusedJobSoon,
  trackOpenRouterFetch,
} from "../../ai-stream/provider-costs/recorder";
import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { getEnvAvailability } from "../../availability/env-availability";
import { type FileMetadata, getStorageAdapter } from "../../chat/storage/index";
import { signChatFileUrl } from "../../chat/storage/signed-file-url";
import { makeAbsoluteStorageUrl } from "../../chat/storage/url-utils";
import { scopedTranslation as modelsScopedTranslation } from "../../models/i18n";
import { formatPromptChars } from "../../models/limits/prompt-limits";
import { ApiProvider, isModelProviderAvailable } from "../../models/models";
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
import { ModelSelectionType } from "../../skills/enum";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
  isRouteUnavailable,
} from "../image-generation/provider-error";
import {
  findUnusableReference,
  prepareExternalReference,
  type ReferenceProbeResult,
} from "../image-generation/reference-probe";
import {
  fitVideoDefaults,
  type StudioVideoDefaults,
  videoRouteSupport,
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
import {
  chargeMediaGeneration,
  checkMediaBalance,
  collectMediaFailure,
  deductMediaCredits,
  keepsExplicitMediaModel,
  lessFilteredModelNames,
  mediaSourceUrl,
  resolveMediaSource,
} from "../shared/media-generation";
import { normalizeReferenceImageSource } from "../shared/media-input-normalize";
import { providerJobFailures } from "../shared/media-route-failover";
import {
  type MediaProviderAttempt,
  type MediaReferenceTiming,
  recordMediaToolTiming,
  timeMediaReference,
} from "../shared/media-tool-timing";
import { normalizeProviderJobId } from "../shared/provider-job-id";
import {
  DEFAULT_VIDEO_GEN_MODEL_SELECTION,
  VIDEO_GEN_ALIAS,
} from "./constants";
import definitions, {
  type VideoGenerationPostRequestInput,
  type VideoGenerationPostRequestOutput,
  type VideoGenerationPostResponseOutput,
} from "./definition";
import type { VideoGenerationT } from "./i18n";
import { incognitoVideoFilePrefix } from "./incognito-video-file";
import {
  filterVideoGenModels,
  getVideoGenModelById,
  getVideoGenRoutes,
  getVideoModelRetirement,
  resolveVideoGenRouteForFrames,
  resolveVideoRequest,
  videoClipCredits,
  type VideoFrameNeeds,
  videoFrameNeeds,
  videoGenModelCapabilities,
  videoGenModelDefinitions,
  type VideoGenModelId,
  type VideoGenModelOption,
  videoGenModelRequiresImage,
  type VideoGenModelSelection,
  videoGenModelsServing,
} from "./models";
import { billableVideoSeconds, readMp4DurationSeconds } from "./mp4-duration";
import { getVideoPromptLimit } from "./prompt-limits";
import {
  AIMLAPI_VIDEO_ACCOUNT_POLICY,
  generateVideoWithAimlapi,
} from "./providers/aimlapi";
import { generateVideoWithModelsLab } from "./providers/modelslab";
import {
  detectMediaKind,
  generateVideoWithOpenRouter,
} from "./providers/openrouter";
import { pendingVideoJobId } from "./providers/pending-job";
import { generateVideoWithUnbottled } from "./providers/unbottled";
import {
  generateVideoWithVenice,
  VENICE_VIDEO_DOWNLOAD_FAILED,
  VENICE_VIDEO_JOB_FAILED,
  VENICE_VIDEO_POLICY_REFUSAL,
} from "./providers/venice";

/**
 * What a provider hands back: a URL to download (OpenRouter, ModelsLab,
 * remote instance) or the finished bytes (Venice: its result is a POST
 * response / a one-time link, never a URL worth keeping).
 */
type GeneratedVideo = {
  modelUsed?: VideoGenModelId;
  /** Final credits to bill for a remote instance's result (UNBOTTLED). */
  creditCost?: number;
  /** Real upstream USD charge (no markup), when the provider reports one. */
  upstreamCostUsd?: number;
  /** Provider quote in USD, used only for cost accounting. */
  quotedUpstreamCostUsd?: number;
  durationSeconds?: number;
  outputResolution?: string;
  /** Provider request/job/generation ID for dashboard charge matching. */
  providerJobId?: string;
  jobTiming?: MediaProviderAttempt["jobTiming"];
} & (
  | {
      videoUrl: string;
      /** Bytes already verified by the provider adapter. */
      videoBuffer?: Buffer;
      /** Headers required to download videoUrl (e.g. OpenRouter Bearer auth). */
      downloadHeaders?: Record<string, string>;
      videoBytes?: never;
    }
  | {
      videoBytes: Uint8Array;
      mimeType: string;
      videoUrl?: never;
      videoBuffer?: never;
    }
);

/**
 * A provider failure the user can act on: a content-filter refusal reads
 * differently from an outage (same classifier as image generation; providers
 * carry the upstream English reason in the message).
 */
function providerFailure(
  message: string,
  t: VideoGenerationT,
  logger: EndpointLogger,
  evidence: {
    model: string;
    apiProvider: ApiProvider;
    referenceCount: number;
    providerReceipt?: LoggerMetadata;
  },
  /** lessFilteredModelNames: the models a content refusal offers. */
  lessFiltered: string,
): ResponseType<never> {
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
      "video-provider-content-rejected",
      evidence,
    );
  }
  if (kind === ImageProviderFailureKind.PROVIDER_BALANCE) {
    // Our account with the vendor is out of funds: ours to fix, never the
    // user's wallet, so the vendor's "add more credits" is not shown.
    logger.error("[VideoGen] Provider account out of funds - not billed", {
      ...evidence,
      reason,
    });
    return withRouteFailureSource(
      fail({
        message: t("post.errors.providerAccountUnavailable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      "handler-result",
      "video-provider-balance-unavailable",
      evidence,
    );
  }
  if (kind === ImageProviderFailureKind.OUTAGE) {
    return withRouteFailureSource(
      fail({
        message: t("post.errors.providerOutage", { error: reason }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      "handler-result",
      "video-provider-outage",
      evidence,
    );
  }
  return withRouteFailureSource(
    fail({
      message: t("post.errors.generationFailed", { error: reason }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
    "handler-result",
    "video-provider-generation-failed",
    evidence,
  );
}

function invalidBookend(
  frame: NonNullable<
    VideoGenerationPostRequestOutput["frameReferences"]
  >[number],
): boolean {
  return (
    (frame.role === "first" || frame.role === "last") &&
    (detectMediaKind(frame.url) !== "image_url" ||
      (frame.url.startsWith("data:") && !frame.url.startsWith("data:image/")))
  );
}

function parseAspectRatio(r: string): number {
  const [w, h] = r.split(":").map(Number);
  return (w ?? 1) / (h ?? 1);
}

/**
 * The single image URL that seeds providers taking one input image
 * (modelslab). Prefer an explicit first frame, else the first reference
 * (role omitted or "reference"). Ignores role "last".
 */
function resolveSeedImageUrl(
  frameReferences: VideoGenerationPostRequestOutput["frameReferences"],
): string | undefined {
  const first = frameReferences?.find((f) => f.role === "first");
  if (first) {
    return first.url;
  }
  return frameReferences?.find(
    (frame) =>
      frame.role !== "last" && detectMediaKind(frame.url) === "image_url",
  )?.url;
}

/**
 * A provider-side failure that another route of the same model can serve:
 * a polled job the provider failed on its side (handed back by the adapter)
 * or an outage in the provider's words. Never a refusal, an input error, a
 * caller abort or a remote instance's own verdict (same rule as images).
 */
function isVideoRouteOutage(
  result: ResponseType<GeneratedVideo>,
  route: VideoGenModelOption,
  signal: AbortSignal | undefined,
): boolean {
  const denialCode = result.success
    ? undefined
    : httpFailureSource(result)?.denialCode;
  return (
    !result.success &&
    !pendingVideoJobId(result) &&
    !signal?.aborted &&
    route.apiProvider !== ApiProvider.UNBOTTLED &&
    denialCode !== VENICE_VIDEO_DOWNLOAD_FAILED &&
    denialCode !== VENICE_VIDEO_JOB_FAILED &&
    result.errorType?.errorKey ===
      ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey &&
    (denialCode === AIMLAPI_VIDEO_ACCOUNT_POLICY ||
      providerJobFailures(result) !== undefined ||
      isRouteUnavailable(classifyImageProviderError(result.message)))
  );
}

/** Nearest ratio a route supports (unchanged when it lists none). */
function snapVideoAspectRatio(
  ratio: string | undefined,
  supported: readonly string[] | undefined,
): string | undefined {
  if (!ratio || !supported || supported.length === 0) {
    return ratio;
  }
  if (supported.includes(ratio)) {
    return ratio;
  }
  const target = parseAspectRatio(ratio);
  return supported.reduce((prev, curr) =>
    Math.abs(parseAspectRatio(curr) - target) <
    Math.abs(parseAspectRatio(prev) - target)
      ? curr
      : prev,
  );
}

export class VideoGenerationRepository {
  /**
   * A third-party reference link without an image behind it, refused before
   * the provider call (counted by prepareExternalReference, no charge).
   */
  private static unusableReferenceLink(
    failure: Extract<ReferenceProbeResult, { usable: false }>,
    t: VideoGenerationT,
  ): ResponseType<never> {
    return fail({
      message:
        failure.reason === "notMedia"
          ? t("post.errors.referenceNotImage", { host: failure.host })
          : t("post.errors.referenceUnreachable", {
              host: failure.host,
              status: String(failure.status ?? "-"),
            }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      expected: true,
    });
  }

  /**
   * Refusal for frames the requested model cannot take: names what the model
   * accepts and every model that can take the frames. Nothing was charged.
   */
  private static framesUnsupported(
    model: VideoGenModelOption,
    needs: VideoFrameNeeds,
    t: VideoGenerationT,
  ): ResponseType<never> {
    const caps = videoGenModelCapabilities(model.id);
    const capable = videoGenModelsServing(needs)
      .map((option) => `${option.name} (${option.id})`)
      .join(", ");
    const message =
      needs.lastFrame && caps?.acceptsStartFrame
        ? t("post.errors.modelNoEndFrame", {
            model: model.name,
            models: capable,
          })
        : t("post.errors.modelTextOnly", {
            model: model.name,
            models: capable,
          });
    return withRouteFailureSource(
      fail({
        message,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        expected: true,
      }),
      "handler-result",
      "video-frames-unsupported",
      {
        model: model.id,
        provider: model.apiProvider,
        startFrame: needs.image,
        endFrame: needs.lastFrame,
      },
    );
  }

  private static unsupportedReference(
    url: string,
    model: VideoGenModelOption,
    t: VideoGenerationT,
  ): ResponseType<never> | undefined {
    const kind = detectMediaKind(url);
    if (kind === "image_url") {
      return undefined;
    }
    const input = kind === "video_url" ? "video" : "audio";
    if (model.inputs.includes(input)) {
      return undefined;
    }
    return withRouteFailureSource(
      fail({
        message: t(
          input === "video"
            ? "post.errors.videoReferenceUnsupported"
            : "post.errors.audioReferenceUnsupported",
          { model: model.name },
        ),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        expected: true,
      }),
      "handler-result",
      "video-reference-type-unsupported",
      { model: model.id, provider: model.apiProvider, referenceType: input },
    );
  }

  /**
   * Generate a video from a text prompt
   */
  static submit(
    data: VideoGenerationPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: VideoGenerationT,
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
  ): Promise<ResponseType<VideoGenerationPostResponseOutput>> {
    const saveToStudio =
      !toolExecutionContext.threadId &&
      (data.saveToStudio ??
        (platform === Platform.NEXT_API || platform === Platform.NEXT_PAGE));
    return MediaStudioRepository.run({
      save: saveToStudio,
      kind: "video",
      model: data.model,
      title: data.prompt,
      settings: toStudioSettings({ ...data, quotedCredits: undefined }),
      user,
      locale,
      logger,
      toolExecutionContext,
      generate: ({ progress: onProgress, recordProviderJobId }) =>
        VideoGenerationRepository.generateVideo(
          data,
          user,
          locale,
          logger,
          t,
          toolExecutionContext,
          platform,
          onProgress,
          recordProviderJobId,
        ),
    });
  }

  static async generateVideo(
    data: VideoGenerationPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: VideoGenerationT,
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
    onProgress?: StudioProgress,
    onProviderJobId?: ProviderJobIdRecorder,
  ): Promise<ResponseType<VideoGenerationPostResponseOutput>> {
    // model is resolved via fieldDefaults in route.ts (from favorites/skill config)
    if (!data.model) {
      return fail({
        message: noModelChosenMessage(
          locale,
          filterVideoGenModels(null, user, await getEnvAvailability()),
        ),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const catalogModel = getVideoGenModelById(data.model);

    if (!catalogModel) {
      const retirement = getVideoModelRetirement(data.model);
      const availability = await getEnvAvailability();
      return fail({
        message: retirement
          ? retiredModelMessage(locale, retirement)
          : unavailableModelMessage({
              locale,
              user,
              modelId: data.model,
              model: videoGenModelDefinitions[data.model],
              offered: filterVideoGenModels(null, user, availability),
              availability,
            }),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    // Typed without undefined: closures below read the serving route after
    // a same-model failover reassigns it.
    let videoModel: VideoGenModelOption = catalogModel;
    // No route of the picked model can run for this user: refuse by name
    // before any frame, price or provider step, with the models that can.
    // Another route of the SAME model takes over when the catalog route's
    // provider is not configured.
    const runAvailability = await getEnvAvailability();
    if (!isModelProviderAvailable(catalogModel, runAvailability, user)) {
      const sameModelRoute = filterVideoGenModels(
        {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: catalogModel.id,
        },
        user,
        runAvailability,
      ).find((route) => route.id === catalogModel.id);
      if (!sameModelRoute) {
        return fail({
          message: unavailableModelMessage({
            locale,
            user,
            modelId: catalogModel.id,
            model: videoGenModelDefinitions[catalogModel.id],
            offered: filterVideoGenModels(null, user, runAvailability),
            availability: runAvailability,
          }),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      }
      videoModel = sameModelRoute;
    }

    // The requested model runs as requested or not at all. Attached frames
    // need a route that takes them: the requested route or another route of
    // the SAME model. A model that cannot take them is rejected here, before
    // any provider call or charge, with the models that can. Moving the
    // request to another model ran an uncensored pick on a moderated model
    // that refused and still billed (T-144).
    if (data.frameReferences?.some(invalidBookend)) {
      return fail({
        message: t("post.errors.inputMediaRequired"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    const seedImageUrl = resolveSeedImageUrl(data.frameReferences);
    const frameNeeds = videoFrameNeeds(data.frameReferences);
    // An image-to-video model sent only an end frame gets the clearer
    // "add a start image" refusal below.
    const missingStartImage =
      !seedImageUrl && videoGenModelRequiresImage(videoModel.id);
    if (frameNeeds.image && !missingStartImage) {
      const frameRoute = resolveVideoGenRouteForFrames(videoModel, frameNeeds);
      if (!frameRoute) {
        return VideoGenerationRepository.framesUnsupported(
          videoModel,
          frameNeeds,
          t,
        );
      }
      if (frameRoute !== videoModel) {
        logger.debug("[VideoGen] Same-model route that takes the frames", {
          requested: `${videoModel.id}/${videoModel.apiProvider}`,
          resolved: `${frameRoute.id}/${frameRoute.apiProvider}`,
        });
        videoModel = frameRoute;
      }
    }
    for (const frame of data.frameReferences ?? []) {
      const refusal = this.unsupportedReference(frame.url, videoModel, t);
      if (refusal) {
        return refusal;
      }
    }

    // Each model takes its own prompt length; the schema only caps at the
    // longest any model takes.
    const promptLimit = getVideoPromptLimit(videoModel.id);
    if (data.prompt.length > promptLimit) {
      logger.debug("[VideoGen] Prompt exceeds the model's limit", {
        model: videoModel.id,
        promptLength: data.prompt.length,
        promptLimit,
      });
      return fail({
        message: t("post.errors.promptTooLong", {
          model: videoModel.name,
          limit: formatPromptChars(promptLimit, locale),
          length: formatPromptChars(data.prompt.length, locale),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const consent = await UncensoredConsentRepository.gate({
      content: videoModel.content,
      modelName: videoModel.name,
      user,
      locale,
      logger,
    });
    if (!consent.success) {
      return consent;
    }

    // If this model requires image input, validate it's provided
    if (
      videoModel.inputs.includes("image") &&
      !videoModel.inputs.includes("text") &&
      !seedImageUrl
    ) {
      return fail({
        message: t("post.errors.inputMediaRequired"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    // Image-to-video only models (every route animates a first frame): reject
    // before any credit check or provider call, with the model named.
    if (missingStartImage) {
      // Which surface let an image-less request through: the Studio form
      // blocks it, so from a form, API or MCP caller it is a gap to fix.
      // A chat model that ignored "start frame required" in the tool schema
      // made an argument mistake: the loop's delivery report owns that row
      // (MODEL_TOOL_VALIDATION_DELIVERED once the model read this refusal,
      // a warning naming why when it never did). Prod 12-19
      // syqTcTwvObzzclUg 12:27: platform ai, in a thread.
      const frameRoles = data.frameReferences?.map(
        (frame) => frame.role ?? "reference",
      );
      if (platform !== Platform.AI) {
        logger.warn("[VideoGen] Model requires a start image", {
          model: videoModel.id,
          provider: videoModel.apiProvider,
          platform,
          fromThread: Boolean(toolExecutionContext.threadId),
          refusalDetail: {
            reason: "missing-start-image",
            stage: "before-provider-request",
            frameRoles,
          },
        });
      }
      return withRouteFailureSource(
        fail({
          message: t("post.errors.imageRequiredForModel", {
            model: videoModel.name,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "video-missing-start-image",
        {
          model: videoModel.id,
          provider: videoModel.apiProvider,
          frameRoles: frameRoles ?? [],
          platform,
        },
      );
    }

    // Veo accepts shorter text and bookend clips, but its reference-image
    // mode requires eight seconds. Price that length before dispatch and
    // let callers correct an explicit shorter duration before they spend.
    const {
      durationSeconds,
      resolution,
      requiresEightSeconds,
      referenceImageCount,
      creditCost,
      catalogProviderCredits,
    } = resolveVideoRequest(videoModel, data);
    const verifiedStudioQuote =
      data.saveToStudio === true && !toolExecutionContext.threadId
        ? data.quotedCredits
        : undefined;
    if (verifiedStudioQuote !== undefined && creditCost > verifiedStudioQuote) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        }),
        "handler-result",
        "studio-video-quote-changed",
        {
          model: videoModel.id,
          apiProvider: videoModel.apiProvider,
          durationSeconds,
          resolution,
          quotedCredits: verifiedStudioQuote,
          currentCredits: creditCost,
        },
      );
    }
    // AI and MCP callers get the nearest supported length (here: 8) instead
    // of a refusal; only a person who picked the length corrects it first.
    const snapsDuration = platform === Platform.AI || platform === Platform.MCP;
    if (
      requiresEightSeconds &&
      !snapsDuration &&
      data.duration !== undefined &&
      data.duration !== 8
    ) {
      return fail({
        message: t("post.errors.unsupportedDuration", {
          model: videoModel.name,
          duration: String(data.duration),
          supported: "8",
        }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    // Snap aspect ratio to nearest supported
    // "auto" = no ratio: the route's own default.
    const requestedRatio =
      data.aspectRatio === ASPECT_RATIO_AUTO ? undefined : data.aspectRatio;
    let aspectRatio: string | undefined = requestedRatio;
    if (
      aspectRatio &&
      videoModel.supportedAspectRatios &&
      videoModel.supportedAspectRatios.length > 0 &&
      !videoModel.supportedAspectRatios.includes(aspectRatio)
    ) {
      const target = parseAspectRatio(aspectRatio);
      aspectRatio = videoModel.supportedAspectRatios.reduce((prev, curr) =>
        Math.abs(parseAspectRatio(curr) - target) <
        Math.abs(parseAspectRatio(prev) - target)
          ? curr
          : prev,
      );
    }

    // Validate resolution
    if (
      data.resolution &&
      videoModel.supportedResolutions &&
      videoModel.supportedResolutions.length > 0 &&
      !videoModel.supportedResolutions.includes(data.resolution)
    ) {
      return fail({
        message: t("post.errors.unsupportedResolution", {
          model: videoModel.name,
          resolution: data.resolution,
          supported: videoModel.supportedResolutions.join(", "),
        }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    logger.debug("[VideoGen] Starting video generation", {
      model: data.model,
      provider: videoModel.apiProvider,
      creditCost,
      durationSeconds,
      promptLength: data.prompt.length,
    });

    // Fail-closed: a paid model with a resolved cost of 0 must never generate for free.
    if (creditCost <= 0) {
      return fail({
        message: t("post.errors.modelUnavailable"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const balanceCheck = await checkMediaBalance(
      user,
      creditCost,
      locale,
      logger,
      videoModel,
      {
        reserve: true,
      },
    );
    if (!balanceCheck.success) {
      return balanceCheck;
    }
    const { tCredits, holdId, releaseHold, publicCapReservationId } =
      balanceCheck.data;
    let holdSettled = false;
    let referenceMs = 0;
    let referenceStartedAt: number | undefined;
    const referenceTiming: MediaReferenceTiming = {};
    let deliveryMs = 0;
    let downloadMs: number | undefined;
    let storageMs: number | undefined;
    let providerAttempt: MediaProviderAttempt | undefined;
    const failedProviderAttempts: MediaProviderAttempt[] = [];

    try {
      // One fixture-aware fetch per generation - carries the repeat counter for
      // poll loops, so it must not be recreated per call.
      const fetchImpl = createFixtureFetch(toolExecutionContext, logger);

      // Own storage URLs sit behind the auth-gated files route: read them here
      // with the caller's permissions and hand providers a data URI (they have
      // no session, so a private-thread URL 404s for them). See
      // resolveMediaSource.
      if (data.frameReferences?.length || seedImageUrl) {
        referenceStartedAt = performance.now();
      }
      // A third-party link is checked once (the seed image is usually also a
      // frame reference): an image reaches the provider as bytes, a verified
      // video/audio file stays a link, anything else is refused here.
      const preparedLinks = new Map<
        string,
        ReturnType<typeof prepareExternalReference>
      >();
      const prepareLink = (
        url: string,
      ): ReturnType<typeof prepareExternalReference> => {
        const kind = detectMediaKind(url);
        const expected =
          kind === "video_url"
            ? "video"
            : kind === "audio_url"
              ? "audio"
              : "image";
        const key = `${expected}:${url}`;
        const cached = preparedLinks.get(key);
        if (cached) {
          return cached;
        }
        const prepared = timeMediaReference(referenceTiming, "fetchMs", () =>
          prepareExternalReference({
            url,
            expected,
            fetchImpl,
            logger,
            logTag: "VideoGen",
            model: videoModel.id,
            provider: videoModel.apiProvider,
          }),
        );
        preparedLinks.set(key, prepared);
        return prepared;
      };
      let resolvedFrameReferences: typeof data.frameReferences;
      const storedFramePaths: Array<string | undefined> = [];
      if (data.frameReferences) {
        resolvedFrameReferences = [];
        for (const frame of data.frameReferences) {
          const frameMissing = collectMediaFailure();
          let storedFramePath: string | undefined;
          const source = await timeMediaReference(
            referenceTiming,
            "resolveMs",
            () =>
              resolveMediaSource(frame.url, user, logger, locale, {
                caller: VIDEO_GEN_ALIAS,
                onFailure: frameMissing.onFailure,
                onStoredFileRead: (path) => {
                  storedFramePath = path;
                },
              }),
          );
          const prepared =
            source?.kind === "remote" ? await prepareLink(source.url) : null;
          if (prepared && !prepared.usable) {
            return this.unusableReferenceLink(prepared.failure, t);
          }
          const readySource = prepared?.source ?? source;
          const normalizedSource = readySource
            ? (
                await timeMediaReference(referenceTiming, "normalizeMs", () =>
                  normalizeReferenceImageSource(readySource, logger),
                )
              ).source
            : null;
          const url = normalizedSource
            ? mediaSourceUrl(normalizedSource)
            : null;
          if (!url) {
            return frameMissing.refusal(
              fail({
                message: frameMissing.withHint(
                  t("post.errors.referenceUnavailable"),
                  locale,
                ),
                errorType: ErrorResponseTypes.NOT_FOUND,
              }),
              "video-reference-unavailable",
            );
          }
          const resolvedFrame = { ...frame, url };
          if (url !== frame.url) {
            if (invalidBookend(resolvedFrame)) {
              return fail({
                message: t("post.errors.inputMediaRequired"),
                errorType: ErrorResponseTypes.BAD_REQUEST,
              });
            }
            const refusal = this.unsupportedReference(url, videoModel, t);
            if (refusal) {
              return refusal;
            }
          }
          resolvedFrameReferences.push(resolvedFrame);
          storedFramePaths.push(storedFramePath);
        }
      }
      let resolvedSeedImageUrl: string | undefined;
      if (seedImageUrl) {
        const seedMissing = collectMediaFailure();
        const source = await timeMediaReference(
          referenceTiming,
          "resolveMs",
          () =>
            resolveMediaSource(seedImageUrl, user, logger, locale, {
              caller: VIDEO_GEN_ALIAS,
              onFailure: seedMissing.onFailure,
            }),
        );
        const prepared =
          source?.kind === "remote" ? await prepareLink(source.url) : null;
        if (prepared && !prepared.usable) {
          return this.unusableReferenceLink(prepared.failure, t);
        }
        const readySource = prepared?.source ?? source;
        const normalizedSource = readySource
          ? (
              await timeMediaReference(referenceTiming, "normalizeMs", () =>
                normalizeReferenceImageSource(readySource, logger),
              )
            ).source
          : null;
        const url = normalizedSource ? mediaSourceUrl(normalizedSource) : null;
        if (!url) {
          return seedMissing.refusal(
            fail({
              message: seedMissing.withHint(
                t("post.errors.referenceUnavailable"),
                locale,
              ),
              errorType: ErrorResponseTypes.NOT_FOUND,
            }),
            "video-reference-unavailable",
          );
        }
        resolvedSeedImageUrl = url;
      }
      if (referenceStartedAt !== undefined) {
        referenceMs = Math.round(performance.now() - referenceStartedAt);
        referenceStartedAt = undefined;
      }

      // Same-model routes that can take over when this route's provider is
      // down or fails a polled job on its side: same clip length, the
      // requested resolution and every reference kind. A remote unbottled
      // instance is another wallet and price, never an in-flight target.
      const failoverRoutes: Array<{
        route: VideoGenModelOption;
        aspectRatio: string | undefined;
        resolution: string | undefined;
        catalogProviderCredits: number;
      }> = [];
      const catalogRoutes = getVideoGenRoutes(videoModel.id);
      if (catalogRoutes.length > 1) {
        const environment = await getEnvAvailability();
        const referenceInputs = (resolvedFrameReferences ?? []).map((frame) => {
          const kind = detectMediaKind(frame.url);
          return kind === "image_url"
            ? "image"
            : kind === "video_url"
              ? "video"
              : "audio";
        });
        for (const alternate of catalogRoutes) {
          if (
            alternate.apiProvider === ApiProvider.UNBOTTLED ||
            alternate.apiProvider === videoModel.apiProvider ||
            failoverRoutes.some(
              (entry) => entry.route.apiProvider === alternate.apiProvider,
            ) ||
            (alternate.adminOnly === true && videoModel.adminOnly !== true) ||
            !isModelProviderAvailable(alternate, environment, user) ||
            (!resolvedSeedImageUrl && !alternate.inputs.includes("text")) ||
            (resolvedSeedImageUrl !== undefined &&
              !alternate.inputs.includes("image")) ||
            referenceInputs.some((input) => !alternate.inputs.includes(input))
          ) {
            continue;
          }
          const alternateRequest = resolveVideoRequest(alternate, data);
          if (
            alternateRequest.durationSeconds !== durationSeconds ||
            alternateRequest.requiresEightSeconds !== requiresEightSeconds ||
            (data.resolution !== undefined &&
              alternate.supportedResolutions !== undefined &&
              alternate.supportedResolutions.length > 0 &&
              !alternate.supportedResolutions.includes(data.resolution))
          ) {
            continue;
          }
          failoverRoutes.push({
            route: alternate,
            aspectRatio: snapVideoAspectRatio(
              requestedRatio,
              alternate.supportedAspectRatios,
            ),
            resolution: alternateRequest.resolution,
            catalogProviderCredits: alternateRequest.catalogProviderCredits,
          });
        }
      }
      const quotedVideoModel = videoModel;
      let routeResolution = resolution;
      let routeCatalogProviderCredits = catalogProviderCredits;
      let failoverIndex = 0;

      let generationResult: ResponseType<GeneratedVideo>;
      await onProgress?.("running");
      let routeStartedAt = performance.now();
      let routeProviderJobId: string | undefined;
      let routeJobTiming: MediaProviderAttempt["jobTiming"];
      const buildAttempt = (
        requestId: string | null | undefined,
        extra?: Partial<MediaProviderAttempt>,
      ): MediaProviderAttempt => ({
        provider: videoModel.apiProvider,
        model: videoModel.providerModel,
        elapsedMs: Math.round(performance.now() - routeStartedAt),
        requestId: normalizeProviderJobId(requestId ?? undefined)?.match(
          /^[a-z0-9_.:-]{1,160}$/i,
        )?.[0],
        clip: {
          seconds: durationSeconds,
          ...(routeResolution ? { resolution: routeResolution } : {}),
        },
        ...extra,
      });
      const recordProviderJobId = (
        jobId: string,
        jobTiming?: MediaProviderAttempt["jobTiming"],
      ): void | Promise<void> => {
        routeProviderJobId = jobId;
        routeJobTiming = jobTiming;
        recordMediaToolTiming(toolExecutionContext.callerToolCallId, () => ({
          tool: "generate_video",
          referenceMs,
          referenceTiming,
          deliveryMs: 0,
          attempts: [
            ...failedProviderAttempts,
            buildAttempt(jobId, {
              jobTiming: jobTiming ? { ...jobTiming } : undefined,
            }),
          ],
        }));
        return onProviderJobId?.(jobId, videoModel.apiProvider);
      };
      // Same-model route failover: a route whose provider is down or failed
      // the polled job on its side hands the request to the next usable
      // route (see failoverRoutes). The user pays the quoted price; the
      // ledger records the route that served the clip.
      for (;;) {
        routeProviderJobId = undefined;
        routeJobTiming = undefined;
        switch (videoModel.apiProvider) {
          case ApiProvider.MODELSLAB: {
            const result = await generateVideoWithModelsLab({
              providerModel: videoModel.providerModel,
              prompt: data.prompt,
              durationSeconds,
              aspectRatio: aspectRatio,
              resolution: routeResolution,
              inputImageUrl: resolvedSeedImageUrl,
              signal: toolExecutionContext.abortSignal,
              onProviderJobId: recordProviderJobId,
              nextRouteAvailable: failoverIndex < failoverRoutes.length,
              logger,
              locale,
              fetchImpl,
            });
            if (!result.success) {
              generationResult = result;
              break;
            }
            const { data: providerResult } = result;
            if (!("policyRefused" in providerResult)) {
              generationResult = success(providerResult);
              break;
            }
            providerAttempt = buildAttempt(providerResult.providerJobId, {
              outcome: "content-refusal",
            });
            const evidence = {
              model: videoModel.id,
              providerModel: videoModel.providerModel,
              stage: providerResult.stage,
              providerJobId: providerResult.providerJobId,
              httpStatus: providerResult.httpStatus,
            };
            const refusal = withRouteFailureSource(
              fail({
                message: t(
                  platform === Platform.AI ||
                    toolExecutionContext.currentToolMessageId
                    ? "post.errors.providerPolicyRefusedTool"
                    : "post.errors.providerPolicyRefused",
                ),
                errorType: ErrorResponseTypes.BAD_REQUEST,
              }),
              "handler-result",
              "video-provider-content-rejected",
              evidence,
            );
            logger.info(
              OperationalOutcome.MODELSLAB_VIDEO_POLICY_REFUSED,
              evidence,
            );
            markHttpRefusalReported(refusal);
            return refusal;
          }

          case ApiProvider.UNBOTTLED:
            generationResult = await generateVideoWithUnbottled({
              // The remote instance cannot read our storage: send the resolved
              // references (data URIs for own files), never our portable paths.
              input: {
                ...data,
                aspectRatio: requestedRatio,
                resolution: routeResolution,
                saveToStudio: undefined,
                quotedCredits: undefined,
                frameReferences:
                  resolvedFrameReferences ?? data.frameReferences,
              },
              user,
              locale,
              logger,
              toolExecutionContext,
              platform,
            });
            break;

          case ApiProvider.OPENROUTER: {
            // Seedance requires HTTPS for video and audio references. Give it
            // a signed link only for a file the caller already read above.
            const frameReferences = videoModel.providerModel.startsWith(
              "bytedance/seedance-2.",
            )
              ? resolvedFrameReferences?.map((frame, index) => {
                  const path = storedFramePaths[index];
                  if (!path || !/^data:(?:audio|video)\//i.test(frame.url)) {
                    return frame;
                  }
                  const signed = signChatFileUrl(path);
                  const url = signed && makeAbsoluteStorageUrl(signed.url);
                  return url?.startsWith("https://")
                    ? { ...frame, url }
                    : frame;
                })
              : resolvedFrameReferences;
            const result = await generateVideoWithOpenRouter({
              providerModel: videoModel.providerModel,
              prompt: data.prompt,
              durationSeconds: durationSeconds,
              aspectRatio: aspectRatio,
              resolution: routeResolution,
              frameReferences,
              negativePrompt: data.negativePrompt,

              generateAudio: videoModel.generateAudio ?? false,
              supportedFrameImages: videoModel.supportedFrameImages,
              referenceImages: videoModel.referenceImages,
              modelName: videoModel.name,
              allowedPassthroughParameters:
                videoModel.allowedPassthroughParameters,
              onProviderJobId: recordProviderJobId,
              logger,
              locale,
              // Records the job from submit to its terminal poll (id + cost).
              fetchImpl: trackOpenRouterFetch(fetchImpl, {
                logger,
                modelId: videoModel.id,
                threadId: toolExecutionContext.threadId,
                messageId: toolExecutionContext.aiMessageId,
              }),
            });
            if (!result.success) {
              generationResult = result;
              break;
            }
            const { data: providerResult } = result;
            if (!("policyRefused" in providerResult)) {
              generationResult = success(providerResult);
              break;
            }
            providerAttempt = buildAttempt(
              providerResult.providerJobId ?? providerResult.providerRequestId,
              { outcome: "content-refusal" },
            );
            const evidence = {
              model: videoModel.id,
              providerModel: videoModel.providerModel,
              stage: providerResult.stage,
              providerJobId: providerResult.providerJobId,
              providerRequestId: providerResult.providerRequestId,
              httpStatus: providerResult.httpStatus,
              policySubject: providerResult.policySubject ?? null,
            };
            const upstreamCostUsd = providerResult.upstreamCostUsd ?? 0;
            const providerRefusalCredits = mediaRefusalCredits(
              upstreamCostUsd,
              videoModel.apiProvider,
            );
            const refusalCredits =
              verifiedStudioQuote === undefined
                ? providerRefusalCredits
                : Math.min(providerRefusalCredits, creditCost);
            let chargedMessage;
            if (refusalCredits > 0) {
              const deduction = await deductMediaCredits(
                user,
                refusalCredits,
                VIDEO_GEN_ALIAS,
                locale,
                logger,
                tCredits,
                {
                  modelId: videoModel.id,
                  apiProvider: videoModel.apiProvider,
                  providerJobId: providerResult.providerJobId ?? undefined,
                },
                upstreamCostUsd,
                holdId ? [holdId] : undefined,
                publicCapReservationId,
                undefined,
                true,
              );
              if (!deduction.success) {
                if (providerResult.providerJobId) {
                  await settleRefusedJobSoon(
                    providerResult.providerJobId,
                    logger,
                  );
                }
                return deduction;
              }
              holdSettled = true;
              chargedMessage = modelsScopedTranslation
                .scopedT(locale)
                .t("mediaRefusal.charged", {
                  provider: mediaRefusalProvider(videoModel) ?? "OpenRouter",
                  credits: formatCreditPrice(deduction.data.charged, locale),
                });
            }
            const refusal = withRouteFailureSource(
              fail({
                message:
                  chargedMessage ??
                  t(
                    platform === Platform.AI ||
                      toolExecutionContext.currentToolMessageId
                      ? "post.errors.providerPolicyRefusedTool"
                      : "post.errors.providerPolicyRefused",
                  ),
                errorType: ErrorResponseTypes.BAD_REQUEST,
              }),
              "handler-result",
              "video-provider-content-rejected",
              evidence,
            );
            // One provider decision, one count. The caller still receives the refusal.
            logger.info(
              OperationalOutcome.OPENROUTER_VIDEO_POLICY_REFUSED,
              evidence,
            );
            if (!holdSettled && providerResult.providerJobId) {
              await settleRefusedJobSoon(providerResult.providerJobId, logger);
            }
            markHttpRefusalReported(refusal);
            return refusal;
          }

          case ApiProvider.AIMLAPI:
            generationResult = await generateVideoWithAimlapi({
              providerModel: videoModel.providerModel,
              prompt: data.prompt,
              safetyIdentifier:
                toolExecutionContext.aimlapiSafetyIdentifier ??
                aimlapiSafetyIdentifier(user),
              durationSeconds,
              resolution: routeResolution,
              generateAudio: videoModel.generateAudio ?? false,
              aspectRatio,
              frameReferences: resolvedFrameReferences,
              onProviderJobId: recordProviderJobId,
              logger,
              locale,
              fetchImpl,
            });
            break;

          case ApiProvider.VENICE_AI:
            generationResult = await generateVideoWithVenice({
              providerModel: videoModel.providerModel,
              prompt: data.prompt,
              durationSeconds,
              aspectRatio,
              resolution: routeResolution,
              negativePrompt: data.negativePrompt,
              generateAudio: videoModel.generateAudio ?? true,
              inputImageUrl: resolvedSeedImageUrl,
              onProviderJobId: recordProviderJobId,
              logger,
              locale,
              fetchImpl,
            });
            break;

          default:
            return fail({
              message: t("post.errors.providerUnsupported", {
                label: videoModel.apiProvider,
              }),
              errorType: ErrorResponseTypes.BAD_REQUEST,
            });
        }
        const next = failoverRoutes[failoverIndex];
        if (
          !next ||
          !isVideoRouteOutage(
            generationResult,
            videoModel,
            toolExecutionContext.abortSignal,
          )
        ) {
          break;
        }
        failoverIndex++;
        const failedRoute = videoModel;
        const failoverStartedAt = performance.now();
        failedProviderAttempts.push(
          buildAttempt(routeProviderJobId, {
            jobTiming: routeJobTiming,
            outcome: "failed",
          }),
        );
        recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
          tool: "generate_video",
          referenceMs,
          referenceTiming,
          deliveryMs: 0,
          attempts: [...failedProviderAttempts],
        });
        // The failed route stays an error naming its vendor, recovered or not
        // (provider failures stay errors after a recovery, 2026-12-11).
        logger.error(
          "[VideoGen] Provider route failed - same model retried on the next route",
          {
            model: quotedVideoModel.id,
            failedProvider: failedRoute.apiProvider,
            failedProviderModel: failedRoute.providerModel,
            // Job id, stage, status and elapsed time of the failed job(s).
            failedJobs: generationResult.success
              ? null
              : (providerJobFailures(generationResult) ?? null),
            failedRouteElapsedMs: Math.round(
              failoverStartedAt - routeStartedAt,
            ),
            failureKind: generationResult.success
              ? null
              : classifyImageProviderError(generationResult.message),
            providerError: generationResult.success
              ? null
              : generationResult.message.slice(0, 300),
            failoverProvider: next.route.apiProvider,
            failoverProviderModel: next.route.providerModel,
          },
        );
        routeStartedAt = failoverStartedAt;
        videoModel = next.route;
        aspectRatio = next.aspectRatio;
        routeResolution = next.resolution;
        routeCatalogProviderCredits = next.catalogProviderCredits;
      }
      if (videoModel !== quotedVideoModel) {
        logger.info("[VideoGen] Same-model failover route answered", {
          model: quotedVideoModel.id,
          servingRoute: `${videoModel.apiProvider}:${videoModel.providerModel}`,
          recovered: generationResult.success,
          failoverElapsedMs: Math.round(performance.now() - routeStartedAt),
        });
      }

      providerAttempt = buildAttempt(
        generationResult.success
          ? generationResult.data.providerJobId
          : routeProviderJobId,
        {
          jobTiming: generationResult.success
            ? generationResult.data.jobTiming
            : routeJobTiming,
          // Every video provider client logs its failure as an error row
          // (poll timeout, terminal failure, request failure).
          ...(!generationResult.success && { outcome: "failed" as const }),
        },
      );
      recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
        tool: "generate_video",
        referenceMs,
        referenceTiming,
        deliveryMs: 0,
        attempts: [...failedProviderAttempts, providerAttempt],
      });

      if (!generationResult.success) {
        const failureSource = httpFailureSource(generationResult);
        const denialCode = failureSource?.denialCode;
        if (
          pendingVideoJobId(generationResult) ||
          denialCode === AIMLAPI_VIDEO_ACCOUNT_POLICY ||
          denialCode === VENICE_VIDEO_DOWNLOAD_FAILED ||
          denialCode === VENICE_VIDEO_JOB_FAILED
        ) {
          return generationResult;
        }
        if (videoModel.apiProvider === ApiProvider.UNBOTTLED) {
          // The remote wallet owns the charge and the refusal message.
          return generationResult;
        }
        if (
          videoModel.apiProvider === ApiProvider.OPENROUTER &&
          (generationResult.errorType?.errorKey ===
            ErrorResponseTypes.NOT_FOUND.errorKey ||
            generationResult.errorType?.errorKey ===
              ErrorResponseTypes.VALIDATION_ERROR.errorKey)
        ) {
          return generationResult;
        }
        if (
          denialCode === VENICE_VIDEO_POLICY_REFUSAL ||
          (videoModel.apiProvider === ApiProvider.AIMLAPI &&
            generationResult.errorType?.errorKey ===
              ErrorResponseTypes.BAD_REQUEST.errorKey &&
            classifyImageProviderError(generationResult.message) ===
              ImageProviderFailureKind.CONTENT_POLICY)
        ) {
          // A fresh probe of an expiring source link can overwrite the
          // explicit policy decision the provider already made.
          const refusal = providerFailure(
            generationResult.message,
            t,
            logger,
            {
              ...(denialCode === VENICE_VIDEO_POLICY_REFUSAL &&
                failureSource?.evidence && {
                  providerReceipt: failureSource.evidence,
                }),
              model: videoModel.id,
              apiProvider: videoModel.apiProvider,
              referenceCount: resolvedFrameReferences?.length ?? 0,
            },
            lessFilteredModelNames(
              filterVideoGenModels(null, user, runAvailability),
              catalogModel,
            ),
          );
          if (!refusal.success && denialCode === VENICE_VIDEO_POLICY_REFUSAL) {
            // The adapter wrote the error row with Venice's job, status and
            // refund. One decision is one row, as for the other providers.
            markHttpRefusalReported(refusal);
          }
          return refusal;
        }
        // A third-party reference link the provider could not use (a web page,
        // a 404 like the made-up example.com frame of prod 2026-11-27): name
        // the link problem, not the provider's wording.
        const referenceUrls = [
          ...(resolvedFrameReferences ?? []).map((frame) => frame.url),
          ...(resolvedSeedImageUrl ? [resolvedSeedImageUrl] : []),
        ];
        const unusable = await findUnusableReference({
          urls: [...new Set(referenceUrls)],
          fetchImpl,
          logger,
          logTag: "VideoGen",
          model: videoModel.id,
          provider: videoModel.apiProvider,
          providerError: generationResult.message,
        });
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
              ? "video-reference-not-media"
              : "video-reference-unreachable",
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
            model: videoModel.id,
            apiProvider: videoModel.apiProvider,
            referenceCount: referenceUrls.length,
          },
          lessFilteredModelNames(
            filterVideoGenModels(null, user, runAvailability),
            catalogModel,
          ),
        );
      }

      await onProgress?.("saving");
      const generated = generationResult.data;
      let finalDurationSeconds = generated.durationSeconds ?? durationSeconds;
      // Remote instance: what it charged (never marked up twice). Otherwise the
      // provider's real cost x markup when reported (OpenRouter usage.cost),
      // else the priced estimate. The ledger keeps the reported cost as is.
      let finalCreditCost =
        (verifiedStudioQuote === undefined ? undefined : creditCost) ??
        generated.creditCost ??
        // A failover route bills the price quoted for the model (we absorb
        // any difference); the ledger row records the serving route.
        (videoModel !== quotedVideoModel ? creditCost : undefined) ??
        chargeMediaGeneration({
          apiProvider: videoModel.apiProvider,
          providerModel: videoModel.providerModel,
          upstreamCostUsd: generated.upstreamCostUsd,
          listedCredits: creditCost,
          reportsUpstreamCost:
            videoModel.apiProvider === ApiProvider.OPENROUTER ||
            videoModel.apiProvider === ApiProvider.AIMLAPI,
          model: videoModel.id,
          logTag: "VideoGen",
          logger,
        });

      // Upload to our storage so the URL is persistent and access-controlled.
      // Incognito threads have no server-side thread row — the file is owned by
      // the caller's leadId and served only to that lead (browser).
      // Standalone calls (tool page, no thread) MUST be re-hosted too: provider
      // URLs like OpenRouter's are authed, so a raw one is unplayable in the
      // browser. They get a fresh thread-less namespace: owned by the account
      // when logged in (never swept as guest media), by the leadId for guests.
      const scThreadId = toolExecutionContext.threadId ?? crypto.randomUUID();
      const toolMessageId = toolExecutionContext.currentToolMessageId;
      const isLeadOwned = toolExecutionContext.threadId
        ? toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO
        : user.isPublic;
      const recoverableVideo =
        isLeadOwned && toolExecutionContext.threadId && toolMessageId
          ? {
              messageId: toolMessageId,
              fileIdPrefix: incognitoVideoFilePrefix(toolMessageId),
            }
          : undefined;
      let recoveredFileMetadata: FileMetadata | undefined;
      // Only a URL the viewer can open is a delivery fallback. For example,
      // OpenRouter's content URL requires the server's Bearer token.
      let videoUrl =
        generated.videoUrl !== undefined && !generated.downloadHeaders
          ? generated.videoUrl
          : undefined;
      // Measured clip length (mp4 mvhd) of what was actually delivered.
      let measuredSeconds: number | undefined;
      let undelivered:
        | Extract<MediaDownload, { delivered: false }>
        | { reason: "request" | "body"; status: number | null }
        | null = null;
      let downloadInProgress: {
        startedAt: number;
        status: number | null;
      } | null = null;
      const rejectShortStudioClip = (
        deliveredSeconds: number | undefined,
      ): ResponseType<never> | undefined => {
        if (
          verifiedStudioQuote === undefined ||
          billableVideoSeconds(durationSeconds, deliveredSeconds) >=
            durationSeconds
        ) {
          return undefined;
        }
        logger.error(
          "[VideoGen] Delivered clip shorter than the Studio quote",
          {
            model: videoModel.id,
            provider: videoModel.apiProvider,
            requestedSeconds: durationSeconds,
            deliveredSeconds,
          },
        );
        return withRouteFailureSource(
          fail({
            message: t("post.errors.generationFailedUnknown"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "video-delivered-clip-short",
          {
            model: videoModel.id,
            apiProvider: videoModel.apiProvider,
            requestedSeconds: durationSeconds,
            deliveredSeconds,
          },
        );
      };
      const deliveryStartedAt = performance.now();
      try {
        let videoBuffer: Buffer | null = null;
        let ext = "mp4";
        if (generated.videoBuffer) {
          videoBuffer = generated.videoBuffer;
          ext = generated.videoUrl.includes("webm") ? "webm" : "mp4";
        } else if (generated.videoBytes) {
          if (generated.videoBytes.byteLength === 0) {
            undelivered = { delivered: false, reason: "empty", status: 200 };
          } else {
            videoBuffer = Buffer.from(generated.videoBytes);
            ext = generated.mimeType.includes("webm") ? "webm" : "mp4";
          }
        } else {
          // Some providers (OpenRouter) serve the finished video from an authed
          // endpoint — download WITH the provider's headers, else it 401s and we
          // store a tiny error JSON as a broken .mp4.
          downloadInProgress = { startedAt: performance.now(), status: null };
          const response = await fetchImpl(generated.videoUrl, {
            headers: generated.downloadHeaders,
          });
          downloadInProgress.status = response.status;
          const download = await readDeliveredMedia(response);
          downloadMs = Math.round(
            performance.now() - downloadInProgress.startedAt,
          );
          downloadInProgress = null;
          if (download.delivered) {
            videoBuffer = download.buffer;
            ext = generated.videoUrl.includes("webm") ? "webm" : "mp4";
          } else if (
            // A remote instance's own file URL is not readable from here (its
            // repository already verified delivery): keep its URL as before.
            download.reason === "empty" ||
            videoModel.apiProvider !== ApiProvider.UNBOTTLED
          ) {
            undelivered = download;
          }
        }
        if (videoBuffer) {
          measuredSeconds =
            ext === "mp4" ? readMp4DurationSeconds(videoBuffer) : undefined;
          const shortClip = rejectShortStudioClip(
            measuredSeconds ?? generated.durationSeconds,
          );
          if (shortClip) {
            return shortClip;
          }
          const storageStartedAt = performance.now();
          const uploadResult = await getStorageAdapter().uploadFile(
            videoBuffer,
            {
              filename: `generated-video-${Date.now()}.${ext}`,
              mimeType: `video/${ext}`,
              threadId: scThreadId,
              userId: isLeadOwned ? undefined : user.id,
              leadId: isLeadOwned ? user.leadId : undefined,
              fileIdPrefix: recoverableVideo?.fileIdPrefix,
            },
          );
          if (recoverableVideo?.fileIdPrefix) {
            recoveredFileMetadata = uploadResult.metadata;
          }
          storageMs = Math.round(performance.now() - storageStartedAt);
          videoUrl = uploadResult.url;
        } else if (!undelivered) {
          const shortClip = rejectShortStudioClip(generated.durationSeconds);
          if (shortClip) {
            return shortClip;
          }
          // eslint-disable-next-line restricted/restricted-syntax -- intentional throw to fall through to catch
          throw new Error("Remote video not readable from this instance");
        }
      } catch (uploadErr) {
        if (
          downloadInProgress &&
          videoModel.apiProvider !== ApiProvider.UNBOTTLED
        ) {
          downloadMs = Math.round(
            performance.now() - downloadInProgress.startedAt,
          );
          undelivered = {
            reason: downloadInProgress.status === null ? "request" : "body",
            status: downloadInProgress.status,
          };
        } else {
          logger.error(
            videoUrl
              ? "[VideoGen] Failed to upload to storage, using provider URL"
              : "[VideoGen] Failed to store delivered video",
            {
              model: videoModel.id,
              provider: videoModel.apiProvider,
              providerJobId: generated.providerJobId ?? null,
              error:
                uploadErr instanceof Error
                  ? uploadErr.message
                  : String(uploadErr),
              hasProviderUrl: videoUrl !== undefined,
            },
          );
        }
      }
      deliveryMs = Math.round(performance.now() - deliveryStartedAt);
      // A rejected download or zero-byte video cannot be delivered or billed.
      if (undelivered) {
        logger.error("[VideoGen] Provider returned no video - not billed", {
          model: videoModel.id,
          provider: videoModel.apiProvider,
          providerJobId: generated.providerJobId ?? null,
          reason: undelivered.reason,
          status: undelivered.status,
        });
        return withRouteFailureSource(
          fail({
            message: t("post.errors.generationFailedUnknown"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "video-delivery-failed",
          {
            model: videoModel.id,
            apiProvider: videoModel.apiProvider,
            reason: undelivered.reason,
            status: undelivered.status,
          },
        );
      }
      // Byte results (Venice) have no URL to fall back to: never bill for a
      // video the user cannot open, never inline the bytes as a data: URI.
      if (!videoUrl) {
        return fail({
          message: t("post.errors.storageFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      // Never bill seconds that were not delivered: a clip measurably shorter
      // than requested is billed at its real length (logged as an error so a
      // provider param regression surfaces in the error log).
      const billableSeconds = billableVideoSeconds(
        finalDurationSeconds,
        measuredSeconds,
      );
      if (billableSeconds < finalDurationSeconds) {
        logger.error("[VideoGen] Delivered clip shorter than requested", {
          model: videoModel.id,
          provider: videoModel.apiProvider,
          providerModel: videoModel.providerModel,
          requestedSeconds: finalDurationSeconds,
          measuredSeconds,
          listedCredits: finalCreditCost,
        });
        if (videoModel.apiProvider !== ApiProvider.UNBOTTLED) {
          finalCreditCost = Math.min(
            finalCreditCost,
            videoClipCredits(
              videoModel,
              billableSeconds,
              routeResolution,
              referenceImageCount,
            ),
          );
        }
        finalDurationSeconds = billableSeconds;
      }

      // Billed only here, after the clip is stored: a remote (UNBOTTLED)
      // result is billed at the remote's charge, never before these checks.
      const deductResult = await deductMediaCredits(
        user,
        finalCreditCost,
        VIDEO_GEN_ALIAS, // ledger id, translated when shown
        locale,
        logger,
        tCredits,
        {
          modelId: videoModel.id,
          apiProvider: videoModel.apiProvider,
          providerJobId: generated.providerJobId,
        },
        generated.upstreamCostUsd,
        holdId ? [holdId] : undefined,
        publicCapReservationId,
        generated.quotedUpstreamCostUsd !== undefined
          ? { quoteUsd: generated.quotedUpstreamCostUsd }
          : videoModel.apiProvider === ApiProvider.VENICE_AI
            ? routeCatalogProviderCredits
            : undefined,
      );
      if (!deductResult.success) {
        return deductResult;
      }
      holdSettled = true;

      if (recoverableVideo && recoveredFileMetadata) {
        // The output may outlive the browser's socket. Associate the exact
        // tool message only after payment settles, without saving its args
        // or any incognito transcript.
        await getStorageAdapter()
          .writeFileMetadata({
            ...recoveredFileMetadata,
            messageId: recoverableVideo.messageId,
          })
          .catch((error: Error) => {
            logger.error(
              "[VideoGen] Failed to record incognito video delivery",
              {
                providerJobId: generated.providerJobId ?? null,
                errorName: error.name,
              },
            );
          });
      }

      logger.debug("[VideoGen] Video generated successfully", {
        model: data.model,
        creditCost: finalCreditCost,
        durationSeconds: finalDurationSeconds,
      });

      return success({
        videoUrl,
        modelUsed: generated.modelUsed ?? videoModel.id,
        creditCost: deductResult.data.charged,
        durationSeconds: finalDurationSeconds,
        outputResolution: generated.outputResolution ?? routeResolution,
      });
    } finally {
      if (referenceStartedAt !== undefined) {
        referenceMs = Math.round(performance.now() - referenceStartedAt);
      }
      if (providerAttempt || data.frameReferences?.length || seedImageUrl) {
        recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
          tool: "generate_video",
          referenceMs,
          referenceTiming,
          deliveryMs,
          downloadMs,
          storageMs,
          attempts: providerAttempt
            ? [...failedProviderAttempts, providerAttempt]
            : failedProviderAttempts,
        });
      }
      await releaseHold?.(holdSettled);
    }
  }

  /**
   * A human's explicit model pick wins; AI/MCP callers (or an empty pick) get
   * the favorite → saved Studio default → skill → system model. Length, ratio
   * and resolution the call leaves out get the account's saved Studio
   * defaults when the route supports them; anything set in the call (incl.
   * ratio "auto") stays.
   */
  static async getRequestDefaults(
    ctx: {
      user: JwtPayloadType;
      locale: CountryLanguage;
      toolExecutionContext: ToolExecutionContext;
      platform: Platform;
    },
    requestData: Partial<VideoGenerationPostRequestInput>,
  ): Promise<Partial<VideoGenerationPostRequestInput>> {
    // The AI loop also asks for defaults before the route validates its input.
    // Leave malformed frame references for that validation before inspecting
    // their URLs to choose a model.
    const frames =
      definitions.POST.requestSchema.shape.frameReferences.safeParse(
        requestData.frameReferences,
      );
    if (!frames.success) {
      return {};
    }
    const studio = await StudioDefaultsRepository.forUser(ctx.user, ctx.locale);
    const model = await VideoGenerationRepository.resolveRequestModel(
      ctx,
      requestData.model,
      studio.video.model,
      frames.data?.length ? videoFrameNeeds(frames.data) : "text",
    );
    const patch: Partial<VideoGenerationPostRequestInput> = model
      ? { model }
      : {};
    const fitted = fitVideoDefaults(
      studio.video,
      videoRouteSupport(
        model ?? requestData.model,
        Boolean(frames.data?.length),
      ),
    );
    if (requestData.aspectRatio === undefined && fitted.aspectRatio) {
      patch.aspectRatio = fitted.aspectRatio;
    }
    if (requestData.duration === undefined && fitted.duration !== undefined) {
      patch.duration = fitted.duration;
    }
    if (requestData.resolution === undefined && fitted.resolution) {
      patch.resolution = fitted.resolution;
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
    studioModel: StudioVideoDefaults["model"],
    input: "text" | VideoFrameNeeds,
  ): Promise<VideoGenModelId | undefined> {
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
    let sel: VideoGenModelSelection | undefined =
      ctx.toolExecutionContext.resolvedMediaSelections?.videoGenModelSelection;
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
      sel = ModalityResolver.resolveVideoGenSelection({
        favorite,
        skill,
        studioVideoModel: studioModel,
      });
    }
    sel ??= DEFAULT_VIDEO_GEN_MODEL_SELECTION;
    // A MANUAL pick is the request's model even when it cannot run here:
    // the run then refuses it by name, never with another model.
    return (
      filterVideoGenModels(sel, ctx.user, availability, input)[0]?.id ??
      (sel.selectionType === ModelSelectionType.MANUAL
        ? sel.manualModelId
        : undefined)
    );
  }
}
