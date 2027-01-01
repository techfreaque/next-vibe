import { afterEach, beforeEach, expect, it, mock } from "bun:test";

import type { StoredItem } from "next-vibe/ui/lib/storage";
import type { EndpointLogger } from "../../../logger/types";
import type { ChatMessage } from "../db";
import { ChatMessageRole } from "../enum";

const stored = new Map<string, string>();
void mock.module("next-vibe/ui/lib/storage", () => ({
  largeStorage: {
    async readItem(key: string): Promise<StoredItem> {
      return { readable: true, value: stored.get(key) ?? null };
    },
    async getItem(key: string): Promise<string | null> {
      return stored.get(key) ?? null;
    },
    async setItem(key: string, value: string): Promise<void> {
      stored.set(key, value);
    },
    async removeItem(key: string): Promise<void> {
      stored.delete(key);
    },
  },
}));

const logger: EndpointLogger = {
  error: () => undefined,
  warn: () => undefined,
  info: () => undefined,
  debug: () => undefined,
  vibe: () => undefined,
  isDebugEnabled: false,
};

const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
beforeEach(() => {
  stored.clear();
  Object.defineProperty(globalThis, "window", {
    value: {},
    configurable: true,
  });
});
afterEach(() => {
  if (windowDescriptor) {
    Object.defineProperty(globalThis, "window", windowDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }
});

function message(id: string, parentId: string | null = null): ChatMessage {
  return {
    id,
    threadId: "thread",
    role: ChatMessageRole.USER,
    parentId,
    sequenceId: null,
    content: id,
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
    createdAt: new Date(0),
    updatedAt: new Date(0),
  };
}

it("recovers a completed incognito video without keeping other interrupted calls", async () => {
  const { getMessagesForThread, saveMessage } = await import("./storage");
  await saveMessage(message("parent"), logger);
  for (const [id, toolName] of [
    ["video", "generate_video"],
    ["unrelated", "fetch-url"],
  ] as const) {
    await saveMessage(
      {
        ...message(id, "parent"),
        role: ChatMessageRole.TOOL,
        metadata: {
          toolCall: {
            toolCallId: id,
            toolName: "execute-tool",
            args: { toolName, input: { prompt: "local fixture" } },
            status: "pending",
          },
        },
      },
      logger,
    );
  }
  const restored = await getMessagesForThread("thread", logger, async (ids) => {
    expect(ids).toEqual(["video"]);
    return [{ messageId: "video", videoUrl: "/fixture.mp4" }];
  });
  expect(restored.map((row) => row.id)).toEqual(["parent", "video"]);
  expect(restored[1]?.metadata?.toolCall).toMatchObject({
    status: "completed",
    result: { videoUrl: "/fixture.mp4" },
  });
  expect(await getMessagesForThread("thread", logger)).toEqual(restored);
});
