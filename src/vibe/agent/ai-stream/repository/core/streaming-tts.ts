/**
 * Streaming TTS Handler
 * Buffers streaming text and generates TTS audio chunks at sentence boundaries
 *
 * This is used in the ai-stream to emit AUDIO_CHUNK events as text streams in.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { protectionEnv } from "@/credits/anti-farming/env";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "../../../../core/execution-context";
import { ChatMessageRole } from "../../../chat/enum";
import { getStorageAdapter } from "../../../chat/storage/index";
import type { MessagesWsEmit } from "../../../chat/threads/[threadId]/messages/emitter";
import { agentEnv } from "../../../env";
import {
  type AgentEnvAvailability,
  buildMissingKeyMessage,
} from "../../../env-availability";
import {
  EDEN_AI_URLS,
  edenAiErrorMessage,
  edenAiTtsResponseSchema,
  parseEdenAiCost,
  parseEdenAiTtsProviderModel,
} from "../../../models/eden-ai";
import { ApiProvider, calculateTtsCreditCost } from "../../../models/models";
import { isDeliveredMediaUrl } from "../../../shared/delivered-media";
import { checkMediaBalance } from "../../../shared/media-generation";
import { parseElevenLabsProviderModel } from "../../../text-to-speech/elevenlabs";
import {
  getBestTtsModel,
  TtsChargeMeter,
  type TtsModelOption,
  type VoiceModelSelection,
} from "../../../text-to-speech/models";
import { describeTtsProviderRejection } from "../../../text-to-speech/provider-retry";
import { createFixtureFetch } from "../../testing/fetch-cache";
import { serializeError } from "../errors/error-utils";
import { findTtsChunkBoundary } from "./streaming-tts-boundary";
import { toStoredAudioUrl } from "./streaming-tts-storage";

/**
 * Streaming TTS Handler
 * Collects streaming text and emits TTS audio chunks
 *
 * Uses a look-ahead strategy: while a chunk is playing on the client (~5-10s),
 * the next chunk's TTS is already being generated in parallel so it's ready
 * the moment the client finishes playing the current one.
 */
export class StreamingTTSHandler {
  // TTS synthesis can take several minutes for long messages - do not lower this
  private static readonly TTS_FETCH_TIMEOUT_MS = 300_000; // 5 min

  private buffer = "";
  private chunkIndex = 0;
  private isInsideThinkTag = false;
  private isInsideChatTag = false;
  private messageId: string | null = null;
  private threadId: string | null = null;
  private readonly wsEmit: MessagesWsEmit;
  private readonly logger: EndpointLogger;
  private readonly locale: CountryLanguage;
  private readonly voiceModelSelection: VoiceModelSelection;
  private readonly user: JwtPayloadType;
  private readonly availability: AgentEnvAvailability;
  /** Bound fixture/live fetch for the external TTS provider calls. */
  private readonly fetchImpl: typeof globalThis.fetch;
  /** Incognito threads have no server-side row: chunk files belong to the lead. */
  private readonly isIncognito: boolean;
  private isEnabled: boolean;
  private isCancelled = false;
  /**
   * Cached resolved TTS model. `false` = not yet resolved. `null` = no provider available.
   * Resolved once on first TTS attempt to avoid per-chunk resolution overhead.
   */
  private resolvedTtsModel: TtsModelOption | null | false = false;
  private totalSkillsProcessed = 0;
  /**
   * Bills each chunk at the voice's own rate (or the provider's real cost),
   * deducting only the growth of the rounded total across chunks.
   */
  private readonly chargeMeter = new TtsChargeMeter();
  /**
   * Sequential generation chain: at most one TTS API call in-flight at a time.
   * The next chunk's generation starts as soon as the previous one resolves,
   * giving exactly one chunk of look-ahead without hammering the API.
   */
  private generationChain: Promise<void> = Promise.resolve();

