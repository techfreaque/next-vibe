import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { resolveWalletProviderApiKey } from "../../env";
import { refuseUnapprovedModel } from "../../models/access/refusal.server";
import {
  MediaStudioRepository,
  type ProviderJobIdRecorder,
  type StudioRunCallbacks,
} from "../media-studio/repository";
import { withEndUserIdentifier } from "../shared/aimlapi-safety-identifier";
import {
  isStillImageProbe,
  type MediaProbe,
  probeMedia,
  withFfmpegWorkspace,
} from "../shared/ffmpeg";
import {
  chargeMediaGeneration,
  checkMediaBalance,
  collectMediaFailure,
  deductMediaCredits,
} from "../shared/media-generation";
import { recordMediaToolTiming } from "../shared/media-tool-timing";
import { loadOwnMediaFile, storeOwnToolMedia } from "../shared/own-media-file";
import type { VideoUpscaleInput, VideoUpscaleOutput } from "./definition";
import type { VideoUpscaleT } from "./i18n";
import { upscaleWithNano } from "./nano-video";
import {
  VIDEO_UPSCALE_ALIAS,
  VIDEO_UPSCALE_MAX_BYTES,
  VIDEO_UPSCALE_MAX_SECONDS,
  VIDEO_UPSCALE_ROUTE,
  videoUpscalePrice,
} from "./pricing";

const LOG_TAG = "[VideoUpscale]";
const MAX_MB = VIDEO_UPSCALE_MAX_BYTES / 1_000_000;

function inspectVideo(
  bytes: Buffer,
  logger: EndpointLogger,
): Promise<MediaProbe | null> {
  return withFfmpegWorkspace(logger, async (workspace) => {
    const path = await workspace.writeInput("clip.media", bytes);
    const { probe } = await probeMedia(path, logger);
    return probe?.video && !isStillImageProbe(probe) ? probe : null;
  });
}

function videoMime(formatName: string): string | undefined {
  const formats = formatName.split(",");
  return formats.includes("mp4")
    ? "video/mp4"
    : formats.includes("webm")
      ? "video/webm"
      : undefined;
}

export function submitVideoUpscale(
  data: VideoUpscaleInput,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  t: VideoUpscaleT,
  toolExecutionContext: ToolExecutionContext,
): Promise<ResponseType<VideoUpscaleOutput>> {
  const generate = ({
    recordProviderJobId,
    toolExecutionContext: callContext = toolExecutionContext,
  }: StudioRunCallbacks = {}): Promise<ResponseType<VideoUpscaleOutput>> =>
    upscaleVideo(
      data,
      user,
      locale,
      logger,
      t,
      callContext,
      recordProviderJobId,
    );
  return data.maxCredits === undefined
    ? generate()
    : MediaStudioRepository.run({
        save: false,
        kind: "video",
        title: data.resolution,
        model: VIDEO_UPSCALE_ROUTE.id,
        settings: {},
        user,
        locale,
        logger,
        toolExecutionContext,
        generate,
      });
}

