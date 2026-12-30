import "server-only";

import { hostname } from "node:os";

import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { trackOpenRouterFetch } from "../../ai-stream/provider-costs/recorder";
import { FIXTURE_REPLAY_HEADER } from "../../ai-stream/testing/fetch-cache";
import {
  type AgentEnvAvailability,
  getNanoGptSetup,
  PROVIDER_SETUP_INSTRUCTIONS,
} from "../../availability/env-availability";
import { agentEnv } from "../../env";
import { ApiProvider, filterRoleModels } from "../../models/models";
import { ModelSelectionType } from "../../skills/enum";
import { concatMp3, parseMp3 } from "../audio-concat/mp3";
import { aimlapiSafetyIdentifier } from "../shared/aimlapi-safety-identifier";
import { isDeliveredMediaUrl } from "../shared/delivered-media";
import {
  EDEN_AI_URLS,
  edenAiErrorMessage,
  edenAiTtsResponseSchema,
  parseEdenAiCost,
  parseEdenAiTtsProviderModel,
} from "../shared/eden-ai";
import { recordUndeliveredEdenReceipt } from "../shared/eden-ai-receipts";
import { parseBase64DataUri } from "../shared/media-generation";
import type { MediaProviderAttempt } from "../shared/media-tool-timing";
import { nanoGptEndUserHeader } from "../shared/nano-gpt-end-user";
import { resolveOpenRouterUsageCost } from "../shared/openrouter-usage-cost";
import {
  extractHeaderRequestId,
  normalizeProviderJobId,
} from "../shared/provider-job-id";
import {
  baseSpeechLanguage,
  isPortugueseVariant,
} from "../shared/speech-language";
import { chunkTextForTTS } from "./chunking";
import {
  DEFAULT_TTS_VOICE_ID,
  TTS_OUTPUT_FORMATS,
  type TtsOutputFormat,
} from "./constants";
import { parseElevenLabsProviderModel } from "./elevenlabs";
import type { TextToSpeechT } from "./i18n";
import {
  resolveTtsVoiceForLanguage,
  supportsTtsLanguage,
  supportsTtsPortugueseVariant,
} from "./language";
import {
  filterTtsModels,
  OPENAI_TTS_ENGINE_ID,
  ttsModelDefinitions,
  type TtsModelId,
  type TtsModelOption,
  ttsModelOptions,
  type VoiceModelSelection,
} from "./models";
import {
  describeTtsProviderRejection,
  fetchTtsWithRetry,
  formatTtsProviderFailure,
  isRetryableTtsNetworkError,
  isRetryableTtsStatus,
  isTtsAvailabilityRejection,
  type TtsFetchImpl,
  ttsProviderHttpFailureClass,
  ttsProviderMessageForLog,
  type TtsProviderResult,
  unavailableTtsProvider,
} from "./provider-retry";
import type { VoiceCloneRoute } from "./voices/clone-models";
import type { VoiceForSynthesis } from "./voices/types";

/**
 * Formats each TTS provider can deliver. OpenAI-compatible providers take
 * OpenAI's response_format; ElevenLabs maps a subset onto its output_format;
 * Eden AI always returns mp3.
 */
export const TTS_FORMATS_BY_PROVIDER: Partial<
  Record<ApiProvider, readonly TtsOutputFormat[]>
> = {
  [ApiProvider.OPENAI_TTS]: TTS_OUTPUT_FORMATS,
  [ApiProvider.NANO_GPT]: TTS_OUTPUT_FORMATS,
  [ApiProvider.OPENROUTER]: ["mp3", "pcm"],
  [ApiProvider.ELEVENLABS]: ["mp3", "opus", "pcm"],
  [ApiProvider.EDEN_AI_TTS]: ["mp3"],
};

/** Providers that honour a speed multiplier. */
export const TTS_SPEED_PROVIDERS: readonly ApiProvider[] = [
  ApiProvider.OPENAI_TTS,
  ApiProvider.NANO_GPT,
  ApiProvider.ELEVENLABS,
];

/**
 * Output options of one TTS call (the /v1/audio/speech API). Absent = the
 * provider default (mp3, normal speed), which is what the chat tool uses.
 */
export interface TtsOutputOptions {
  format?: TtsOutputFormat;
  /** 0.25 - 4.0 (ElevenLabs clamps to its own 0.7 - 1.2) */
  speed?: number;
}

const ELEVENLABS_OUTPUT_FORMAT: Partial<Record<TtsOutputFormat, string>> = {
  mp3: "mp3_44100_128",
  opus: "opus_48000_64",
  pcm: "pcm_24000",
};

/** What the provider reported for one speech request (absent = list price). */
export interface TtsReportedCost {
  providerCostUsd?: number;
  unpricedCharacters?: number;
}

interface TtsProviderAudio extends TtsReportedCost {
  audioUrl: string;
  providerJobId?: string;
  providerJobIds?: string[];
  /**
   * Set when the caller deferred the cost: the audio is complete, its receipt
   * is still being written. Deliver first, then read this and bill.
   */
  readCost?: () => Promise<TtsReportedCost>;
}

type SynthesisCaller =
  | { kind: "endpoint"; hasHttpRequest: boolean; hasToolCall: boolean }
  | {
      kind: "streaming";
      turnSignal: AbortSignal;
      audioSignal: AbortSignal;
      chunkIndex: number;
    };

export interface TtsSynthesizedAudio extends TtsProviderAudio {
  model: TtsModelOption;
}

interface SynthesisParams {
  text: string;
  language: string;
  requestedLanguage?: string;
  primary: TtsModelOption;
  selection: VoiceModelSelection;
  user: JwtPayloadType;
  availability: AgentEnvAvailability;
  logger: EndpointLogger;
  t: TextToSpeechT;
  fetchImpl: TtsFetchImpl;
  output: TtsOutputOptions;
  signal: AbortSignal;
  caller: SynthesisCaller;
  requireMatchingVoice?: boolean;
  onAttempt?: (attempt: MediaProviderAttempt) => void;
  /** Return the audio without waiting for a separate cost receipt. */
  deferCost?: boolean;
  /** Check consent and affordability before a substitute receives the text. */
  trackProviderAttempts?: boolean;
  authorizeFallback: (
    model: TtsModelOption,
  ) => Promise<ErrorResponseType | undefined>;
}

export type TtsPrimaryResolution =
  | { primary: TtsModelOption; failureReason: null }
  | {
      primary: null;
      failureReason:
        | "no-available-model"
        | "unsupported-language"
        | "voice-language-mismatch";
      /** Voices that speak the requested language (language failures only). */
      capableVoiceIds: readonly TtsModelId[];
    };

