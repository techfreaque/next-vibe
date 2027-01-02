/**
 * Text-to-Speech Repository
 * Routes TTS requests to the correct provider based on the voice model's ApiProvider.
 */

import "server-only";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import type { RequestDefaultsContext } from "next-vibe/core/route/handler";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  httpCallerForLogger,
  markHttpRefusalReported,
  reportRefusal,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { UsageAttribution, UsageUpstreamCost } from "@/credits/db";
import type { DeliveredCharge } from "@/credits/kept-charge";
import { CreditRepository } from "@/credits/repository";
import { formatCreditAmount } from "@/products/credit-money";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { getEnvAvailability } from "../../availability/env-availability";
import { readSpeechLanguagePreference } from "../../chat/settings/speech-language";
import { getStorageAdapter } from "../../chat/storage/index";
import { refuseUnapprovedModel } from "../../models/access/refusal.server";
import { isModelApproved } from "../../models/access/rules";
import {
  ApiProvider,
  calculateTtsCreditCost,
  ttsBilledCharacters,
} from "../../models/models";
import {
  noModelChosenMessage,
  unavailableModelMessage,
} from "../../models/selection/unavailable-model-message";
import { UncensoredConsentRepository } from "../../models/uncensored-consent/repository";
import { ModelSelectionType } from "../../skills/enum";
import {
  MediaStudioRepository,
  type StudioRunCallbacks,
} from "../media-studio/repository";
import { toStudioSettings } from "../media-studio/settings";
import {
  checkMediaBalance,
  keepsExplicitMediaModel,
  type MediaBalanceCheckResult,
} from "../shared/media-generation";
import {
  type MediaProviderAttempt,
  recordMediaToolTiming,
} from "../shared/media-tool-timing";
import {
  normalizeSpeechLanguage,
  resolveTtsLanguage,
} from "../shared/speech-language";
import { billAfterDelivery } from "./after-delivery";
import type {
  TextToSpeechPostRequestInput,
  TextToSpeechPostRequestOutput,
  TextToSpeechPostResponseOutput,
} from "./definition";
import type { TextToSpeechT } from "./i18n";
import {
  calculateTtsCharge,
  calculateTtsUpstreamCost,
  filterTtsModels,
  getBestTtsModel,
  ttsModelDefinitions,
  type TtsModelId,
  type VoiceModelSelection,
} from "./models";
import { isRetryableTtsNetworkError } from "./provider-retry";
import {
  type TtsOutputOptions,
  type TtsReportedCost,
  TtsSynthesis,
} from "./synthesis";
import {
  calculateVoiceCloneCredits,
  PRIMARY_VOICE_CLONE_ROUTE,
  VOICE_CLONE_ROUTES,
  type VoiceCloneRoute,
} from "./voices/clone-models";
import { VoicesRepository } from "./voices/repository";
import type { VoiceForSynthesis } from "./voices/types";

export { TTS_FORMATS_BY_PROVIDER, TTS_SPEED_PROVIDERS } from "./synthesis";

export class TextToSpeechRepository {
  static async getRequestDefaults(
    ctx: RequestDefaultsContext,
    requestedVoice: string | undefined,
    requestedCustomVoice?: string,
  ): Promise<Partial<TextToSpeechPostRequestInput>> {
    const selection =
      ctx.toolExecutionContext.resolvedMediaSelections?.voiceModelSelection;
    // A cloned voice picked in the running skill or favorite: the tool speaks
    // in it when the AI names no voice. Synthesis checks owner access.
    const clonedDefault =
      selection?.selectionType === ModelSelectionType.MANUAL &&
      selection.customVoiceId &&
      !requestedVoice &&
      !requestedCustomVoice
        ? { customVoiceId: selection.customVoiceId }
        : {};
    if (!selection || keepsExplicitMediaModel(requestedVoice)) {
      return clonedDefault;
    }

    // A MANUAL voice is the request's voice even when it cannot run here:
    // synthesis then refuses it by name. Leaving voiceId out would let the
    // schema default speak in another voice (Max 2026-12-18).
    if (selection.selectionType === ModelSelectionType.MANUAL) {
      return { ...clonedDefault, voiceId: selection.manualModelId };
    }
    const model = getBestTtsModel(
      selection,
      ctx.user,
      await getEnvAvailability(),
    );
    return model ? { ...clonedDefault, voiceId: model.id } : clonedDefault;
  }

