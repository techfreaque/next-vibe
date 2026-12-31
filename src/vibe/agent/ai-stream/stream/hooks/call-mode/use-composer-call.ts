/**
 * Runs the live call in the chat composer: which chat the call belongs to,
 * how a recording is sent there and what happens when the user moves on.
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import type { DefaultFolderId } from "../../../../../core/execution-context";
import { NEW_MESSAGE_ID } from "../../../../chat/enum";
import type { SendMessageResult } from "../send-message";
import { getDraftKey } from "../use-input-autosave";
import {
  type CallHost,
  callPhase,
  type CallSendResult,
  type CallSession,
  type CallState,
  liveCall,
  toCallSession,
} from "./call-session";
import {
  cancelCallAndWaitForIdle,
  type CancelStream,
  pendingCallCancel,
} from "./cancel";
import { isInterruptedCallSpeech } from "./captions";
import type { CallListenMode } from "./mic-engine";

/** The chat a call belongs to. Its first turn turns "new" into a real chat. */
interface CallChat {
  draftKey: string;
  /**
   * The first turn opens a chat, and a refusal takes it away again. The page
   * may show either end of that move for a moment, in any order.
   */
  otherKey: string | null;
  threadId: string | null;
  rootFolderId: DefaultFolderId;
  subFolderId: string | null;
  submission: Promise<CallSendResult> | null;
  cancellation: Promise<boolean> | null;
}

/** Beside the live call, because it outlives a reloaded composer too. */
let callChat: CallChat | null = null;

export interface CallSummary {
  draftKey: string;
  durationMs: number;
}

interface ComposerCallOptions {
  locale: CountryLanguage;
  logger: EndpointLogger;
  draftKey: string;
  activeThreadId: string | null;
  rootFolderId: DefaultFolderId;
  subFolderId: string | null;
  /** The chat shows a credit card in place of the composer. */
  creditRefused: boolean;
  /** A reply is being written, or the send is still running. */
  isGenerating: boolean;
  /** Any voice plays: the reply, or a message read aloud. */
  isSpeaking: boolean;
  submitWithAudio: (
    file: File,
    onAdoptThread: (threadId: string) => boolean,
  ) => Promise<SendMessageResult | null>;
  cancelStream: CancelStream;
}

export interface ComposerCall {
  session: CallSession;
  /** The call screen replaces the composer. */
  visible: boolean;
  summary: CallSummary | null;
  dismissSummary: () => void;
  start: (mode: CallListenMode) => void;
  end: () => void;
}

const SERVER_ERROR = 500;

function toSendResult(result: SendMessageResult | null): CallSendResult {
  if (result?.success) {
    return { outcome: "sent" };
  }
  const failure = result?.failure;
  if (
    !result ||
    failure?.stage === "consent" ||
    failure?.stage === "model-choice" ||
    failure?.inferenceAccess
  ) {
    return { outcome: "handled-in-chat" };
  }
  return failure?.stage === "server-rejection" &&
    (failure.errorCode ?? SERVER_ERROR) < SERVER_ERROR
    ? { outcome: "refused", message: failure.message ?? null }
    : { outcome: "retry" };
}

