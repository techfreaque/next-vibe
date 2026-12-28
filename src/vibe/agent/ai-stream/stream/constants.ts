export const AI_STREAM_ALIAS = "ai-stream" as const;

/** How long the server can recognize a replay of an admitted incognito send. */
export const INCOGNITO_SEND_CLAIM_TTL_MS = 10 * 60 * 1000;

/**
 * Operations that store a new user message under the client's userMessageId:
 * a send, a regenerated reply (retry) and an edited message (edit). The id is
 * unique per attempt, so a copy of one whose answer the browser lost is
 * recognised and accepted without a second run.
 */
const USER_MESSAGE_OPERATIONS: ReadonlySet<string> = new Set([
  "send",
  "retry",
  "edit",
]);

export function storesUserMessage(
  operation: string | null | undefined,
): boolean {
  return operation !== null && operation !== undefined
    ? USER_MESSAGE_OPERATIONS.has(operation)
    : false;
}

/** A message that is stored once per id: a new, regenerated or edited one. */
export function hasMessageSendKey(data: {
  operation: string;
  threadId?: string | null;
  userMessageId?: string | null;
  toolConfirmations?: readonly { messageId: string }[] | null;
}): boolean {
  return (
    storesUserMessage(data.operation) &&
    !!data.threadId &&
    !!data.userMessageId &&
    !data.toolConfirmations?.length
  );
}

/** Answer as AI has a client action ID, but creates no user message. */
export function hasAnswerAsAiSendKey(data: {
  operation: string;
  threadId?: string | null;
  userMessageId?: string | null;
}): data is typeof data & { threadId: string; userMessageId: string } {
  return (
    data.operation === "answer-as-ai" && !!data.threadId && !!data.userMessageId
  );
}
