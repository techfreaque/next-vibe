/**
 * Text-to-Speech Hooks
 * React hooks for TTS functionality
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { getVisibilityState } from "next-vibe/ui/lib/dom";
import { isOnline } from "next-vibe/ui/lib/media";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useCallback } from "react";

import { scopedTranslation as chatScopedTranslation } from "../chat/i18n";
import chatSettingsDefinition from "../chat/settings/definition";
import { audioPlaybackHref } from "../chat/storage/audio-playback-url";
import {
  classifyPlayRejection,
  describeAudioElement,
  describeAudioSource,
  isOwnTeardownAbort,
  pausedForUserSince,
  pauseForUser,
  playMedia,
  SILENT_WAV_DATA_URI,
} from "./audio-diagnostics";
import { chunkTextForTTS } from "./chunking";
import { DEFAULT_TTS_VOICE_ID } from "./constants";
import textToSpeechDefinitions from "./definition";
import { type TtsModelId } from "./models";
import {
  getTtsRefs,
  resetTtsRefs,
  type TtsRefs,
  useTtsStore,
} from "./tts-store";
import { fetchReadAloudVoiceId } from "./voices/hooks";

/**
 * Returns the cached chunk index ready for immediate synchronous gesture
 * playback after an earlier playback interruption, or null if a fresh fetch
 * is needed. Keeps already-billed audio from being re-fetched on retry.
 */
export function getCachedRetryChunk(
  refs: Pick<TtsRefs, "retryChunkIndex" | "audioQueue" | "chunks">,
): number | null {
  const idx = refs.retryChunkIndex;
  if (idx === null || idx < 0 || idx >= refs.chunks.length) {
    return null;
  }
  return refs.audioQueue[idx] ? idx : null;
}

interface UseTTSAudioOptions {
  text: string;
  enabled: boolean;
  isStreaming?: boolean; // If true, wait for streaming to complete before auto-playing
  locale: CountryLanguage;
  voiceId?: TtsModelId; // Voice model ID to use for TTS
  onError?: (error: string) => void;
  user: JwtPayloadType;
  logger: EndpointLogger;
  /** Stable identifier for persisting state across unmounts */
  messageId: string;
}

interface UseTTSAudioReturn {
  isLoading: boolean;
  isPlaying: boolean;
  playAudio: () => Promise<void>;
  stopAudio: () => void;
  cancelLoading: () => void;
  error: string | null;
  currentChunk: number;
  totalChunks: number;
}