  constructor(params: {
    wsEmit: MessagesWsEmit;
    logger: EndpointLogger;
    locale: CountryLanguage;
    voiceModelSelection: VoiceModelSelection;
    user: JwtPayloadType;
    enabled: boolean;
    availability: AgentEnvAvailability;
    toolExecutionContext: ToolExecutionContext;
  }) {
    this.wsEmit = params.wsEmit;
    this.logger = params.logger;
    this.locale = params.locale;
    this.voiceModelSelection = params.voiceModelSelection;
    this.user = params.user;
    this.availability = params.availability;
    this.fetchImpl = createFixtureFetch(
      params.toolExecutionContext,
      params.logger,
    );
    this.isEnabled = params.enabled;
    this.isIncognito =
      params.toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO;
  }

  /**
   * Set the current message ID (called when assistant message is created)
   */
  setMessageId(messageId: string): void {
    this.messageId = messageId;
  }

  /**
   * Set the thread ID (called when the stream starts for a thread)
   */
  setThreadId(threadId: string): void {
    this.threadId = threadId;
  }

  /**
   * Check if TTS is enabled
   */
  get enabled(): boolean {
    return this.isEnabled;
  }

  /**
   * Add a text delta to the buffer.
   * May trigger TTS generation if a boundary is detected.
   *
   * Buffer manipulation is synchronous and fast - TTS generation runs in
   * the background via `generationChain`, so this never blocks on the
   * Eden AI API.
   */
  addDelta(delta: string): void {
    this.addDeltaInternal(delta);
  }

  private addDeltaInternal(delta: string): void {
    if (!this.isEnabled || this.isCancelled) {
      return;
    }

    if (!this.messageId) {
      this.logger.debug("[Streaming TTS] Skipping - no messageId set yet");
      return;
    }

    // Track think tag state
    if (delta.includes("<think>")) {
      this.isInsideThinkTag = true;
      this.logger.debug("[Streaming TTS] Entered <think> tag");
    }
    if (delta.includes("</think>")) {
      this.isInsideThinkTag = false;
      // Clear any think content from buffer
      this.buffer = this.stripSpecialTags(this.buffer);
      this.logger.debug("[Streaming TTS] Exited </think> tag, buffer cleared");
      return;
    }

    // Track Chat tag state (case-insensitive)
    if (/<Chat>/i.test(delta)) {
      this.isInsideChatTag = true;
      this.logger.debug("[Streaming TTS] Entered <Chat> tag");
    }
    if (/<\/Chat>/i.test(delta)) {
      this.isInsideChatTag = false;
      // Clear any Chat content from buffer
      this.buffer = this.stripSpecialTags(this.buffer);
      this.logger.debug("[Streaming TTS] Exited </Chat> tag, buffer cleared");
      return;
    }

    // Skip content inside think or Chat tags
    if (this.isInsideThinkTag || this.isInsideChatTag) {
      this.logger.debug("[Streaming TTS] Skipping - inside special tag", {
        isInsideThinkTag: this.isInsideThinkTag,
        isInsideChatTag: this.isInsideChatTag,
      });
      return;
    }

    // Add to buffer
    this.buffer += delta;
    this.logger.debug("[Streaming TTS] Buffer updated", {
      newBufferLength: this.buffer.length,
      bufferPreview: this.buffer.slice(0, 100),
    });

    // Check if we should emit a chunk (non-blocking - generation runs in background)
    this.checkAndEmit();
  }

  /**
   * Check if buffer should be emitted.
   *
   * When a boundary is detected, the text is captured and generation + emission
   * is appended to `generationChain`.  The buffer is cleared immediately so new
   * deltas keep flowing without blocking on the TTS API.
   *
   * Because generation is sequential (one API call at a time), we get exactly
   * one chunk of look-ahead: while chunk N plays on the client, chunk N+1's
   * generation is already running - but N+2 won't start until N+1 finishes.
   */
  private checkAndEmit(): void {
    // Several sentences can arrive in one burst: cut every complete chunk.
    for (;;) {
      const cleanBuffer = this.stripSpecialTags(this.buffer).trimStart();
      const cut = findTtsChunkBoundary(cleanBuffer, this.chunkIndex === 0);
      if (cut <= 0) {
        return;
      }
      // Capture text & index, keep the rest buffered so deltas keep flowing
      const textToEmit = cleanBuffer.slice(0, cut).trim();
      this.buffer = cleanBuffer.slice(cut);
      if (textToEmit.length === 0) {
        continue;
      }
      const idx = this.chunkIndex++;

      // Chain onto generationChain: sequential generation (1 API call at a time)
      // but non-blocking for delta processing
      this.generationChain = this.generationChain.then(() =>
        this.generateAndEmitChunk(textToEmit, idx),
      );
    }
  }

