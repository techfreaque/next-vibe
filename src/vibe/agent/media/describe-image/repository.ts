/**
 * Describe Image Repository
 * Fetches an image by URL and describes it using the configured vision model.
 */

import "server-only";

import { generateText as aiGenerateText } from "ai";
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
import { UNKNOWN_HOST_REFUSAL } from "next-vibe/core/utils/ssrf-guard";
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

import { LARGE_REMOTE_IMAGE_URL_THRESHOLD_BYTES } from "../../ai-stream/providers/nano-gpt/nano-gpt";
import {
  type OpenUncensoredCharge,
  takeOpenUncensoredCharge,
} from "../../ai-stream/providers/openuncensored/openuncensored";
import { describeWithVisionFallback } from "../../ai-stream/repository/attachments/vision-describe";
import { TokenAccumulator } from "../../ai-stream/repository/billing/token-accumulator";
import {
  isPdfMedia,
  sniffImageMediaType,
} from "../../ai-stream/repository/context/image-media-type";
import { ProviderFactory } from "../../ai-stream/repository/model-choice/infra";
import { ModalityResolver } from "../../ai-stream/repository/model-choice/modality-resolver";
import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import { getEnvAvailability } from "../../availability/env-availability";
import { mimeFromUrl } from "../../chat/storage/url-utils";
import type { UploadLookupFailure } from "../../cortex/mounts/uploads";
import { scopedTranslation as agentScopedTranslation } from "../../i18n";
import { ApiProvider } from "../../models/models";
import {
  resolveActiveFavoriteConfig,
  resolveFavoriteConfig,
} from "../../skills/favorites/repository";
import {
  compactImageForVision,
  toVisionImageFormat,
} from "../shared/compact-vision-image";
import { VISION_MINIMUM_BALANCE } from "../shared/constants";
import {
  downloadVisionMedia,
  isBlockedByForeignHost,
  visionDownloadFailureEvidence,
  visionDownloadFailureMessage,
} from "../shared/fixture-download";
import { withImageInputFailure } from "../shared/image-ops";
import {
  blockedRemoteMediaAnswer,
  rejectMissingRemoteImage,
  rejectPdfInImageTool,
  rejectPrivateRemoteMedia,
  rejectUnsupportedImageFormat,
  resolveMediaSource,
  withStoredFilesHint,
} from "../shared/media-generation";
import {
  type MediaProviderAttempt,
  mediaResponseReceipt,
  recordMediaToolTiming,
} from "../shared/media-tool-timing";
import {
  extractLanguageModelRequestId,
  mergeProviderJobIds,
} from "../shared/provider-job-id";
import {
  describeOwnMediaPath,
  directShareMediaUrl,
  isDeadLinkKind,
  isMediaHtmlDocument,
  sharePageImageUrl,
} from "../shared/remote-media-reference";
import { DESCRIBE_IMAGE_ALIAS } from "./constants";
import type {
  DescribeImagePostRequestOutput,
  DescribeImagePostResponseOutput,
} from "./definition";
import type { DescribeImageT } from "./i18n";

export class DescribeImageRepository {
  // A silent remote image host is named in the result instead of holding the
  // tool open. The vision attempts themselves have no deadline of our own
  // (vision-describe.ts): they end on the user's stop, the provider's error
  // or a closed connection.
  private static readonly MEDIA_DOWNLOAD_TIMEOUT_MS = 15_000;

