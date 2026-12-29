import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { HandlerResponse } from "next-vibe/core/route/response.schema";
import {
  createContentResponse,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  isPdfMedia,
  resolveImageMediaType,
} from "../../ai-stream/repository/context/image-media-type";
import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import {
  fetchStorageFileAsBase64,
  LINKED_MEDIA_LIMIT_MB,
  mimeFromUrl,
  type StorageFileReadFailure,
} from "../../chat/storage/url-utils";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import {
  rejectPdfInImageTool,
  resolveMediaSource,
  withStoredFilesHint,
} from "../shared/media-generation";
import { AGENT_VIEW_IMAGE_ALIAS } from "./constants";
import type { ViewImagePostRequestInput } from "./definition";
import type { ViewImageT } from "./i18n";

export class ViewImageRepository {
  static async viewImage(
    data: ViewImagePostRequestInput,
    user: JwtPayloadType,
    t: ViewImageT,
    locale: CountryLanguage,
    logger: EndpointLogger,
    /** External URLs are fetched through the fixture chain (record/replay in dev/test). */
    toolExecutionContext: ToolExecutionContext,
  ): Promise<HandlerResponse<never>> {
    const { url } = data;

    const source = url.startsWith("data:") ? "inline image" : url;
    const referenceEvidence: {
      failure?: string;
      ownFilePaths?: readonly string[];
    } = {};
    const resolved = await resolveMediaSource(url, user, logger, locale, {
      caller: AGENT_VIEW_IMAGE_ALIAS,
      onFailure: (failure, ownFilePaths) => {
        referenceEvidence.failure = failure;
        referenceEvidence.ownFilePaths = ownFilePaths;
      },
    });
    const inline = resolved && resolved.kind !== "remote" ? resolved : null;
    const remoteUrl = resolved?.kind === "remote" ? resolved.url : null;
    const readEvidence: { failure?: StorageFileReadFailure } = {};
    if (inline && isPdfMedia(inline.mimeType, inline.data)) {
      return rejectPdfInImageTool("view-image", locale, logger);
    }
    const base64 = inline
      ? typeof inline.data === "string"
        ? inline.data
        : inline.data.toString("base64")
      : remoteUrl &&
        (await fetchStorageFileAsBase64(
          remoteUrl,
          user,
          createFixtureFetch(toolExecutionContext, logger),
          (failure) => {
            readEvidence.failure = failure;
          },
        ));

    if (!inline && base64 && isPdfMedia(undefined, base64)) {
      return rejectPdfInImageTool("view-image", locale, logger);
    }

    if (!base64 || (inline && !inline.mimeType.startsWith("image/"))) {
      const storageRef = parseStorageFileRef(url);
      const extension = storageRef?.filename.split(".").at(-1)?.toLowerCase();
      logger.warn("[ViewImage] Image not found or fetch failed", {
        stage: !resolved
          ? "reference-resolution"
          : inline
            ? "inline-media-type"
            : "file-fetch",
        sourceKind: storageRef
          ? "thread-storage"
          : url.startsWith("data:")
            ? "inline"
            : url.startsWith("/uploads/") ||
                URL.parse(url)?.pathname.startsWith("/uploads/")
              ? "cortex-upload"
              : "external-or-unsupported",
        suppliedExtension:
          extension && /^(png|jpe?g|webp|avif|gif|svg|bmp)$/.test(extension)
            ? extension
            : undefined,
        sameThread:
          storageRef && toolExecutionContext.threadId
            ? storageRef.threadId === toolExecutionContext.threadId
            : undefined,
        resolvedMediaType: inline?.mimeType,
        ...(readEvidence.failure && { fileReadFailure: readEvidence.failure }),
        ...(referenceEvidence.failure && {
          refusalDetail: { referenceFailure: referenceEvidence.failure },
        }),
        accessContext: {
          isPublic: user.isPublic,
          referenceWasAbsolute: URL.canParse(url),
        },
      });
      if (readEvidence.failure?.kind === "upstream-too-large") {
        return fail({
          message: t("post.errors.too_large.description", {
            limit: LINKED_MEDIA_LIMIT_MB,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      // A link naming a chat or file that was never stored has no files of
      // its own to list: answer with the files this chat really has.
      const chatFiles =
        referenceEvidence.failure !== undefined &&
        !referenceEvidence.ownFilePaths?.length
          ? toolExecutionContext.threadId
            ? (
                await ChatFileRepository.ownFilesIn(
                  toolExecutionContext.threadId,
                  user,
                  logger,
                )
              ).map((file) => file.path)
            : undefined
          : referenceEvidence.ownFilePaths;
      return fail({
        message: withStoredFilesHint(
          t("post.errors.not_found.title"),
          chatFiles,
          locale,
        ),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }

    const mimeType = resolveImageMediaType(
      base64,
      inline?.mimeType ?? mimeFromUrl(remoteUrl ?? url),
    );
    return createContentResponse([
      { type: "text", text: `Image: ${source}` },
      { type: "image", data: base64, mimeType },
    ]);
  }
}
