import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  getCachedMessages,
  upsertMessage,
} from "../../../chat/threads/[threadId]/messages/hooks/update-messages";
import { DEFAULT_CHAT_MODEL_ID } from "../../constants";
import {
  sendGivenBackAgain,
  watchGivenBack,
  whenGivenBackArrives,
} from "./given-back";
import { createAndSendUserMessage } from "./shared";

const logger: EndpointLogger = {
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
  vibe: () => undefined,
  isDebugEnabled: false,
};
const rootFolderId = DefaultFolderId.PRIVATE;
const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

function add(threadId: string, id: string, isStored: boolean): void {
  const message: ChatMessage = {
    id,
    threadId,
    role: ChatMessageRole.USER,
    content: "text",
    parentId: null,
    sequenceId: isStored ? crypto.randomUUID() : null,
    authorId: null,
    authorName: null,
    isAI: false,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {},
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  upsertMessage(threadId, rootFolderId, logger, message);
}

function givenBack(): { threadId: string; id: string; done: string[] } {
  const threadId = crypto.randomUUID();
  const id = crypto.randomUUID();
  const done: string[] = [];
  watchGivenBack(
    { operation: "send", rootFolderId, threadId, userMessageId: id },
    logger,
    () => done.push("error card"),
  );
  whenGivenBackArrives(id, () => done.push("composer"));
  return { threadId, id, done };
}

it("takes back what the page showed once the server has the message", async () => {
  const { threadId, id, done } = givenBack();
  add(threadId, crypto.randomUUID(), true);
  add(threadId, id, false);
  await tick();
  expect(done).toEqual([]);

  add(threadId, id, true);
  add(threadId, id, true);
  await tick();
  expect(done).toEqual(["error card", "composer"]);
  expect(sendGivenBackAgain(id)).toBe(false);
});

it("ends with the next send of the same message", async () => {
  const { threadId, id, done } = givenBack();
  expect(sendGivenBackAgain(id)).toBe(true);
  expect(done).toEqual(["error card"]);
  add(threadId, id, true);
  await tick();
  expect(done).toEqual(["error card"]);
});

it("does not send a message the server already has, but shows it", async () => {
  const threadId = crypto.randomUUID();
  const id = crypto.randomUUID();
  add(threadId, id, true);
  const stored = getCachedMessages(threadId, rootFolderId, logger);
  let posts = 0;
  let shown: string | null = null;
  const sent = await createAndSendUserMessage(
    {
      content: "text",
      parentMessageId: null,
      threadId,
      operation: "send",
      userMessageId: id,
    },
    {
      logger,
      startStream: () => {
        posts += 1;
        return Promise.resolve(true);
      },
      currentRootFolderId: rootFolderId,
      currentSubFolderId: null,
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
      settings: {
        selectedModel: DEFAULT_CHAT_MODEL_ID,
        selectedSkill: "default",
        ttsAutoplay: false,
      },
      favoriteConfig: null,
      locale: "en-US",
      setLeafMessageId: (leaf) => {
        shown = leaf;
      },
    },
  );
  expect(sent).toBe(true);
  expect(posts).toBe(0);
  expect(shown === id).toBe(true);
  expect(getCachedMessages(threadId, rootFolderId, logger)).toEqual(stored);
});
