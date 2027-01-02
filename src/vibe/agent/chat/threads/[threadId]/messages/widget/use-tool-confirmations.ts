/**
 * The decisions on the tool calls of one turn that wait for the person. Every
 * view of the chat that draws a card takes its Confirm and Deny from here.
 */

"use client";

import type {
  ApprovedRequest,
  ToolDecision,
} from "next-vibe/execute-tool/tool-confirmation";
import { useCallback, useMemo, useRef, useState } from "react";

import type {
  SendMessageParams,
  SendMessageResult,
} from "../../../../../ai-stream/stream/hooks/send-message";
import type { ChatMessage } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import { useReadsByShareLink } from "../../../../hooks/context";

/** The result says whether the cards have to open again. */
export type ConfirmationSender = (
  params: SendMessageParams,
) => Promise<SendMessageResult>;

interface ToolCardDecision {
  decision?: ToolDecision;
  onConfirm?: (approved: ApprovedRequest | undefined) => void;
  onCancel?: () => void;
}

interface ToolConfirmations {
  waitingCount: number;
  decisions: ReadonlyMap<string, ToolDecision>;
  /** What the card of this message gets. Empty when nothing waits. */
  cardOf: (messageId: string) => ToolCardDecision;
}

export function useToolConfirmations({
  messages,
  threadId,
  sendMessage,
}: {
  /** All messages of the turn. */
  messages: ChatMessage[];
  threadId: string;
  /** Null where nobody can answer: the choice only shows on the card. */
  sendMessage: ConfirmationSender | null;
}): ToolConfirmations {
  const waiting = useMemo(
    () =>
      messages.filter(
        (message) =>
          message.role === ChatMessageRole.TOOL &&
          message.metadata?.toolCall?.waitingForConfirmation,
      ),
    [messages],
  );
  const [decisions, setDecisions] = useState<ReadonlyMap<string, ToolDecision>>(
    new Map(),
  );
  const isSending = useRef(false);
  const onlyReads = useReadsByShareLink(threadId);

  // Calls of one turn can arrive one after another while it streams.
  if (waiting.some(({ id }) => !decisions.has(id))) {
    setDecisions(
      new Map([
        ...waiting.map(({ id }) => [id, { type: "pending" }] as const),
        ...decisions,
      ]),
    );
  }

  const decide = useCallback(
    (messageId: string, decision: ToolDecision): void => {
      const next = new Map(decisions).set(messageId, decision);
      setDecisions(next);
      if (!sendMessage || isSending.current) {
        return;
      }
      const toolConfirmations = waiting.flatMap(({ id }) => {
        const choice = next.get(id);
        return !choice || choice.type === "pending"
          ? []
          : [
              {
                messageId: id,
                confirmed: choice.type === "confirmed",
                updatedArgs:
                  choice.type === "confirmed" ? choice.updatedArgs : undefined,
              },
            ];
      });
      if (
        toolConfirmations.length === 0 ||
        toolConfirmations.length !== waiting.length
      ) {
        return;
      }

      isSending.current = true;
      void sendMessage({
        content: "",
        attachments: [],
        threadId,
        // All decisions share the assistant parent that issued their calls.
        parentId: waiting[0]?.parentId ?? undefined,
        toolConfirmations,
      }).then((result) => {
        isSending.current = false;
        if (!result.success) {
          setDecisions(
            (current) =>
              new Map([
                ...current,
                ...waiting.map(({ id }) => [id, { type: "pending" }] as const),
              ]),
          );
        }
        return undefined;
      });
    },
    [decisions, waiting, sendMessage, threadId],
  );

  const cardOf = useCallback(
    (messageId: string): ToolCardDecision =>
      waiting.length === 0 || onlyReads
        ? {}
        : {
            decision: decisions.get(messageId),
            onConfirm: (updatedArgs) =>
              decide(messageId, { type: "confirmed", updatedArgs }),
            onCancel: () => decide(messageId, { type: "declined" }),
          },
    [waiting, onlyReads, decisions, decide],
  );

  return { waitingCount: waiting.length, decisions, cardOf };
}
