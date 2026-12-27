/**
 * Sends in one thread go out one after another (shared.ts userSendsInFlight).
 *
 * Prod thread f7529782 (2026-12-18 04:05Z): user message B named the
 * optimistic row of an earlier message A as parent while A's POST was still
 * out. The server did not have A yet, logged "createUserMessage: parent not
 * committed" and re-parented B; A landed two minutes later as a queued turn.
 */

import { describe, expect, it } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { DefaultFolderId } from "../../../../core/execution-context";
import {
  getCachedMessages,
  upsertMessage,
} from "../../../chat/threads/[threadId]/messages/hooks/update-messages";
import { DEFAULT_CHAT_MODEL_ID } from "../../constants";
import type { AiStreamPostRequestOutput } from "../definition";
import {
  createAndSendUserMessage,
  type MessageOperationDeps,
} from "./shared";

const logger: EndpointLogger = {
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
  vibe: () => undefined,
  isDebugEnabled: false,
};

interface PendingPost {
  data: AiStreamPostRequestOutput;
  settle: (started: boolean) => void;
}

function harness(): {
  posts: PendingPost[];
  deps: MessageOperationDeps;
} {
  const posts: PendingPost[] = [];
  const deps: MessageOperationDeps = {
    logger,
    startStream: (data) =>
      new Promise<boolean>((resolve) => {
        posts.push({ data, settle: resolve });
      }),
    currentRootFolderId: DefaultFolderId.PRIVATE,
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
  };
  return { posts, deps };
}

const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

describe("user sends in one thread", () => {
  it("holds a second send until the first POST was accepted", async () => {
    const threadId = crypto.randomUUID();
    const committedParent = crypto.randomUUID();
    const { posts, deps } = harness();

    const first = createAndSendUserMessage(
      {
        content: "first",
        parentMessageId: committedParent,
        threadId,
        operation: "send",
      },
      deps,
    );
    await tick();
    expect(posts).toHaveLength(1);
    const firstId = posts[0]?.data.userMessageId ?? null;
    expect(firstId).not.toBeNull();

    // The second message names the first (still optimistic) row as parent.
    const second = createAndSendUserMessage(
      {
        content: "second",
        parentMessageId: firstId,
        threadId,
        operation: "send",
      },
      deps,
    );
    await tick();
    expect(posts).toHaveLength(1);

    posts[0]?.settle(true);
    await tick();
    expect(posts).toHaveLength(2);
    expect(posts[1]?.data.parentMessageId).toBe(firstId);

    posts[1]?.settle(true);
    expect(await first).toBe(true);
    expect(await second).toBe(true);
  });

  it("hangs the second send under the first one's parent when the first failed", async () => {
    const threadId = crypto.randomUUID();
    const committedParent = crypto.randomUUID();
    const { posts, deps } = harness();

    const first = createAndSendUserMessage(
      {
        content: "first",
        parentMessageId: committedParent,
        threadId,
        operation: "send",
      },
      deps,
    );
    await tick();
    const firstId = posts[0]?.data.userMessageId ?? null;
    const second = createAndSendUserMessage(
      {
        content: "second",
        parentMessageId: firstId,
        threadId,
        operation: "send",
      },
      deps,
    );
    await tick();
    posts[0]?.settle(false);
    await tick();

    expect(posts).toHaveLength(2);
    expect(posts[1]?.data.parentMessageId).toBe(committedParent);
    const secondId = posts[1]?.data.userMessageId;
    const cachedSecond = getCachedMessages(
      threadId,
      DefaultFolderId.PRIVATE,
      logger,
    ).find((m) => m.id === secondId);
    expect(cachedSecond?.parentId).toBe(committedParent);

    posts[1]?.settle(true);
    expect(await first).toBe(false);
    expect(await second).toBe(true);
  });

  it("does not hold a retry of a message that is being answered", async () => {
    const threadId = crypto.randomUUID();
    const { posts, deps } = harness();
    const first = createAndSendUserMessage(
      { content: "first", parentMessageId: null, threadId, operation: "send" },
      deps,
    );
    await tick();
    const own = getCachedMessages(threadId, DefaultFolderId.PRIVATE, logger);
    const placeholder = own.find((m) => m.metadata?.isOptimistic);
    if (!placeholder) {
      expect(placeholder).toBeDefined();
      return;
    }
    // The answer's first event arrives, the relayed POST stays open.
    upsertMessage(threadId, DefaultFolderId.PRIVATE, logger, {
      ...placeholder,
      id: crypto.randomUUID(),
      metadata: { isStreaming: true },
    });

    const retry = createAndSendUserMessage(
      { content: "first", parentMessageId: null, threadId, operation: "retry" },
      deps,
    );
    await tick();
    expect(posts).toHaveLength(2);

    posts[1]?.settle(true);
    expect(await retry).toBe(true);
    posts[0]?.settle(true);
    expect(await first).toBe(true);
  });

  it("does not hold sends in different threads", async () => {
    const { posts, deps } = harness();
    const a = createAndSendUserMessage(
      {
        content: "a",
        parentMessageId: null,
        threadId: crypto.randomUUID(),
        operation: "send",
      },
      deps,
    );
    const b = createAndSendUserMessage(
      {
        content: "b",
        parentMessageId: null,
        threadId: crypto.randomUUID(),
        operation: "send",
      },
      deps,
    );
    await tick();
    expect(posts).toHaveLength(2);
    posts[0]?.settle(true);
    posts[1]?.settle(true);
    expect(await a).toBe(true);
    expect(await b).toBe(true);
  });
});
