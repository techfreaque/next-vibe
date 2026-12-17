import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";

import type { ChatMessage } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import { canSendMessageVote } from "./utils";

it("offers incognito voting when the reply is ready to persist", () => {
  const message: ChatMessage = {
    id: "reply",
    threadId: "thread",
    role: ChatMessageRole.ASSISTANT,
    content: "Reply",
    parentId: "prompt",
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: true,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {},
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  };
  const folder = DefaultFolderId.INCOGNITO;
  expect(
    canSendMessageVote({ ...message, metadata: { isOptimistic: true } }, folder),
  ).toBe(false);
  expect(
    canSendMessageVote({ ...message, metadata: { isStreaming: true } }, folder),
  ).toBe(false);
  expect(
    canSendMessageVote({ ...message, metadata: { isLocalOnly: true } }, folder),
  ).toBe(false);
  expect(canSendMessageVote(message, folder)).toBe(true);
});
