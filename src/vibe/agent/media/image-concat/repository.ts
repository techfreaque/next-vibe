/**
 * Image Concat Repository
 * Combines the caller's own images on this server (sharp, no provider, no
 * AI), stores the result like any generated image and charges nothing.
 */

import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { mapWithConcurrency } from "next-vibe/core/utils/concurrency";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import {
  DEFAULT_IMAGE_OUTPUT_FORMAT,
  IMAGE_OUTPUT_MIME,
  IMAGE_TOOL_MAX_INPUT_BYTES,
  IMAGE_TOOL_MAX_PIXELS,
  parseImageBackground,
} from "../shared/image-format";
import {
  type CanvasLayer,
  composeCanvas,
  encodeImage,
  type ImageSize,
  probeImage,
  resizeToRaw,
  withImageInputFailure,
} from "../shared/image-ops";
import { collectMediaFailure } from "../shared/media-generation";
import {
  type MediaToolTiming,
  recordMediaToolTiming,
} from "../shared/media-tool-timing";
import {
  loadOwnMediaFile,
  storeOwnToolMedia,
  webPageRefusal,
} from "../shared/own-media-file";
import {
  DEFAULT_IMAGE_CONCAT_BACKGROUND,
  DEFAULT_IMAGE_CONCAT_LAYOUT,
  IMAGE_CONCAT_ALIAS,
  IMAGE_CONCAT_MAX_IMAGES,
} from "./constants";
import type {
  ImageConcatPostRequestOutput,
  ImageConcatPostResponseOutput,
} from "./definition";
import type { ImageConcatT } from "./i18n";
import { planImageConcat } from "./plan";

const BYTES_PER_MB = 1024 * 1024;
const LOG_TAG = "[ImageConcat]";
/** One slow address must not hold back the other pictures. */
const PARALLEL_LOADS = 4;

export class ImageConcatRepository {
  static async concat(
    data: ImageConcatPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ImageConcatT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<ImageConcatPostResponseOutput>> {
    const urls = data.imageUrls.slice(0, IMAGE_CONCAT_MAX_IMAGES);
    const layout = data.layout ?? DEFAULT_IMAGE_CONCAT_LAYOUT;
    const format = data.format ?? DEFAULT_IMAGE_OUTPUT_FORMAT;
    const gap = data.gap ?? 0;
    const timing: Extract<
      MediaToolTiming,
      { tool: typeof IMAGE_CONCAT_ALIAS }
    > = { tool: IMAGE_CONCAT_ALIAS, imageCount: urls.length };
    recordMediaToolTiming(toolExecutionContext.callerToolCallId, () => ({
      ...timing,
    }));
    const load = async ({
      url,
      position,
    }: {
      url: string;
      position: number;
    }): Promise<ResponseType<{ bytes: Buffer; size: ImageSize }>> => {
      const loadedMissing = collectMediaFailure();
      const loaded = await loadOwnMediaFile({
        url,
        position,
        user,
        locale,
        logger,
        logTag: LOG_TAG,
        publicUrl: {
          maxBytes: IMAGE_TOOL_MAX_INPUT_BYTES,
          fetchImpl: createFixtureFetch(toolExecutionContext, logger),
          pageImage: true,
        },
        onFailure: loadedMissing.onFailure,
      });
      if (!loaded) {
        const publicHttpStatus = loadedMissing.publicHttpStatus();
        return withRouteFailureSource(
          fail({
            message: loadedMissing.withHint(
              t("post.errors.imageUnavailable", { position }),
              locale,
            ),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "image-concat-source-unavailable",
          {
            position,
            referenceFailure: loadedMissing.reason() ?? "unavailable",
            storedFilesShown: loadedMissing.storedFilesShown(),
            ...(publicHttpStatus === undefined ? {} : { publicHttpStatus }),
          },
        );
      }
      if (loaded.bytes.length > IMAGE_TOOL_MAX_INPUT_BYTES) {
        return fail({
          message: t("post.errors.fileTooLarge", {
            position,
            limit: Math.round(IMAGE_TOOL_MAX_INPUT_BYTES / BYTES_PER_MB),
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const webPage = webPageRefusal(loaded, locale, position);
      if (webPage) {
        return webPage;
      }
      const size = await probeImage(loaded.bytes);
      if (!size) {
        return withImageInputFailure(
          fail({
            message: t("post.errors.notAnImage", {
              position,
              megapixels: Math.round(IMAGE_TOOL_MAX_PIXELS / 1_000_000),
            }),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
          }),
          loaded.bytes.length,
          "metadata",
          position,
        );
      }
      return success({ bytes: loaded.bytes, size });
    };
    const loadStartedAt = performance.now();
    const loads = await mapWithConcurrency(
      urls.map((url, index) => ({ url, position: index + 1 })),
      PARALLEL_LOADS,
      load,
    );
    timing.loadMs = Math.round(performance.now() - loadStartedAt);
    const sources: Array<{ bytes: Buffer; size: ImageSize }> = [];
    for (const loaded of loads) {
      if (!loaded.success) {
        return loaded;
      }
      sources.push(loaded.data);
    }

    const plan = planImageConcat(
      sources.map((source) => source.size),
      { layout, gap, columns: data.columns },
    );
    if (!plan) {
      return fail({
        message: t("post.errors.tooLarge"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    let encoded: { bytes: Buffer; width: number; height: number };
    const encodeStartedAt = performance.now();
    try {
      // One image decoded at a time, already at its planned size.
      const layers: CanvasLayer[] = [];
      for (const [index, source] of sources.entries()) {
        const placed = plan.images[index];
        if (!placed) {
          continue;
        }
        layers.push({
          ...placed,
          pixels: await resizeToRaw(source.bytes, placed),
        });
      }
      const canvas = await composeCanvas(
        { width: plan.width, height: plan.height },
        parseImageBackground(
          data.background ?? DEFAULT_IMAGE_CONCAT_BACKGROUND,
        ),
        layers,
      );
      encoded = await encodeImage(canvas, format);
      timing.encodeMs = Math.round(performance.now() - encodeStartedAt);
    } catch (error) {
      logger.error(`${LOG_TAG} Combining failed`, {
        error: parseError(error).message,
        imageCount: sources.length,
        layout,
        width: plan.width,
        height: plan.height,
      });
      return fail({
        message: t("post.errors.combineFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    const storeStartedAt = performance.now();
    const imageUrl = await storeOwnToolMedia({
      bytes: encoded.bytes,
      filename: `combined-image-${Date.now()}.${format}`,
      mimeType: IMAGE_OUTPUT_MIME[format],
      user,
      toolExecutionContext,
      logger,
      logTag: LOG_TAG,
    });
    timing.storeMs = Math.round(performance.now() - storeStartedAt);
    if (!imageUrl) {
      return fail({
        message: t("post.errors.storeFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    logger.info(`${LOG_TAG} Images combined`, {
      imageCount: sources.length,
      layout,
      columns: plan.columns,
      width: encoded.width,
      height: encoded.height,
      bytes: encoded.bytes.byteLength,
    });
    return success({
      imageUrl,
      width: encoded.width,
      height: encoded.height,
      imageCount: sources.length,
    });
  }
}