export function useTTSAudio({
  text,
  locale,
  voiceId,
  onError,
  user,
  logger,
  messageId,
}: UseTTSAudioOptions): UseTTSAudioReturn {
  const { t } = chatScopedTranslation.scopedT(locale);

  // Read reactive state from the persistent store
  const storeState = useTtsStore((s) => s.messages[messageId]);
  const setStore = useTtsStore((s) => s.set);
  const resetStore = useTtsStore((s) => s.reset);

  const isPlaying = storeState?.isPlaying ?? false;
  const isLoading = storeState?.isLoading ?? false;
  const currentChunk = storeState?.currentChunk ?? 0;
  const totalChunks = storeState?.totalChunks ?? 0;
  const error = storeState?.error ?? null;

  // Use voiceId from props (set by chat settings)
  const voicePreference = voiceId ?? DEFAULT_TTS_VOICE_ID;

  const { mutateAsync: generateChunk } = useApiMutation(
    textToSpeechDefinitions.POST,
    logger,
    user,
  );

  // Cancel loading (interrupt API request and playback)
  const cancelLoading = useCallback((): void => {
    const refs = getTtsRefs(messageId);

    logger.debug("TTS: Cancelling loading and playback", {
      currentPlayingIndex: refs.currentPlayingIndex,
      currentFetchingIndex: refs.currentFetchingIndex,
      totalChunks: refs.chunks.length,
      audioQueueLength: refs.audioQueue.length,
    });

    // Abort current fetch
    if (refs.abortController) {
      logger.debug("TTS: Aborting current fetch request");
      refs.abortController.abort();
      refs.abortController = null;
    }

    // Clear prefetch timer
    if (refs.prefetchTimer) {
      logger.debug("TTS: Clearing prefetch timer");
      clearTimeout(refs.prefetchTimer);
      refs.prefetchTimer = null;
    }

    // Stop playback
    if (refs.player) {
      pauseForUser(refs.player);
      refs.player.currentTime = 0;
    }

    resetTtsRefs(messageId);
    resetStore(messageId);

    logger.debug("TTS: Cancel complete, all state reset");
  }, [logger, messageId, resetStore]);

  // Stop audio playback
  const stopAudio = useCallback((): void => {
    logger.debug("TTS: Stopping audio");

    const refs = getTtsRefs(messageId);
    refs.retryChunkIndex = null;
    const currentAudio = refs.player;
    if (currentAudio) {
      pauseForUser(currentAudio);
      currentAudio.currentTime = 0;
    }

    setStore(messageId, { isPlaying: false });
  }, [logger, messageId, setStore]);

  const fetchChunkAudio = useCallback(
    async (chunkIndex: number, chunkText: string): Promise<string | null> => {
      const refs = getTtsRefs(messageId);
      const startedAt = Date.now();
      const controller = new AbortController();
      refs.abortController = controller;

      const customVoiceId = await fetchReadAloudVoiceId(
        user,
        logger,
        locale,
        controller.signal,
      );
      if (controller.signal.aborted) {
        return null;
      }
      const settings = apiClient.getEndpointData(
        chatSettingsDefinition.GET,
        logger,
      );
      const receipt: {
        requestId: string | null;
        reportedRequestId: string | null;
      } = {
        requestId: null,
        reportedRequestId: null,
      };
      // callApi resends this request with the original idempotency key.
      const result = await generateChunk({
        requestData: {
          text: chunkText,
          voiceId: voicePreference,
          customVoiceId,
          language: settings?.success ? settings.data.ttsLanguage : undefined,
        },
        signal: controller.signal,
        onRequestId: (id) => {
          receipt.requestId = id;
        },
        onTransportFailureReported: (id) => {
          receipt.reportedRequestId = id;
        },
      });
      if (controller.signal.aborted) {
        return null;
      }
      if (result.success) {
        return result.data.audioUrl;
      }

      const creditRefusal =
        result.errorType.errorCode ===
        ErrorResponseTypes.PAYMENT_REQUIRED.errorCode;
      if (
        !creditRefusal &&
        (receipt.requestId === null ||
          receipt.requestId !== receipt.reportedRequestId)
      ) {
        logger.error(`TTS: Failed to fetch chunk ${chunkIndex + 1}`, {
          requestId: receipt.requestId,
          errorType: result.errorType,
          errorMessage: result.message,
          chunkIndex,
          chunkLength: chunkText.length,
          totalChunks: refs.chunks.length,
          elapsedMs: Date.now() - startedAt,
          voiceId: voicePreference,
          online: isOnline(),
          visibilityState: getVisibilityState(),
        });
      }
      const errorMsg = result.message || t("hooks.tts.failed-to-generate");
      setStore(messageId, { error: errorMsg });
      if (onError) {
        onError(errorMsg);
      } else {
        toast({
          title: t("hooks.tts.failed-to-generate"),
          description: errorMsg,
          variant: "destructive",
        });
      }
      return null;
    },
    [
      generateChunk,
      locale,
      logger,
      messageId,
      onError,
      setStore,
      t,
      user,
      voicePreference,
    ],
  );

  // Play next chunk in the queue - references refs directly, no stale closure issues.
  // Named function expression so the recursive calls don't read the binding during its own initialization.
  const playNextChunk = useCallback(
    function playQueuedChunk(): void {
      const refs = getTtsRefs(messageId);
      const nextIndex = refs.currentPlayingIndex;
      const audioUrl = refs.audioQueue[nextIndex];

      logger.debug(`TTS: playNextChunk called`, {
        nextIndex,
        totalChunks: refs.chunks.length,
        hasAudio: !!audioUrl,
      });

      if (!audioUrl) {
        logger.debug(`TTS: No audio available for chunk ${nextIndex + 1}`);
        return;
      }

      // Every chunk plays through the element playAudio unlocked in the
      // click; only a (never expected) missing one gets a fresh element.
      const audio = refs.player ?? new Audio();
      refs.player = audio;
      audio.src = audioPlaybackHref(audioUrl);
      const requestedSrc = audio.src;
      const playbackStartedAt = Date.now();
      const playbackSourceEvidence = (): Record<string, LoggerMetadata> => {
        // A rejected play() can settle after the element moves to another
        // chunk. Match timing to the original source and omit its URL.
        const {
          audioDataLength,
          declaredMime,
          inlinePayloadKind,
          canPlayDeclared,
          canPlayMpeg,
          browserTransportDetail,
        } = describeAudioSource(audio, audioUrl, requestedSrc);
        return {
          browserTransportDetail: {
            ...browserTransportDetail,
            playback: {
              startedAtMs: playbackStartedAt,
              audioDataLength,
              declaredMime,
              inlinePayloadKind,
              canPlayDeclared,
              canPlayMpeg,
            },
          },
        };
      };
      // The data URL is no longer needed once handed to the element.
      refs.audioQueue[nextIndex] = null;

      logger.debug(`TTS: Playing chunk ${nextIndex + 1}/${refs.chunks.length}`);
      setStore(messageId, { currentChunk: nextIndex + 1, isPlaying: true });

      // Schedule prefetch of next chunk based on current audio duration
      const schedulePrefetch = (): void => {
        const duration = audio.duration;

        if (!duration || isNaN(duration)) {
          return;
        }

        const PREFETCH_MARGIN = 2; // seconds
        const prefetchDelay = Math.max(0, (duration - PREFETCH_MARGIN) * 1000);

        if (refs.prefetchTimer) {
          clearTimeout(refs.prefetchTimer);
        }

        refs.prefetchTimer = setTimeout(() => {
          const currentRefs = getTtsRefs(messageId);
          const nextFetchIndex = currentRefs.currentFetchingIndex;
          if (nextFetchIndex < currentRefs.chunks.length) {
            void fetchChunkAudio(
              nextFetchIndex,
              currentRefs.chunks[nextFetchIndex],
            ).then((nextAudio) => {
              if (nextAudio && getTtsRefs(messageId) === currentRefs) {
                currentRefs.audioQueue[nextFetchIndex] = nextAudio;
                currentRefs.currentFetchingIndex++;
                if (
                  currentRefs.isProcessing &&
                  currentRefs.currentPlayingIndex === nextFetchIndex
                ) {
                  playQueuedChunk();
                }
              }
              return undefined;
            });
          }
        }, prefetchDelay);
      };

      const onLoadedMetadata = (): void => {
        schedulePrefetch();
        audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      };

      if (audio.duration && !isNaN(audio.duration)) {
        schedulePrefetch();
      } else {
        audio.addEventListener("loadedmetadata", onLoadedMetadata);
      }

      const onEnded = (): void => {
        audio.removeEventListener("ended", onEnded);
        audio.removeEventListener("error", onAudioError);

        const refs2 = getTtsRefs(messageId);
        refs2.currentPlayingIndex++;

        if (refs2.currentPlayingIndex < refs2.chunks.length) {
          const nextAudio = refs2.audioQueue[refs2.currentPlayingIndex];
          if (nextAudio !== null && nextAudio !== undefined) {
            playQueuedChunk();
          } else {
            setStore(messageId, { isPlaying: false });
          }
        } else {
          // All chunks played
          logger.debug("TTS: All chunks played, stopping");
          setStore(messageId, { isPlaying: false });
          refs2.isProcessing = false;
        }
      };

      const onAudioError = (): void => {
        audio.removeEventListener("ended", onEnded);
        audio.removeEventListener("error", onAudioError);

        const audioError = new Error(t("hooks.tts.failed-to-play"));
        logger.error(
          `TTS: Chunk ${nextIndex + 1} playback error`,
          parseError(audioError),
          {
            ...playbackSourceEvidence(),
            ...describeAudioElement(audio),
            // network vs decode vs unsupported source, from audio.error.code
            chunkIndex: nextIndex,
            totalChunks: getTtsRefs(messageId).chunks.length,
            voiceId: voicePreference,
            messageId,
          },
        );

        setStore(messageId, {
          error: t("hooks.tts.failed-to-play"),
          isPlaying: false,
        });
        toast({
          title: t("hooks.tts.failed-to-play"),
          variant: "destructive",
        });

        const refs2 = getTtsRefs(messageId);
        refs2.isProcessing = false;
      };

      audio.addEventListener("ended", onEnded);
      audio.addEventListener("error", onAudioError);

      const playStartedAt = Date.now();
      void playMedia(audio)
        .then(() => {
          logger.debug(
            `TTS: Audio.play() succeeded for chunk ${nextIndex + 1}`,
          );
          return undefined;
        })
        .catch((err: Error | null) => {
          const currentRefs = getTtsRefs(messageId);
          const playbackReplaced =
            currentRefs !== refs ||
            currentRefs.player !== audio ||
            audio.src !== requestedSrc;
          const errMsg = err instanceof Error ? err.message : String(err);
          const failureKind = classifyPlayRejection(err);
          const isAutoplayBlocked = failureKind === "autoplay-policy";
          const canRetryCachedChunk =
            !playbackReplaced &&
            (isAutoplayBlocked || failureKind === "interrupted");
          const fetchToPlayMs =
            refs.playRequestedAt !== null
              ? Date.now() - refs.playRequestedAt
              : null;
          const playFailureMeta = {
            ...playbackSourceEvidence(),
            ...describeAudioElement(audio),
            error: errMsg,
            playbackReplaced,
            canRetryCachedChunk,
            playerPaused: audio.paused,
            failureKind,
            errorName: err instanceof Error ? err.name : null,
            primeOutcome: refs.primeOutcome,
            primeErrorName: refs.primeErrorName,
            fetchToPlayMs,
            chunkIndex: nextIndex,
            totalChunks: getTtsRefs(messageId).chunks.length,
            voiceId: voicePreference,
            messageId,
          };
          // The user pressed Stop while the chunk was still loading: the
          // pause interrupted play(). Nothing failed and nothing to show.
          if (
            !playbackReplaced &&
            isOwnTeardownAbort(err, pausedForUserSince(audio, playStartedAt))
          ) {
            logger.info("TTS: Stopped by the user before playback started", {
              ...playFailureMeta,
              stoppedByUser: true,
            });
            audio.removeEventListener("ended", onEnded);
            audio.removeEventListener("error", onAudioError);
            audio.removeEventListener("loadedmetadata", onLoadedMetadata);
            getTtsRefs(messageId).isProcessing = false;
            return;
          }
          // Autoplay policy rejects play() once the click's user activation
          // has expired during the TTS fetch or the click-time prime was
          // rejected. The fetched chunk is kept below and the person is told
          // that the next tap plays it, like the voice call's tap-to-play.
          if (isAutoplayBlocked && canRetryCachedChunk) {
            logger.info(
              OperationalOutcome.TTS_AUTOPLAY_BLOCKED,
              playFailureMeta,
            );
          } else {
            logger.error("TTS: Failed to play chunk", playFailureMeta);
          }

          audio.removeEventListener("ended", onEnded);
          audio.removeEventListener("error", onAudioError);
          audio.removeEventListener("loadedmetadata", onLoadedMetadata);

          if (playbackReplaced) {
            return;
          }
          setStore(messageId, {
            error: t("hooks.tts.failed-to-play"),
            isPlaying: false,
          });
          // The speaker button only goes quiet: without a word the person
          // waits for a sound that never comes.
          toast({
            title: canRetryCachedChunk
              ? t("hooks.tts.sound-ready")
              : t("hooks.tts.failed-to-play"),
            description: canRetryCachedChunk
              ? t("hooks.tts.tap-speaker-again")
              : undefined,
            variant: canRetryCachedChunk ? "default" : "destructive",
          });

          const refs2 = getTtsRefs(messageId);
          if (canRetryCachedChunk) {
            // Retain the already-fetched chunk so the user's next tap plays it
            // synchronously inside the click gesture without re-fetching/re-billing.
            refs2.audioQueue[nextIndex] = audioUrl;
            refs2.currentPlayingIndex = nextIndex;
            refs2.retryChunkIndex = nextIndex;
          }
          refs2.isProcessing = false;
        });
    },
    [logger, messageId, t, fetchChunkAudio, setStore, voicePreference],
  );

  // Main play audio function
  const playAudio = useCallback(async (): Promise<void> => {
    const refs = getTtsRefs(messageId);

    if (refs.isProcessing) {
      logger.debug("TTS: Already processing, skipping");
      return;
    }

    // Retry an interrupted chunk with the audio already fetched for it.
    const resumeIndex = getCachedRetryChunk(refs);
    if (resumeIndex !== null) {
      refs.retryChunkIndex = null;
      refs.currentPlayingIndex = resumeIndex;
      refs.isProcessing = true;
      refs.playRequestedAt = Date.now();
      refs.primeOutcome = "skipped";
      refs.primeErrorName = null;
      setStore(messageId, { error: null, isLoading: false });
      playNextChunk();
      return;
    }

    if (!text.trim()) {
      logger.debug("TTS: No text to convert");
      return;
    }

    refs.retryChunkIndex = null;
    refs.playRequestedAt = Date.now();
    refs.primeOutcome = typeof Audio !== "undefined" ? "pending" : "skipped";
    refs.primeErrorName = null;
    refs.isProcessing = true;
    setStore(messageId, { error: null, isLoading: true });

    // Unlock the shared player while still inside the click (before any
    // await): iOS Safari then lets it play every later chunk without a new
    // gesture. A rejected prime is not a failure by itself; the real play()
    // below logs it if the browser still blocks playback.
    if (typeof Audio !== "undefined") {
      const player = refs.player ?? new Audio();
      refs.player = player;
      player.src = SILENT_WAV_DATA_URI;
      void playMedia(player)
        .then(() => {
          refs.primeOutcome = "succeeded";
          return undefined;
        })
        .catch((primeError: Error | null) => {
          const errorName =
            primeError instanceof Error ? primeError.name : null;
          refs.primeOutcome = "rejected";
          refs.primeErrorName = errorName;
          logger.debug("TTS: Player prime rejected", {
            errorName,
          });
        });
    }

    try {
      logger.debug("TTS: Starting playAudio", {
        originalTextLength: text.length,
        originalTextPreview: text.slice(0, 100),
      });

      if (!text.trim()) {
        logger.debug("TTS: No text to process");
        refs.isProcessing = false;
        setStore(messageId, { isLoading: false });
        return;
      }

      const chunks = chunkTextForTTS(text);
      refs.chunks = chunks;

      logger.debug("TTS: Text chunked", {
        numChunks: chunks.length,
        chunkLengths: chunks.map((c) => c.length),
        firstChunkPreview: chunks[0]?.slice(0, 50),
      });

      setStore(messageId, { totalChunks: chunks.length, currentChunk: 0 });
      refs.audioQueue = Array.from({ length: chunks.length }, () => null);
      refs.currentPlayingIndex = 0;
      refs.currentFetchingIndex = 1;

      const firstAudio = await fetchChunkAudio(0, chunks[0]);

      if (getTtsRefs(messageId) !== refs) {
        return;
      }
      if (!firstAudio) {
        refs.isProcessing = false;
        setStore(messageId, { isLoading: false });
        return;
      }

      refs.audioQueue[0] = firstAudio;
      setStore(messageId, { isLoading: false });
      playNextChunk();
    } catch (err) {
      const refs2 = getTtsRefs(messageId);
      if (refs2.abortController?.signal.aborted) {
        logger.debug("TTS: Request was cancelled by user");
        return;
      }

      const errorMsg =
        err instanceof Error ? err.message : t("hooks.tts.failed-to-generate");
      logger.error("TTS: Exception during processing", parseError(err));
      setStore(messageId, { error: errorMsg, isLoading: false });
      onError?.(errorMsg);
      refs2.isProcessing = false;
    }
  }, [
    text,
    logger,
    messageId,
    t,
    onError,
    fetchChunkAudio,
    playNextChunk,
    setStore,
  ]);

  return {
    isLoading,
    isPlaying,
    playAudio,
    stopAudio,
    cancelLoading,
    error,
    currentChunk,
    totalChunks,
  };
}
