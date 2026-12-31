/**
 * AI Stream Lifecycle Store
 *
 * Minimal client-side state for the cancel UX.
 * The framework's cache (streamingState on messagesDefinition.GET) is
 * the single source of truth for whether a thread is streaming.
 *
 * This store only tracks **aborting** - the optimistic window between
 * "user clicked cancel" and "server confirmed via stream-finished WS event".
 * No framework equivalent exists for this transient client-side state.
 */

import type { AllowanceRefusal } from "next-vibe/core/route/response.schema";
import { create } from "zustand";

import type { CreditPolicyReason } from "@/credits/anti-farming/reason";

import type { ChatMessage, MessageMetadata } from "../../../chat/db";
import type { ChatModelId } from "../../models-definitions";

/** A message on its way: the server has not answered its request yet. */
export interface UnconfirmedSend {
  /** Null for a send without a message of its own (card decisions). */
  messageId: string | null;
  /** Its rows in the thread, which a fresh read of the server lacks. */
  rows: readonly ChatMessage[];
  /** The line is dead or a copy was lost: the thread says so. */
  notArrived: boolean;
  /** Sends it again; there once the wait is long and nobody can say why. */
  sendAgain: (() => void) | null;
  /** An answer of this thread finished meanwhile. */
  sawFinish: boolean;
}

type SentRow = Pick<ChatMessage, "id" | "sequenceId"> & {
  metadata?: Pick<MessageMetadata, "isQueued"> | null;
};

/**
 * Whether this user message is the server's copy: a started one carries a
 * sequence id, a queued one has none yet and says whether it waits.
 */
export function isServerCopy({ sequenceId, metadata }: SentRow): boolean {
  return !!sequenceId || typeof metadata?.isQueued === "boolean";
}

/** Whether the server is still without this message. */
export function isUnconfirmed(
  send: UnconfirmedSend | undefined,
  messages: readonly SentRow[],
): boolean {
  return (
    !!send?.messageId &&
    !messages.some((row) => row.id === send.messageId && isServerCopy(row))
  );
}

/**
 * AI Stream Lifecycle State - aborting + active incognito streams
 */
interface AIStreamState {
  /** Cancel requests awaiting stream-finished, keyed by thread ID. The value
   * records whether the incognito keeper needs to retain its subscription. */
  abortingThreads: Map<string, boolean>;

  /**
   * Thread IDs where the POST was fired but the first WS event hasn't arrived.
   * Drives the stop button visibility so it appears instantly on send.
   */
  pendingThreads: Set<string>;

  /** By thread: the send whose request the server has not answered yet. */
  unconfirmedSends: Map<string, UnconfirmedSend>;

  /** Threads whose running answer stands still until the person chooses. */
  choiceThreads: Set<string>;
  setWaitsForChoice: (threadId: string, value: boolean) => void;

  /**
   * Incognito thread IDs with a stream currently running on the server.
   * Incognito threads exist ONLY in localStorage — the WS events are the
   * single carrier of the streamed content. The IncognitoStreamKeeper keeps a
   * headless subscription alive for these ids so navigating to a different
   * thread/folder mid-stream doesn't lose the response.
   */
  incognitoStreams: Set<string>;

  /**
   * The last send was refused for lack of credits (402). The composer swaps
   * in a sign-up / top-up card until dismissed or the next send succeeds.
   */
  creditRefusal: boolean | CreditPolicyReason;
  creditRefusalMessage?: string;
  /** Set when a daily allowance (not the wallet) refused the send. */
  creditRefusalAllowance?: AllowanceRefusal;
  /** The model the refused message was for. */
  creditRefusalModel?: ChatModelId;
  setCreditRefusal: (
    value: boolean | CreditPolicyReason,
    message?: string,
    allowance?: AllowanceRefusal,
    model?: ChatModelId,
  ) => void;

  isAborting: (threadId: string) => boolean;
  setAborting: (threadId: string, value: boolean) => void;
  /** Clear aborting state for a thread (called by stream-finished event) */
  clearThread: (threadId: string) => void;
  isPending: (threadId: string) => boolean;
  setPending: (threadId: string, value: boolean) => void;
  beginSend: (
    threadId: string,
    messageId: string | null,
    rows: readonly ChatMessage[],
  ) => void;
  updateSend: (
    threadId: string,
    messageId: string | null,
    change: Partial<
      Pick<UnconfirmedSend, "notArrived" | "sawFinish" | "sendAgain">
    >,
  ) => void;
  /** Ends this send and returns what was known about it. */
  endSend: (
    threadId: string,
    messageId: string | null,
  ) => UnconfirmedSend | null;
  addIncognitoStream: (threadId: string) => void;
  removeIncognitoStream: (threadId: string) => void;
  reset: () => void;
}

