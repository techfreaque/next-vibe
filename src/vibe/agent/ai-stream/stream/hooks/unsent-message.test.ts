import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";
import { largeStorage, storage } from "next-vibe/ui/lib/storage";

import { DefaultFolderId } from "../../../../core/execution-context";
import { useChatInputStore } from "./input-store";
import {
  forgetUnsentMessage,
  identityForSend,
  keepUnsentMessage,
  restoreUnsentMessages,
} from "./unsent-message";

const logger = createEndpointLogger(false, "en-GLOBAL");
const saved = new Map<string, string>();
let test = 0;
let draftKey = "";

beforeEach(() => {
  saved.clear();
  draftKey = `chat-draft:unsent-test-${test++}`;
  for (const store of [storage, largeStorage]) {
    spyOn(store, "getItem").mockImplementation(
      async (key) => saved.get(key) ?? null,
    );
    spyOn(store, "setItem").mockImplementation(async (key, value) => {
      saved.set(key, value);
    });
    spyOn(store, "removeItem").mockImplementation(async (key) => {
      saved.delete(key);
    });
  }
  useChatInputStore.getState().openDraft(draftKey, logger);
});
afterEach(() => {
  mock.restore();
});

const settle = (): Promise<void> => Bun.sleep(5);

/** What the browser keeps when the page is closed during a send. */
async function closedWhileSending(
  input: string,
  isNewThread = true,
): Promise<{ messageId: string; threadId: string }> {
  const { messageId, newThreadId } = identityForSend(
    draftKey,
    input,
    isNewThread,
  );
  const threadId = newThreadId ?? "stored-thread";
  keepUnsentMessage(
    draftKey,
    {
      messageId,
      threadId,
      isNewThread,
      rootFolderId: DefaultFolderId.PRIVATE,
      input,
    },
    [],
    logger,
  );
  await settle();
  const kept = new Map(saved);
  // Ends this page's claim on the message, as closing the page does.
  await forgetUnsentMessage(draftKey, messageId, logger);
  for (const [key, value] of kept) {
    saved.set(key, value);
  }
  return { messageId, threadId };
}

describe("a message the page was closed on", () => {
  it("comes back into the composer and keeps its ids when sent unchanged", async () => {
    const lost = await closedWhileSending("hello there");
    await restoreUnsentMessages(draftKey, logger, async () => false);
    expect(useChatInputStore.getState().input).toBe("hello there");
    expect(identityForSend(draftKey, "hello there", true)).toEqual({
      messageId: lost.messageId,
      newThreadId: lost.threadId,
    });
    // Only once: the next message of the same text is a new one.
    expect(identityForSend(draftKey, "hello there", true).messageId).not.toBe(
      lost.messageId,
    );
  });

  it("gets new ids once its text was changed", async () => {
    const lost = await closedWhileSending("hello there");
    await restoreUnsentMessages(draftKey, logger, async () => false);
    expect(identityForSend(draftKey, "hello you", true).messageId).not.toBe(
      lost.messageId,
    );
  });

  it("stays away when the server has it", async () => {
    await closedWhileSending("hello there");
    await restoreUnsentMessages(draftKey, logger, async () => true);
    expect(useChatInputStore.getState().input).toBe("");
  });

  it("goes in front of a text saved for later, never over it", async () => {
    await closedWhileSending("first");
    saved.set(draftKey, "second");
    await restoreUnsentMessages(draftKey, logger, async () => false);
    expect(useChatInputStore.getState().input).toBe("first\n\nsecond");
  });

  it("is left alone while this page still sends it", async () => {
    keepUnsentMessage(
      draftKey,
      {
        messageId: "on-its-way",
        threadId: "t",
        isNewThread: false,
        rootFolderId: DefaultFolderId.PRIVATE,
        input: "on its way",
      },
      [],
      logger,
    );
    await settle();
    const asked = mock(async () => false);
    await restoreUnsentMessages(draftKey, logger, asked);
    expect(asked).not.toHaveBeenCalled();
    expect(useChatInputStore.getState().input).toBe("");
    await forgetUnsentMessage(draftKey, "on-its-way", logger);
    expect(saved.size).toBe(0);
  });

  it("never writes an incognito message to the browser's storage", async () => {
    keepUnsentMessage(
      draftKey,
      {
        messageId: "m",
        threadId: "t",
        isNewThread: true,
        rootFolderId: DefaultFolderId.INCOGNITO,
        input: "private",
      },
      [],
      logger,
    );
    await settle();
    expect(saved.size).toBe(0);
  });
});
