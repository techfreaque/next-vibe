/**
 * Streaming TTS Handler
 * Buffers streaming text and generates TTS audio chunks at sentence boundaries
 *
 * This is used in the ai-stream to emit AUDIO_CHUNK events as text streams in.
 */

import "server-only";

import { isOwnerMetered } from "next-vibe/agent/usage-meter/policy";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "../../../../core/execution-context";
import type { AgentEnvAvailability } from "../../../availability/env-availability";
import { ChatMessageRole } from "../../../chat/enum";
import { readSpeechLanguagePreference } from "../../../chat/settings/speech-language";
import { getStorageAdapter } from "../../../chat/storage/index";
import type { MessagesWsEmit } from "../../../chat/threads/[threadId]/messages/emitter";
import {
  checkMediaBalance,
  type MediaBalanceCheckResult,
} from "../../../media/shared/media-generation";
import { resolveTtsLanguage } from "../../../media/shared/speech-language";
import { billAfterDelivery } from "../../../media/text-to-speech/after-delivery";
import { scopedTranslation as ttsTranslation } from "../../../media/text-to-speech/i18n";
import {
  isTtsVoiceServable,
  TtsChargeMeter,
  ttsModelDefinitions,
  type TtsModelOption,
  ttsModelOptions,
  type VoiceModelSelection,
} from "../../../media/text-to-speech/models";
import {
  type TtsReportedCost,
  TtsSynthesis,
  type TtsSynthesizedAudio,
} from "../../../media/text-to-speech/synthesis";
import {
  PRIMARY_VOICE_CLONE_ROUTE,
  VOICE_CLONE_ROUTES,
  type VoiceCloneRoute,
} from "../../../media/text-to-speech/voices/clone-models";
import { VoicesRepository } from "../../../media/text-to-speech/voices/repository";
import type { VoiceForSynthesis } from "../../../media/text-to-speech/voices/types";
import { ApiProvider, ttsBilledCharacters } from "../../../models/models";
import { UncensoredConsentRepository } from "../../../models/uncensored-consent/repository";
import { ModelSelectionType } from "../../../skills/enum";
import { createFixtureFetch } from "../../testing/fetch-cache";
import { serializeError } from "../errors/error-utils";
import {
  findTtsChunkBoundary,
  TTS_CHUNK_HARD_MAX,
} from "./streaming-tts-boundary";
import { toStoredAudioUrl } from "./streaming-tts-storage";

/**
 * Streaming TTS Handler
 * Collects streaming text and emits TTS audio chunks
 *
 * Uses a look-ahead strategy: while a chunk is playing on the client (~5-10s),
 * the next chunk's TTS is already being generated in parallel so it's ready
 * the moment the client finishes playing the current one.
 */
/** A synthesized chunk: a stock voice or the caller's cloned voice route. */
type StreamingTtsAudio = Omit<TtsSynthesizedAudio, "model"> & {
  model: TtsSynthesizedAudio["model"] | VoiceCloneRoute;
};

type ReserveVoiceCredits = (
  model: StreamingTtsAudio["model"],
) => Promise<ResponseType<MediaBalanceCheckResult>>;

/** Provider calls in flight at once for the chunks of one reply. */
const TTS_PARALLEL_CHUNKS = 3;

interface SynthesizedBase {
  chunkIdx: number;
  cleanText: string;
  /** The credit hold of this chunk; released by delivery unless it is billed. */
  reservation: { current?: MediaBalanceCheckResult };
}

type SynthesizedChunk =
  | (SynthesizedBase & { kind: "skipped" })
  | (SynthesizedBase & { kind: "aborted" })
  | (SynthesizedBase & {
      kind: "synthesized";
      signal: AbortSignal;
      generated: StreamingTtsAudio | null;
      audioDataUrl: string | null;
    })
  | (SynthesizedBase & {
      kind: "failed";
      signal: AbortSignal;
      message: string;
      stack?: string;
    });