  /**
   * Generate TTS audio for a chunk and emit it over WebSocket.
   * Runs inside `generationChain` - sequential, one at a time.
   */
  private async generateAndEmitChunk(
    text: string,
    chunkIdx: number,
  ): Promise<void> {
    if (this.isCancelled) {
      return;
    }

    if (!this.messageId) {
      this.logger.warn("[Streaming TTS] No message ID set - skipping chunk");
      return;
    }

    const cleanText = this.stripMarkdownForTTS(text);
    if (cleanText.trim().length === 0) {
      this.logger.debug("[Streaming TTS] Empty text after cleanup - skipping");
      return;
    }

    this.logger.debug("[Streaming TTS] Generating TTS for chunk", {
      chunkIndex: chunkIdx,
      textLength: cleanText.length,
      textPreview: cleanText.slice(0, 100),
    });

    try {
      const generated = await this.generateTTS(cleanText);
      // An empty provider answer (`data:audio/mpeg;base64,`) is a failed
      // chunk: never stored, emitted or billed.
      const audioDataUrl =
        generated?.audioUrl && isDeliveredMediaUrl(generated.audioUrl)
          ? await toStoredAudioUrl({
              audioUrl: generated.audioUrl,
              threadId: this.threadId,
              messageId: this.messageId,
              chunkIndex: chunkIdx,
              owner: this.isIncognito
                ? { leadId: this.user.leadId }
                : { userId: this.user.id },
              storage: getStorageAdapter(),
              logger: this.logger,
            })
          : null;

      if (generated && audioDataUrl) {
        if (this.wsEmit) {
          this.wsEmit("audio-chunk", {
            urlPathParams: { threadId: this.threadId ?? "" },
            responseData: {
              audioMessageId: this.messageId,
              audioData: audioDataUrl,
              chunkIndex: chunkIdx,
              audioIsFinal: false,
              audioText: cleanText,
            },
          });
        }

        this.logger.debug("[Streaming TTS] Emitted audio chunk successfully", {
          chunkIndex: chunkIdx,
          textLength: cleanText.length,
          audioDataLength: audioDataUrl.length,
        });

        // Track skill count for credit deduction
        this.totalSkillsProcessed += cleanText.length;

        // Real upstream cost when the provider reported one (Eden AI),
        // otherwise the selected voice's own per-character rate.
        const creditsNeeded = this.chargeMeter.addChunk(
          generated,
          cleanText.length,
          generated.providerCostUsd,
        );
        if (creditsNeeded > 0) {
          const { t: creditsT } = creditsScopedTranslation.scopedT(this.locale);
          const ttsModel = this.resolvedTtsModel || undefined;
          const deductResult = await CreditRepository.deductCreditsForTTS(
            this.user,
            creditsNeeded,
            this.logger,
            this.locale,
            creditsT,
            ttsModel
              ? {
                  modelId: ttsModel.id,
                  apiProvider: ttsModel.apiProvider,
                }
              : undefined,
            this.chargeMeter.consumePendingCost(ttsModel?.apiProvider),
          );

          if (deductResult.success) {
            this.logger.debug("[Streaming TTS] Credits deducted", {
              skills: cleanText.length,
              credits: creditsNeeded,
              partial: deductResult.data.partialDeduction,
            });
          } else {
            this.logger.warn("[Streaming TTS] Failed to deduct credits", {
              skills: cleanText.length,
              creditsNeeded,
            });
          }
        }
      } else {
        const modelOption = this.resolvedTtsModel || null;
        this.logger.warn("[Streaming TTS] TTS conversion returned null", {
          modelId: modelOption?.id ?? null,
          apiProvider: modelOption?.apiProvider ?? null,
          locale: this.locale,
          selectionType: this.voiceModelSelection.selectionType,
          ttsRequestEvidence: {
            chunkIndex: chunkIdx,
            inputChars: cleanText.length,
          },
        });
      }
    } catch (error) {
      this.logger.error("[Streaming TTS] Error generating TTS", {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        chunkIndex: chunkIdx,
        textLength: cleanText.length,
      });
    }
  }

