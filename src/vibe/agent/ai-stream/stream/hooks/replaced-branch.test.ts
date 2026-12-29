import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  addErrorMessageToChat,
  getCachedMessages,
  upsertMessage,
} from "../../../chat/threads/[threadId]/messages/hooks/update-messages";
import { rememberReplacedBranch } from "./replaced-branch";

const logger = createEndpointLogger(false, defaultLocale);
const rootFolderId = DefaultFolderId.PRIVATE;

/** Question and answer; then an edit of the question goes out. */
function editOf(leafShown: "answer" | "gone" | null): {
  threadId: string;
  ids: { question: string; answer: string; edit: string };
  shown: { leaf: string | null };
  back: () => void;
  fail: () => string;
} {
  const threadId = crypto.randomUUID();
  const ids = {
    question: crypto.randomUUID(),
    answer: crypto.randomUUID(),
    edit: crypto.randomUUID(),
  };
  let minute = 0;
  const add = (
    id: string,
    role: ChatMessage["role"],
    parentId: string | null,
    metadata: ChatMessage["metadata"] = {},
  ): void => {
    const at = new Date(Date.UTC(2026, 11, 28, 6, minute++));
    upsertMessage(threadId, rootFolderId, logger, {
      id,
      threadId,
      role,
      content: "text",
      parentId,
      sequenceId: null,
      authorId: null,
      authorName: null,
      isAI: role !== ChatMessageRole.USER,
      model: null,
      skill: null,
      errorType: null,
      errorMessage: null,
      errorCode: null,
      metadata,
      upvotes: 0,
      downvotes: 0,
      createdAt: at,
      updatedAt: at,
    });
  };
  add(ids.question, ChatMessageRole.USER, null);
  add(ids.answer, ChatMessageRole.ASSISTANT, ids.question);
  const shown = {
    leaf: leafShown === "gone" ? crypto.randomUUID() : leafShown && ids.answer,
  };
  const back = rememberReplacedBranch({
    threadId,
    rootFolderId,
    logger,
    shown: {
      getLeafMessageId: () => shown.leaf,
      setLeafMessageId: (id) => {
        shown.leaf = id;
      },
    },
  });
  add(ids.edit, ChatMessageRole.USER, null);
  shown.leaf = ids.edit;
  add(crypto.randomUUID(), ChatMessageRole.ASSISTANT, ids.edit, {
    isOptimistic: true,
  });
  return {
    threadId,
    ids,
    shown,
    back: () => back({ id: ids.edit, parentId: null }),
    fail: () =>
      addErrorMessageToChat(
        threadId,
        rootFolderId,
        "The connection is gone",
        "HTTP_ERROR",
        null,
        null,
        logger,
      ),
  };
}

it("goes back to the conversation with the error below it when an edit was not delivered", () => {
  for (const leafShown of ["answer", "gone", null] as const) {
    const { threadId, ids, shown, back, fail } = editOf(leafShown);
    const card = fail();
    back();
    const messages = getCachedMessages(threadId, rootFolderId, logger);
    expect(messages.map(({ id }) => id).toSorted()).toEqual(
      [ids.question, ids.answer, card].toSorted(),
    );
    expect(messages.find(({ id }) => id === card)?.parentId).toBe(ids.answer);
    expect(shown.leaf).toBe(card);
  }
});

it("stays where the person went meanwhile, and at an edit that is still there", () => {
  const left = editOf("answer");
  left.fail();
  left.shown.leaf = left.ids.question;
  left.back();
  expect(left.shown.leaf).toBe(left.ids.question);

  const kept = editOf("answer");
  kept.back();
  expect(kept.shown.leaf).toBe(kept.ids.edit);
});