export class StreamingTTSHandler {
  private buffer = "";
  private chunkIndex = 0;
  private isInsideThinkTag = false;
  private isInsideChatTag = false;
  private messageId: string | null = null;
  private threadId: string | null = null;
  private readonly wsEmit: MessagesWsEmit;
  private readonly logger: EndpointLogger;
  private readonly locale: CountryLanguage;
  private readonly languageOverride: string | undefined;
  private requestedLanguage: string | undefined;
  private readonly voiceModelSelection: VoiceModelSelection;
  private readonly user: JwtPayloadType;
  private readonly availability: AgentEnvAvailability;
  /** Bound fixture/live fetch for the external TTS provider calls. */
  private readonly fetchImpl: typeof globalThis.fetch;
  private readonly abortSignal: AbortSignal;
  /** Incognito threads have no server-side row: chunk files belong to the lead. */
  private readonly isIncognito: boolean;
  private isEnabled: boolean;
  private cancellation = new AbortController();

  private get isCancelled(): boolean {
    return this.cancellation.signal.aborted;
  }

  /**
   * Cached resolved TTS model. `false` = not yet resolved. `null` = no provider available.
   * Resolved once on first TTS attempt to avoid per-chunk resolution overhead.
   */
  private resolvedTtsModel: TtsModelOption | null | false = false;
  /**
   * The caller's own cloned voice for this reply (picked in their skill or
   * favorite, or their read-aloud voice). `false` = not yet resolved,
   * `null` = none usable: the stock voice of the selection speaks.
   */
  private clonedVoice: VoiceForSynthesis | null | false = false;
  private totalSkillsProcessed = 0;
  /**
   * Bills each chunk at the voice's own rate (or the provider's real cost),
   * deducting only the growth of the rounded total across chunks.
   */
  private readonly chargeMeter = new TtsChargeMeter();
  /**
   * Bills delivered chunks one after the other: the meter charges the growth
   * of the running total. Playback and the end of the turn never wait for it.
   */
  private billingChain: Promise<void> = Promise.resolve();
  /**
   * Sequential generation chain: at most one TTS API call in-flight at a time.
   * The next chunk's generation starts as soon as the previous one resolves,
   * giving exactly one chunk of look-ahead without hammering the API.
   */
  private generationChain: Promise<void> = Promise.resolve();
  /** The first chunk's synthesis: later chunks wait for it, then run in parallel. */
  private firstSynthesis: Promise<void> = Promise.resolve();
  private activeSyntheses = 0;
  private readonly synthesisWaiters: (() => void)[] = [];
  private pendingChunk: { text: string; index: number } | null = null;

