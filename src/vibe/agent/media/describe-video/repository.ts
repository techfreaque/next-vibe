/**
 * Describe Video Repository
 * Fetches a video by URL and describes it using the configured video vision model.
 */

import "server-only";

import {
  generateText as aiGenerateText,
  type LanguageModelUsage,
  type UserContent,
} from "ai";
import { isOwnerMetered } from "next-vibe/agent/usage-meter/policy";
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
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditPolicyReason } from "@/credits/anti-farming/reason";
import { protectedBalance } from "@/credits/anti-farming/spending";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { listedSpendable } from "@/credits/spendable";
import { formatCreditAmount } from "@/products/credit-money";

import {
  describeWithVisionFallback,
  type VisionDescribeOutcome,
} from "../../ai-stream/repository/attachments/vision-describe";
import { ProviderFactory } from "../../ai-stream/repository/model-choice/infra";
import { ModalityResolver } from "../../ai-stream/repository/model-choice/modality-resolver";
import { describeMediaOptions } from "../../ai-stream/repository/setup/description-options";
import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import {
  filterImageVisionModels,
  type ImageVisionModelOption,
  type VideoVisionModelOption,
} from "../../ai-stream/vision-models";
import { getEnvAvailability } from "../../availability/env-availability";
import {
  resolveActiveFavoriteConfig,
  resolveFavoriteConfig,
} from "../../skills/favorites/repository";
import { withEndUserIdentifier } from "../shared/aimlapi-safety-identifier";
import { VISION_MINIMUM_BALANCE } from "../shared/constants";
import { DescribeBilling } from "../shared/describe-billing";
import {
  downloadVisionMedia,
  isBlockedByForeignHost,
  visionDownloadFailureEvidence,
  visionDownloadFailureMessage,
} from "../shared/fixture-download";
import {
  blockedRemoteMediaAnswer,
  collectMediaFailure,
  rejectPrivateRemoteMedia,
  resolveMediaSource,
} from "../shared/media-generation";
import {
  type MediaProviderAttempt,
  mediaResponseReceipt,
  mediaToolProgress,
  recordMediaToolTiming,
} from "../shared/media-tool-timing";
import { extractLanguageModelRequestId } from "../shared/provider-job-id";
import {
  describeOwnMediaPath,
  directShareMediaUrl,
  isMediaHtmlDocument,
  sharePageVideoUrl,
} from "../shared/remote-media-reference";
import {
  compactVideoForVision,
  isVideoTooShortForModel,
  shortVideoFramesReason,
} from "./compact-video";
import { DESCRIBE_VIDEO_ALIAS } from "./constants";
import type {
  DescribeVideoPostRequestOutput,
  DescribeVideoPostResponseOutput,
} from "./definition";
import type { DescribeVideoT } from "./i18n";
import { extractVideoFrames, type VideoFrame } from "./video-frames";

/** Video models first; image models for the still-frames last resort. */
type DescribeVisionModel = VideoVisionModelOption | ImageVisionModelOption;