const NODE = hostname();
const MAX_LISTED_CAPABLE_VOICES = 6;
const ORPHEUS_OPENROUTER_MAX_CHARS = 300;

export class TtsSynthesis {
  private static readonly streamingAttempts = new WeakMap<
    AbortSignal,
    (completedAt: number, attempt: MediaProviderAttempt) => void
  >();

  /** Provider time that overlapped the final speech flush. */
  static observeStreamingFlush(
    signal: AbortSignal,
  ): () => MediaProviderAttempt[] {
    const startedAt = performance.now();
    const attempts: MediaProviderAttempt[] = [];
    const observe = (
      completedAt: number,
      attempt: MediaProviderAttempt,
    ): void => {
      attempts.push({
        ...attempt,
        elapsedMs: Math.min(
          attempt.elapsedMs,
          Math.round(completedAt - startedAt),
        ),
      });
    };
    // Collect only during the flush. A long spoken answer can complete more
    // than 32 requests during that phase, and each counts toward supplier time.
    this.streamingAttempts.set(signal, observe);
    return () => {
      if (this.streamingAttempts.get(signal) === observe) {
        this.streamingAttempts.delete(signal);
      }
      return attempts;
    };
  }

  static resolvePrimary(
    params: Parameters<typeof TtsSynthesis.resolvePrimaryWithReason>[0],
  ): TtsModelOption | null {
    return TtsSynthesis.resolvePrimaryWithReason(params).primary;
  }

  /**
   * The voice that speaks this request, decided once before any charge. A
   * chosen voice resolves per language to its own speaker's variant for that
   * language (Grant en-US -> Grant de-DE); it never becomes another speaker.
   * An explicit request language (requireMatchingVoice) takes only the named
   * voice itself. Filters pick the best voice in range that speaks the
   * language. A language failure lists the voices that do speak it.
   */
  static resolvePrimaryWithReason({
    selection,
    user,
    availability,
    requestedLanguage,
    requireMatchingVoice,
  }: Pick<
    SynthesisParams,
    | "selection"
    | "user"
    | "availability"
    | "requestedLanguage"
    | "output"
    | "requireMatchingVoice"
  >): TtsPrimaryResolution {
    const noModel: TtsPrimaryResolution = {
      primary: null,
      failureReason: "no-available-model",
      capableVoiceIds: [],
    };
    const languageFailure = (
      failureReason: "unsupported-language" | "voice-language-mismatch",
      language: string,
      preferContent: TtsModelOption["content"] | undefined,
    ): TtsPrimaryResolution => ({
      primary: null,
      failureReason,
      capableVoiceIds: TtsSynthesis.voicesSpeaking(
        language,
        user,
        availability,
        preferContent,
      ),
    });

    if (selection.selectionType === ModelSelectionType.MANUAL) {
      const routeFor = (voiceId: TtsModelId): TtsModelOption | undefined =>
        filterTtsModels(
          { selectionType: ModelSelectionType.MANUAL, manualModelId: voiceId },
          user,
          availability,
        ).find((option) => option.id === voiceId);
      // Only the named voice's own routes: never another voice.
      const chosen = routeFor(selection.manualModelId);
      if (!chosen) {
        return noModel;
      }
      if (!requestedLanguage) {
        return { primary: chosen, failureReason: null };
      }
      const primary = requireMatchingVoice
        ? supportsTtsLanguage(chosen, requestedLanguage)
          ? chosen
          : undefined
        : resolveTtsVoiceForLanguage(chosen.id, requestedLanguage, routeFor);
      return primary
        ? { primary, failureReason: null }
        : languageFailure(
            "voice-language-mismatch",
            requestedLanguage,
            chosen.content,
          );
    }

    const pool = filterTtsModels(selection, user, availability);
    if (pool.length === 0) {
      return noModel;
    }
    if (!requestedLanguage) {
      return { primary: pool[0], failureReason: null };
    }
    const speaking = pool.filter((model) =>
      supportsTtsLanguage(model, requestedLanguage),
    );
    const primary =
      (isPortugueseVariant(requestedLanguage)
        ? speaking.find((model) =>
            supportsTtsPortugueseVariant(model, requestedLanguage),
          )
        : undefined) ?? speaking[0];
    return primary
      ? { primary, failureReason: null }
      : languageFailure("unsupported-language", requestedLanguage, undefined);
  }

  /**
   * Voices this server serves for the caller that speak `language`: the
   * caller's own filtering level first, then the default voice, then the rest.
   */
  static voicesSpeaking(
    language: string,
    user: JwtPayloadType,
    availability: AgentEnvAvailability,
    preferContent?: TtsModelOption["content"],
  ): TtsModelId[] {
    const speaking = filterTtsModels(null, user, availability).filter((model) =>
      supportsTtsLanguage(model, language),
    );
    const rank = (model: TtsModelOption): number =>
      (preferContent !== undefined && model.content !== preferContent ? 2 : 0) +
      (model.id === DEFAULT_TTS_VOICE_ID ? 0 : 1);
    return [
      ...new Set(
        speaking
          .map((model, index) => ({ model, index }))
          .toSorted(
            (a, b) => rank(a.model) - rank(b.model) || a.index - b.index,
          )
          .map(({ model }) => model.id),
      ),
    ];
  }

  /**
   * The refusal for a voice/language combination nobody can serve: names the
   * voice, the language and up to six voices that speak it.
   */
  static languageRefusalMessage(
    t: TextToSpeechT,
    params: {
      voiceId: TtsModelId | undefined;
      language: string;
      capableVoiceIds: readonly TtsModelId[];
    },
  ): ReturnType<TextToSpeechT> {
    const { voiceId, language, capableVoiceIds } = params;
    if (!voiceId) {
      return t("post.errors.unsupportedLanguage");
    }
    const voice = ttsModelDefinitions[voiceId].name;
    if (capableVoiceIds.length === 0) {
      return t("post.errors.voiceLanguageNoAlternative", { voice, language });
    }
    return t("post.errors.voiceLanguageMismatch", {
      voice,
      language,
      voices: capableVoiceIds
        .slice(0, MAX_LISTED_CAPABLE_VOICES)
        .map((id) => ttsModelDefinitions[id].name)
        .join(", "),
    });
  }

