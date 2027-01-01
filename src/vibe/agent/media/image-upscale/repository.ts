/**
 * Image Upscale Repository
 * Venice upscaler, billed per image after the result is stored. An exact
 * target size picks the smallest factor that covers it and resizes the
 * result here (centre kept, edges trimmed evenly when the shape differs); a
 * target no larger than the source is plain resizing: no AI, no charge.
 */

import "server-only";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { fetchPublicUrl } from "next-vibe/core/utils/ssrf-guard";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { getEnvAvailability } from "../../availability/env-availability";
import { getStorageAdapter } from "../../chat/storage/index";
import { refuseUnapprovedModel } from "../../models/access/refusal.server";
import { readImageDimensions } from "../image-generation/image-dimensions";
import { MediaStudioRepository } from "../media-studio/repository";
import { toStudioSettings } from "../media-studio/settings";
import { readBoundedBody } from "../shared/fixture-download";
import {
  DEFAULT_IMAGE_OUTPUT_FORMAT,
  IMAGE_OUTPUT_MIME,
  type ImageOutputFormat,
} from "../shared/image-format";
import {
  encodeImage,
  type ImageSize,
  openImage,
  probeImage,
  withImageInputFailure,
} from "../shared/image-ops";
import {
  checkMediaBalance,
  deductMediaCredits,
  resolveMediaSource,
  withStoredFilesHint,
} from "../shared/media-generation";
import { recordMediaToolTiming } from "../shared/media-tool-timing";
import { loadPageImage, webPageRefusal } from "../shared/own-media-file";
import { UPSCALE_IMAGE_ALIAS } from "./constants";
import type {
  ImageUpscalePostRequestOutput,
  ImageUpscalePostResponseOutput,
} from "./definition";
import type { ImageUpscaleT } from "./i18n";
import {
  DEFAULT_UPSCALE_FACTOR,
  IMAGE_UPSCALER,
  type ImageUpscaleModel,
  isImageUpscaleAvailable,
  pickUpscaleFactor,
  upscaleCredits,
  upscaleTargetSize,
} from "./models";
import { upscaleWithVenice } from "./providers/venice";

const BYTES_PER_MB = 1024 * 1024;