  constructor(params: {
    wsEmit: MessagesWsEmit;
    logger: EndpointLogger;
    locale: CountryLanguage;
    voiceModelSelection: VoiceModelSelection;
    language?: string;
    user: JwtPayloadType;
    enabled: boolean;
    availability: AgentEnvAvailability;
    toolExecutionContext: ToolExecutionContext;
  }) {
    this.wsEmit = params.wsEmit;
    this.logger = params.logger;
    this.locale = params.locale;
    this.languageOverride = params.language;
    this.voiceModelSelection = params.voiceModelSelection;
    this.user = params.user;
    this.availability = params.availability;
    this.fetchImpl = createFixtureFetch(
      params.toolExecutionContext,
      params.logger,
    );
    this.abortSignal = params.toolExecutionContext.abortSignal;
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
      // Keep the remaining text buffered so deltas keep flowing.
      const textToEmit = cleanBuffer.slice(0, cut).trim();
      this.buffer = cleanBuffer.slice(cut);
      if (textToEmit.length === 0) {
        continue;
      }
      this.enqueueChunk(textToEmit);
    }
  }

  private enqueueChunk(text: string): void {
    const pending = this.pendingChunk;
    // Keep the first audio immediate. Later text can join a chunk that has
    // not reached the provider yet, keeping playback and billing in order.
    if (
      pending &&
      pending.index > 0 &&
      pending.text.length + 1 + text.length <= TTS_CHUNK_HARD_MAX
    ) {
      pending.text += ` ${text}`;
      return;
    }
    const chunk = { text, index: this.chunkIndex++ };
    this.pendingChunk = chunk;
    const synthesis = this.synthesizeBounded(chunk);
    if (chunk.index === 0) {
      this.firstSynthesis = synthesis.then(() => undefined);
    }
    // Delivery stays in text order: audio, billing and the end of the turn
    // follow the chain, whatever order the provider answers in.
    this.generationChain = this.generationChain.then(async () =>
      this.deliverChunk(await synthesis),
    );
  }

  /**
   * Synthesizes a chunk with at most TTS_PARALLEL_CHUNKS provider calls in
   * flight. The first chunk goes alone: it resolves the voice, the model and
   * the fallback route that all later chunks reuse.
   */
  private async synthesizeBounded(chunk: {
    text: string;
    index: number;
  }): Promise<SynthesizedChunk> {
    if (chunk.index > 0) {
      await this.firstSynthesis;
    }
    if (this.activeSyntheses >= TTS_PARALLEL_CHUNKS) {
      await new Promise<void>((resolve) => {
        this.synthesisWaiters.push(resolve);
      });
    } else {
      this.activeSyntheses += 1;
    }
    try {
      if (this.pendingChunk === chunk) {
        this.pendingChunk = null;
      }
      return await this.synthesizeChunk(chunk.text, chunk.index);
    } finally {
      // The slot passes to the next waiting chunk without being freed.
      const next = this.synthesisWaiters.shift();
      if (next) {
        next();
      } else {
        this.activeSyntheses -= 1;
      }
    }
  }

  /**
   * Generate TTS audio for a chunk. Runs inside `synthesizeBounded`; never
   * throws: a failure travels in the result to `deliverChunk`.
   */
  private async synthesizeChunk(
    text: string,
    chunkIdx: number,
  ): Promise<SynthesizedChunk> {
    const reservation: { current?: MediaBalanceCheckResult } = {};
    const skipped: SynthesizedChunk = {
      kind: "skipped",
      chunkIdx,
      cleanText: "",
      reservation,
    };
    if (!this.isEnabled || this.isCancelled) {
      return skipped;
    }

    if (!this.messageId) {
      this.logger.warn("[Streaming TTS] No message ID set - skipping chunk");
      return skipped;
    }

    const cleanText = this.stripMarkdownForTTS(text);
    // A piece of an answer can be only emoji or punctuation: there is nothing
    // to read, and the rest of the answer must still be spoken.
    const { t } = ttsTranslation.scopedT(this.locale);
    if (TtsSynthesis.validateText(cleanText, t)) {
      this.logger.debug("[Streaming TTS] Nothing speakable - skipping");
      return skipped;
    }

    this.logger.debug("[Streaming TTS] Generating TTS for chunk", {
      chunkIndex: chunkIdx,
      textLength: cleanText.length,
      textPreview: cleanText.slice(0, 100),
    });

    const audioSignal = this.cancellation.signal;
    const signal = combineAbortSignals([this.abortSignal, audioSignal]);
    const reserve: ReserveVoiceCredits = async (model) => {
      await reservation.current?.releaseHold?.();
      reservation.current = undefined;
      const estimate = this.chargeMeter.estimateCatalogCharge(
        model,
        ttsBilledCharacters(model, cleanText),
      );
      const balance = await checkMediaBalance(
        this.user,
        estimate,
        this.locale,
        this.logger,
        model,
        { reserve: estimate > 0, speech: {} },
      );
      if (balance.success) {
        reservation.current = balance.data;
      }
      return balance;
    };
    try {
      const generated = await this.generateTTS(
        cleanText,
        signal,
        audioSignal,
        chunkIdx,
        reserve,
      );
      if (signal.aborted) {
        return { kind: "aborted", chunkIdx, cleanText, reservation };
      }
      const audioDataUrl = generated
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
      return {
        kind: "synthesized",
        chunkIdx,
        cleanText,
        reservation,
        signal,
        generated,
        audioDataUrl,
      };
    } catch (error) {
      return {
        kind: "failed",
        chunkIdx,
        cleanText,
        reservation,
        signal,
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      };
    }
  }

  /**
   * Emit a synthesized chunk over WebSocket and bill it. Runs inside
   * `generationChain`, one chunk at a time, in text order.
   */
  private async deliverChunk(result: SynthesizedChunk): Promise<void> {
    const { chunkIdx, cleanText, reservation } = result;
    let hasAudio = false;
    let billingLater = false;
    try {
      if (result.kind === "failed") {
        if (result.signal.aborted) {
          return;
        }
        this.reportProviderFailure();
        this.logger.error("[Streaming TTS] Error generating TTS", {
          error: result.message,
          stack: result.stack,
          chunkIndex: chunkIdx,
          textLength: cleanText.length,
        });
        return;
      }
      if (result.kind !== "synthesized") {
        return;
      }
      const { generated, audioDataUrl, signal } = result;
      if (signal.aborted) {
        return;
      }
      if (generated && audioDataUrl) {
        hasAudio = true;
        this.totalSkillsProcessed += cleanText.length;
        if (this.wsEmit && !signal.aborted) {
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
        billingLater = true;
        this.billChunk(generated, cleanText, reservation.current);
        if (!generated.readCost) {
          await this.billingChain;
        }
      } else if (this.isEnabled) {
        this.reportProviderFailure();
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
      if (!hasAudio) {
        this.reportProviderFailure();
      }
      this.logger.error("[Streaming TTS] Error generating TTS", {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        chunkIndex: chunkIdx,
        textLength: cleanText.length,
      });
    } finally {
      if (!billingLater) {
        await reservation.current?.releaseHold?.();
      }
    }
  }

  /**
   * Bill a chunk that already plays. Its credits stay held until the debit:
   * OpenRouter writes the receipt of a chunk seconds after its audio.
   */
  private billChunk(
    generated: StreamingTtsAudio,
    cleanText: string,
    reservation: MediaBalanceCheckResult | undefined,
  ): void {
    // Receipts are read side by side, only the debits queue.
    const cost = generated.readCost?.() ?? Promise.resolve(generated);
    const previous = this.billingChain;
    billAfterDelivery(() => {
      this.billingChain = (async (): Promise<void> => {
        await previous;
        try {
          await this.settleChunk(generated, cleanText, reservation, await cost);
        } catch (error) {
          this.logger.error("[Streaming TTS] Delivered chunk not billed", {
            error: parseError(error).message,
            textLength: cleanText.length,
          });
        } finally {
          await reservation?.releaseHold?.();
        }
      })();
      return this.billingChain;
    }, this.logger);
  }

  private async settleChunk(
    { model, providerJobId, providerJobIds }: StreamingTtsAudio,
    cleanText: string,
    reservation: MediaBalanceCheckResult | undefined,
    { providerCostUsd, unpricedCharacters }: TtsReportedCost,
  ): Promise<void> {
    // Use the receipt and price any unverified text at the voice's rate.
    const actualCredits = this.chargeMeter.addChunk(
      model,
      ttsBilledCharacters(model, cleanText),
      providerCostUsd,
      unpricedCharacters,
    );
    // The hold of an OpenRouter chunk was taken before the previous chunk was
    // billed, so the rounded total can differ from it by one ledger digit.
    const creditsNeeded =
      model.apiProvider === ApiProvider.OPENROUTER
        ? actualCredits
        : (reservation?.limitCharge?.(actualCredits) ?? actualCredits);
    if (creditsNeeded <= 0 && !isOwnerMetered(this.user)) {
      return;
    }
    const deductResult = await CreditRepository.deductCreditsForTTS(
      this.user,
      creditsNeeded,
      this.logger,
      this.locale,
      reservation?.tCredits ?? creditsScopedTranslation.scopedT(this.locale).t,
      {
        modelId: model.id,
        apiProvider: model.apiProvider,
        providerJobId,
        providerJobIds,
      },
      this.chargeMeter.consumePendingCost(model.apiProvider),
      reservation?.holdId,
      reservation?.publicCapReservationId,
      // The chunk is with the listener.
      { id: crypto.randomUUID() },
    );
    if (deductResult.success) {
      await reservation?.releaseHold?.(true);
      this.logger.debug("[Streaming TTS] Credits deducted", {
        skills: cleanText.length,
        credits: creditsNeeded,
        partial: deductResult.data.partialDeduction,
      });
      return;
    }
    // The chunk was delivered against its hold. A wallet that cannot pay the
    // next one refuses there, before the provider call.
    this.logger.error("[Streaming TTS] Failed to deduct credits", {
      skills: cleanText.length,
      creditsNeeded,
      errorKey: deductResult.errorType.errorKey,
    });
  }

  private reportCreditFailure(failure: ErrorResponseType): void {
    this.isEnabled = false;
    this.emitVoiceError(
      serializeError(failure),
      failure.errorType.errorCode >= 500
        ? ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey
        : ErrorResponseTypes.PAYMENT_REQUIRED.errorKey,
    );
  }

  private reportProviderFailure(): void {
    if (this.isEnabled) {
      this.isEnabled = false;
      this.emitVoiceError(
        ttsTranslation
          .scopedT(this.locale)
          .t("post.errors.server_error.description"),
        ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
      );
    }
  }

  private emitVoiceError(
    message: string,
    errorCode: typeof ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
  ): void {
    if (this.wsEmit && !this.isCancelled && !this.abortSignal.aborted) {
      this.wsEmit("error", {
        urlPathParams: { threadId: this.threadId ?? "" },
        responseData: {
          audioMessageId: this.messageId,
          messages: [
            {
              id: crypto.randomUUID(),
              role: ChatMessageRole.ERROR,
              content: message,
              parentId: this.messageId,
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

  private async generateTTS(
    text: string,
    signal: AbortSignal,
    audioSignal: AbortSignal,
    chunkIndex: number,
    reserve: ReserveVoiceCredits,
  ): Promise<StreamingTtsAudio | null> {
    if (this.clonedVoice === false) {
      this.clonedVoice = await VoicesRepository.resolveChatVoice(
        this.user,
        this.voiceModelSelection,
        this.locale,
        this.logger,
      );
    }
    if (this.clonedVoice) {
      return this.generateClonedTTS(text, this.clonedVoice, signal, reserve);
    }
    // Resolve model once and cache. Emit WS error only on first failed resolution.
    if (this.resolvedTtsModel === false) {
      const languagePreference =
        this.languageOverride ??
        (await readSpeechLanguagePreference(this.user, "tts"));
      this.requestedLanguage = resolveTtsLanguage(
        languagePreference,
        this.locale,
      );
      const resolution = TtsSynthesis.resolvePrimaryWithReason({
        selection: this.voiceModelSelection,
        user: this.user,
        availability: this.availability,
        requestedLanguage: this.requestedLanguage,
        output: {},
      });
      this.resolvedTtsModel = resolution.primary;

      const selection = this.voiceModelSelection;
      const voiceId =
        selection.selectionType === ModelSelectionType.MANUAL
          ? selection.manualModelId
          : undefined;
      const languageSource = this.languageOverride
        ? "request"
        : languagePreference
          ? "preference"
          : "locale";
      if (
        !resolution.primary &&
        resolution.failureReason !== "no-available-model" &&
        this.requestedLanguage
      ) {
        // The chosen voice (or every voice in the filter range) does not speak
        // the requested language and has no variant of its own speaker that
        // does (prod 12-08: the uncensored Kokoro voice "Bella" with German).
        // Name the voice, the language and the voices that speak it; never
        // read the answer in another voice.
        const { t } = ttsTranslation.scopedT(this.locale);
        this.logger.info(OperationalOutcome.TTS_VOICE_LANGUAGE_UNSUPPORTED, {
          voiceId: voiceId ?? null,
          requestedLanguage: this.requestedLanguage,
          languageSource,
          capableVoiceCount: resolution.capableVoiceIds.length,
        });
        this.emitVoiceError(
          TtsSynthesis.languageRefusalMessage(t, {
            voiceId,
            language: this.requestedLanguage,
            capableVoiceIds: resolution.capableVoiceIds,
          }),
          ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
        );
        // Disable TTS for this session to avoid per-chunk error spam
        this.isEnabled = false;
      } else if (!resolution.primary) {
        const { t } = ttsTranslation.scopedT(this.locale);
        const message =
          voiceId &&
          !isTtsVoiceServable(voiceId, this.user, this.availability) &&
          ttsModelOptions.some((option) =>
            isTtsVoiceServable(option.id, this.user, this.availability),
          )
            ? t("post.errors.voiceUnavailable", {
                voice: ttsModelDefinitions[voiceId].name,
              })
            : t("post.errors.noTtsProviderConfigured");
        this.logger.error("[Streaming TTS] No TTS provider available", {
          selectionType: selection.selectionType,
          voiceId: voiceId ?? null,
          requestedLanguage: this.requestedLanguage ?? null,
          languageSource,
          failureReason: resolution.failureReason,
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

    const gate = await reserve(modelOption);
    if (!gate.success) {
      this.reportCreditFailure(gate);
      return null;
    }
    const { t } = ttsTranslation.scopedT(this.locale);
    const generated = await TtsSynthesis.run({
      trackProviderAttempts: true,
      deferCost: true,
      text,
      language: this.requestedLanguage ?? getLanguageFromLocale(this.locale),
      requestedLanguage: this.requestedLanguage,
      primary: modelOption,
      selection: this.voiceModelSelection,
      user: this.user,
      availability: this.availability,
      logger: this.logger,
      t,
      fetchImpl: this.fetchImpl,
      output: {},
      signal,
      caller: {
        kind: "streaming",
        turnSignal: this.abortSignal,
        audioSignal,
        chunkIndex,
      },
      authorizeFallback: async (model) => {
        const consent = await UncensoredConsentRepository.gate({
          content: model.content,
          modelName: model.name,
          user: this.user,
          locale: this.locale,
          logger: this.logger,
        });
        if (!consent.success) {
          return consent;
        }
        const balance = await reserve(model);
        return balance.success ? undefined : balance;
      },
    });
    if (!generated.success) {
      if (!signal.aborted) {
        this.emitVoiceError(
          generated.message,
          ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
        );
        this.isEnabled = false;
      }
      return null;
    }
    // The remaining chunks keep the route that delivered unless it also fails.
    this.resolvedTtsModel = generated.data.model;
    return generated.data;
  }

  /** One chunk in the caller's own cloned voice (Fish Audio via OpenRouter). */
  private async generateClonedTTS(
    text: string,
    voice: VoiceForSynthesis,
    signal: AbortSignal,
    reserve: ReserveVoiceCredits,
  ): Promise<StreamingTtsAudio | null> {
    const gate = await reserve(PRIMARY_VOICE_CLONE_ROUTE);
    if (!gate.success) {
      this.reportCreditFailure(gate);
      return null;
    }
    const { t } = ttsTranslation.scopedT(this.locale);
    const generated = await TtsSynthesis.runClone({
      trackProviderAttempts: true,
      deferCost: true,
      text,
      voice,
      routes: VOICE_CLONE_ROUTES,
      logger: this.logger,
      t,
      fetchImpl: this.fetchImpl,
      output: {},
      signal,
    });
    if (!generated.success) {
      if (!signal.aborted) {
        this.emitVoiceError(
          generated.message,
          ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
        );
        this.isEnabled = false;
      }
      return null;
    }
    const { route, ...audio } = generated.data;
    return { ...audio, model: route };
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
      this.buffer = "";
      this.enqueueChunk(cleanBuffer);
    } else {
      this.logger.debug("[Streaming TTS] flush() - no content to emit");
    }

    // Wait for ALL background generations + emissions to finish
    await this.generationChain;

    // Emit final chunk marker
    if (this.chunkIndex > 0 && this.wsEmit && !this.isCancelled) {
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
    this.cancellation.abort();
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
    this.cancellation = new AbortController();
    this.generationChain = Promise.resolve();
    this.firstSynthesis = Promise.resolve();
    this.pendingChunk = null;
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
  language?: string;
  user: JwtPayloadType;
  enabled: boolean;
  availability: AgentEnvAvailability;
  /** The stream's fixture chain — binds record/replay for the TTS provider calls. */
  toolExecutionContext: ToolExecutionContext;
}): StreamingTTSHandler {
  return new StreamingTTSHandler(params);
}