async function upscaleVideo(
  data: VideoUpscaleInput,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  t: VideoUpscaleT,
  toolExecutionContext: ToolExecutionContext,
  recordProviderJobId: ProviderJobIdRecorder | undefined,
): Promise<ResponseType<VideoUpscaleOutput>> {
  const refusal = await refuseUnapprovedModel({
    model: VIDEO_UPSCALE_ROUTE,
    user,
    locale,
  });
  if (refusal) {
    return refusal;
  }
  const apiKey = resolveWalletProviderApiKey("nanoGPT");

  const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
  const sourceFailure = collectMediaFailure();
  try {
    const source = await loadOwnMediaFile({
      url: data.inputVideoUrl,
      position: 1,
      user,
      locale,
      logger,
      logTag: LOG_TAG,
      publicUrl: { maxBytes: VIDEO_UPSCALE_MAX_BYTES, fetchImpl },
      onFailure: sourceFailure.onFailure,
    });
    if (!source) {
      return sourceFailure.refusal(
        fail({
          message: sourceFailure.withHint(
            t("sourceFailed", { limit: MAX_MB }),
            locale,
          ),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "video-upscale-source-unreadable",
      );
    }
    if (source.bytes.byteLength > VIDEO_UPSCALE_MAX_BYTES) {
      return fail({
        message: t("sourceTooLarge", {
          // Rounded up, so a file just over the limit never reads as the limit.
          size: Math.ceil(source.bytes.byteLength / 100_000) / 10,
          limit: MAX_MB,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const input = await inspectVideo(source.bytes, logger);
    const mime = input && videoMime(input.formatName);
    const seconds = input?.durationSeconds ?? 0;
    if (
      !input?.video ||
      !mime ||
      seconds <= 0 ||
      seconds > VIDEO_UPSCALE_MAX_SECONDS
    ) {
      return fail({
        message: t("invalidClip", { seconds: VIDEO_UPSCALE_MAX_SECONDS }),
        errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
      });
    }
    const inputShortSide = Math.min(input.video.width, input.video.height);
    if (inputShortSide >= Number.parseInt(data.resolution, 10)) {
      return fail({
        message: t("higherResolution"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const quote = videoUpscalePrice(seconds, data.resolution);
    if (data.maxCredits === undefined) {
      return success({
        quotedCredits: quote.credits,
        chargedCredits: 0,
        available: !!apiKey,
      });
    }
    if (!apiKey) {
      return fail({
        message: t("unavailable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    if (quote.credits > data.maxCredits) {
      return fail({
        message: t("quoteChanged", { credits: quote.credits }),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }

    const balance = await checkMediaBalance(
      user,
      quote.credits,
      locale,
      logger,
      VIDEO_UPSCALE_ROUTE,
      { reserve: true },
    );
    if (!balance.success) {
      return balance;
    }
    const { holdId, publicCapReservationId, releaseHold, tCredits } =
      balance.data;
    let settled = false;
    try {
      const providerStartedAt = performance.now();
      let providerJobId: string | undefined;
      const result = await upscaleWithNano({
        apiKey,
        endUserId: withEndUserIdentifier(toolExecutionContext, user)
          .aimlapiSafetyIdentifier,
        source: `data:${mime};base64,${source.bytes.toString("base64")}`,
        resolution: data.resolution,
        fetchImpl,
        signal: toolExecutionContext.abortSignal,
        logger,
        recordProviderJobId: async (jobId, provider) => {
          providerJobId = jobId;
          await recordProviderJobId?.(jobId, provider);
        },
      });
      recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
        tool: VIDEO_UPSCALE_ALIAS,
        attempts: [
          {
            provider: VIDEO_UPSCALE_ROUTE.apiProvider,
            model: VIDEO_UPSCALE_ROUTE.providerModel,
            elapsedMs: Math.round(performance.now() - providerStartedAt),
            clip: { seconds, resolution: data.resolution },
            ...(providerJobId && { requestId: providerJobId }),
            ...(!result && { outcome: "failed" }),
          },
        ],
      });
      if (!result) {
        return fail({
          message: t("failed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      const output = await inspectVideo(result.bytes, logger);
      if (
        !output?.video ||
        videoMime(output.formatName) !== "video/mp4" ||
        Math.min(output.video.width, output.video.height) <= inputShortSide
      ) {
        logger.error(
          `${LOG_TAG} NanoGPT did not deliver a larger readable MP4`,
          { jobId: result.jobId },
        );
        return fail({
          message: t("failed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      const actual = chargeMediaGeneration({
        apiProvider: VIDEO_UPSCALE_ROUTE.apiProvider,
        providerModel: VIDEO_UPSCALE_ROUTE.providerModel,
        upstreamCostUsd: result.costUsd,
        listedCredits: quote.credits,
        reportsUpstreamCost: true,
        model: VIDEO_UPSCALE_ROUTE.id,
        logTag: "VideoUpscale",
        logger,
      });
      if (actual > quote.credits) {
        logger.error(
          `${LOG_TAG} NanoGPT final charge exceeded its catalog estimate`,
          {
            jobId: result.jobId,
            quotedCredits: quote.credits,
            actualCredits: actual,
          },
        );
      }
      const videoUrl = await storeOwnToolMedia({
        bytes: result.bytes,
        filename: `upscaled-${data.resolution}.mp4`,
        mimeType: "video/mp4",
        user,
        toolExecutionContext,
        logger,
        logTag: LOG_TAG,
      });
      if (!videoUrl) {
        return fail({
          message: t("failed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const debit = await deductMediaCredits(
        user,
        Math.min(quote.credits, actual),
        VIDEO_UPSCALE_ALIAS,
        locale,
        logger,
        tCredits,
        {
          modelId: VIDEO_UPSCALE_ROUTE.id,
          apiProvider: VIDEO_UPSCALE_ROUTE.apiProvider,
          providerJobId: result.jobId,
        },
        result.costUsd,
        holdId ? [holdId] : undefined,
        publicCapReservationId,
        quote.upstreamUsd,
      );
      if (!debit.success) {
        return debit;
      }
      settled = true;
      return success({
        videoUrl,
        available: true,
        quotedCredits: quote.credits,
        chargedCredits: debit.data.charged,
        width: output.video.width,
        height: output.video.height,
      });
    } finally {
      await releaseHold?.(settled);
    }
  } catch (error) {
    logger.error(`${LOG_TAG} Could not process clip`, {
      error: parseError(error).name,
    });
    return fail({
      message: t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
