/** What a completed turn ended with, shared by its charge, log and notices. */

import type { GenerateTextEndEvent, streamText as aiStreamText } from "ai";
import type { LoggerMetadata } from "next-vibe/logger/types";

import type { providerErrorTranslationKey } from "../errors/provider-error-key";

type StreamResult = ReturnType<typeof aiStreamText>;

/** The callback's result when the SDK called it, else the stream's getters. */
export interface CompletedStream {
  streamResult: StreamResult;
  completion: GenerateTextEndEvent | undefined;
}

export interface CompletedTurn {
  finishReason: Awaited<StreamResult["finishReason"]>;
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    cachedInputTokens: number;
    cacheWriteTokens: number;
  };
  reasoningTokens: number;
  providerMeta: Awaited<StreamResult["providerMetadata"]>;
  providerFailed: boolean;
  providerKey: ReturnType<typeof providerErrorTranslationKey>;
  refused: boolean;
  /** The answer was complete before the provider failed. */
  preserveAnswer: boolean;
  providerStepEvidence: LoggerMetadata;
  terminalRequestId: string | null | undefined;
  streamWarnings: Awaited<StreamResult["warnings"]>;
  isEmptyAnswer: boolean;
  /** The step after the last tool results came back empty. */
  finalAnswerMissing: boolean;
}