  private emitVoiceError(
    message: string,
    errorCode:
      | typeof ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey
      | typeof ErrorResponseTypes.PAYMENT_REQUIRED.errorKey,
  ): void {
    if (this.wsEmit) {
      this.wsEmit("error", {
        urlPathParams: { threadId: this.threadId ?? "" },
        responseData: {
          messages: [
            {
              id: crypto.randomUUID(),
              role: ChatMessageRole.ERROR,
              content: message,
              parentId: null,
              sequenceId: null,
              model: null,
              skill: null,
              metadata: null,
              errorMessage: message,
              errorCode,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ],
        },
      });
    }
  }

  /**
   * Generate TTS audio using model-based provider routing with fallback.
   * Resolves the cheapest available provider via the standard filterTtsModels path.
   * Returns base64 data URL or null on failure.
   */
  private async generateTTS(text: string): Promise<{
    audioUrl: string | null;
    /** Real upstream charge in USD, when the provider reports one */
    providerCostUsd: number | undefined;
    /** Rate of the route that served it (credits per character, no markup) */
    creditCostPerCharacter: number;
  } | null> {
    const language = getLanguageFromLocale(this.locale);

    // Resolve model once and cache. Emit WS error only on first failed resolution.
    if (this.resolvedTtsModel === false) {
      // Resolution: MANUAL → cheapest available provider for that model → FILTERS fallback using selection constraints.
      // All logic lives in getBestTtsModel → filterRoleModels → availability resolved per user.
      this.resolvedTtsModel =
        getBestTtsModel(
          this.voiceModelSelection,
          this.user,
          this.availability,
        ) ?? null;

      if (!this.resolvedTtsModel) {
        const message = buildMissingKeyMessage("openAiTts");
        this.logger.error("[Streaming TTS] No TTS provider available", {
          selectionType: this.voiceModelSelection.selectionType,
          hint: "Configure OPENAI_API_KEY, ELEVENLABS_API_KEY, or EDEN_AI_API_KEY",
        });
        this.emitVoiceError(
          message,
          ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
        );
        // Disable TTS for this session to avoid per-chunk error spam
        this.isEnabled = false;
      }
    }

    const modelOption = this.resolvedTtsModel;
    if (!modelOption) {
      return null;
    }

    if (
      protectionEnv.FREE_MODEL_MODE === "enforce" ||
      protectionEnv.FREE_CLUSTER_MODE === "enforce"
    ) {
      const gate = await checkMediaBalance(
        this.user,
        calculateTtsCreditCost(modelOption, text.length),
        this.locale,
        this.logger,
        modelOption.id,
      );
      if (!gate.success) {
        this.emitVoiceError(serializeError(gate), gate.errorType.errorKey);
        this.isEnabled = false;
        return null;
      }
    }
    this.logger.debug("[Streaming TTS] Generating TTS", {
      modelId: modelOption.id,
      apiProvider: modelOption.apiProvider,
      textLength: text.length,
      language,
    });

    const priced = (
      audioUrl: string | null,
      providerCostUsd?: number,
    ): {
      audioUrl: string | null;
      providerCostUsd: number | undefined;
      creditCostPerCharacter: number;
    } => ({
      audioUrl,
      providerCostUsd,
      creditCostPerCharacter: modelOption.creditCostPerCharacter,
    });

    try {
      switch (modelOption.apiProvider) {
        case ApiProvider.OPENAI_TTS:
          return priced(await this.callOpenAITTS(text, modelOption));

        case ApiProvider.EDEN_AI_TTS: {
          const eden = await this.callEdenAITTS(
            text,
            modelOption.providerModel,
          );
          return eden ? priced(eden.audioUrl, eden.costUsd) : null;
        }

        case ApiProvider.ELEVENLABS:
          return priced(
            await this.callElevenLabsTTS(text, modelOption.providerModel),
          );

        case ApiProvider.NANO_GPT:
          return priced(
            await this.callNanoGptTTS(text, modelOption.providerModel),
          );

        default:
          this.logger.error("[Streaming TTS] Unsupported TTS provider", {
            apiProvider: modelOption.apiProvider,
            modelId: modelOption.id,
          });
          return null;
      }
    } catch (error) {
      this.logger.error("[Streaming TTS] TTS generation exception", {
        error: parseError(error).message,
        stack: (error as Error)?.stack?.slice(0, 500),
        textLength: text.length,
      });
      return null;
    }
  }

  /**
   * Call OpenAI TTS API directly.
   * `modelOption.providerModel` is the voice name (e.g. "nova", "alloy").
   * The OpenAI TTS model ("tts-1") is the same for all voices and hardcoded.
   */
  private async callOpenAITTS(
    text: string,
    modelOption: TtsModelOption,
  ): Promise<string | null> {
    const response = await this.fetchImpl(
      "https://api.openai.com/v1/audio/speech",
      {
        method: "POST",
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${agentEnv.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // eslint-disable-next-line i18next/no-literal-string
          model: "tts-1",
          input: text,
          voice: modelOption.providerModel,
        }),
        signal: AbortSignal.timeout(StreamingTTSHandler.TTS_FETCH_TIMEOUT_MS),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error("[Streaming TTS] OpenAI TTS API error", {
        status: response.status,
        error: errorText,
      });
      return null;
    }

    const audioBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "audio/mpeg";
    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    this.logger.debug("[Streaming TTS] OpenAI TTS succeeded", {
      audioSizeBytes: audioBuffer.byteLength,
    });
    // eslint-disable-next-line i18next/no-literal-string
    return `data:${contentType};base64,${base64Audio}`;
  }

  /**
   * Call Eden AI TTS (API v3, POST /v3/universal-ai).
   * providerModel = "<provider>/<model>:<voice>" (e.g. "openai/tts-1:nova").
   */
  private async callEdenAITTS(
    text: string,
    providerModel: string,
  ): Promise<{ audioUrl: string; costUsd: number | undefined } | null> {
    const { model, voice } = parseEdenAiTtsProviderModel(providerModel);
    const response = await this.fetchImpl(EDEN_AI_URLS.universalAi, {
      method: "POST",
      headers: {
        // eslint-disable-next-line i18next/no-literal-string
        Authorization: `Bearer ${agentEnv.EDEN_AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model, input: { text, voice } }),
      signal: AbortSignal.timeout(StreamingTTSHandler.TTS_FETCH_TIMEOUT_MS),
    });

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error("[Streaming TTS] Eden AI TTS API error", {
        status: response.status,
        error: errorText,
        model,
      });
      return null;
    }

    const parsed = edenAiTtsResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      this.logger.error("[Streaming TTS] Unexpected Eden AI TTS response", {
        model,
        error: parsed.error.message,
      });
      return null;
    }
    const result = parsed.data;

    if (result.status !== "success") {
      this.logger.error("[Streaming TTS] Eden AI provider error", {
        model,
        status: result.status,
        error: edenAiErrorMessage(result.error),
      });
      return null;
    }

    const audioResourceUrl = result.output?.audio_resource_url;
    if (!audioResourceUrl) {
      this.logger.error("[Streaming TTS] No audio URL in Eden AI response", {
        model,
      });
      return null;
    }
    const costUsd = parseEdenAiCost(result.cost);

    const audioResponse = await this.fetchImpl(audioResourceUrl, {
      signal: AbortSignal.timeout(StreamingTTSHandler.TTS_FETCH_TIMEOUT_MS),
    });
    if (!audioResponse.ok) {
      this.logger.error("[Streaming TTS] Failed to fetch audio from URL", {
        status: audioResponse.status,
        url: audioResourceUrl.slice(0, 100),
      });
      return null;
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
    this.logger.debug("[Streaming TTS] Eden AI TTS succeeded", {
      audioSizeBytes: audioBuffer.byteLength,
      costUsd,
    });
    return {
      // eslint-disable-next-line i18next/no-literal-string
      audioUrl: `data:${contentType};base64,${base64Audio}`,
      costUsd,
    };
  }

  /**
   * Call NanoGPT TTS (OpenAI-compatible /audio/speech).
   * providerModel = "<nanoModelId>:<voice>" (e.g. "Kokoro-82m:af_bella").
   */
  private async callNanoGptTTS(
    text: string,
    providerModel: string,
  ): Promise<string | null> {
    const sep = providerModel.indexOf(":");
    const model = sep === -1 ? providerModel : providerModel.slice(0, sep);
    const voice = sep === -1 ? undefined : providerModel.slice(sep + 1);

    const response = await this.fetchImpl(
      "https://api.nano-gpt.com/api/v1/audio/speech",
      {
        method: "POST",
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${agentEnv.NANO_GPT_API_KEY ?? ""}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ model, input: text, voice }),
        signal: AbortSignal.timeout(StreamingTTSHandler.TTS_FETCH_TIMEOUT_MS),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      const { providerRequestId, providerEdgeRay, ...rejection } =
        await describeTtsProviderRejection(response.headers, errorText);
      this.logger.error("[Streaming TTS] NanoGPT TTS API error", {
        status: response.status,
        ...rejection,
        model,
        voice,
        ttsRequestEvidence: {
          providerRequestId,
          providerEdgeRay,
          inputChars: text.length,
        },
      });
      return null;
    }

    const audioBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "audio/mpeg";
    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    this.logger.debug("[Streaming TTS] NanoGPT TTS succeeded", {
      audioSizeBytes: audioBuffer.byteLength,
    });
    // eslint-disable-next-line i18next/no-literal-string
    return `data:${contentType};base64,${base64Audio}`;
  }

  /**
   * Call ElevenLabs TTS API
   */
  private async callElevenLabsTTS(
    text: string,
    providerModel: string,
  ): Promise<string | null> {
    const { modelId, voiceId } = parseElevenLabsProviderModel(providerModel);
    const response = await this.fetchImpl(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          "xi-api-key": agentEnv.ELEVENLABS_API_KEY ?? "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
        }),
        signal: AbortSignal.timeout(StreamingTTSHandler.TTS_FETCH_TIMEOUT_MS),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error("[Streaming TTS] ElevenLabs TTS API error", {
        status: response.status,
        error: errorText,
      });
      return null;
    }

    const audioBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "audio/mpeg";
    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    this.logger.debug("[Streaming TTS] ElevenLabs TTS succeeded", {
      audioSizeBytes: audioBuffer.byteLength,
    });
    // eslint-disable-next-line i18next/no-literal-string
    return `data:${contentType};base64,${base64Audio}`;
  }

  /**
   * Flush any remaining content in the buffer.
   * Call this when the stream ends.
   *
   * 1. Enqueues any remaining buffer text for generation
   * 2. Awaits ALL pending background generations
   * 3. Emits the final isFinal marker
   */
  async flush(): Promise<void> {
    this.logger.debug("[Streaming TTS] flush() called", {
      isEnabled: this.isEnabled,
      hasMessageId: !!this.messageId,
      messageId: this.messageId,
      bufferLength: this.buffer.length,
      bufferPreview: this.buffer.slice(0, 100),
    });

    if (!this.isEnabled || !this.messageId || this.isCancelled) {
      this.logger.debug(
        "[Streaming TTS] flush() skipped - not enabled, no messageId, or cancelled",
      );
      return;
    }

    // Enqueue remaining buffer content for generation
    const cleanBuffer = this.stripSpecialTags(this.buffer).trim();
    this.logger.debug("[Streaming TTS] flush() cleanBuffer", {
      cleanBufferLength: cleanBuffer.length,
      cleanBufferPreview: cleanBuffer.slice(0, 100),
    });

    if (cleanBuffer.length > 0) {
      const idx = this.chunkIndex++;
      this.buffer = "";

      // Chain like normal chunks
      this.generationChain = this.generationChain.then(() =>
        this.generateAndEmitChunk(cleanBuffer, idx),
      );
    } else {
      this.logger.debug("[Streaming TTS] flush() - no content to emit");
    }

    // Wait for ALL background generations + emissions to finish
    await this.generationChain;

    // Emit final chunk marker
    if (this.chunkIndex > 0 && this.wsEmit) {
      this.wsEmit("audio-chunk", {
        urlPathParams: { threadId: this.threadId ?? "" },
        responseData: {
          audioMessageId: this.messageId,
          audioData: "",
          chunkIndex: this.chunkIndex,
          audioIsFinal: true,
          audioText: "",
        },
      });
    }

    // Reset state
    this.buffer = "";
    this.isInsideThinkTag = false;
    this.isInsideChatTag = false;
  }

  /**
   * Cancel all pending and future TTS generation.
   * Call this on stream abort / client disconnect to stop wasting API calls
   * and credit deductions for audio that will never be played.
   */
  cancel(): void {
    this.isCancelled = true;
    this.buffer = "";
    this.logger.debug(
      "[Streaming TTS] Cancelled - no further chunks will generate",
    );
  }

  /**
   * Reset the handler for a new message
   */
  reset(): void {
    this.buffer = "";
    this.chunkIndex = 0;
    this.isInsideThinkTag = false;
    this.isInsideChatTag = false;
    this.messageId = null;
    this.isCancelled = false;
    this.generationChain = Promise.resolve();
  }

  /**
   * Strip special tags (think and Chat) from text
   */
  private stripSpecialTags(text: string): string {
    let result = text;

    // Remove closed think tags
    result = result.replaceAll(/<think>[\s\S]*?<\/think>/gi, "");
    // Remove unclosed think tags
    result = result.replaceAll(/<think>[\s\S]*/gi, "");
    // Remove orphaned closing tags
    result = result.replaceAll("</think>", "");

    // Remove closed Chat tags
    result = result.replaceAll(/<Chat>[\s\S]*?<\/Chat>/gi, "");
    // Remove unclosed Chat tags
    result = result.replaceAll(/<Chat>[\s\S]*/gi, "");

    return result;
  }

  /**
   * Strip markdown formatting for TTS
   */
  private stripMarkdownForTTS(text: string): string {
    let result = text;

    // Remove code blocks
    result = result.replaceAll(/```[\s\S]*?```/g, "");

    // Remove inline code
    result = result.replaceAll(/`([^`]+)`/g, "$1");

    // Remove bold/italic markers
    result = result.replaceAll(/(\*\*|__)(.*?)\1/g, "$2");
    result = result.replaceAll(/(\*|_)(.*?)\1/g, "$2");

    // Remove heading markers
    result = result.replaceAll(/^#{1,6}\s+/gm, "");

    // Remove blockquote markers
    result = result.replaceAll(/^>\s+/gm, "");

    // Remove list markers
    result = result.replaceAll(/^[\s]*[-*+]\s+/gm, "");
    result = result.replaceAll(/^[\s]*\d+\.\s+/gm, "");

    // Remove links - keep text
    result = result.replaceAll(/\[([^\]]+)\]\([^)]+\)/g, "$1");

    // Clean up extra whitespace
    result = result.replaceAll(/\s+/g, " ").trim();

    return result;
  }
}

/**
 * Create a streaming TTS handler
 */
export function createStreamingTTSHandler(params: {
  wsEmit: MessagesWsEmit;
  logger: EndpointLogger;
  locale: CountryLanguage;
  voiceModelSelection: VoiceModelSelection;
  user: JwtPayloadType;
  enabled: boolean;
  availability: AgentEnvAvailability;
  /** The stream's fixture chain — binds record/replay for the TTS provider calls. */
  toolExecutionContext: ToolExecutionContext;
}): StreamingTTSHandler {
  return new StreamingTTSHandler(params);
}