export function useComposerCall(options: ComposerCallOptions): ComposerCall {
  const {
    activeThreadId,
    creditRefused,
    draftKey,
    isGenerating,
    isSpeaking,
    locale,
    logger,
    rootFolderId,
    subFolderId,
  } = options;
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  }, [options]);

  const state = useSyncExternalStore<CallState>(
    liveCall.subscribe,
    liveCall.getState,
    liveCall.getState,
  );
  const [summary, setSummary] = useState<CallSummary | null>(null);

  const submitAudio = useCallback(
    async (file: File): Promise<CallSendResult> => {
      const chat = callChat;
      if (!chat) {
        return { outcome: "retry" };
      }
      // A cancel that never confirms does not cost the user their words: the
      // server queues a message behind a reply that still runs.
      await (chat.cancellation ?? pendingCallCancel(chat.threadId));
      if (chat !== callChat || isInterruptedCallSpeech(file)) {
        return { outcome: "retry" };
      }
      chat.cancellation = null;
      const { draftKey: returnKey, threadId: returnThread } = chat;
      const submission = latest.current.submitWithAudio(file, (threadId) => {
        if (callChat !== chat) {
          return false;
        }
        chat.otherKey = returnKey;
        chat.threadId = threadId;
        chat.draftKey = getDraftKey(
          threadId,
          chat.rootFolderId,
          chat.subFolderId,
        );
        return true;
      });
      const outcome = submission.then(toSendResult);
      chat.submission = outcome;
      try {
        const result = await submission;
        if (result && !result.success && result.createdThreadId) {
          const provisionalKey = chat.draftKey;
          chat.draftKey = returnKey;
          chat.threadId = returnThread;
          chat.otherKey = provisionalKey;
          // The user may have hung up before the first turn was refused.
          setSummary((shown) =>
            shown?.draftKey === provisionalKey
              ? { ...shown, draftKey: returnKey }
              : shown,
          );
        } else {
          chat.otherKey = null;
        }
        return await outcome;
      } finally {
        if (chat.submission === outcome) {
          chat.submission = null;
        }
      }
    },
    [],
  );

  const stopReply = useCallback((): void => {
    const chat = callChat;
    if (!chat || chat.cancellation) {
      return;
    }
    const cancellation = (async (): Promise<boolean> => {
      // A cancel that overtakes the upload finds nothing to stop, and the
      // old reply would run on.
      if (chat.submission && (await chat.submission).outcome !== "sent") {
        return true;
      }
      return chat.threadId && chat.threadId !== NEW_MESSAGE_ID
        ? cancelCallAndWaitForIdle(chat.threadId, latest.current.cancelStream)
        : true;
    })()
      .catch(() => false)
      .finally(() => {
        if (chat.cancellation === cancellation) {
          chat.cancellation = null;
        }
      });
    chat.cancellation = cancellation;
  }, []);

  useEffect(() => {
    const host: CallHost = {
      locale,
      logger,
      submitAudio,
      stopReply,
      isReadyToSend: () => !callChat?.cancellation,
    };
    return liveCall.attach(host);
  }, [locale, logger, stopReply, submitAudio]);

  useEffect(() => {
    liveCall.setActivity(isGenerating, isSpeaking);
  }, [isGenerating, isSpeaking]);

  const start = useCallback(
    (mode: CallListenMode): void => {
      // "Try again" after an error continues in the same chat.
      if (!callChat || callPhase(liveCall.getState()) === "off") {
        callChat = {
          draftKey,
          otherKey: null,
          threadId: activeThreadId,
          rootFolderId,
          subFolderId,
          submission: null,
          cancellation: null,
        };
      }
      setSummary(null);
      void liveCall.start(mode);
    },
    [activeThreadId, draftKey, rootFolderId, subFolderId],
  );

  const end = useCallback((): void => {
    const { startedAt } = liveCall.getState();
    const chat = callChat;
    liveCall.end();
    callChat = null;
    if (chat && startedAt !== null) {
      setSummary({
        draftKey: chat.draftKey,
        durationMs: Date.now() - startedAt,
      });
    }
  }, []);

  // Another chat was opened, or the chat shows a credit card instead.
  useLayoutEffect(() => {
    const chat = callChat;
    if (
      chat &&
      (creditRefused ||
        (chat.draftKey !== draftKey && chat.otherKey !== draftKey) ||
        chat.rootFolderId !== rootFolderId ||
        chat.subFolderId !== subFolderId)
    ) {
      liveCall.end();
      callChat = null;
    }
  }, [creditRefused, draftKey, rootFolderId, subFolderId]);

  const phase = callPhase(state);
  // The call can hang up by itself, when the chat takes over with a card.
  useEffect(() => {
    if (phase === "off") {
      callChat = null;
    }
  }, [phase]);

  return {
    session: toCallSession(liveCall, state),
    visible: phase !== "off" && !creditRefused,
    summary:
      summary?.draftKey === draftKey && phase === "off" && !creditRefused
        ? summary
        : null,
    dismissSummary: useCallback(() => setSummary(null), []),
    start,
    end,
  };
}
