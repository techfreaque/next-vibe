/**
 * Describe Audio Repository
 * Reads an audio file and describes it with the configured audio vision model:
 * what is heard, plus a sound-quality check (muffled or dull sound, clipping,
 * noise, artifacts). Billed like describe_video through the normal model
 * pricing path.
 */

import "server-only";

import { generateText as aiGenerateText } from "ai";
import { isOwnerMetered } from "next-vibe/agent/usage-meter/policy";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditPolicyReason } from "@/credits/anti-farming/reason";
import { protectedBalance } from "@/credits/anti-farming/spending";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { listedSpendable } from "@/credits/spendable";
import { formatCreditAmount } from "@/products/credit-money";

import {
  type OpenUncensoredCharge,
  takeOpenUncensoredCharge,
} from "../../ai-stream/providers/openuncensored/openuncensored";
import { describeWithVisionFallback } from "../../ai-stream/repository/attachments/vision-describe";
import { TokenAccumulator } from "../../ai-stream/repository/billing/token-accumulator";
import { ProviderFactory } from "../../ai-stream/repository/model-choice/infra";
import { ModalityResolver } from "../../ai-stream/repository/model-choice/modality-resolver";
import { describeMediaOptions } from "../../ai-stream/repository/setup/description-options";
import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import { getEnvAvailability } from "../../availability/env-availability";
import {
  resolveActiveFavoriteConfig,
  resolveFavoriteConfig,
} from "../../skills/favorites/repository";
import { VISION_MINIMUM_BALANCE } from "../shared/constants";
import {
  downloadVisionMedia,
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
  recordMediaToolTiming,
} from "../shared/media-tool-timing";
import {
  extractLanguageModelRequestId,
  mergeProviderJobIds,
} from "../shared/provider-job-id";
import { describeOwnMediaPath } from "../shared/remote-media-reference";
import { DESCRIBE_AUDIO_ALIAS, DESCRIBE_AUDIO_PROMPT } from "./constants";
import type {
  DescribeAudioPostRequestOutput,
  DescribeAudioPostResponseOutput,
} from "./definition";
import type { DescribeAudioT } from "./i18n";

