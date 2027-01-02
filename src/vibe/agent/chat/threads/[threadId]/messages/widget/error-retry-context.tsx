"use client";

import { createContext, useContext } from "react";

import type { ChatMessage } from "../../../../db";

/**
 * Retry hook-up for error bubbles. Error bubbles render deep inside three
 * view modes (linear, threaded, grouped); the messages widget provides its
 * existing retry operation here instead of threading it through every view.
 *
 * `retryMessage` takes the user message to retry. An answer that never started
 * can use the saved message directly. Read-only renders hide the retry actions.
 *
 * `threadMessages` are the rows the page renders from. A bubble must not look
 * them up in the module's query cache: a server render never fills it, so the
 * page would start without the buttons the browser adds (React #418).
 */
export type ErrorRetryFn = (
  userMessageId: string,
  attachments: File[] | undefined,
  reuseSavedMessage?: boolean,
) => Promise<void>;

/**
 * Continue hook-up for error bubbles: a turn that broke off after writing
 * part of its answer (time limit, malformed tool call, server restart) is
 * picked up by a short "continue" user message under the error row, the
 * same thing users typed by hand. Retry would regenerate the whole answer
 * and hit the same wall.
 */
export type ErrorContinueFn = (
  errorMessageId: string,
  endedAfterTools?: boolean,
) => Promise<void>;

export interface ErrorActions {
  /** Null where the viewer only reads the chat. */
  retryMessage: ErrorRetryFn | null;
  continueAfterError: ErrorContinueFn | null;
  threadMessages: readonly ChatMessage[];
}

export const ErrorRetryContext = createContext<ErrorActions | null>(null);

export function useErrorRetry(): ErrorRetryFn | null {
  return useContext(ErrorRetryContext)?.retryMessage ?? null;
}

export function useErrorContinue(): ErrorContinueFn | null {
  return useContext(ErrorRetryContext)?.continueAfterError ?? null;
}

const NO_MESSAGES: readonly ChatMessage[] = [];

export function useErrorThreadMessages(): readonly ChatMessage[] {
  return useContext(ErrorRetryContext)?.threadMessages ?? NO_MESSAGES;
}
