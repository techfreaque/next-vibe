import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { largeStorage, storage } from "next-vibe/ui/lib/storage";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { DefaultFolderId } from "../../../../core/execution-context";
import { useChatInputStore } from "./input-store";
import {
  dropArrivedDraft,
  finishWithdrawals,
  identityForSend,
  noteUndeliveredTurn,
  settleReplaced,
  takeUndeliveredTurn,
  withdrawTurn,
} from "./given-back";
import {
  forgetUnsentMessage,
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
  withdrawn.mockClear();
  spyOn(apiClient, "mutate").mockImplementation(
    async (...[, , , requestData]) => {
      withdrawn(requestData);
      return success({ cancelled: true });
    },
  );
  useChatInputStore.getState().openDraft(draftKey, logger);
});
afterEach(() => {
  mock.restore();
});

const caller = {
  user: {
    isPublic: true as const,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  },
  locale: "en-GLOBAL" as const,
  logger,
};
/** What the server was told not to answer. */
const withdrawn = mock();

const settle = (): Promise<void> => Bun.sleep(5);

/** What the browser keeps when the page is closed during a send. */
async function closedWhileSending(
  input: string,
  isNewThread = true,
): Promise<{ messageId: string; threadId: string }> {
  const { messageId, newThreadId } = identityForSend(
    draftKey,
    input,
    [],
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
    await restoreUnsentMessages(draftKey, caller, async () => false);
    expect(useChatInputStore.getState().input).toBe("hello there");
    expect(identityForSend(draftKey, "hello there", [], true)).toEqual({
      messageId: lost.messageId,
      newThreadId: lost.threadId,
    });
    // Only once: the next message of the same text is a new one.
    expect(
      identityForSend(draftKey, "hello there", [], true).messageId,
    ).not.toBe(lost.messageId);
  });

  it("gets new ids once its text was changed", async () => {
    const lost = await closedWhileSending("hello there");
    await restoreUnsentMessages(draftKey, caller, async () => false);
    const changed = identityForSend(draftKey, "hello you", [], true);
    expect(changed.messageId).not.toBe(lost.messageId);
    // The server learns which message must not be answered any more.
    expect(changed).toMatchObject({
      newThreadId: lost.threadId,
      replacesMessageIds: [lost.messageId],
    });
  });

  describe("whose text was changed", () => {
    const send = async (
      text: string,
    ): Promise<ReturnType<typeof identityForSend>> => {
      await settleReplaced(
        draftKey,
        { input: text, files: [] },
        DefaultFolderId.PRIVATE,
        caller,
        5,
      );
      return identityForSend(draftKey, text, [], true);
    };

    it("takes its place if the server took it back", async () => {
      const lost = await closedWhileSending("hello there");
      await restoreUnsentMessages(draftKey, caller, async () => false);
      expect(await send("hello you")).toMatchObject({
        newThreadId: lost.threadId,
        replacesMessageIds: [lost.messageId],
      });
      expect(withdrawn.mock.calls).toEqual([[{ ...lost, withdraw: true }]]);
    });

    it("starts a chat of its own if the first one arrived after all", async () => {
      const lost = await closedWhileSending("hello there");
      await restoreUnsentMessages(draftKey, caller, async () => false);
      spyOn(apiClient, "mutate").mockResolvedValue(
        success({ cancelled: false }),
      );
      const own = await send("hello you");
      expect(own.replacesMessageIds).toBeUndefined();
      expect(own.newThreadId).not.toBe(lost.threadId);
      expect(own.messageId).not.toBe(lost.messageId);
    });

    it("follows it in a chat that was open", async () => {
      const lost = await closedWhileSending("hello there", false);
      await restoreUnsentMessages(draftKey, caller, async () => false);
      spyOn(apiClient, "mutate").mockResolvedValue(
        success({ cancelled: false }),
      );
      const reload = spyOn(apiClient, "refetchEndpoint").mockResolvedValue();
      await send("hello you");
      expect(reload.mock.calls[0]?.[2]).toMatchObject({
        urlPathParams: { threadId: lost.threadId },
      });
    });

    it("does not wait for a dead line, and still names what it replaces", async () => {
      const lost = await closedWhileSending("hello there");
      await restoreUnsentMessages(draftKey, caller, async () => false);
      spyOn(apiClient, "mutate").mockReturnValue(new Promise(() => undefined));
      expect((await send("hello you")).replacesMessageIds).toEqual([
        lost.messageId,
      ]);
    });

    it("is not asked about when nothing was changed", async () => {
      await closedWhileSending("hello there");
      await restoreUnsentMessages(draftKey, caller, async () => false);
      expect(
        settleReplaced(
          draftKey,
          { input: "hello there", files: [] },
          DefaultFolderId.PRIVATE,
          caller,
        ),
      ).toBeNull();
    });
  });

  it("is a changed message once a file was added", async () => {
    const lost = await closedWhileSending("hello there");
    await restoreUnsentMessages(draftKey, caller, async () => false);
    const file = new File(["a"], "a.txt", { type: "text/plain" });
    expect(
      identityForSend(draftKey, "hello there", [file], true),
    ).toMatchObject({ replacesMessageIds: [lost.messageId] });
  });

  it("is taken back when the person empties the composer", async () => {
    const lost = await closedWhileSending("hello there");
    await restoreUnsentMessages(draftKey, caller, async () => false);
    useChatInputStore.getState().setInput("hello");
    expect(withdrawn).not.toHaveBeenCalled();
    useChatInputStore.getState().setInput("");
    useChatInputStore.getState().setInput("hello there");
    useChatInputStore.getState().setInput("");
    expect(withdrawn.mock.calls).toEqual([[{ ...lost, withdraw: true }]]);
    expect(
      identityForSend(draftKey, "hello there", [], true).messageId,
    ).not.toBe(lost.messageId);
  });

  it("is not taken back by sending it", async () => {
    await closedWhileSending("hello there");
    await restoreUnsentMessages(draftKey, caller, async () => false);
    identityForSend(draftKey, "hello there", [], true);
    useChatInputStore.getState().consumeDraft(draftKey, true);
    expect(withdrawn).not.toHaveBeenCalled();
  });

  it("opens its chat when it arrives after all", async () => {
    const lost = await closedWhileSending("hello there");
    let arrived = false;
    const opened = mock();
    await restoreUnsentMessages(
      draftKey,
      caller,
      async () => arrived,
      ({ threadId }) => opened(threadId),
      [5, 5, 5],
    );
    expect(useChatInputStore.getState().input).toBe("hello there");
    arrived = true;
    await Bun.sleep(30);
    expect(useChatInputStore.getState().input).toBe("");
    expect(opened.mock.calls).toEqual([[lost.threadId]]);
    expect(withdrawn).not.toHaveBeenCalled();
  });

  it("leaves a changed text alone when it arrives, as a message of its own", async () => {
    const lost = await closedWhileSending("hello there");
    let arrived = false;
    const opened = mock();
    await restoreUnsentMessages(
      draftKey,
      caller,
      async () => arrived,
      opened,
      [5, 5, 5],
    );
    useChatInputStore.getState().setInput("hello you");
    arrived = true;
    await Bun.sleep(30);
    expect(useChatInputStore.getState().input).toBe("hello you");
    expect(opened).not.toHaveBeenCalled();
    const next = identityForSend(draftKey, "hello you", [], true);
    expect(next.newThreadId).not.toBe(lost.threadId);
    expect(next.replacesMessageIds).toBeUndefined();
  });

  it("is replaced when it went into one text with another", async () => {
    const first = await closedWhileSending("first");
    saved.set(draftKey, "second");
    await restoreUnsentMessages(draftKey, caller, async () => false);
    const sent = identityForSend(draftKey, "first\n\nsecond", [], true);
    expect(sent.messageId).not.toBe(first.messageId);
    expect(sent.replacesMessageIds).toEqual([first.messageId]);
  });

  it("stays away when the server has it", async () => {
    await closedWhileSending("hello there");
    await restoreUnsentMessages(draftKey, caller, async () => true);
    expect(useChatInputStore.getState().input).toBe("");
  });

  it("goes in front of a text saved for later, never over it", async () => {
    await closedWhileSending("first");
    saved.set(draftKey, "second");
    await restoreUnsentMessages(draftKey, caller, async () => false);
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
    await restoreUnsentMessages(draftKey, caller, asked);
    expect(asked).not.toHaveBeenCalled();
    expect(useChatInputStore.getState().input).toBe("");
    await forgetUnsentMessage(draftKey, "on-its-way", logger);
    expect(saved.size).toBe(0);
  });

  // Prod a_YdKZQAtIFQSIjI: reloaded during the first send, the next page was
  // an empty new chat and the one just started was out of sight.
  it.each([
    ["opens the incognito chat it started", true, true, ["t"]],
    ["opens no incognito chat that is gone", true, false, []],
    ["stays in the incognito chat it was written in", false, true, []],
  ])("%s", async (_name, isNewThread, isStored, expected) => {
    const keep = (): void =>
      keepUnsentMessage(
        draftKey,
        {
          messageId: "m",
          threadId: "t",
          isNewThread,
          rootFolderId: DefaultFolderId.INCOGNITO,
          input: "private",
        },
        [new File(["secret"], "a.txt", { type: "text/plain" })],
        logger,
      );
    keep();
    await settle();
    expect([...saved.values()].join()).not.toContain("private");
    expect(saved.size).toBe(1);
    const kept = new Map(saved);
    await forgetUnsentMessage(draftKey, "m", logger);
    for (const [key, value] of kept) {
      saved.set(key, value);
    }
    const opened: string[] = [];
    await restoreUnsentMessages(
      draftKey,
      caller,
      async () => isStored,
      ({ threadId }) => opened.push(threadId),
    );
    expect(opened).toEqual(expected);
    expect(useChatInputStore.getState().input).toBe("");
    expect(saved.size).toBe(0);
  });
});