/**
 * AI Stream Lifecycle Store
 */
export const useAIStreamStore = create<AIStreamState>((set, get) => ({
  abortingThreads: new Map<string, boolean>(),
  pendingThreads: new Set<string>(),
  unconfirmedSends: new Map<string, UnconfirmedSend>(),
  choiceThreads: new Set<string>(),
  setWaitsForChoice: (threadId, value): void =>
    set((state) => {
      const next = new Set(state.choiceThreads);
      if (value) {
        next.add(threadId);
      } else {
        next.delete(threadId);
      }
      return { choiceThreads: next };
    }),
  incognitoStreams: new Set<string>(),
  creditRefusal: false,
  setCreditRefusal: (value, message, allowance, model): void =>
    set({
      creditRefusal: value,
      creditRefusalMessage: value ? message : undefined,
      creditRefusalAllowance: value ? allowance : undefined,
      creditRefusalModel: value ? model : undefined,
    }),

  isAborting: (threadId: string): boolean =>
    get().abortingThreads.has(threadId),

  setAborting: (threadId: string, value: boolean): void =>
    set((state) => {
      const next = new Map(state.abortingThreads);
      if (value) {
        const keepIncognito =
          next.get(threadId) === true || state.incognitoStreams.has(threadId);
        next.set(threadId, keepIncognito);
      } else {
        next.delete(threadId);
      }
      return { abortingThreads: next };
    }),

  clearThread: (threadId: string): void =>
    set((state) => {
      const aborting = new Map(state.abortingThreads);
      aborting.delete(threadId);
      const pending = new Set(state.pendingThreads);
      pending.delete(threadId);
      return { abortingThreads: aborting, pendingThreads: pending };
    }),

  isPending: (threadId: string): boolean => get().pendingThreads.has(threadId),

  setPending: (threadId: string, value: boolean): void =>
    set((state) => {
      const next = new Set(state.pendingThreads);
      if (value) {
        next.add(threadId);
        // Starting a new turn on this thread supersedes any earlier cancel
        // still awaiting stream-finished (prod b0ikmdLhT2bIYYSV: incognito
        // cancel followed by a new turn kept aborting set until the 15 s
        // safety timeout fired mid-turn).
        if (state.abortingThreads.has(threadId)) {
          const aborting = new Map(state.abortingThreads);
          aborting.delete(threadId);
          return { pendingThreads: next, abortingThreads: aborting };
        }
      } else {
        next.delete(threadId);
      }
      return { pendingThreads: next };
    }),

  beginSend: (threadId, messageId, rows): void =>
    set((state) => ({
      unconfirmedSends: new Map(state.unconfirmedSends).set(threadId, {
        messageId,
        rows,
        notArrived: false,
        sendAgain: null,
        sawFinish: false,
      }),
    })),

  updateSend: (threadId, messageId, change): void =>
    set((state) => {
      const send = state.unconfirmedSends.get(threadId);
      return send?.messageId === messageId
        ? {
            unconfirmedSends: new Map(state.unconfirmedSends).set(threadId, {
              ...send,
              ...change,
            }),
          }
        : state;
    }),

  endSend: (threadId, messageId): UnconfirmedSend | null => {
    const send = get().unconfirmedSends.get(threadId);
    if (send?.messageId !== messageId) {
      return null;
    }
    set((state) => {
      const rest = new Map(state.unconfirmedSends);
      rest.delete(threadId);
      return { unconfirmedSends: rest };
    });
    return send;
  },

  addIncognitoStream: (threadId: string): void =>
    set((state) => {
      const clearAborting = state.abortingThreads.has(threadId);
      if (state.incognitoStreams.has(threadId) && !clearAborting) {
        return state;
      }
      const next = new Set(state.incognitoStreams);
      next.add(threadId);
      if (clearAborting) {
        const aborting = new Map(state.abortingThreads);
        aborting.delete(threadId);
        return { incognitoStreams: next, abortingThreads: aborting };
      }
      return { incognitoStreams: next };
    }),

  removeIncognitoStream: (threadId: string): void =>
    set((state) => {
      if (!state.incognitoStreams.has(threadId)) {
        return state;
      }
      const next = new Set(state.incognitoStreams);
      next.delete(threadId);
      return { incognitoStreams: next };
    }),

  reset: (): void =>
    set({
      abortingThreads: new Map<string, boolean>(),
      pendingThreads: new Set<string>(),
      unconfirmedSends: new Map<string, UnconfirmedSend>(),
      choiceThreads: new Set<string>(),
      incognitoStreams: new Set<string>(),
      creditRefusal: false,
      creditRefusalMessage: undefined,
      creditRefusalAllowance: undefined,
      creditRefusalModel: undefined,
    }),
}));