export class DescribeAudioRepository {
  static async describeAudio(
    data: DescribeAudioPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: DescribeAudioT,
    favoriteId: string | undefined,
    /** Fixture chain of the calling stream — the vision model call binds it. */
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<DescribeAudioPostResponseOutput>> {
    const tCredits = creditsScopedTranslation.scopedT(locale).t;
    const userId = !user.isPublic && "id" in user ? user.id : undefined;

    // Resolve favorite on demand from favoriteId - picks up latest DB state
    const favorite =
      (await resolveFavoriteConfig(favoriteId, userId)) ??
      // A run without a slot has none; the account's pick is not its own.
      (toolExecutionContext.skillId
        ? null
        : await resolveActiveFavoriteConfig(userId));

    const availability = await getEnvAvailability();
    const visionModel = ModalityResolver.resolveAudioVisionModel(
      { skill: null, favorite },
      user,
      availability,
    );
    if (!visionModel) {
      // A picked model that cannot run is refused by name, never replaced.
      const pick = ModalityResolver.unservableVisionPick(
        "audio",
        { skill: null, favorite },
        user,
        availability,
      );
      return fail({
        message: pick
          ? t("post.errors.pickedModelUnavailable", {
              model: pick.name,
              models: ModalityResolver.alternativeVisionModelNames(
                "audio",
                pick.id,
                user,
                availability,
              ),
            })
          : t("post.errors.noVisionModel"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    // Own storage files sit behind the auth-gated files route: read them with
    // the caller's permissions and send the bytes. The provider fetching our
    // URL has no session, so a private-thread file 404s for it.
    const resolveStartedAt = performance.now();
    const referenceMissing = collectMediaFailure();
    const fileReference = await resolveMediaSource(
      data.fileUrl,
      user,
      logger,
      locale,
      {
        caller: DESCRIBE_AUDIO_ALIAS,
        onFailure: referenceMissing.onFailure,
      },
    );
    const resolveMs = Math.round(performance.now() - resolveStartedAt);
    if (!fileReference) {
      return referenceMissing.refusal(
        fail({
          message:
            referenceMissing.reason() === "unresolved-cortex-upload"
              ? t("post.errors.authenticatedAudioLink")
              : referenceMissing.withHint(
                  t("post.errors.not_found.description"),
                  locale,
                ),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "describe-audio-reference-unavailable",
      );
    }
    const inlineFile = fileReference.kind === "remote" ? null : fileReference;
    const remoteUrl =
      fileReference.kind === "remote" ? URL.parse(fileReference.url) : null;
    if (!inlineFile && !remoteUrl) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.not_found.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "describe-audio-reference-not-a-url",
      );
    }

    let wallet: { free: number; paid: number } | null = null;
    if (!isOwnerMetered(user)) {
      const balanceResult = await CreditRepository.getBalance(
        user,
        logger,
        tCredits,
        locale,
      );
      if (!balanceResult.success) {
        return fail({
          message: t("post.errors.balanceCheckFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      // Cost is only known after the call — refuse up front when the account
      // can't cover even the smallest description instead of going negative.
      const { total: balance, free } = balanceResult.data;
      wallet = { free, paid: balance - free };
      if (
        listedSpendable(wallet, visionModel.apiProvider) <
        VISION_MINIMUM_BALANCE
      ) {
        return fail({
          message: t("post.errors.insufficientCredits", {
            balance: formatCreditAmount(balance, locale),
            minimum: formatCreditAmount(VISION_MINIMUM_BALANCE, locale),
          }),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }
    }

    let downloadMs = 0;
    const attempts: MediaProviderAttempt[] = [];
    const oversizedAudio = (byteLength: number): ErrorResponseType =>
      withRouteFailureSource(
        fail({
          message: t("post.errors.audioPayloadTooLarge", {
            model: visionModel.name,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "describe-audio-inline-payload-too-large",
        { byteLength, maxBytes: MAX_UPLOAD_BYTES },
      );
    try {
      const downloadStartedAt = performance.now();
      const downloaded = remoteUrl
        ? await downloadVisionMedia(remoteUrl, toolExecutionContext, logger)
        : undefined;
      downloadMs = Math.round(performance.now() - downloadStartedAt);
      if (downloaded?.evidence.signInRequired) {
        return rejectPrivateRemoteMedia(
          "describe-audio",
          locale,
          logger,
          downloaded.evidence,
        );
      }
      if (downloaded && !downloaded.ok) {
        const { evidence } = downloaded;
        if (
          evidence.disposition === "too-large" &&
          evidence.byteLength !== undefined
        ) {
          return oversizedAudio(evidence.byteLength);
        }
        const ownPath = describeOwnMediaPath(remoteUrl);
        logger.warn("[DescribeAudio] Remote media could not be loaded", {
          mediaDownload: evidence,
          ...ownPath,
        });
        if (evidence.botChallenge) {
          return blockedRemoteMediaAnswer(locale);
        }
        const needsAccessibleAudioLink =
          evidence.disposition === "http-failure" &&
          (evidence.status === 401 ||
            (evidence.status === 403 &&
              (evidence.terminalOwnPathKind === "api" ||
                (evidence.redirectHops === 0 &&
                  ownPath.ownPathKind === "api"))));
        const downloadEvidence = visionDownloadFailureEvidence(evidence);
        if (needsAccessibleAudioLink) {
          return withRouteFailureSource(
            fail({
              message: t("post.errors.authenticatedAudioLink"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            }),
            "handler-result",
            "describe-audio-remote-auth-required",
            downloadEvidence,
          );
        }
        return evidence.disposition === "policy-refusal"
          ? withRouteFailureSource(
              fail({
                message: t("post.errors.validation_failed.description"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              }),
              "handler-result",
              "describe-audio-remote-policy-refusal",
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
              "describe-audio-remote-download-failed",
              downloadEvidence,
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
          "describe-audio-media-empty",
        );
      }
      // URL downloads already use the upload cap. Apply it to caller-owned
      // storage and inline data before the SDK serializes the bytes to JSON.
      const inlineAudioBytes =
        typeof mediaData === "string"
          ? Buffer.byteLength(mediaData, "base64")
          : mediaData.byteLength;
      if (inlineAudioBytes > MAX_UPLOAD_BYTES) {
        return oversizedAudio(inlineAudioBytes);
      }
      const receivedMimeType = inlineFile?.mimeType ?? downloaded?.mediaType;
      const declaredMimeType = receivedMimeType?.startsWith("audio/")
        ? receivedMimeType
        : "audio/mpeg";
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
          inlineAudioBytes,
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
          ),
        logger,
        logTag: "[DescribeAudio]",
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
          try {
            const result = await aiGenerateText({
              model: languageModel,
              abortSignal,
              ...describeMediaOptions(model, declaredMimeType),
              messages: [
                {
                  role: "user" as const,
                  content: [
                    {
                      type: "file" as const,
                      data: mediaData,
                      mediaType: declaredMimeType,
                    },
                    {
                      type: "text" as const,
                      text: data.context
                        ? `${data.context}\n\n${DESCRIBE_AUDIO_PROMPT}`
                        : DESCRIBE_AUDIO_PROMPT,
                    },
                  ],
                },
              ],
            });
            responseHeaders = result.response.headers;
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
            });
            const charge = await takeOpenUncensoredCharge(
              languageModel,
              "describe-audio",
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
                  "audio",
                  visionModel.id,
                  user,
                  availability,
                ),
              }),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
            "handler-result",
            "describe-audio-content-refused",
            failureEvidence,
          );
        }
        if (outcome.payloadTooLarge) {
          return withRouteFailureSource(
            fail({
              message: t("post.errors.audioPayloadTooLarge", {
                model: visionModel.name,
              }),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
            "handler-result",
            "describe-audio-provider-payload-too-large",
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
          "describe-audio-description-failed",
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

      logger.debug("[DescribeAudio] Description generated", {
        modelId: usedModel.id,
        textLength: description.length,
        creditCost,
      });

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
          logger.error("[DescribeAudio] Failed to deduct credits", {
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
      logger.error("[DescribeAudio] Failed", {
        error: msg,
        modelId: visionModel.id,
      });
      return fail({
        message: t("post.errors.descriptionFailed", { error: msg }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    } finally {
      recordMediaToolTiming(toolExecutionContext.callerToolCallId, {
        tool: "describe_audio",
        resolveMs,
        downloadMs,
        attempts,
      });
    }
  }
}