describe("a message that arrived after its text was given back", () => {
  const file = new File(["a"], "a.txt", { type: "text/plain" });

  it("leaves the composer when nothing in it was changed", () => {
    const composer = useChatInputStore.getState();
    composer.setInput("sent");
    composer.setAttachments([file]);
    dropArrivedDraft(draftKey, "sent", [file]);
    const { input, attachments } = useChatInputStore.getState();
    expect({ input, files: attachments.length }).toEqual({
      input: "",
      files: 0,
    });
  });

  it("never touches a text, files or another chat the person went on with", () => {
    const composer = useChatInputStore.getState();
    composer.setInput("sent and changed");
    dropArrivedDraft(draftKey, "sent", []);
    expect(useChatInputStore.getState().input).toBe("sent and changed");

    composer.setInput("sent");
    composer.setAttachments([file]);
    dropArrivedDraft(draftKey, "sent", []);
    expect(useChatInputStore.getState().input).toBe("sent");
    expect(useChatInputStore.getState().attachments).toHaveLength(1);

    dropArrivedDraft("another chat", "sent", [file]);
    expect(useChatInputStore.getState().input).toBe("sent");
  });
});

describe("an edited message whose connection was lost", () => {
  it("keeps its id unchanged and is replaced by another text", () => {
    noteUndeliveredTurn("t", "p", "text", ["a"]);
    expect(takeUndeliveredTurn("t", "other", "text")).toEqual({
      messageId: undefined,
      replacesMessageIds: [],
    });
    expect(takeUndeliveredTurn("t", "p", "text")).toEqual({
      messageId: "a",
      replacesMessageIds: [],
    });

    noteUndeliveredTurn("t", "p", "text", ["a"]);
    expect(takeUndeliveredTurn("t", "p", "new text")).toEqual({
      messageId: undefined,
      replacesMessageIds: ["a"],
    });
    // Lost once more: the same text keeps its id and still replaces the first.
    noteUndeliveredTurn("t", "p", "new text", ["a", "b"]);
    expect(takeUndeliveredTurn("t", "p", "new text")).toEqual({
      messageId: "b",
      replacesMessageIds: ["a"],
    });
  });

  it("is taken back when the editor is closed", () => {
    noteUndeliveredTurn("t", null, "text", ["a", "b"]);
    withdrawTurn("t", null, caller);
    withdrawTurn("t", null, caller);
    expect(withdrawn.mock.calls).toEqual([
      [{ threadId: "t", messageId: "a", withdraw: true }],
      [{ threadId: "t", messageId: "b", withdraw: true }],
    ]);
  });

  it("is still taken back by the next page when this one got no answer", async () => {
    const line = Promise.withResolvers<undefined>();
    const mutate = spyOn(apiClient, "mutate").mockImplementation(
      async (...[, , , requestData]) => {
        withdrawn(requestData);
        await line.promise;
        return success({ cancelled: true });
      },
    );
    noteUndeliveredTurn("t", null, "text", ["on-a-dead-line"]);
    withdrawTurn("t", null, caller);
    await settle();
    const [[key, kept] = ["", ""]] = saved;
    expect(kept).toContain("on-a-dead-line");
    expect(kept).not.toContain("text");

    // An answer of any kind ends it.
    line.resolve(undefined);
    await settle();
    expect(saved.size).toBe(0);
    mutate.mockClear();
    withdrawn.mockClear();

    // The next page finds what an earlier one wrote.
    saved.set(key, kept.replace("on-a-dead-line", "of-an-earlier-page"));
    const someoneElse = {
      ...caller,
      user: { ...caller.user, leadId: crypto.randomUUID() },
    };
    await finishWithdrawals(someoneElse);
    expect(withdrawn).not.toHaveBeenCalled();
    await finishWithdrawals(caller);
    expect(withdrawn.mock.calls).toEqual([
      [{ threadId: "t", messageId: "of-an-earlier-page", withdraw: true }],
    ]);
    expect(saved.size).toBe(0);
  });
});