  /**
   * Convert text to speech using model-based provider routing
   */
  static submit(
    data: TextToSpeechPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: TextToSpeechT,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<TextToSpeechPostResponseOutput>> {
    const invalidText = TtsSynthesis.validateText(data.text, t);
    if (invalidText) {
      return Promise.resolve(invalidText);
    }
    return MediaStudioRepository.run({
      save: !toolExecutionContext.threadId && data.saveToStudio,
      kind: "speech",
      model: data.customVoiceId ? PRIMARY_VOICE_CLONE_ROUTE.id : data.voiceId,
      title: data.text,
      settings: toStudioSettings(data),
      user,
      locale,
      logger,
      toolExecutionContext,
      generate: (callbacks) =>
        TextToSpeechRepository.convertTextToSpeech(
          data,
          user,
          locale,
          logger,
          t,
          toolExecutionContext,
          {},
          callbacks,
          true,
        ),
    });
  }

  static async convertTextToSpeech(
    data: TextToSpeechPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: TextToSpeechT,
    /** Fixture chain of the calling stream — provider calls bind it. */
    toolExecutionContext: ToolExecutionContext,
    /** Audio format + speed (the /v1/audio/speech API); default mp3, 1x. */
    output: TtsOutputOptions & { cloneRoute?: VoiceCloneRoute } = {},
    callbacks: StudioRunCallbacks = {},
    /**
     * Hand the audio over before its cost receipt is there and bill it
     * afterwards; `creditCost` then stays out of the answer. The v1 API names
     * the charge in a response header, so it waits.
     */
    billLater = false,
  ): Promise<
    ResponseType<TextToSpeechPostResponseOutput & { voiceId: TtsModelId }>
  > {
    const invalidText = TtsSynthesis.validateText(data.text, t);
    if (invalidText) {
      return invalidText;
    }
    if (!data.voiceId) {
      return fail({
        message: noModelChosenMessage(
          locale,
          filterTtsModels(null, user, await getEnvAvailability()),
        ),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    if (data.customVoiceId) {
      // Only the owner can synthesize with this clone. Preserve an explicit
      // clone pick even when the caller can no longer use it.
      const voice = await VoicesRepository.resolveForSynthesis(
        user,
        data.customVoiceId,
        locale,
        logger,
      );
      if (voice.success) {
        const { installationModels } = await getEnvAvailability();
        const requested = output.cloneRoute
          ? [output.cloneRoute]
          : VOICE_CLONE_ROUTES;
        const routes = requested.filter(({ id }) =>
          isModelApproved(id, installationModels, user),
        );
        const refusal =
          routes.length === 0
            ? await refuseUnapprovedModel({
                model: requested[0],
                alternatives: VOICE_CLONE_ROUTES,
                user,
                locale,
              })
            : null;
        if (refusal) {
          return refusal;
        }
        return TextToSpeechRepository.convertWithClonedVoice(
          data,
          voice.data,
          user,
          locale,
          logger,
          t,
          toolExecutionContext,
          output,
          callbacks,
          billLater,
          routes,
        );
      }
      return voice;
    }
    const availability = await getEnvAvailability();
    const selection: VoiceModelSelection = {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: data.voiceId,
    };
    const languagePreference =
      data.language ?? (await readSpeechLanguagePreference(user, "tts"));
    const requestedLanguage = resolveTtsLanguage(languagePreference, locale);
    const requireMatchingVoice =
      normalizeSpeechLanguage(data.language) !== undefined;
    const resolution = TtsSynthesis.resolvePrimaryWithReason({
      selection,
      user,
      availability,
      requestedLanguage,
      output,
      requireMatchingVoice,
    });
    const { primary } = resolution;
    if (!primary) {
      const { failureReason } = resolution;
      if (failureReason !== "no-available-model" && requestedLanguage) {
        // Refused before any hold or provider call; the message names the
        // voices that do speak the language.
        const refusal = fail({
          message: TtsSynthesis.languageRefusalMessage(t, {
            voiceId: data.voiceId,
            language: requestedLanguage,
            capableVoiceIds: resolution.capableVoiceIds,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
        // The speech form shows this message next to the voice picker, so the
        // same-origin refusal is handled; models and API callers keep the row.
        if (
          httpCallerForLogger(logger)?.requestContext?.fetchSite ===
          "same-origin"
        ) {
          logger.info("[TTS] Voice does not speak the requested language", {
            voiceId: data.voiceId,
            requestedLanguage,
          });
          markHttpRefusalReported(refusal);
        }
        return refusal;
      }
      return reportRefusal(
        logger,
        "warn",
        "[TTS] No TTS provider available",
        {
          voiceId: data.voiceId,
          requestedLanguage: requestedLanguage ?? null,
          languageSource: data.language
            ? "request"
            : languagePreference
              ? "preference"
              : "locale",
          failureReason,
        },
        fail({
          message: unavailableModelMessage({
            locale,
            user,
            modelId: data.voiceId,
            model: ttsModelDefinitions[data.voiceId],
            offered: filterTtsModels(null, user, availability),
            availability,
          }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
      );
    }
    const consent = await UncensoredConsentRepository.gate({
      content: primary.content,
      modelName: primary.name,
      user,
      locale,
      logger,
    });
    if (!consent.success) {
      return consent;
    }
    const language = requestedLanguage ?? getLanguageFromLocale(locale);

    logger.debug("[TTS] Starting text-to-speech conversion", {
      voiceId: data.voiceId,
      provider: primary.apiProvider,
      language,
      textLength: data.text.length,
    });

    const reserve = (
      model: typeof primary,
    ): Promise<ResponseType<MediaBalanceCheckResult>> =>
      checkMediaBalance(
        user,
        calculateTtsCreditCost(model, ttsBilledCharacters(model, data.text)),
        locale,
        logger,
        model,
        {
          reserve: true,
          speech: {
            insufficientCredits: (available) =>
              t("post.errors.insufficientCredits", {
                balance: formatCreditAmount(available, locale),
                minimum: formatCreditAmount(
                  calculateTtsCreditCost(
                    model,
                    ttsBilledCharacters(model, data.text),
                  ),
                  locale,
                ),
              }),
          },
        },
      );
    const initialReservation = await reserve(primary);
    if (!initialReservation.success) {
      return initialReservation;
    }
    let reservation = initialReservation.data;

    // One fixture-aware fetch per conversion - carries the repeat counter, so
    // it must not be recreated per call.
    const fetchImpl = createFixtureFetch(toolExecutionContext, logger);

    const attempts: MediaProviderAttempt[] = [];
    let storeMs = 0;
    let billingLater = false;
    try {
      await callbacks.progress?.("running");
      const generated = await TtsSynthesis.run({
        trackProviderAttempts: true,
        deferCost: billLater,
        text: data.text,
        language,
        requestedLanguage,
        primary,
        selection,
        user,
        availability,
        logger,
        t,
        fetchImpl,
        output,
        signal: toolExecutionContext.abortSignal,
        requireMatchingVoice,
        onAttempt: (attempt) => {
          attempts.push({ ...attempt, textChars: data.text.length });
        },
        caller: {
          kind: "endpoint",
          hasHttpRequest: toolExecutionContext.requestId !== undefined,
          hasToolCall: toolExecutionContext.callerToolCallId !== undefined,
        },
        authorizeFallback: async (model) => {
          const fallbackConsent = await UncensoredConsentRepository.gate({
            content: model.content,
            modelName: model.name,
            user,
            locale,
            logger,
          });
          if (!fallbackConsent.success) {
            return fallbackConsent;
          }
          await reservation.releaseHold?.();
          const fallback = await reserve(model);
          if (!fallback.success) {
            return fallback;
          }
          reservation = fallback.data;
          return undefined;
        },
      });
      if (!generated.success) {
        return generated;
      }
      const {
        model: modelOption,
        providerJobId,
        providerJobIds,
        readCost,
      } = generated.data;
      let { audioUrl } = generated.data;
      const characterCount = ttsBilledCharacters(modelOption, data.text);
      if (providerJobId) {
        await callbacks.recordProviderJobId?.(providerJobId);
      }

      const settledReservation = reservation;
      // Bill the real upstream charge when the provider reported one,
      // otherwise the voice's own per-character rate. Same markup either way.
      const bill = async (
        { providerCostUsd, unpricedCharacters }: TtsReportedCost,
        delivered?: DeliveredCharge,
      ): Promise<ResponseType<{ credits: number }>> => {
        const actualCredits = calculateTtsCharge(
          modelOption,
          characterCount,
          providerCostUsd,
          unpricedCharacters,
        );
        const credits =
          modelOption.apiProvider === ApiProvider.OPENROUTER &&
          providerCostUsd !== undefined
            ? actualCredits
            : (settledReservation.limitCharge?.(actualCredits) ??
              actualCredits);
        return TextToSpeechRepository.settle({
          user,
          locale,
          logger,
          t,
          reservation: settledReservation,
          credits,
          characterCount,
          attribution: {
            modelId: modelOption.id,
            apiProvider: modelOption.apiProvider,
            providerJobId,
            providerJobIds,
          },
          upstreamCost: calculateTtsUpstreamCost(
            modelOption,
            characterCount,
            providerCostUsd,
            unpricedCharacters,
          ),
          delivered,
        });
      };

      let creditCost: number | undefined;
      if (readCost) {
        billingLater = true;
        TextToSpeechRepository.settleLater({
          readCost,
          bill,
          reservation: settledReservation,
          callbacks,
          logger,
        });
      } else {
        const billed = await bill(generated.data);
        if (!billed.success) {
          return billed;
        }
        creditCost = billed.data.credits;
      }

      // Upload to storage so message history only ever carries a URL — a data
      // URI in the tool result blows up the model context on later turns.
      const scThreadId =
        toolExecutionContext.threadId ??
        (data.saveToStudio ? crypto.randomUUID() : undefined);
      if (scThreadId) {
        await callbacks.progress?.("saving");
        const storeStartedAt = performance.now();
        audioUrl = await TextToSpeechRepository.storeAudio(
          audioUrl,
          scThreadId,
          "generated-speech",
          user,
          toolExecutionContext,
          logger,
        );
        storeMs = Math.round(performance.now() - storeStartedAt);
      }

      if (scThreadId && (!audioUrl || audioUrl.startsWith("data:"))) {
        return fail({
          message: t("post.errors.audioFetchFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }

      logger.debug("[TTS] Text-to-speech conversion successful", {
        audioSize: audioUrl.length,
        provider: modelOption.apiProvider,
      });

      return success({
        audioUrl,
        creditCost,
        voiceId: modelOption.id,
        modelUsed: modelOption.id,
      });
    } catch (error) {
      const errorMessage = parseError(error).message;
      return reportRefusal(
        logger,
        "error",
        "[TTS] Failed to convert text to speech",
        { error: errorMessage, voiceId: data.voiceId },
        fail({
          message: isRetryableTtsNetworkError(
            error instanceof Error ? error : errorMessage,
          )
            ? t("post.errors.providerUnavailable")
            : t("post.errors.conversionFailed", { error: errorMessage }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
      );
    } finally {
      recordMediaToolTiming(toolExecutionContext, {
        tool: "text-to-speech",
        storeMs,
        attempts,
      });
      // A successful debit already deleted the hold in its own transaction;
      // every other exit (provider failure, upload failure) frees it now.
      // Speech billed after its delivery keeps the hold until then.
      if (!billingLater) {
        await reservation.releaseHold?.();
      }
    }
  }

  /** Charge one delivered speech request and settle its credit hold. */
  private static async settle(params: {
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: TextToSpeechT;
    reservation: MediaBalanceCheckResult;
    credits: number;
    characterCount: number;
    attribution: UsageAttribution;
    upstreamCost: UsageUpstreamCost | undefined;
    /** Set when the audio is already with the listener. */
    delivered?: DeliveredCharge;
  }): Promise<ResponseType<{ credits: number }>> {
    const { logger, t, reservation, credits, characterCount } = params;
    logger.debug("[TTS] Billing TTS request", {
      characterCount,
      credits,
      modelId: params.attribution.modelId,
      apiProvider: params.attribution.apiProvider,
    });
    const deductResult = await CreditRepository.deductCreditsForTTS(
      params.user,
      credits,
      logger,
      params.locale,
      reservation.tCredits,
      params.attribution,
      params.upstreamCost,
      reservation.holdId,
      reservation.publicCapReservationId,
      params.delivered,
    );
    if (!deductResult.success) {
      return reportRefusal(
        logger,
        "error",
        "[TTS] Failed to deduct credits",
        { creditsNeeded: credits },
        fail({
          message: t("post.errors.creditsFailed", {
            error: deductResult.message,
          }),
          errorType: ErrorResponseTypes.PAYMENT_ERROR,
        }),
      );
    }
    if (deductResult.data.partialDeduction) {
      logger.debug("[TTS] Partial credit deduction (insufficient funds)", {
        requestedCost: credits,
        characterCount,
      });
    }
    await reservation.releaseHold?.(true);
    return success({ credits: deductResult.data.charged });
  }

  /** Bill once the provider's receipt is written; the audio is on its way. */
  private static settleLater(params: {
    readCost: () => Promise<TtsReportedCost>;
    bill: (
      cost: TtsReportedCost,
      delivered: DeliveredCharge,
    ) => Promise<ResponseType<{ credits: number }>>;
    reservation: MediaBalanceCheckResult;
    callbacks: StudioRunCallbacks;
    logger: EndpointLogger;
  }): void {
    const settled = Promise.withResolvers<number | null>();
    params.callbacks.recordLateCredits?.(settled.promise);
    billAfterDelivery(async () => {
      let credits: number | null = null;
      try {
        const billed = await params.bill(await params.readCost(), {
          id: crypto.randomUUID(),
        });
        credits = billed.success ? billed.data.credits : null;
      } finally {
        settled.resolve(credits);
        await params.reservation.releaseHold?.();
      }
    }, params.logger);
  }

  /**
   * Move a data: URI into storage and return its URL (unchanged when the
   * upload fails; callers refuse a data: URI where a URL is required).
   * Incognito threads have no server-side thread row: the file is owned by
   * the caller's leadId and served only to that lead (browser).
   */
  private static async storeAudio(
    audioUrl: string,
    threadId: string,
    filePrefix: string,
    user: JwtPayloadType,
    toolExecutionContext: ToolExecutionContext,
    logger: EndpointLogger,
  ): Promise<string> {
    if (!audioUrl.startsWith("data:")) {
      return audioUrl;
    }
    try {
      const commaIdx = audioUrl.indexOf(",");
      const mimeType =
        audioUrl.slice(5, commaIdx).split(";")[0] || "audio/mpeg";
      const audioBuffer = Buffer.from(audioUrl.slice(commaIdx + 1), "base64");
      const isIncognito = toolExecutionContext.threadId
        ? toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO
        : user.isPublic;
      const ext =
        mimeType === "audio/mpeg" ? "mp3" : (mimeType.split("/")[1] ?? "mp3");
      const uploadResult = await getStorageAdapter().uploadFile(audioBuffer, {
        filename: `${filePrefix}-${Date.now()}.${ext}`,
        mimeType,
        threadId,
        userId: isIncognito ? undefined : user.id,
        leadId: isIncognito ? user.leadId : undefined,
      });
      return uploadResult.url;
    } catch (uploadErr) {
      logger.error("[TTS] Failed to upload audio to storage", {
        error: parseError(uploadErr).message,
      });
      return audioUrl;
    }
  }

  /**
   * Speak the text in one of the caller's cloned voices (Fish Audio through
   * OpenRouter, the reference clip sent with every request). Billed at the
   * clone route's own per-character rate through the standard markup path.
   * Studio runs keep customVoiceId in their settings, so a misuse report
   * with just a Studio link still names the voice.
   */
  private static async convertWithClonedVoice(
    data: TextToSpeechPostRequestOutput,
    voice: VoiceForSynthesis,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: TextToSpeechT,
    toolExecutionContext: ToolExecutionContext,
    output: TtsOutputOptions,
    callbacks: StudioRunCallbacks,
    billLater: boolean,
    routes: readonly VoiceCloneRoute[],
  ): Promise<
    ResponseType<TextToSpeechPostResponseOutput & { voiceId: TtsModelId }>
  > {
    const characterCount = data.text.length;
    const estimatedCredits = Math.max(
      ...routes.map((route) =>
        calculateVoiceCloneCredits(characterCount, route),
      ),
    );
    const reservation = await checkMediaBalance(
      user,
      estimatedCredits,
      locale,
      logger,
      routes[0] ?? PRIMARY_VOICE_CLONE_ROUTE,
      {
        reserve: true,
        speech: {
          insufficientCredits: (available) =>
            t("post.errors.insufficientCredits", {
              balance: formatCreditAmount(available, locale),
              minimum: formatCreditAmount(estimatedCredits, locale),
            }),
        },
      },
    );
    if (!reservation.success) {
      return reservation;
    }

    let billingLater = false;
    try {
      const attempts: MediaProviderAttempt[] = [];
      await callbacks.progress?.("running");
      const generated = await TtsSynthesis.runClone({
        trackProviderAttempts: true,
        deferCost: billLater,
        text: data.text,
        voice,
        routes,
        logger,
        t,
        fetchImpl: createFixtureFetch(toolExecutionContext, logger),
        output,
        signal: toolExecutionContext.abortSignal,
        onAttempt: (attempt) => {
          attempts.push({ ...attempt, textChars: data.text.length });
        },
      });
      if (!generated.success) {
        recordMediaToolTiming(toolExecutionContext, {
          tool: "text-to-speech",
          storeMs: 0,
          attempts,
        });
        return generated;
      }
      const { route, providerJobId, readCost } = generated.data;
      if (providerJobId) {
        await callbacks.recordProviderJobId?.(providerJobId);
      }
      const bill = (
        { providerCostUsd }: TtsReportedCost,
        delivered?: DeliveredCharge,
      ): Promise<ResponseType<{ credits: number }>> =>
        TextToSpeechRepository.settle({
          user,
          locale,
          logger,
          t,
          reservation: reservation.data,
          credits: calculateTtsCharge(route, characterCount, providerCostUsd),
          characterCount,
          attribution: {
            modelId: route.id,
            apiProvider: route.apiProvider,
            providerJobId,
          },
          upstreamCost: calculateTtsUpstreamCost(
            route,
            characterCount,
            providerCostUsd,
          ),
          delivered,
        });
      let creditCost: number | undefined;
      if (readCost) {
        billingLater = true;
        TextToSpeechRepository.settleLater({
          readCost,
          bill,
          reservation: reservation.data,
          callbacks,
          logger,
        });
      } else {
        const billed = await bill(generated.data);
        if (!billed.success) {
          return billed;
        }
        creditCost = billed.data.credits;
      }
      const scThreadId =
        toolExecutionContext.threadId ??
        (data.saveToStudio ? crypto.randomUUID() : undefined);
      if (scThreadId) {
        await callbacks.progress?.("saving");
      }
      const storeStartedAt = performance.now();
      const audioUrl = scThreadId
        ? await TextToSpeechRepository.storeAudio(
            generated.data.audioUrl,
            scThreadId,
            "cloned-voice",
            user,
            toolExecutionContext,
            logger,
          )
        : generated.data.audioUrl;
      recordMediaToolTiming(toolExecutionContext, {
        tool: "text-to-speech",
        storeMs: Math.round(performance.now() - storeStartedAt),
        attempts,
      });
      if (scThreadId && (!audioUrl || audioUrl.startsWith("data:"))) {
        return fail({
          message: t("post.errors.audioFetchFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }

      return success({
        audioUrl,
        creditCost,
        clonedVoiceId: voice.id,
        modelUsed: route.id,
        voiceId: data.voiceId,
      });
    } finally {
      if (!billingLater) {
        await reservation.data.releaseHold?.();
      }
    }
  }
}