  static async describeImage(
    data: DescribeImagePostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: DescribeImageT,
    favoriteId: string | undefined,
    /** Fixture chain of the calling stream — the vision model call binds it. */
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<DescribeImagePostResponseOutput>> {
    const tCredits = creditsScopedTranslation.scopedT(locale).t;
    const userId = !user.isPublic && "id" in user ? user.id : undefined;

    // Own storage files sit behind the auth-gated files route: read them with
    // the caller's permissions and send the bytes. The provider fetching our
    // URL has no session, so a private-thread file 404s for it.
    const resolveStartedAt = performance.now();
    const referenceEvidence: {
      failure?: string;
      uploadLookupFailure?: UploadLookupFailure;
      ownFilePaths?: readonly string[];
    } = {};
    const fileReference = await resolveMediaSource(
      data.fileUrl,
      user,
      logger,
      locale,
      {
        caller: DESCRIBE_IMAGE_ALIAS,
        onFailure: (failure, ownFilePaths) => {
          referenceEvidence.failure = failure;
          referenceEvidence.ownFilePaths = ownFilePaths;
        },
        onUploadLookupFailure: (failure) => {
          referenceEvidence.uploadLookupFailure = failure;
        },
      },
    );
    const resolveMs = Math.round(performance.now() - resolveStartedAt);
    if (!fileReference) {
      const { t: tAgent } = agentScopedTranslation.scopedT(locale);
      if (referenceEvidence.failure === "unresolved-cortex-upload") {
        logger.warn("[DescribeImage] Remote media could not be loaded", {
          ownPathKind: "cortex-upload",
          uploadLookupFailure: user.isPublic
            ? "public-session"
            : referenceEvidence.uploadLookupFailure,
          mediaDownload: {
            disposition: "policy-refusal",
            policyReason: referenceEvidence.failure,
          },
        });
        return fail({
          message: tAgent("media.remoteImageMissing"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      // Name the caller's stored files in that chat whenever the lookup
      // found any, so the next call copies a real path instead of guessing.
      // The reason goes with the refusal into the tool failure row (prod
      // 2026-12-19 yGOrpHON: "not found" with no cause on record).
      return withRouteFailureSource(
        fail({
          message: withStoredFilesHint(
            referenceEvidence.failure === "attachment-no-thread-or-metadata"
              ? tAgent("media.remoteImageMissing")
              : t("post.errors.not_found.description"),
            referenceEvidence.ownFilePaths,
            locale,
          ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "describe-image-reference-unavailable",
        {
          referenceFailure: referenceEvidence.failure ?? null,
          storedFilesShown: referenceEvidence.ownFilePaths?.length ?? 0,
        },
      );
    }
    const inlineFile = fileReference.kind === "remote" ? null : fileReference;
    if (inlineFile && isPdfMedia(inlineFile.mimeType, inlineFile.data)) {
      return rejectPdfInImageTool("describe-image", locale, logger);
    }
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
        "describe-image-reference-not-a-url",
      );
    }

    // Resolve favorite on demand from favoriteId - picks up latest DB state
    const favorite =
      (await resolveFavoriteConfig(favoriteId, userId)) ??
      // A run without a slot has none; the account's pick is not its own.
      (toolExecutionContext.skillId
        ? null
        : await resolveActiveFavoriteConfig(userId));
    const availability = await getEnvAvailability();
    const visionModel = ModalityResolver.resolveImageVisionModel(
      { skill: null, favorite },
      user,
      availability,
    );
    if (!visionModel) {
      // A picked model that cannot run is refused by name, never replaced.
      const pick = ModalityResolver.unservableVisionPick(
        "image",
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
                  "image",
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
          ? "describe-image-picked-model-unavailable"
          : "describe-image-no-vision-model",
      );
    }

    // Check balance
    let wallet: { free: number; paid: number } | null = null;
    if (!isOwnerMetered(user)) {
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
          "describe-image-balance-check-failed",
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
          "describe-image-insufficient-credits",
        );
      }
    }

    let downloadMs = 0;
    const attempts: MediaProviderAttempt[] = [];
    try {
      const downloadStartedAt = performance.now();
      let downloaded = remoteUrl
        ? await downloadVisionMedia(remoteUrl, toolExecutionContext, logger, {
            deadlineMs: DescribeImageRepository.MEDIA_DOWNLOAD_TIMEOUT_MS,
          })
        : undefined;
      // A share link answers its viewer page. When that page names its
      // preview image, describe that image (one follow, same URL guard).
      const pageImage =
        remoteUrl &&
        downloaded?.ok &&
        downloaded.mediaType?.toLowerCase().startsWith("text/html")
          ? sharePageImageUrl(downloaded.data, remoteUrl)
          : null;
      if (pageImage) {
        const followed = await downloadVisionMedia(
          pageImage,
          toolExecutionContext,
          logger,
          { deadlineMs: DescribeImageRepository.MEDIA_DOWNLOAD_TIMEOUT_MS },
        );
        downloaded = {
          ...followed,
          evidence: { ...followed.evidence, sharePageFollowed: true },
        };
      }
      downloadMs = Math.round(performance.now() - downloadStartedAt);
      if (downloaded?.evidence.signInRequired) {
        return rejectPrivateRemoteMedia(
          "describe-image",
          locale,
          logger,
          downloaded.evidence,
        );
      }
      if (downloaded && !downloaded.ok) {
        const { evidence } = downloaded;
        const ownPath = describeOwnMediaPath(remoteUrl);
        const redirectedAppPage =
          (evidence.redirectHops ?? 0) > 0 &&
          ownPath.ownPathKind === "app-page" &&
          evidence.terminalOwnPathKind === "app-page";
        const directPublicLink =
          evidence.redirectHops === 0 && isDeadLinkKind(ownPath.ownPathKind);
        if (
          evidence.disposition === "http-failure" &&
          evidence.status === 404 &&
          (directPublicLink || redirectedAppPage)
        ) {
          const missing = rejectMissingRemoteImage(
            "describe-image",
            locale,
            logger,
            redirectedAppPage,
          );
          return missing.success
            ? missing
            : withRouteFailureSource(
                missing,
                "handler-result",
                "describe-image-remote-not-found",
                {
                  ...visionDownloadFailureEvidence(evidence),
                  requestedOwnPathKind: ownPath.ownPathKind,
                  redirectedAppPage,
                },
              );
        }
        const unresolvedHost =
          evidence.disposition === "policy-refusal" &&
          (evidence.policyReason === "URL host does not resolve" ||
            evidence.policyReason === UNKNOWN_HOST_REFUSAL);
        // A public image proxy can reject a copied link with HTTP 400.
        // Ask for the original image as an upload or a direct link.
        const rejectedPublicLink =
          evidence.disposition === "http-failure" &&
          evidence.status === 400 &&
          evidence.redirectHops === 0 &&
          ownPath.ownPathKind === null;
        // A direct link whose host does not exist in DNS points nowhere, like
        // a direct 404 (prod QwUKG2bot07kAVYP: a model asked 8x for a made-up
        // storage host). Not one of our hosts, not a transient DNS failure.
        if (
          evidence.disposition === "policy-refusal" &&
          evidence.policyReason === UNKNOWN_HOST_REFUSAL &&
          ownPath.ownPathKind === null
        ) {
          const { t: tAgent } = agentScopedTranslation.scopedT(locale);
          logger.info(OperationalOutcome.REMOTE_IMAGE_HOST_UNKNOWN, {
            tool: "describe-image",
            host: evidence.host,
          });
          return fail({
            message: tAgent("media.remoteImageMissing"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
            expected: true,
          });
        }
        if (isBlockedByForeignHost(evidence, ownPath.ownPathKind)) {
          logger.info(OperationalOutcome.REMOTE_MEDIA_ACCESS_BLOCKED, {
            tool: "describe-image",
            host: evidence.host ?? null,
            status: evidence.status ?? null,
            botChallenge: evidence.botChallenge ?? false,
            challengeMarker: evidence.challengeMarker ?? null,
          });
          return withRouteFailureSource(
            blockedRemoteMediaAnswer(locale),
            "handler-result",
            "describe-image-remote-blocked",
            {
              disposition: evidence.disposition,
              status: evidence.status ?? null,
              host: evidence.host ?? null,
              // Which feature proved the check; the failed call's row keeps it.
              ...(evidence.challengeMarker && {
                challengeMarker: evidence.challengeMarker,
              }),
            },
          );
        }
        const placeholderHost =
          remoteUrl !== null &&
          remoteUrl !== undefined &&
          /(?:^|\.)example\.(?:com|org|net)$|(?:\.example|\.invalid)$/i.test(
            remoteUrl.hostname,
          );
        const downloadTimedOut =
          evidence.disposition === "transport-failure" &&
          evidence.deadlineFired === true &&
          evidence.callerAborted !== true;
        const logDownloadFailure = downloadTimedOut
          ? logger.error.bind(logger)
          : logger.warn.bind(logger);
        logDownloadFailure("[DescribeImage] Remote media could not be loaded", {
          mediaDownload: evidence,
          ...ownPath,
          ...(placeholderHost && { placeholderHost: true }),
        });
        if (evidence.botChallenge) {
          return blockedRemoteMediaAnswer(locale);
        }
        if (downloadTimedOut) {
          return withRouteFailureSource(
            fail({
              message: t("post.errors.remoteDownloadTimedOut"),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
            "handler-result",
            "describe-image-download-timeout",
            visionDownloadFailureEvidence(evidence),
          );
        }
        if (unresolvedHost || rejectedPublicLink) {
          const { t: tAgent } = agentScopedTranslation.scopedT(locale);
          return withRouteFailureSource(
            fail({
              message: tAgent("media.remoteImageMissing"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            }),
            "handler-result",
            unresolvedHost
              ? "describe-image-remote-host-unresolved"
              : "describe-image-remote-link-rejected",
            {
              disposition: evidence.disposition,
              status: evidence.status ?? null,
              host: evidence.host ?? null,
            },
          );
        }
        const rejectedApiLink =
          evidence.disposition === "http-failure" &&
          (evidence.status === 401 || evidence.status === 403) &&
          (evidence.terminalOwnPathKind === "api" ||
            (evidence.redirectHops === 0 && ownPath.ownPathKind === "api"));
        const downloadEvidence = visionDownloadFailureEvidence(evidence);
        return evidence.disposition === "policy-refusal" || rejectedApiLink
          ? withRouteFailureSource(
              fail({
                message: t("post.errors.validation_failed.description"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              }),
              "handler-result",
              rejectedApiLink
                ? "describe-image-remote-api-link-rejected"
                : "describe-image-remote-policy-refusal",
              downloadEvidence,
            )
          : withRouteFailureSource(
              fail({
                message: visionDownloadFailureMessage(
                  evidence,
                  t("post.errors.not_found.description"),
                  locale,
                ),
                errorType: ErrorResponseTypes.NOT_FOUND,
              }),
              "handler-result",
              "describe-image-remote-download-failed",
              downloadEvidence,
            );
      }
      if (downloaded?.ok && isPdfMedia(downloaded.mediaType, downloaded.data)) {
        return rejectPdfInImageTool("describe-image", locale, logger);
      }
      const sniffedImageType = downloaded?.ok
        ? sniffImageMediaType(
            Buffer.from(downloaded.data.subarray(0, 12)).toString("base64"),
          )
        : null;
      if (
        downloaded?.ok &&
        !sniffedImageType &&
        !downloaded.mediaType?.startsWith("image/")
      ) {
        logger.warn("[DescribeImage] Remote media could not be loaded", {
          mediaDownload: {
            ...downloaded.evidence,
            disposition: "policy-refusal",
            policyReason: "URL returned non-image content",
          },
          ...describeOwnMediaPath(remoteUrl),
        });
        const { t: tAgent } = agentScopedTranslation.scopedT(locale);
        return withRouteFailureSource(
          fail({
            message: tAgent("media.remoteImageMissing"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "describe-image-remote-non-image",
          {
            mimeType: downloaded.mediaType ?? null,
            host: downloaded.evidence.host ?? null,
          },
        );
      }
      const mediaData = inlineFile?.data ?? downloaded?.data;
      if (!mediaData) {
        return withRouteFailureSource(
          fail({
            message: t("post.errors.not_found.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "describe-image-media-empty",
        );
      }
      const mimeType =
        inlineFile?.mimeType ??
        (downloaded?.mediaType?.startsWith("image/")
          ? downloaded.mediaType
          : (sniffedImageType ?? mimeFromUrl(data.fileUrl)));
      // Providers only decode PNG/JPEG/GIF/WebP. Re-encode other formats
      // ourselves; refuse what we cannot decode (ICO, BMP) instead of paying
      // two vision calls that both 400.
      const bytes =
        typeof mediaData === "string"
          ? Buffer.from(mediaData, "base64")
          : Buffer.from(
              mediaData.buffer,
              mediaData.byteOffset,
              mediaData.byteLength,
            );
      const detectedImageType = inlineFile
        ? sniffImageMediaType(bytes.subarray(0, 12).toString("base64"))
        : sniffedImageType;
      if (!detectedImageType && isMediaHtmlDocument(mimeType, bytes)) {
        const { t: tAgent } = agentScopedTranslation.scopedT(locale);
        return withRouteFailureSource(
          fail({
            message: tAgent("media.remoteImageMissing"),
            errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
            expected: true,
          }),
          "handler-result",
          "describe-image-web-page-input",
          { bytes: bytes.length, inline: inlineFile !== null },
        );
      }
      const visionImage = await toVisionImageFormat(
        bytes,
        detectedImageType,
        mimeType,
        logger,
      );
      if (!visionImage.ok) {
        if (visionImage.reason === "unreadable") {
          return withImageInputFailure(
            fail({
              message: t("post.errors.validation_failed.description"),
              errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
              expected: true,
            }),
            bytes.length,
            "decode",
          );
        }
        return rejectUnsupportedImageFormat(
          "describe-image",
          visionImage.declaredMimeType,
          locale,
          logger,
        );
      }
      const wireBilling: {
        charge?: OpenUncensoredCharge;
        deduction?: Awaited<
          ReturnType<typeof CreditRepository.deductCreditsForModelUsage>
        >;
      } = {};
      const outcome = await describeWithVisionFallback({
        model: visionModel,
        mediaSource: inlineFile
          ? data.fileUrl.startsWith("data:")
            ? "inline-upload"
            : "storage-file"
          : "remote-url",
        mediaContext: {
          remoteHost: remoteUrl?.hostname,
          urlExt: remoteUrl
            ? (/\.([a-z0-9]{2,6})$/i
                .exec(remoteUrl.pathname)?.[1]
                ?.toLowerCase() ?? null)
            : undefined,
          mimeType,
        },
        readMediaDownload: () =>
          downloaded && { ...downloaded.evidence, requestedMimeType: mimeType },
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
            ModalityResolver.isVisionRoute,
          ),
        logger,
        logTag: "[DescribeImage]",
        callerSignal: toolExecutionContext.abortSignal,
        run: async (model, abortSignal) => {
          // "bridge" transport: no idle deadline on the silent non-streaming
          // call (waitForProviderResponse), like the chat media bridges.
          const languageModel = ProviderFactory.getProviderForModel(
            model,
            logger,
            toolExecutionContext,
            undefined,
            "bridge",
          ).chat(model.providerModel);
          wireBilling.charge = undefined;
          wireBilling.deduction = undefined;
          const inferenceStartedAt = performance.now();
          const requestStartedAt = new Date().toISOString();
          let requestId: string | undefined;
          let responseHeaders: Readonly<Record<string, string>> | undefined;
          let usage:
            | Awaited<ReturnType<typeof aiGenerateText>>["usage"]
            | undefined;
          let imageInput: MediaProviderAttempt["imageInput"];
          try {
            // NanoGPT's OpenUncensored DeepSeek 1214 route rejects
            // remote_image_url_input. Send the validated bytes on that route.
            const usePublicUrl =
              !visionImage.converted &&
              model.apiProvider === ApiProvider.NANO_GPT &&
              model.providerModel !==
                "openuncensored/deepseek-v4.1-flash-1214-uncensored" &&
              remoteUrl &&
              downloaded?.ok &&
              downloaded.data.byteLength >=
                LARGE_REMOTE_IMAGE_URL_THRESHOLD_BYTES &&
              (remoteUrl.protocol === "https:" ||
                remoteUrl.protocol === "http:");
            const inlineImage = usePublicUrl
              ? null
              : await compactImageForVision(
                  visionImage.bytes,
                  visionImage.mimeType,
                  logger,
                );
            imageInput = {
              delivery: inlineImage ? "inline" : "url",
              bytes:
                inlineImage?.bytes.byteLength ?? visionImage.bytes.byteLength,
            };
            const result = await aiGenerateText({
              model: languageModel,
              abortSignal,
              messages: [
                {
                  role: "user" as const,
                  content: [
                    // An explicit image media type: a bare image part reaches
                    // OpenRouter as a generic "file" the model can't see.
                    {
                      type: "file" as const,
                      data:
                        inlineImage?.bytes ?? remoteUrl ?? visionImage.bytes,
                      mediaType: inlineImage?.mimeType ?? visionImage.mimeType,
                    },
                    {
                      type: "text" as const,
                      text: data.context
                        ? `${data.context}\n\nDescribe this image in detail.`
                        : "Describe this image in detail. Be comprehensive - include colors, objects, text, layout, and any notable features.",
                    },
                  ],
                },
              ],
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
              imageInput,
              inputTokens: usage?.inputTokens,
              outputTokens: usage?.outputTokens,
              reasoningTokens: usage?.outputTokenDetails.reasoningTokens,
            });
            const charge = await takeOpenUncensoredCharge(
              languageModel,
              "describe-image",
            );
            if (charge) {
              wireBilling.charge = charge;
              if (charge.credits > 0) {
                wireBilling.deduction =
                  await CreditRepository.deductCreditsForModelUsage(
                    user,
                    charge.credits,
                    model.id,
                    logger,
                    tCredits,
                    locale,
                    charge.upstreamCost,
                    model.apiProvider,
                    charge.tokenUsage,
                    charge.providerJob,
                  );
              }
            }
          }
        },
      });
      if (!outcome.ok) {
        if (outcome.creditRefusal) {
          return outcome.creditRefusal;
        }
        if (outcome.cancelledByUser) {
          const { t: aiStreamT } = aiStreamTranslation.scopedT(locale);
          return fail({
            message: aiStreamT("errors.userDeclinedTool"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const failureEvidence = {
          modelId: visionModel.id,
          visionAttempts: outcome.failedAttempts ?? [],
        };
        if (outcome.contentRefused) {
          return withRouteFailureSource(
            fail({
              message: t("post.errors.contentRefused", {
                model: visionModel.name,
                models: ModalityResolver.alternativeVisionModelNames(
                  "image",
                  visionModel.id,
                  user,
                  availability,
                ),
              }),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
            "handler-result",
            "describe-image-content-refused",
            failureEvidence,
          );
        }
        return withRouteFailureSource(
          fail({
            message: t("post.errors.descriptionFailed", {
              error: outcome.reason,
            }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "describe-image-description-failed",
          failureEvidence,
        );
      }
      const { result, model: usedModel, text: description } = outcome;
      // Same rule as chat turns: providers that report the call's real cost
      // (OpenRouter, NanoGPT, Venice) bill it x markup; others (or a missing
      // cost, logged) bill the listed token price.
      const { credits: creditCost, upstreamCost } =
        wireBilling.charge ??
        TokenAccumulator.chargeSingleCall(
          usedModel,
          {
            inputTokens: result.usage.inputTokens ?? 0,
            outputTokens: result.usage.outputTokens ?? 0,
            cachedInputTokens: 0,
            cacheWriteTokens: 0,
          },
          result.providerMetadata,
          logger,
        );

      logger.debug("[DescribeImage] Description generated", {
        modelId: usedModel.id,
        textLength: description.length,
        creditCost,
      });

      // Deduct credits
      let charged = 0;
      if (creditCost > 0) {
        const deductResult =
          wireBilling.deduction ??
          (await CreditRepository.deductCreditsForModelUsage(
            user,
            creditCost,
            usedModel.id,
            logger,
            tCredits,
            locale,
            upstreamCost,
            usedModel.apiProvider,
            undefined,
            mergeProviderJobIds([
              extractLanguageModelRequestId(result.response),
            ]),
          ));
        if (!deductResult.success) {
          if (creditPolicyReason(deductResult.errorType.errorKey)) {
            return deductResult;
          }
          logger.error("[DescribeImage] Failed to deduct credits", {
            creditCost,
          });
          return fail({
            message: t("post.errors.creditsFailed"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        charged = deductResult.data.charged;
      }

      return success({
        text: description,
        model: usedModel.id,
        creditCost: charged,
      });
    } catch (error) {
      const msg = parseError(error).message;
      logger.error("[DescribeImage] Failed", {
        error: msg,
        modelId: visionModel.id,
      });
      return fail({
        message: t("post.errors.descriptionFailed", { error: msg }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    } finally {
      recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
        tool: "describe_image",
        resolveMs,
        downloadMs,
        attempts,
      });
    }
  }
}