export class DescribeVideoRepository {
  static async describeVideo(
    data: DescribeVideoPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: DescribeVideoT,
    favoriteId: string | undefined,
    /** Fixture chain of the calling stream — the vision model call binds it. */
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<DescribeVideoPostResponseOutput>> {
    const tCredits = creditsScopedTranslation.scopedT(locale).t;
    const progress = mediaToolProgress(toolExecutionContext);
    const userId = !user.isPublic && "id" in user ? user.id : undefined;

    // Resolve favorite on demand from favoriteId - picks up latest DB state
    const favorite =
      (await resolveFavoriteConfig(favoriteId, userId)) ??
      // A run without a slot has none; the account's pick is not its own.
      (toolExecutionContext.skillId
        ? null
        : await resolveActiveFavoriteConfig(userId));

    const availability = await getEnvAvailability();
    const visionModel = ModalityResolver.resolveVideoVisionModel(
      { skill: null, favorite },
      user,
      availability,
    );
    if (!visionModel) {
      // A picked model that cannot run is refused by name, never replaced.
      const pick = ModalityResolver.unservableVisionPick(
        "video",
        { skill: null, favorite },
        user,
        availability,
      );
      return withRouteFailureSource(
        fail({
          message: pick
            ? t("post.errors.pickedModelUnavailable", {
                model: pick.name,
                models: ModalityResolver.alternativeVisionModelNames(
                  "video",
                  pick.id,
                  user,
                  availability,
                ),
              })
            : t("post.errors.noVisionModel"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        "handler-result",
        pick
          ? "describe-video-picked-model-unavailable"
          : "describe-video-no-vision-model",
      );
    }

    // Own storage files sit behind the auth-gated files route: read them with
    // the caller's permissions and send the bytes. The provider fetching our
    // URL has no session, so a private-thread file 404s for it.
    progress?.("video-source");
    const resolveStartedAt = performance.now();
    const referenceMissing = collectMediaFailure();
    const fileReference = await resolveMediaSource(
      data.fileUrl,
      user,
      logger,
      locale,
      { caller: DESCRIBE_VIDEO_ALIAS, onFailure: referenceMissing.onFailure },
    );
    const resolveMs = Math.round(performance.now() - resolveStartedAt);
    if (!fileReference) {
      return referenceMissing.refusal(
        fail({
          message: referenceMissing.withHint(
            t("post.errors.not_found.description"),
            locale,
          ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "describe-video-reference-unavailable",
      );
    }
    const inlineFile = fileReference.kind === "remote" ? null : fileReference;
    // A cloud-drive share page answers HTML: fetch the file behind it.
    const remoteUrl =
      fileReference.kind === "remote"
        ? directShareMediaUrl(URL.parse(fileReference.url))
        : null;
    if (!inlineFile && !remoteUrl) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.not_found.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "describe-video-reference-not-a-url",
      );
    }

    let wallet: { free: number; paid: number } | null = null;
    if (!isOwnerMetered(user)) {
      const limited = await CreditRepository.limitRefusal(
        user.isPublic ? undefined : user.id,
        VISION_MINIMUM_BALANCE,
        locale,
      );
      if (limited) {
        return withRouteFailureSource(
          limited,
          "handler-result",
          "describe-video-limit",
        );
      }
      const balanceResult = await CreditRepository.getBalance(
        user,
        logger,
        tCredits,
        locale,
      );
      if (!balanceResult.success) {
        return withRouteFailureSource(
          fail({
            message: t("post.errors.balanceCheckFailed"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "describe-video-balance-check-failed",
        );
      }
      // Cost is only known after the call — refuse up front when the account
      // can't cover even the smallest description instead of going negative.
      const { total: balance, free } = balanceResult.data;
      wallet = { free, paid: balance - free };
      if (
        listedSpendable(wallet, visionModel.apiProvider) <
        VISION_MINIMUM_BALANCE
      ) {
        return withRouteFailureSource(
          fail({
            message: t("post.errors.insufficientCredits", {
              balance: formatCreditAmount(balance, locale),
              minimum: formatCreditAmount(VISION_MINIMUM_BALANCE, locale),
            }),
            errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
          }),
          "handler-result",
          "describe-video-insufficient-credits",
        );
      }
    }

    let downloadMs = 0;
    let transcodeMs = 0;
    let videoProbeMs: number | undefined;
    let encodeSource: string | undefined;
    let workspaceWaitMs: number | undefined;
    const attempts: MediaProviderAttempt[] = [];
    const signal = toolExecutionContext.abortSignal;
    const cancelled = (): ResponseType<DescribeVideoPostResponseOutput> => {
      const { t: aiStreamT } = aiStreamTranslation.scopedT(locale);
      return fail({
        message: aiStreamT("errors.userDeclinedTool"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    };
    try {
      if (signal.aborted) {
        return cancelled();
      }
      const downloadStartedAt = performance.now();
      progress?.("video-download");
      let downloaded = remoteUrl
        ? await downloadVisionMedia(remoteUrl, toolExecutionContext, logger)
        : undefined;
      // A page around a video: take the file it names (one follow, same URL
      // guard). Anything but a file leaves the page, which is refused below.
      const pageVideo =
        remoteUrl &&
        downloaded?.ok &&
        downloaded.mediaType?.toLowerCase().startsWith("text/html")
          ? sharePageVideoUrl(downloaded.data, remoteUrl)
          : null;
      if (pageVideo) {
        const followed = await downloadVisionMedia(
          pageVideo,
          toolExecutionContext,
          logger,
        );
        if (
          followed.ok &&
          !isMediaHtmlDocument(followed.mediaType, followed.data)
        ) {
          downloaded = followed;
        }
      }
      downloadMs = Math.round(performance.now() - downloadStartedAt);
      if (signal.aborted) {
        return cancelled();
      }
      if (downloaded?.evidence.signInRequired) {
        return rejectPrivateRemoteMedia(
          "describe-video",
          locale,
          logger,
          downloaded.evidence,
        );
      }
      if (downloaded && !downloaded.ok) {
        const downloadEvidence = visionDownloadFailureEvidence(
          downloaded.evidence,
        );
        if (
          isBlockedByForeignHost(
            downloaded.evidence,
            describeOwnMediaPath(remoteUrl).ownPathKind,
          )
        ) {
          logger.info(OperationalOutcome.REMOTE_MEDIA_ACCESS_BLOCKED, {
            tool: "describe-video",
            host: downloaded.evidence.host ?? null,
            status: downloaded.evidence.status ?? null,
            botChallenge: downloaded.evidence.botChallenge ?? false,
            challengeMarker: downloaded.evidence.challengeMarker ?? null,
          });
          return withRouteFailureSource(
            blockedRemoteMediaAnswer(locale),
            "handler-result",
            "describe-video-remote-blocked",
            downloadEvidence,
          );
        }
        logger.warn("[DescribeVideo] Remote media could not be loaded", {
          mediaDownload: downloaded.evidence,
        });
        return downloaded.evidence.disposition === "policy-refusal"
          ? withRouteFailureSource(
              fail({
                message: visionDownloadFailureMessage(
                  downloaded.evidence,
                  t("post.errors.validation_failed.description"),
                  locale,
                ),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              }),
              "handler-result",
              "describe-video-remote-policy-refusal",
              downloadEvidence,
            )
          : withRouteFailureSource(
              fail({
                message: visionDownloadFailureMessage(
                  downloaded.evidence,
                  t("post.errors.not_found.description"),
                  locale,
                ),
                errorType: ErrorResponseTypes.NOT_FOUND,
              }),
              "handler-result",
              "describe-video-remote-download-failed",
              downloadEvidence,
            );
      }
      const rawMediaData = inlineFile?.data ?? downloaded?.data;
      if (!rawMediaData) {
        return withRouteFailureSource(
          fail({
            message: t("post.errors.not_found.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "describe-video-media-empty",
        );
      }
      const receivedMimeType = inlineFile?.mimeType ?? downloaded?.mediaType;
      const initialMimeType = receivedMimeType?.startsWith("video/")
        ? receivedMimeType
        : "video/mp4";
      const rawBytes =
        typeof rawMediaData === "string"
          ? Buffer.from(rawMediaData, "base64")
          : Buffer.from(
              rawMediaData.buffer,
              rawMediaData.byteOffset,
              rawMediaData.byteLength,
            );
      // Prod 2026-12-23 (RVYlSC4SokMMV-ry): a model passed a web page URL
      // (200 text/html) to describe_video. Refuse before spawning ffmpeg so the
      // caller learns it got HTML instead of a video file and does not retry.
      if (isMediaHtmlDocument(receivedMimeType, rawBytes)) {
        logger.info(OperationalOutcome.UNPLAYABLE_VIDEO_REJECTED, {
          tool: "describe-video",
          reason: "web-page",
          mimeType: receivedMimeType ?? null,
          bytes: rawBytes.byteLength,
        });
        return withRouteFailureSource(
          fail({
            message: t("post.errors.webPageNotVideo"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
            expected: true,
          }),
          "handler-result",
          "describe-video-web-page-input",
          {
            reason: "web-page",
            mimeType: receivedMimeType ?? null,
            bytes: rawBytes.byteLength,
            pageNamedVideo: Boolean(pageVideo),
          },
        );
      }
      const compacted = await compactVideoForVision(
        rawBytes,
        initialMimeType,
        logger,
        signal,
        progress,
      );
      transcodeMs = compacted.transcodeMs;
      videoProbeMs = compacted.videoProbeMs;
      encodeSource = compacted.encodeSource;
      workspaceWaitMs = compacted.workspaceWaitMs;
      if (signal.aborted) {
        return cancelled();
      }
      // No picture to watch (audio only, a still image, a zero-frame MP4):
      // every vision model refuses it, so say why before any paid call.
      if (compacted.unplayable) {
        logger.info(OperationalOutcome.UNPLAYABLE_VIDEO_REJECTED, {
          tool: "describe-video",
          reason: compacted.unplayable,
          mimeType: receivedMimeType ?? null,
          bytes: rawBytes.byteLength,
        });
        return withRouteFailureSource(
          fail({
            message: t(
              compacted.unplayable === "still-image"
                ? "post.errors.stillImageNotVideo"
                : "post.errors.unplayableVideo",
            ),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
            expected: true,
          }),
          "handler-result",
          compacted.unplayable === "still-image"
            ? "describe-video-still-image-input"
            : "describe-video-unplayable-input",
          {
            reason: compacted.unplayable,
            mimeType: receivedMimeType ?? null,
            bytes: rawBytes.byteLength,
          },
        );
      }
      const mediaData = compacted.compacted ? compacted.bytes : rawMediaData;
      const declaredMimeType = compacted.mimeType;
      const billing = new DescribeBilling({
        operation: "describe-video",
        user,
        availability,
        logger,
        creditsT: tCredits,
        locale,
      });
      // "bridge" transport: no idle deadline on the silent non-streaming
      // call (waitForProviderResponse), like the chat media bridges.
      const callVision = async (
        model: DescribeVisionModel,
        abortSignal: AbortSignal | undefined,
        mediaType: string,
        content: UserContent,
      ): Promise<Awaited<ReturnType<typeof aiGenerateText>>> => {
        const languageModel = ProviderFactory.getProviderForModel(
          model,
          logger,
          withEndUserIdentifier(toolExecutionContext, user),
          undefined,
          "bridge",
        ).chat(model.providerModel);
        billing.startAttempt();
        const inferenceStartedAt = performance.now();
        const requestStartedAt = new Date().toISOString();
        let requestId: string | undefined;
        let responseHeaders: Readonly<Record<string, string>> | undefined;
        let usage: LanguageModelUsage | undefined;
        try {
          const result = await aiGenerateText({
            model: languageModel,
            abortSignal,
            messages: [{ role: "user" as const, content }],
            ...describeMediaOptions(model, mediaType),
          });
          responseHeaders = result.response.headers;
          usage = result.usage;
          requestId = extractLanguageModelRequestId(
            result.response,
            result.providerMetadata,
          );
          return result;
        } finally {
          attempts.push({
            provider: model.apiProvider,
            model: model.providerModel,
            elapsedMs: Math.round(performance.now() - inferenceStartedAt),
            requestId,
            requestStartedAt,
            ...mediaResponseReceipt(responseHeaders),
            inputTokens: usage?.inputTokens,
            outputTokens: usage?.outputTokens,
            reasoningTokens: usage?.outputTokenDetails.reasoningTokens,
          });
          await billing.settleWire(languageModel, model);
        }
      };
      const mediaSource = inlineFile
        ? data.fileUrl.startsWith("data:")
          ? "inline-upload"
          : "storage-file"
        : "remote-url";
      const videoOutcome: VisionDescribeOutcome<DescribeVisionModel> =
        compacted.inlineLimitExceeded
          ? { ok: false, reason: t("post.errors.inlineVideoSizeLimit") }
          : isVideoTooShortForModel(visionModel, compacted.durationSeconds)
            ? {
                ok: false,
                reason: shortVideoFramesReason(
                  visionModel.id,
                  compacted.durationSeconds,
                ),
              }
            : await describeWithVisionFallback({
                model: visionModel,
                mediaSource,
                mediaContext: {
                  inlineVideo: {
                    inputBytes: rawBytes.byteLength,
                    submittedBytes: compacted.bytes.byteLength,
                    compacted: compacted.compacted,
                  },
                  remoteHost: remoteUrl?.hostname,
                  urlExt: remoteUrl
                    ? (/\.([a-z0-9]{2,6})$/i
                        .exec(remoteUrl.pathname)?.[1]
                        ?.toLowerCase() ?? null)
                    : undefined,
                },
                readMediaDownload: () =>
                  downloaded && {
                    ...downloaded.evidence,
                    requestedMimeType: declaredMimeType,
                  },
                checkCredits: (model) =>
                  wallet === null
                    ? Promise.resolve(success(Number.POSITIVE_INFINITY))
                    : protectedBalance(
                        user.id,
                        user.leadId,
                        model.id,
                        listedSpendable(wallet, model.apiProvider),
                        VISION_MINIMUM_BALANCE,
                        tCredits,
                        locale,
                        model.apiProvider,
                      ),
                resolveFallback: (tried) =>
                  ModalityResolver.nextSameModelRoute(
                    visionModel,
                    tried,
                    user,
                    availability,
                    ModalityResolver.isVideoVisionRoute,
                  ),
                logger,
                logTag: "[DescribeVideo]",
                continuesWith: "still frames",
                callerSignal: toolExecutionContext.abortSignal,
                run: (model, abortSignal) =>
                  callVision(model, abortSignal, declaredMimeType, [
                    {
                      type: "file" as const,
                      data: mediaData,
                      mediaType: declaredMimeType,
                    },
                    {
                      type: "text" as const,
                      text: data.context
                        ? `${data.context}\n\nDescribe this video in detail.`
                        : "Describe this video in detail. Include scene descriptions, actions, objects, and any text or audio content visible.",
                    },
                  ]),
              });
      const outcome =
        videoOutcome.ok ||
        videoOutcome.creditRefusal ||
        videoOutcome.cancelledByUser ||
        // A refusal is answered with the models that can take the video,
        // never with another model's frames (Max 2026-12-18).
        videoOutcome.contentRefused ||
        // A stop or drain ended the video attempt: no frames either.
        toolExecutionContext.abortSignal?.aborted
          ? videoOutcome
          : await DescribeVideoRepository.describeFromFrames({
              videoBytes: rawBytes,
              videoReason: videoOutcome.reason,
              videoModelId: visionModel.id,
              mediaSource,
              context: data.context,
              user,
              availability,
              logger,
              callerSignal: toolExecutionContext.abortSignal,
              progress,
              checkCredits: (model) =>
                wallet === null
                  ? Promise.resolve(success(Number.POSITIVE_INFINITY))
                  : protectedBalance(
                      user.id,
                      user.leadId,
                      model.id,
                      listedSpendable(wallet, model.apiProvider),
                      VISION_MINIMUM_BALANCE,
                      tCredits,
                      locale,
                      model.apiProvider,
                    ),
              callVision,
            });
      if (!outcome.ok) {
        if (outcome.creditRefusal) {
          return outcome.creditRefusal;
        }
        if (outcome.cancelledByUser || signal.aborted) {
          return cancelled();
        }
        const failureEvidence = {
          modelId: visionModel.id,
          videoAttempts: videoOutcome.ok
            ? []
            : (videoOutcome.failedAttempts ?? []),
          ...(outcome !== videoOutcome && {
            frameAttempts: outcome.failedAttempts ?? [],
          }),
        };
        if (outcome.contentRefused) {
          return withRouteFailureSource(
            fail({
              message: t("post.errors.contentRefused", {
                model: visionModel.name,
                models: ModalityResolver.alternativeVisionModelNames(
                  "video",
                  visionModel.id,
                  user,
                  availability,
                ),
              }),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
            "handler-result",
            "describe-video-content-refused",
            failureEvidence,
          );
        }
        return withRouteFailureSource(
          fail({
            message:
              outcome.modelPaused ||
              (!videoOutcome.ok && videoOutcome.modelPaused)
                ? aiStreamTranslation
                    .scopedT(locale)
                    .t("errors.providerAccountHeld", {
                      model: visionModel.name,
                    })
                : t("post.errors.descriptionFailed", {
                    error: outcome.reason,
                  }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "describe-video-description-failed",
          failureEvidence,
        );
      }
      const { result, model: usedModel, text: description } = outcome;
      progress?.("video-billing");
      const { creditCost, deduction } = await billing.settle(usedModel, result);

      logger.debug("[DescribeVideo] Description generated", {
        modelId: usedModel.id,
        textLength: description.length,
        creditCost,
      });

      let charged = 0;
      if (deduction) {
        if (!deduction.success) {
          if (creditPolicyReason(deduction.errorType.errorKey)) {
            return deduction;
          }
          logger.error("[DescribeVideo] Failed to deduct credits", {
            creditCost,
          });
          return fail({
            message: t("post.errors.creditsFailed"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        charged = deduction.data.charged;
      }

      return success({
        text: description,
        model: usedModel.id,
        creditCost: charged,
      });
    } catch (error) {
      const msg = parseError(error).message;
      logger.error("[DescribeVideo] Failed", {
        error: msg,
        modelId: visionModel.id,
      });
      return fail({
        message: t("post.errors.descriptionFailed", { error: msg }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    } finally {
      recordMediaToolTiming(toolExecutionContext, {
        tool: "describe_video",
        resolveMs,
        downloadMs,
        ...(transcodeMs > 0 ? { transcodeMs } : {}),
        videoProbeMs,
        workspaceWaitMs,
        encodeSource,
        attempts,
      });
    }
  }

  /**
   * After the video model failed on the clip (not a content refusal):
   * evenly spaced still frames go to the SAME model, never to another one
   * (Max 2026-12-18); a model that takes no images gets no frames. The
   * description says it came from frames, so the caller never mistakes it
   * for watched motion or heard audio.
   */
  private static async describeFromFrames(params: {
    videoBytes: Buffer;
    videoReason: string;
    videoModelId: string;
    mediaSource: "inline-upload" | "storage-file" | "remote-url";
    context: string | undefined;
    user: JwtPayloadType;
    availability: Awaited<ReturnType<typeof getEnvAvailability>>;
    logger: EndpointLogger;
    callerSignal: AbortSignal | undefined;
    progress: ((phase: string) => void) | undefined;
    checkCredits: (model: DescribeVisionModel) => Promise<ResponseType<number>>;
    callVision: (
      model: DescribeVisionModel,
      abortSignal: AbortSignal | undefined,
      mediaType: string,
      content: UserContent,
    ) => Promise<Awaited<ReturnType<typeof aiGenerateText>>>;
  }): Promise<VisionDescribeOutcome<DescribeVisionModel>> {
    const { logger, user, availability } = params;
    const imageModel =
      filterImageVisionModels(null, user, availability)
        .filter(ModalityResolver.isVisionRoute)
        .find((candidate) => sameModelId(candidate.id, params.videoModelId)) ??
      null;
    const frames = imageModel
      ? await extractVideoFrames(
          params.videoBytes,
          logger,
          params.callerSignal,
          params.progress,
        )
      : null;
    if (params.callerSignal?.aborted) {
      return { ok: false, reason: "cancelled" };
    }
    if (!imageModel || !frames?.ok) {
      const framesReason = !imageModel
        ? `${params.videoModelId} takes no still images`
        : `frames unavailable (${frames && !frames.ok ? frames.reason : "unknown"})`;
      const reason = `${params.videoReason}; ${framesReason}`;
      logger.error("[DescribeVideo] No vision model produced a description", {
        reason,
        framesFallback: framesReason,
      });
      return { ok: false, reason };
    }
    const outcome = await describeWithVisionFallback<DescribeVisionModel>({
      model: imageModel,
      mediaSource: params.mediaSource,
      mediaContext: {
        mimeType: "image/jpeg",
        stillFrames: {
          videoReason: params.videoReason,
          frameCount: frames.frames.length,
          durationSeconds: frames.durationSeconds,
        },
      },
      resolveFallback: (tried) =>
        ModalityResolver.nextSameModelRoute(
          imageModel,
          tried,
          user,
          availability,
          ModalityResolver.isVisionRoute,
        ),
      checkCredits: params.checkCredits,
      logger,
      logTag: "[DescribeVideo] Frames",
      callerSignal: params.callerSignal,
      run: (model, abortSignal) =>
        params.callVision(model, abortSignal, "image/jpeg", [
          ...frames.frames.map((frame) => ({
            type: "file" as const,
            data: frame.bytes,
            mediaType: frame.mimeType,
          })),
          {
            type: "text" as const,
            text: framesPrompt(
              frames.frames,
              frames.durationSeconds,
              params.context,
            ),
          },
        ]),
    });
    if (!outcome.ok) {
      return { ...outcome, reason: `${params.videoReason}; ${outcome.reason}` };
    }
    logger.info(OperationalOutcome.VIDEO_DESCRIBED_FROM_FRAMES, {
      videoReason: params.videoReason,
      imageModelId: outcome.model.id,
      frameCount: frames.frames.length,
      durationSeconds: frames.durationSeconds,
    });
    return {
      ...outcome,
      text: `${framesNote(frames.frames)}\n\n${outcome.text}`,
    };
  }
}

/** Compares an image-pool id with the video model's id (different enums). */
function sameModelId(a: string, b: string): boolean {
  return a === b;
}

function frameTimeLabel(frame: VideoFrame): string {
  return `${frame.atSeconds.toFixed(1)}s`;
}

function framesPrompt(
  frames: VideoFrame[],
  durationSeconds: number,
  context: string | undefined,
): string {
  const ask = `These ${frames.length} images are still frames from one ${durationSeconds.toFixed(1)}-second video, in order, taken at ${frames.map(frameTimeLabel).join(", ")}. Describe the video in detail: scenes, people, actions and how they change between frames, objects and any visible text. There is no audio.`;
  return context ? `${context}\n\n${ask}` : ask;
}

function framesNote(frames: VideoFrame[]): string {
  return `[Described from ${frames.length} still frames (${frames.map(frameTimeLabel).join(", ")}) because the video model could not take this clip. Motion between frames and audio were not observed.]`;
}