  static async run(
    params: SynthesisParams,
  ): Promise<TtsProviderResult<TtsSynthesizedAudio>> {
    const { primary, logger, t } = params;
    // A queued request can reach synthesis after the turn or audio was stopped.
    if (params.signal.aborted) {
      return fail({
        message: t("post.errors.audioFetchFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    const invalidText = TtsSynthesis.validateText(params.text, t);
    if (invalidText) {
      return invalidText;
    }

    const { signal } = params;
    const attempt = async (
      model: TtsModelOption,
    ): Promise<TtsProviderResult<TtsSynthesizedAudio>> => {
      const startedAt = performance.now();
      const transport: {
        requestCount: number;
        lastResponseStatus: number | null;
        lastResponseAtMs: number | null;
        lastResponseBodyBytes: number | null;
        lastResponseFirstBodyAtMs: number | null;
        lastResponseLastBodyAtMs: number | null;
        providerRequestId: string | null;
      } = {
        requestCount: 0,
        lastResponseStatus: null,
        lastResponseAtMs: null,
        lastResponseBodyBytes: null,
        lastResponseFirstBodyAtMs: null,
        lastResponseLastBodyAtMs: null,
        providerRequestId: null,
      };
      const fetchProvider =
        model.apiProvider === ApiProvider.OPENROUTER &&
        params.trackProviderAttempts
          ? trackOpenRouterFetch(
              TtsSynthesis.asProviderFetch(params.fetchImpl),
              {
                logger,
                modelId: model.id,
              },
            )
          : params.fetchImpl;
      const fetchImpl: TtsFetchImpl = async (url, init) => {
        if (init?.method !== "POST") {
          return params.fetchImpl(url, { ...init, signal });
        }
        transport.requestCount++;
        transport.lastResponseStatus = null;
        transport.lastResponseAtMs = null;
        transport.lastResponseBodyBytes = null;
        transport.lastResponseFirstBodyAtMs = null;
        transport.lastResponseLastBodyAtMs = null;
        transport.providerRequestId = null;
        const response = await fetchProvider(url, { ...init, signal });
        transport.lastResponseStatus = response.status;
        transport.lastResponseAtMs = Math.round(performance.now() - startedAt);
        const requestId = extractHeaderRequestId(response.headers);
        if (
          requestId &&
          /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(requestId)
        ) {
          transport.providerRequestId = requestId;
        }
        if (
          !response.ok ||
          !response.body ||
          (model.apiProvider !== ApiProvider.OPENROUTER &&
            model.apiProvider !== ApiProvider.NANO_GPT)
        ) {
          return response;
        }
        // A gateway can send 200 long before it sends audio. Observe the
        // body as the caller reads it so a later abort identifies the stall.
        transport.lastResponseBodyBytes = 0;
        const body = response.body.pipeThrough(
          new TransformStream<Uint8Array, Uint8Array>({
            transform(chunk, controller): void {
              if (chunk.byteLength > 0) {
                const nowMs = Math.round(performance.now() - startedAt);
                transport.lastResponseBodyBytes =
                  (transport.lastResponseBodyBytes ?? 0) + chunk.byteLength;
                transport.lastResponseFirstBodyAtMs ??= nowMs;
                transport.lastResponseLastBodyAtMs = nowMs;
              }
              controller.enqueue(chunk);
            },
          }),
        );
        return new Response(body, response);
      };
      try {
        const result = await TtsSynthesis.callProvider(
          params,
          model,
          fetchImpl,
        );
        if (!result.success) {
          return result;
        }
        if (!isDeliveredMediaUrl(result.data.audioUrl)) {
          logger.error("[TTS] Provider returned empty audio", {
            provider: model.apiProvider,
            modelId: model.id,
            node: NODE,
          });
          return fail({
            message: t("post.errors.noAudioUrl"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        return success({ ...result.data, model });
      } catch (error) {
        const { message } = parseError(error);
        // Our own caller ended the request (prod 12-14 gJl_aA: the turn
        // paused for a tool confirmation 5.8 s in): no provider failed.
        if (signal.aborted) {
          logger.info("[TTS] Synthesis cancelled by its caller", {
            provider: model.apiProvider,
            modelId: model.id,
            node: NODE,
            caller: params.caller.kind,
            elapsedMs: Math.round(performance.now() - startedAt),
          });
          return fail({
            message: t("post.errors.conversionFailed", { error: message }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        logger.error("[TTS] Synthesis attempt failed", {
          provider: model.apiProvider,
          modelId: model.id,
          node: NODE,
          error: message,
          ttsRequestEvidence: {
            ...transport,
            elapsedMs: Math.round(performance.now() - startedAt),
            errorName: error instanceof Error ? error.name : null,
            caller: params.caller.kind,
            inputChars: params.text.length,
          },
        });
        return isRetryableTtsNetworkError(
          error instanceof Error ? error : message,
        )
          ? unavailableTtsProvider(t)
          : fail({
              message: t("post.errors.conversionFailed", { error: message }),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            });
      } finally {
        const completedAt = performance.now();
        const evidence = {
          provider: model.apiProvider,
          model: model.providerModel,
          elapsedMs: Math.round(completedAt - startedAt),
          requestId: transport.providerRequestId ?? undefined,
          requestCount: transport.requestCount,
          responseHeadersMs: transport.lastResponseAtMs ?? undefined,
          firstBodyMs: transport.lastResponseFirstBodyAtMs ?? undefined,
        };
        params.onAttempt?.(evidence);
        if (params.caller.kind === "streaming") {
          const { turnSignal } = params.caller;
          this.streamingAttempts.get(turnSignal)?.(completedAt, evidence);
        }
      }
    };

    const first = await attempt(primary);
    if (first.success || !first.availabilityFailure || signal.aborted) {
      return first;
    }
    const triedProviders = new Set([primary.apiProvider]);
    logger.warn(
      "[TTS] Speech provider unavailable, trying the same voice elsewhere",
      {
        provider: primary.apiProvider,
        modelId: primary.id,
        providerModel: primary.providerModel,
        node: NODE,
      },
    );

    let creditRefusal: ErrorResponseType | undefined;
    for (const candidate of TtsSynthesis.sameVoiceRoutes(params)) {
      if (signal.aborted) {
        break;
      }
      if (triedProviders.has(candidate.apiProvider)) {
        continue;
      }
      const refusal = await params.authorizeFallback(candidate);
      if (refusal) {
        if (
          refusal.errorType.errorKey ===
          ErrorResponseTypes.PAYMENT_REQUIRED.errorKey
        ) {
          creditRefusal ??= refusal;
        }
        continue;
      }
      if (signal.aborted) {
        break;
      }
      triedProviders.add(candidate.apiProvider);
      const result = await attempt(candidate);
      if (result.success) {
        logger.info("[TTS] Same voice delivered on another provider", {
          provider: candidate.apiProvider,
          modelId: candidate.id,
          requestedModelId: primary.id,
          node: NODE,
        });
        return result;
      }
      logger.warn("[TTS] Same voice failed on another provider", {
        provider: candidate.apiProvider,
        modelId: candidate.id,
        providerModel: candidate.providerModel,
        node: NODE,
      });
    }
    return creditRefusal ?? unavailableTtsProvider(t);
  }

  /** Ignore speech markup and emoji when deciding whether anything can be read. */
  static validateText(
    text: string,
    t: TextToSpeechT,
  ): ErrorResponseType | undefined {
    const words = text
      .replaceAll(/<\/?[a-z][\w:-]*(?:\s+[^<>]*)?\s*\/?>/gi, "")
      .replaceAll(
        /\[\s*(?:\/?speaker(?:\s*[:=]\s*[^\]]+|\s*\d+)?|laughs?|laughing|chuckles?|sighs?|gasps?|whispers?|whispering|clears throat|pause)\s*\]/gi,
        "",
      )
      .replaceAll(/[#*0-9]\uFE0F?\u20E3/gu, "");
    if (/[\p{L}\p{N}]/u.test(words)) {
      return undefined;
    }
    return fail({
      message: t("post.errors.noText"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      expected: true,
    });
  }

  /**
   * The resolved voice on its other providers (same model, same speaker).
   * A provider failure never hands the text to a different voice.
   */
  private static sameVoiceRoutes(
    params: Pick<
      SynthesisParams,
      "primary" | "user" | "availability" | "requestedLanguage" | "output"
    >,
  ): TtsModelOption[] {
    const { primary, user, availability, requestedLanguage, output } = params;
    const routes = ttsModelOptions.filter((model) => {
      const formats = TTS_FORMATS_BY_PROVIDER[model.apiProvider];
      return (
        model.id === primary.id &&
        model.apiProvider !== primary.apiProvider &&
        supportsTtsLanguage(model, requestedLanguage) &&
        formats?.includes(output.format ?? "mp3") &&
        (output.speed === undefined ||
          (TTS_SPEED_PROVIDERS.includes(model.apiProvider) &&
            (model.apiProvider !== ApiProvider.ELEVENLABS ||
              (output.speed >= 0.7 && output.speed <= 1.2))))
      );
    });
    const selection: VoiceModelSelection = {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: primary.id,
    };
    return [...new Set(routes.map((model) => model.apiProvider))].flatMap(
      (provider) =>
        filterRoleModels(
          routes.filter((model) => model.apiProvider === provider),
          selection,
          user,
          availability,
        ).filter((model) => model.id === primary.id),
    );
  }

  private static asProviderFetch(
    fetchImpl: TtsFetchImpl,
  ): typeof globalThis.fetch {
    return Object.assign(
      (input: RequestInfo | URL, init?: RequestInit) =>
        fetchImpl(
          typeof input === "string"
            ? input
            : input instanceof URL
              ? input.href
              : input.url,
          init,
        ),
      { preconnect: globalThis.fetch.preconnect },
    );
  }

  /**
   * Speak `text` in a cloned voice: each clone route in order (OpenRouter,
   * reference clip per request); the next route only after an availability
   * failure of the previous one. A stock voice never stands in for a clone.
   */
  static async runClone(params: {
    text: string;
    voice: VoiceForSynthesis;
    routes: readonly VoiceCloneRoute[];
    logger: EndpointLogger;
    t: TextToSpeechT;
    fetchImpl: TtsFetchImpl;
    output: TtsOutputOptions;
    signal: AbortSignal;
    onAttempt?: (attempt: MediaProviderAttempt) => void;
    trackProviderAttempts?: boolean;
    deferCost?: boolean;
  }): Promise<
    TtsProviderResult<TtsProviderAudio & { route: VoiceCloneRoute }>
  > {
    const { text, voice, routes, logger, t, output, signal } = params;
    const invalidText = TtsSynthesis.validateText(text, t);
    if (invalidText) {
      return invalidText;
    }
    const fetchImpl: TtsFetchImpl = (url, init) =>
      params.fetchImpl(url, { ...init, signal });
    let lastFailure: ErrorResponseType & { availabilityFailure?: true } =
      unavailableTtsProvider(t);
    for (const route of routes) {
      if (signal.aborted) {
        break;
      }
      const startedAt = performance.now();
      let result: TtsProviderResult<TtsProviderAudio>;
      const fetchRoute = params.trackProviderAttempts
        ? trackOpenRouterFetch(TtsSynthesis.asProviderFetch(fetchImpl), {
            logger,
            modelId: route.id,
          })
        : fetchImpl;
      try {
        result = await TtsSynthesis.callGatewayTTS(
          text,
          route.providerModel,
          undefined,
          logger,
          t,
          fetchRoute,
          output,
          "openRouter",
          signal,
          { fetchImpl: params.fetchImpl, defer: params.deferCost === true },
          voice,
        );
      } catch (error) {
        const { message } = parseError(error);
        const evidence = {
          provider: route.apiProvider,
          modelId: route.id,
          voiceId: voice.id,
          node: NODE,
        };
        // The gateway's fetch guard covers response headers. A superseded
        // turn can also abort the body read after headers have arrived.
        const cancelled =
          signal.aborted &&
          (error === signal.reason ||
            (error instanceof Error && error.name === "AbortError"));
        if (cancelled) {
          logger.info(
            "[TTS] Cloned voice synthesis cancelled by its caller",
            evidence,
          );
        } else {
          logger.error("[TTS] Cloned voice synthesis failed", {
            ...evidence,
            error: message,
          });
        }
        result =
          !cancelled &&
          isRetryableTtsNetworkError(error instanceof Error ? error : message)
            ? unavailableTtsProvider(t)
            : fail({
                message: cancelled
                  ? t("post.errors.audioFetchFailed")
                  : t("post.errors.conversionFailed", { error: message }),
                errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
              });
      }
      params.onAttempt?.({
        provider: route.apiProvider,
        model: route.providerModel,
        elapsedMs: Math.round(performance.now() - startedAt),
        requestId: result.success ? result.data.providerJobId : undefined,
      });
      if (result.success) {
        if (!isDeliveredMediaUrl(result.data.audioUrl)) {
          logger.error("[TTS] Provider returned empty audio", {
            provider: route.apiProvider,
            modelId: route.id,
            node: NODE,
          });
          return fail({
            message: t("post.errors.noAudioUrl"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        return success({ ...result.data, route });
      }
      if (signal.aborted || !result.availabilityFailure) {
        return result;
      }
      lastFailure = result;
      logger.warn("[TTS] Cloned voice route unavailable, trying the next", {
        modelId: route.id,
        voiceId: voice.id,
        node: NODE,
      });
    }
    return lastFailure;
  }

  private static callProvider(
    params: SynthesisParams,
    model: TtsModelOption,
    fetchImpl: TtsFetchImpl,
  ): Promise<TtsProviderResult<TtsProviderAudio>> {
    const { text, language, requestedLanguage, logger, t, output } = params;
    const receipt = {
      fetchImpl: params.fetchImpl,
      defer: params.deferCost === true,
    };
    switch (model.apiProvider) {
      case ApiProvider.OPENAI_TTS:
        return TtsSynthesis.callOpenAITTS(
          text,
          model.providerModel,
          language,
          logger,
          t,
          fetchImpl,
          output,
        );
      case ApiProvider.EDEN_AI_TTS:
        return TtsSynthesis.callEdenAITTS(
          text,
          model,
          logger,
          t,
          fetchImpl,
          params.signal,
          params.caller,
        );
      case ApiProvider.NANO_GPT:
        return TtsSynthesis.callGatewayTTS(
          text,
          model.providerModel,
          requestedLanguage,
          logger,
          t,
          fetchImpl,
          output,
          "nanoGPT",
          params.signal,
          receipt,
          undefined,
          aimlapiSafetyIdentifier(params.user),
        );
      case ApiProvider.OPENROUTER: {
        const synthesize = (
          input: string,
        ): Promise<TtsProviderResult<TtsProviderAudio>> =>
          TtsSynthesis.callGatewayTTS(
            input,
            model.providerModel,
            requestedLanguage,
            logger,
            t,
            fetchImpl,
            output,
            "openRouter",
            params.signal,
            receipt,
          );
        if (
          model.providerModel.startsWith("canopylabs/orpheus-3b-0.1-ft:") &&
          text.length > ORPHEUS_OPENROUTER_MAX_CHARS
        ) {
          return TtsSynthesis.synthesizeOrpheusChunks(params, synthesize);
        }
        return synthesize(text);
      }
      case ApiProvider.ELEVENLABS:
        return TtsSynthesis.callElevenLabsTTS(
          text,
          model.providerModel,
          requestedLanguage ? baseSpeechLanguage(requestedLanguage) : undefined,
          logger,
          t,
          fetchImpl,
          output,
        );
      default:
        return Promise.resolve(
          fail({
            message: t("post.errors.unsupportedProvider", {
              voiceId: model.id,
            }),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          }),
        );
    }
  }

  private static async synthesizeOrpheusChunks(
    { text, output, signal, logger, t }: SynthesisParams,
    synthesize: (input: string) => Promise<TtsProviderResult<TtsProviderAudio>>,
  ): Promise<TtsProviderResult<TtsProviderAudio>> {
    const chunks = chunkTextForTTS(text, ORPHEUS_OPENROUTER_MAX_CHARS);
    const pcm = output.format === "pcm";
    const clips: Buffer[] = [];
    const providerJobIds: string[] = [];
    const costs: {
      characters: number;
      read: () => Promise<TtsReportedCost>;
    }[] = [];
    let deferred = false;
    const invalidAudio = (reason: string): ErrorResponseType => {
      logger.error("[TTS] Could not join Orpheus speech chunks", {
        provider: ApiProvider.OPENROUTER,
        model: "canopylabs/orpheus-3b-0.1-ft",
        reason,
        format: output.format ?? "mp3",
        completedChunks: clips.length,
        chunkCount: chunks.length,
      });
      return fail({
        message: t("post.errors.noAudioUrl"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    };

    for (const chunk of chunks) {
      if (signal.aborted) {
        return unavailableTtsProvider(t);
      }
      const result = await synthesize(chunk);
      if (!result.success) {
        return result;
      }
      const audio = parseBase64DataUri(result.data.audioUrl);
      if (!audio || (pcm && audio.mimeType !== "audio/pcm")) {
        return invalidAudio("unexpected-content-type");
      }
      const bytes = Buffer.from(audio.base64, "base64");
      if (bytes.length === 0 || (pcm && bytes.length % 2 !== 0)) {
        return invalidAudio("invalid-audio-bytes");
      }
      clips.push(bytes);
      if (result.data.providerJobId) {
        providerJobIds.push(result.data.providerJobId);
      }
      const { providerCostUsd, readCost } = result.data;
      deferred ||= readCost !== undefined;
      costs.push({
        characters: chunk.length,
        read:
          readCost ??
          ((): Promise<TtsReportedCost> =>
            Promise.resolve({ providerCostUsd })),
      });
    }

    if (clips.length === 0) {
      return invalidAudio("no-audio");
    }
    let bytes: Buffer;
    if (pcm) {
      bytes = Buffer.concat(clips);
    } else {
      const parsed = clips.flatMap((clip) => parseMp3(clip) ?? []);
      if (parsed.length !== clips.length) {
        return invalidAudio("invalid-mp3");
      }
      const joined = concatMp3(parsed);
      if (!joined.ok) {
        return invalidAudio(joined.reason);
      }
      bytes = Buffer.from(joined.bytes);
    }
    const readCost = async (): Promise<TtsReportedCost> => {
      const reported = await Promise.all(costs.map(({ read }) => read()));
      let providerCostUsd: number | undefined;
      let unpricedCharacters = 0;
      for (const [index, cost] of reported.entries()) {
        if (cost.providerCostUsd === undefined) {
          unpricedCharacters += costs[index].characters;
        } else {
          providerCostUsd = (providerCostUsd ?? 0) + cost.providerCostUsd;
        }
      }
      return { providerCostUsd, unpricedCharacters };
    };
    return success({
      // eslint-disable-next-line i18next/no-literal-string
      audioUrl: `data:${pcm ? "audio/pcm" : "audio/mpeg"};base64,${bytes.toString("base64")}`,
      providerJobId: providerJobIds[0],
      providerJobIds,
      ...(deferred ? { readCost } : await readCost()),
    });
  }

  /**
   * Fetch and convert audio URL to base64 data URL
   */
  private static async fetchAndConvertAudio(
    audioResourceUrl: string,
    logger: EndpointLogger,
    t: TextToSpeechT,
    fetchImpl: TtsFetchImpl,
  ): Promise<TtsProviderResult<string>> {
    const audioResponse = await fetchImpl(audioResourceUrl);
    if (!audioResponse.ok) {
      logger.error("Failed to fetch audio file", {
        status: audioResponse.status,
      });
      if (isRetryableTtsStatus(audioResponse.status)) {
        return unavailableTtsProvider(t);
      }
      return fail({
        message: t("post.errors.audioFetchFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    const audioBuffer = await audioResponse.arrayBuffer();
    let contentType = audioResponse.headers.get("content-type") || "audio/mpeg";

    if (
      contentType === "binary/octet-stream" ||
      contentType === "application/octet-stream"
    ) {
      contentType = "audio/mpeg";
    }

    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    // eslint-disable-next-line i18next/no-literal-string
    return success(`data:${contentType};base64,${base64Audio}`);
  }

  /**
   * `providerModel` is the voice name (e.g. "nova", "alloy").
   * The direct OpenAI route uses the same engine for every voice.
   */
  private static async callOpenAITTS(
    text: string,
    providerModel: string,
    language: string,
    logger: EndpointLogger,
    t: TextToSpeechT,
    fetchImpl: TtsFetchImpl,
    output: TtsOutputOptions,
  ): Promise<TtsProviderResult<TtsProviderAudio>> {
    const { envKey, url, label } = PROVIDER_SETUP_INSTRUCTIONS.openAiTts;
    if (!agentEnv.OPENAI_API_KEY) {
      return fail({
        message: t("post.errors.notConfigured", { label, envKey, url }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    logger.debug("[TTS] Calling OpenAI TTS API", {
      voice: providerModel,
      language,
    });

    const fetchResult = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://api.openai.com/v1/audio/speech",
      init: {
        method: "POST",
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${agentEnv.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // eslint-disable-next-line i18next/no-literal-string
          model: OPENAI_TTS_ENGINE_ID,
          input: text,
          voice: providerModel,
          response_format: output.format,
          speed: output.speed,
        }),
      },
      logger,
      providerLabel: label,
      context: { voice: providerModel, inputChars: text.length },
    });

    if (!fetchResult.ok) {
      logger.error("[TTS] OpenAI TTS API network error", {
        error: fetchResult.errorMessage,
        voice: providerModel,
        attempts: fetchResult.attempts,
      });
      return fetchResult.retryable
        ? unavailableTtsProvider(t)
        : fail({
            message: t("post.errors.conversionFailed", {
              error: fetchResult.errorMessage,
            }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
    }

    const { response } = fetchResult;
    if (!response.ok) {
      const errorText = await response.text();
      logger.error("[TTS] OpenAI TTS API error", {
        status: response.status,
        error: errorText,
        attempts: fetchResult.attempts,
      });
      return formatTtsProviderFailure({
        providerLabel: label,
        status: response.status,
        headers: response.headers,
        rawBody: errorText,
        t,
      });
    }

    const audioBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "audio/mpeg";
    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    const providerJobId = extractHeaderRequestId(response.headers, [
      "x-request-id",
      "request-id",
    ]);
    // eslint-disable-next-line i18next/no-literal-string
    return success({
      audioUrl: `data:${contentType};base64,${base64Audio}`,
      providerJobId,
    });
  }

  /**
   * Convert text to speech through an OpenAI-compatible gateway.
   * providerModel = "<modelId>:<voice>".
   */
  private static async callGatewayTTS(
    text: string,
    providerModel: string,
    requestedLanguage: string | undefined,
    logger: EndpointLogger,
    t: TextToSpeechT,
    fetchImpl: TtsFetchImpl,
    output: TtsOutputOptions,
    target: "nanoGPT" | "openRouter",
    signal: AbortSignal,
    /**
     * How the cost receipt is read. Its fetch is not bound to `signal`: a stop
     * after the audio arrived ends the playback, not what the audio cost.
     */
    receipt: { fetchImpl: TtsFetchImpl; defer: boolean },
    /** Cloned voice: the reference clip (+ transcript) rides along. */
    reference?: Pick<VoiceForSynthesis, "referenceAudio" | "transcript">,
    /** NanoGPT: the hashed end user. */
    endUserId?: string,
  ): Promise<TtsProviderResult<TtsProviderAudio>> {
    const info = PROVIDER_SETUP_INSTRUCTIONS[target];
    const { envKey, url, label, apiKey } =
      target === "nanoGPT"
        ? getNanoGptSetup()
        : { ...info, apiKey: agentEnv[info.envKey] };
    if (!apiKey) {
      return fail({
        message: t("post.errors.notConfigured", { label, envKey, url }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const sep = providerModel.indexOf(":");
    const model = sep === -1 ? providerModel : providerModel.slice(0, sep);
    const voice = sep === -1 ? undefined : providerModel.slice(sep + 1);

    // NanoGPT exposes delivery instructions for this Gemini model.
    const instructions =
      requestedLanguage &&
      target === "nanoGPT" &&
      model.startsWith("google/gemini-") &&
      isPortugueseVariant(requestedLanguage)
        ? requestedLanguage === "pt-PT"
          ? "Read this aloud in European Portuguese, using the accent of Portugal."
          : "Read this aloud in Brazilian Portuguese, using the accent of Brazil."
        : undefined;

    logger.debug("[TTS] Calling gateway speech API", { target, model, voice });

    const fetchResult = await fetchTtsWithRetry({
      fetchImpl,
      url:
        target === "openRouter"
          ? "https://openrouter.ai/api/v1/audio/speech"
          : "https://api.nano-gpt.com/api/v1/audio/speech",
      init: {
        method: "POST",
        signal,
        headers: {
          ...nanoGptEndUserHeader(endUserId),
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          input: text,
          instructions,
          voice,
          response_format:
            output.format ??
            (target === "openRouter" ||
            model === "microsoft/mai-voice-2.1" ||
            model === "inworld-tts-1.5-max"
              ? "mp3"
              : undefined),
          speed: target === "nanoGPT" ? output.speed : undefined,
          // Stateless voice cloning (OpenRouter): clip, then its transcript.
          input_references: reference
            ? [
                {
                  type: "input_audio",
                  input_audio: { data: reference.referenceAudio },
                },
                ...(reference.transcript
                  ? [{ type: "text", text: reference.transcript }]
                  : []),
              ]
            : undefined,
        }),
      },
      logger,
      providerLabel: label,
      context: {
        target,
        model,
        voice: voice ?? null,
        inputChars: text.length,
        clonedVoice: reference !== undefined,
      },
    });

    if (!fetchResult.ok) {
      if (fetchResult.callerCancelled) {
        logger.info("[TTS] Gateway speech request cancelled by its caller", {
          provider: label,
          model,
          attempts: fetchResult.attempts,
        });
        return fail({
          message: t("post.errors.audioFetchFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      logger.error("[TTS] Gateway speech API network error", {
        provider: label,
        providerFailureClass: /timed? ?out|timeout/i.test(
          fetchResult.errorMessage,
        )
          ? "upstream-timeout"
          : "upstream-network",
        target,
        error: fetchResult.errorMessage,
        model,
        voice,
        format: output.format ?? "default",
        speed: output.speed ?? null,
        inputChars: text.length,
        attempts: fetchResult.attempts,
        ttsRequestEvidence: fetchResult.networkEvidence,
      });
      return fetchResult.retryable
        ? unavailableTtsProvider(t)
        : fail({
            message: t("post.errors.conversionFailed", {
              error: fetchResult.errorMessage,
            }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
    }

    const { response } = fetchResult;
    if (!response.ok) {
      const errorText = await response.text();
      const { providerRequestId, providerEdgeRay, ...rejection } =
        await describeTtsProviderRejection(response.headers, errorText);
      logger.error("[TTS] Gateway speech API error", {
        provider: label,
        providerFailureClass: ttsProviderHttpFailureClass(
          response.status,
          rejection.providerErrorCode,
        ),
        target,
        status: response.status,
        ...rejection,
        model,
        voice,
        format: output.format ?? "default",
        speed: output.speed ?? null,
        attempts: fetchResult.attempts,
        ttsRequestEvidence: {
          providerRequestId,
          providerEdgeRay,
          inputChars: text.length,
          providerMessage: await ttsProviderMessageForLog(
            label,
            response,
            errorText,
            text,
          ),
          ...fetchResult.httpFailure,
        },
      });
      // The listed Masha voice returned a bare 400 for ordinary MP3
      // requests. Let the existing voice, language, and wallet gates decide
      // whether another provider can serve the request.
      if (
        target === "openRouter" &&
        model === "microsoft/mai-voice-2.1" &&
        voice === "ru-RU-Masha:MAI-Voice-2.1" &&
        response.status === 400 &&
        !errorText.trim() &&
        (output.format === undefined || output.format === "mp3") &&
        output.speed === undefined &&
        reference === undefined
      ) {
        return unavailableTtsProvider(t);
      }
      return formatTtsProviderFailure({
        providerLabel: label,
        status: response.status,
        headers: response.headers,
        rawBody: errorText,
        t,
      });
    }

    const upstreamContentType = response.headers.get("content-type");
    const mimeType = upstreamContentType?.split(";")[0]?.trim().toLowerCase();
    const isAudio = mimeType?.startsWith("audio/");
    if (
      mimeType &&
      !isAudio &&
      mimeType !== "application/octet-stream" &&
      mimeType !== "binary/octet-stream"
    ) {
      const errorText =
        mimeType === "application/json" || mimeType.endsWith("+json")
          ? await response.text()
          : "";
      if (!errorText) {
        await response.body?.cancel();
      }
      logger.error("[TTS] Gateway returned a non-audio response", {
        provider: label,
        target,
        model,
        voice,
        mimeType,
        ttsRequestEvidence: {
          providerRequestId: extractHeaderRequestId(response.headers),
          inputChars: text.length,
        },
      });
      return errorText
        ? formatTtsProviderFailure({
            providerLabel: label,
            status: response.status,
            headers: response.headers,
            rawBody: errorText,
            t,
          })
        : fail({
            message: t("post.errors.noAudioUrl"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
    }
    const audioBuffer = await response.arrayBuffer();
    const contentType =
      isAudio && upstreamContentType
        ? upstreamContentType
        : output.format === "pcm"
          ? "audio/pcm"
          : "audio/mpeg";
    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    const providerJobId = extractHeaderRequestId(response.headers, [
      "x-generation-id",
      "x-request-id",
      "request-id",
    ]);
    // eslint-disable-next-line i18next/no-literal-string
    const audioUrl = `data:${contentType};base64,${base64Audio}`;
    if (target !== "openRouter" || audioBuffer.byteLength === 0) {
      return success({ audioUrl, providerJobId });
    }
    const readCost = async (): Promise<TtsReportedCost> => ({
      providerCostUsd: await resolveOpenRouterUsageCost({
        response,
        generationId: providerJobId,
        apiKey,
        fetchImpl: receipt.fetchImpl,
        logger,
        providerModel,
        afterDelivery: receipt.defer,
      }),
    });
    // A replayed fixture has no receipt to wait for.
    return receipt.defer &&
      response.headers.get(FIXTURE_REPLAY_HEADER) !== "true"
      ? success({ audioUrl, providerJobId, readCost })
      : success({ audioUrl, providerJobId, ...(await readCost()) });
  }

  /**
   * Convert text to speech via Eden AI TTS (API v3, POST /v3/universal-ai).
   * providerModel = "<provider>/<model>:<voice>" (e.g. "openai/tts-1:nova").
   */
  private static async callEdenAITTS(
    text: string,
    route: TtsModelOption,
    logger: EndpointLogger,
    t: TextToSpeechT,
    fetchImpl: TtsFetchImpl,
    callerSignal: AbortSignal,
    caller: SynthesisCaller,
  ): Promise<TtsProviderResult<TtsProviderAudio>> {
    if (!agentEnv.EDEN_AI_API_KEY) {
      const { envKey, url, label } = PROVIDER_SETUP_INSTRUCTIONS.edenAiTts;
      return fail({
        message: t("post.errors.notConfigured", { label, envKey, url }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const { model, voice } = parseEdenAiTtsProviderModel(route.providerModel);
    logger.debug("[TTS] Calling Eden AI TTS API", { model, voice });

    const { label: edenLabel } = PROVIDER_SETUP_INSTRUCTIONS.edenAiTts;
    const startedAt = new Date();
    const fetchResult = await fetchTtsWithRetry({
      fetchImpl,
      url: EDEN_AI_URLS.universalAi,
      init: {
        method: "POST",
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${agentEnv.EDEN_AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ model, input: { text, voice } }),
      },
      logger,
      providerLabel: edenLabel,
      context: { model, voice, inputChars: text.length },
    });

    if (!fetchResult.ok) {
      const callerAborted = callerSignal.aborted;
      const streamAbortSource =
        caller.kind === "streaming" && callerAborted
          ? ([
              { source: "turn", signal: caller.turnSignal },
              { source: "audio", signal: caller.audioSignal },
            ].find(
              ({ signal }) =>
                signal.aborted && signal.reason === callerSignal.reason,
            )?.source ?? null)
          : null;
      // Our own caller aborting (user stopped the turn, audio closed) is no
      // vendor failure: info receipt, like a caller-aborted ModelsLab job
      // (prod 2026-12-14 ivx3WcQeVATtinl7: "user_cancelled" on chunk 2).
      // Every abort we did not cause stays an error naming the vendor.
      const evidence = {
        provider: edenLabel,
        providerFailureClass: callerAborted
          ? "caller-cancelled"
          : /timed? ?out|timeout/i.test(fetchResult.errorMessage)
            ? "upstream-timeout"
            : "upstream-network",
        error: fetchResult.errorMessage,
        model,
        attempts: fetchResult.attempts,
        ttsRequestEvidence: {
          ...fetchResult.networkEvidence,
          abortSource: callerAborted ? "caller" : null,
          callerKind: caller.kind,
          ...(caller.kind === "streaming"
            ? {
                chunkIndex: caller.chunkIndex,
                streamAbortSource,
              }
            : {
                hasHttpRequest: caller.hasHttpRequest,
                hasToolCall: caller.hasToolCall,
              }),
        },
      };
      if (callerAborted) {
        logger.info(
          "[TTS] Eden AI TTS request cancelled by its caller",
          evidence,
        );
      } else {
        logger.error("[TTS] Eden AI TTS API network error", evidence);
      }
      return fetchResult.retryable
        ? unavailableTtsProvider(t)
        : fail({
            message: t("post.errors.conversionFailed", {
              error: fetchResult.errorMessage,
            }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
    }

    const { response } = fetchResult;
    if (!response.ok) {
      const errorText = await response.text();
      const rejection = await describeTtsProviderRejection(
        response.headers,
        errorText,
      );
      logger.error("[TTS] Eden AI TTS API error", {
        provider: edenLabel,
        providerFailureClass: ttsProviderHttpFailureClass(
          response.status,
          rejection.providerErrorCode,
        ),
        status: response.status,
        ttsRequestEvidence: {
          ...rejection,
          providerMessage: await ttsProviderMessageForLog(
            edenLabel,
            response,
            errorText,
            text,
          ),
        },
        model,
        attempts: fetchResult.attempts,
      });
      return formatTtsProviderFailure({
        providerLabel: edenLabel,
        status: response.status,
        headers: response.headers,
        rawBody: errorText,
        t,
      });
    }

    const parsed = edenAiTtsResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      logger.error("[TTS] Unexpected Eden AI TTS response", {
        model,
        error: parsed.error.message,
      });
      return fail({
        message: t("post.errors.providerError", {
          error: parsed.error.message,
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const result = parsed.data;
    const providerJobId =
      normalizeProviderJobId(result.public_id ?? result.id) ??
      extractHeaderRequestId(response.headers);
    const recordUndelivered = (): Promise<void> =>
      recordUndeliveredEdenReceipt(
        {
          apiProvider: ApiProvider.EDEN_AI_TTS,
          modelId: route.id,
          providerModel: model,
          providerJobId: providerJobId ?? null,
          httpStatus: response.status,
          startedAt,
          cost: result.cost,
        },
        logger,
      );

    if (result.status !== "success") {
      await recordUndelivered();
      const errorMessage =
        edenAiErrorMessage(result.error) ?? "Unknown provider error";
      logger.error("[TTS] Eden AI provider error", {
        model,
        status: result.status,
        error: errorMessage,
      });
      return isTtsAvailabilityRejection(errorMessage)
        ? unavailableTtsProvider(t)
        : fail({
            message: t("post.errors.providerError", { error: errorMessage }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
    }

    const audioResourceUrl = result.output?.audio_resource_url;
    if (!audioResourceUrl) {
      await recordUndelivered();
      logger.error("[TTS] No audio URL in Eden AI response", { model });
      return fail({
        message: t("post.errors.noAudioUrl"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    const audioResult = await TtsSynthesis.fetchAndConvertAudio(
      audioResourceUrl,
      logger,
      t,
      fetchImpl,
    );
    if (!audioResult.success) {
      await recordUndelivered();
      return audioResult;
    }
    if (!isDeliveredMediaUrl(audioResult.data)) {
      await recordUndelivered();
    }
    // Eden AI reports what it charged us; billing prefers it over the list rate.
    return success({
      audioUrl: audioResult.data,
      providerCostUsd: parseEdenAiCost(result.cost),
      providerJobId,
    });
  }

  /**
   * Convert text to speech via ElevenLabs API
   * providerModel = "<model_id>:<voice_id>" (e.g. "eleven_v4:21m00Tcm4TlvDq8ikWAM")
   */
  private static async callElevenLabsTTS(
    text: string,
    providerModel: string,
    languageCode: string | undefined,
    logger: EndpointLogger,
    t: TextToSpeechT,
    fetchImpl: TtsFetchImpl,
    output: TtsOutputOptions,
  ): Promise<TtsProviderResult<TtsProviderAudio>> {
    if (!agentEnv.ELEVENLABS_API_KEY) {
      const { envKey, url, label } = PROVIDER_SETUP_INSTRUCTIONS.elevenlabs;
      return fail({
        message: t("post.errors.notConfigured", { label, envKey, url }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const { modelId, voiceId } = parseElevenLabsProviderModel(providerModel);
    logger.debug("[TTS] Calling ElevenLabs TTS API", { modelId, voiceId });

    const outputFormat = output.format
      ? ELEVENLABS_OUTPUT_FORMAT[output.format]
      : undefined;
    const query = outputFormat ? `?output_format=${outputFormat}` : "";
    const { label: elevenLabel } = PROVIDER_SETUP_INSTRUCTIONS.elevenlabs;
    const fetchResult = await fetchTtsWithRetry({
      fetchImpl,
      url: `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}${query}`,
      init: {
        method: "POST",
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          "xi-api-key": agentEnv.ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
          language_code: languageCode,
          ...(output.speed === undefined
            ? {}
            : {
                voice_settings: {
                  speed: Math.min(1.2, Math.max(0.7, output.speed)),
                },
              }),
        }),
      },
      logger,
      providerLabel: elevenLabel,
      context: { modelId, voiceId, inputChars: text.length },
    });

    if (!fetchResult.ok) {
      logger.error("[TTS] ElevenLabs TTS API network error", {
        error: fetchResult.errorMessage,
        modelId,
        voiceId,
        attempts: fetchResult.attempts,
      });
      return fetchResult.retryable
        ? unavailableTtsProvider(t)
        : fail({
            message: t("post.errors.conversionFailed", {
              error: fetchResult.errorMessage,
            }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
    }

    const { response } = fetchResult;
    if (!response.ok) {
      const errorText = await response.text();
      logger.error("[TTS] ElevenLabs TTS API error", {
        status: response.status,
        error: errorText,
        attempts: fetchResult.attempts,
      });
      return formatTtsProviderFailure({
        providerLabel: elevenLabel,
        status: response.status,
        headers: response.headers,
        rawBody: errorText,
        t,
      });
    }

    const audioBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "audio/mpeg";
    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    const providerJobId = extractHeaderRequestId(response.headers, [
      "history-item-id",
      "request-id",
      "x-request-id",
    ]);
    // eslint-disable-next-line i18next/no-literal-string
    return success({
      audioUrl: `data:${contentType};base64,${base64Audio}`,
      providerJobId,
    });
  }
}