export class ImageUpscaleRepository {
  static submit(
    data: ImageUpscalePostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ImageUpscaleT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<ImageUpscalePostResponseOutput>> {
    const factor = data.scale ?? DEFAULT_UPSCALE_FACTOR;
    return MediaStudioRepository.run({
      save: !toolExecutionContext.threadId && data.saveToStudio,
      kind: "image",
      model: IMAGE_UPSCALER.id,
      // A stable, locale-free title: the gallery shows "Upscaled 2x" in the
      // viewer's language from the stored settings.
      title: `${String(factor)}x`,
      settings: toStudioSettings({ ...data, scale: factor }),
      user,
      locale,
      logger,
      toolExecutionContext,
      generate: ({
        toolExecutionContext: callContext = toolExecutionContext,
      }) =>
        ImageUpscaleRepository.upscale(
          data,
          user,
          locale,
          logger,
          t,
          callContext,
        ),
    });
  }

  /** The source image as bytes, or a user-facing failure. */
  private static async loadSource(
    inputMediaUrl: string,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ImageUpscaleT,
    fetchImpl: typeof globalThis.fetch,
  ): Promise<ResponseType<Buffer>> {
    let referenceFailure = "unavailable";
    let ownFilePaths: readonly string[] = [];
    const reference = await resolveMediaSource(
      inputMediaUrl,
      user,
      logger,
      locale,
      {
        caller: UPSCALE_IMAGE_ALIAS,
        onFailure: (reason, storedPaths) => {
          referenceFailure = reason;
          ownFilePaths = storedPaths ?? [];
          logger.info("[Upscale] Source image not resolvable", { reason });
        },
      },
    );
    if (!reference) {
      return withRouteFailureSource(
        fail({
          message: withStoredFilesHint(
            t("post.errors.imageUnavailable"),
            ownFilePaths,
            locale,
          ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "image-upscale-source-unavailable",
        { referenceFailure, storedFilesShown: ownFilePaths.length },
      );
    }
    if (reference.kind !== "remote") {
      return success(
        typeof reference.data === "string"
          ? Buffer.from(reference.data, "base64")
          : reference.data,
      );
    }
    const response = await fetchPublicUrl(reference.url, fetchImpl);
    if (!response?.ok) {
      const host = URL.canParse(reference.url)
        ? new URL(reference.url).host
        : "-";
      logger.info("[Upscale] Source image download failed", {
        host,
        status: response?.status ?? null,
        blocked: response === null,
      });
      void response?.body?.cancel().catch(() => undefined);
      return withRouteFailureSource(
        fail({
          message: t("post.errors.imageUnreachable", {
            host,
            status: String(response?.status ?? "-"),
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "image-upscale-source-download-failed",
        {
          httpStatus: response?.status ?? null,
          blocked: response === null,
        },
      );
    }
    const body = await readBoundedBody(response, IMAGE_UPSCALER.maxInputBytes);
    if (body.tooLarge) {
      return ImageUpscaleRepository.sourceTooLarge(t);
    }
    const file = {
      bytes: body.data,
      mimeType: response.headers.get("content-type") ?? "",
    };
    const picture = await loadPageImage({
      ...file,
      pageUrl: response.url || reference.url,
      maxBytes: IMAGE_UPSCALER.maxInputBytes,
      fetchImpl,
    });
    return (
      webPageRefusal(picture ?? file, locale) ??
      success((picture ?? file).bytes)
    );
  }

  private static sourceTooLarge(t: ImageUpscaleT): ErrorResponseType {
    return fail({
      message: t("post.errors.tooLarge", {
        limit: Math.round(IMAGE_UPSCALER.maxInputBytes / BYTES_PER_MB),
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }

  /**
   * The delivered file: resized to the exact target (centre kept), else
   * re-encoded only when another format than the provider's PNG is asked.
   * null = the image could not be processed (logged).
   */
  private static async finish(
    image: Buffer,
    target: { width: number; height: number } | null,
    format: ImageOutputFormat,
    logger: EndpointLogger,
  ): Promise<Buffer | null> {
    if (!target && format === "png") {
      return image;
    }
    try {
      let pipeline = await openImage(image);
      if (target) {
        pipeline = pipeline.resize(target.width, target.height, {
          fit: "cover",
          position: "centre",
          kernel: "lanczos3",
        });
      }
      return (await encodeImage(pipeline, format)).bytes;
    } catch (error) {
      logger.error("[Upscale] Resizing or encoding failed", {
        error: parseError(error).message,
        bytes: image.length,
        target,
        format,
      });
      return null;
    }
  }

  /**
   * A picture below the provider's smallest input, enlarged here to just that
   * size. Refusing it left the person no way on: the picture models refuse
   * small pictures too (prod 2026-12-31, 195x318). null = not processable
   * (logged).
   */
  private static async enlargeToMinimum(
    image: Buffer,
    model: ImageUpscaleModel,
    logger: EndpointLogger,
  ): Promise<{ bytes: Buffer; source: ImageSize } | null> {
    try {
      const source = await probeImage(image);
      if (!source) {
        logger.error("[Upscale] Small image not readable", {
          bytes: image.length,
        });
        return null;
      }
      const ratio = Math.sqrt(
        model.minInputPixels / (source.width * source.height),
      );
      const pipeline = (await openImage(image)).resize(
        Math.ceil(source.width * ratio),
        Math.ceil(source.height * ratio),
        { fit: "fill", kernel: "lanczos3" },
      );
      return { bytes: (await encodeImage(pipeline, "png")).bytes, source };
    } catch (error) {
      logger.error("[Upscale] Enlarging a small image failed", {
        error: parseError(error).message,
        bytes: image.length,
      });
      return null;
    }
  }

  /** Store the delivered file, owned like every generated image. */
  private static async store(
    image: Buffer,
    label: string,
    format: ImageOutputFormat,
    user: JwtPayloadType,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<string> {
    // Always our own storage: a data: URI must never reach a tool result.
    // Incognito chats and guests own the file by lead, never by user id.
    const threadId = toolExecutionContext.threadId ?? crypto.randomUUID();
    const leadOwned = toolExecutionContext.threadId
      ? toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO
      : user.isPublic;
    const uploaded = await getStorageAdapter().uploadFile(image, {
      filename: `upscaled-${label}-${Date.now()}.${format}`,
      mimeType: IMAGE_OUTPUT_MIME[format],
      threadId,
      userId: leadOwned ? undefined : user.id,
      leadId: leadOwned ? user.leadId : undefined,
    });
    return uploaded.url;
  }

  static async upscale(
    data: ImageUpscalePostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ImageUpscaleT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<ImageUpscalePostResponseOutput>> {
    const model = IMAGE_UPSCALER;
    const format = data.format ?? DEFAULT_IMAGE_OUTPUT_FORMAT;
    const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
    const source = await ImageUpscaleRepository.loadSource(
      data.inputMediaUrl,
      user,
      locale,
      logger,
      t,
      fetchImpl,
    );
    if (!source.success) {
      return source;
    }
    const input = source.data;
    if (input.length > model.maxInputBytes) {
      return ImageUpscaleRepository.sourceTooLarge(t);
    }
    const inputSize = readImageDimensions(input);
    if (!inputSize) {
      return withImageInputFailure(
        fail({
          message: t("post.errors.notAnImage"),
          errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
        }),
        input.length,
        "header",
      );
    }
    const target = upscaleTargetSize(inputSize, {
      width: data.targetWidth,
      height: data.targetHeight,
    });
    const factor = target
      ? pickUpscaleFactor(inputSize, target, model)
      : (data.scale ?? DEFAULT_UPSCALE_FACTOR);

    // The target is not larger than the source: plain resizing, free.
    if (factor === null) {
      const resized = await ImageUpscaleRepository.finish(
        input,
        target,
        format,
        logger,
      );
      if (!resized) {
        return fail({
          message: t("post.errors.resizeFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const imageUrl = await ImageUpscaleRepository.store(
        resized,
        target ? `${String(target.width)}x${String(target.height)}` : "1x",
        format,
        user,
        toolExecutionContext,
      );
      logger.debug("[Upscale] Target reached by resizing only - free", {
        inputWidth: inputSize.width,
        inputHeight: inputSize.height,
        target,
      });
      return success({
        imageUrl,
        creditCost: 0,
        width: target?.width ?? inputSize.width,
        height: target?.height ?? inputSize.height,
        appliedScale: 1,
      });
    }

    const refusal = await refuseUnapprovedModel({ model, user, locale });
    if (refusal) {
      return refusal;
    }
    if (!isImageUpscaleAvailable(await getEnvAvailability(), model)) {
      return fail({
        message: t("post.errors.providerUnavailable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const small = inputSize.width * inputSize.height < model.minInputPixels;
    const enlarged = small
      ? await ImageUpscaleRepository.enlargeToMinimum(input, model, logger)
      : null;
    if (small && !enlarged) {
      return fail({
        message: t("post.errors.resizeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    // The factor counts from the picture the person sent, not from the
    // enlarged one.
    const outputTarget =
      target ??
      (enlarged
        ? {
            width: enlarged.source.width * factor,
            height: enlarged.source.height * factor,
          }
        : null);

    const creditCost = upscaleCredits(factor, model);
    const balance = await checkMediaBalance(
      user,
      creditCost,
      locale,
      logger,
      model,
      { reserve: true },
    );
    if (!balance.success) {
      return balance;
    }
    const { tCredits, holdId, releaseHold, publicCapReservationId } =
      balance.data;
    let holdSettled = false;
    try {
      const providerStartedAt = performance.now();
      const upscaled = await upscaleWithVenice({
        providerModel: model.providerModel,
        image: enlarged?.bytes ?? input,
        factor,
        logger,
        t,
        fetchImpl,
        abortSignal: toolExecutionContext.abortSignal,
      });
      const providerJobId =
        upscaled.success && upscaled.data.ok
          ? upscaled.data.providerJobId
          : undefined;
      recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
        tool: UPSCALE_IMAGE_ALIAS,
        attempts: [
          {
            provider: model.apiProvider,
            model: model.providerModel,
            elapsedMs: Math.round(performance.now() - providerStartedAt),
            ...(providerJobId && { requestId: providerJobId }),
            ...(!upscaled.success
              ? { outcome: "failed" }
              : !upscaled.data.ok && {
                  outcome:
                    upscaled.data.kind === "contentRejected"
                      ? "content-refusal"
                      : "failed",
                }),
          },
        ],
      });
      if (!upscaled.success) {
        return upscaled;
      }
      const outcome = upscaled.data;
      if (!outcome.ok) {
        return fail({
          message:
            outcome.kind === "contentRejected"
              ? t("post.errors.contentRejected")
              : t("post.errors.upscaleFailed", { error: outcome.message }),
          errorType:
            outcome.kind === "contentRejected"
              ? ErrorResponseTypes.BAD_REQUEST
              : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      const upscaledSize = readImageDimensions(outcome.image);
      if (outcome.image.length === 0 || !upscaledSize) {
        logger.error("[Upscale] Provider returned no image - not billed", {
          bytes: outcome.image.length,
          providerJobId: outcome.providerJobId ?? null,
        });
        return fail({
          message: t("post.errors.noImage"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      const delivered = await ImageUpscaleRepository.finish(
        outcome.image,
        outputTarget,
        format,
        logger,
      );
      if (!delivered) {
        return fail({
          message: t("post.errors.resizeFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const outputSize = outputTarget ?? upscaledSize;
      const imageUrl = await ImageUpscaleRepository.store(
        delivered,
        target
          ? `${String(target.width)}x${String(target.height)}`
          : `${String(factor)}x`,
        format,
        user,
        toolExecutionContext,
      );

      const deducted = await deductMediaCredits(
        user,
        creditCost,
        UPSCALE_IMAGE_ALIAS,
        locale,
        logger,
        tCredits,
        {
          modelId: model.id,
          apiProvider: model.apiProvider,
          providerJobId: outcome.providerJobId,
        },
        undefined,
        holdId ? [holdId] : undefined,
        publicCapReservationId,
        model.creditCostByFactor[factor],
      );
      if (!deducted.success) {
        return deducted;
      }
      holdSettled = true;

      logger.debug("[Upscale] Image upscaled", {
        factor,
        creditCost,
        format,
        inputWidth: inputSize.width,
        inputHeight: inputSize.height,
        upscaledWidth: upscaledSize.width,
        upscaledHeight: upscaledSize.height,
        outputWidth: outputSize.width,
        outputHeight: outputSize.height,
      });
      return success({
        imageUrl,
        creditCost: deducted.data.charged,
        width: outputSize.width,
        height: outputSize.height,
        appliedScale: factor,
      });
    } finally {
      await releaseHold?.(holdSettled);
    }
  }
}
