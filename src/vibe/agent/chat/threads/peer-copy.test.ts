/**
 * What a connected instance says about a thread that lives here: the end of its
 * part never ends our run, and a gap in its copy never cuts our conversation.
 */

import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";

import { chatMessages, chatThreads } from "../db";
import { ChatMessageRole, ThreadStatus, ThreadStreamingState } from "../enum";
import { MessagesRemoteRepository } from "./[threadId]/messages/repository";
import { threadsSyncProvider } from "./sync-provider";

const logger = createEndpointLogger(false, defaultLocale);

describe("a peer's word on our thread", () => {
  let admin: Awaited<ReturnType<typeof resolveTestAdminUser>>;
  let threadId: string;
  let firstId: string;
  let nextId: string;

  const thread = async () => {
    const [row] = await db
      .select({
        state: chatThreads.streamingState,
        runId: chatThreads.streamingRunId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    return row;
  };

  const parentOfNext = async (): Promise<string | null | undefined> => {
    const [row] = await db
      .select({ parentId: chatMessages.parentId })
      .from(chatMessages)
      .where(eq(chatMessages.id, nextId));
    return row?.parentId;
  };

  const peerEvent = () => ({
    user: admin,
    requestData: {},
    payload: undefined,
    urlPathParams: { threadId },
    instanceId: "fixture-local",
    originInstanceId: "fixture-peer",
    locale: defaultLocale,
    logger,
    isServer: true as const,
  });

  const finished = { responseData: { streamingState: ThreadStreamingState.IDLE } };

  const next = async () => {
    const [row] = await db
      .select({
        content: chatMessages.content,
        updatedAt: chatMessages.updatedAt,
      })
      .from(chatMessages)
      .where(eq(chatMessages.id, nextId));
    return row;
  };

  const peerCopy = async (
    parentId: string | null,
    now = new Date(Date.now() + 1000).toISOString(),
  ): Promise<void> => {
    await threadsSyncProvider.upsertFromJson(
      JSON.stringify({
        senderInstanceId: "fixture-peer",
        threads: [
          {
            id: threadId,
            originInstanceId: await RemoteConnectionRepository.getLocalInstanceId(
              admin.id,
            ),
            folderId: null,
            originRootFolderId: DefaultFolderId.PRIVATE,
            loopInstanceId: null,
            title: "Peer copy",
            status: ThreadStatus.ACTIVE,
            defaultModel: null,
            defaultSkill: null,
            systemPrompt: null,
            description: null,
            tags: [],
            pinned: false,
            archived: false,
            updatedAt: now,
            messages: [
              {
                id: nextId,
                role: ChatMessageRole.USER,
                content: "Second, from the peer",
                parentId,
                sequenceId: null,
                authorId: null,
                authorName: null,
                isAI: false,
                model: null,
                skill: null,
                metadata: {},
                createdAt: now,
                updatedAt: now,
              },
            ],
          },
        ],
      }),
      admin.id,
      logger,
    );
  };

  beforeEach(async () => {
    admin = await resolveTestAdminUser();
    threadId = crypto.randomUUID();
    firstId = crypto.randomUUID();
    nextId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: admin.id,
      title: "Peer copy",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.STREAMING,
    });
    await db.insert(chatMessages).values([
      {
        id: firstId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        content: "First",
        isAI: true,
      },
      {
        id: nextId,
        threadId,
        role: ChatMessageRole.USER,
        content: "Second",
        parentId: firstId,
        isAI: false,
      },
    ]);
  });

  afterEach(async () => {
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });

  it("keeps the thread with the run here that holds it", async () => {
    const runId = crypto.randomUUID();
    await db
      .update(chatThreads)
      .set({ streamingRunId: runId })
      .where(eq(chatThreads.id, threadId));

    await MessagesRemoteRepository.applyRemoteStreamFinished({ ...peerEvent(), ...finished });
    await MessagesRemoteRepository.applyRemoteStreamingStateChanged({ ...peerEvent(), ...finished });

    expect(await thread()).toEqual({
      state: ThreadStreamingState.STREAMING,
      runId,
    });
  });

  it("settles a thread no run here holds", async () => {
    await MessagesRemoteRepository.applyRemoteStreamFinished({ ...peerEvent(), ...finished });

    expect(await thread()).toEqual({
      state: ThreadStreamingState.IDLE,
      runId: null,
    });
  });

  it("keeps the parent the peer does not know", async () => {
    await peerCopy(null);

    expect(await parentOfNext()).toBe(firstId);
    const [row] = await db
      .select({ content: chatMessages.content })
      .from(chatMessages)
      .where(eq(chatMessages.id, nextId));
    expect(row?.content).toBe("Second, from the peer");
  });

  it("keeps the parent when the peer names one we do not have", async () => {
    await peerCopy(crypto.randomUUID());

    expect(await parentOfNext()).toBe(firstId);
  });

  it("keeps the longer answer when a half-written copy comes back", async () => {
    const handedOut = (await next())?.updatedAt.toISOString();
    await MessagesRemoteRepository.applyRemoteContentDelta({
      ...peerEvent(),
      payload: {},
      responseData: { messages: [{ id: nextId, content: " and the rest" }] },
    });

    await peerCopy(firstId, handedOut);

    expect((await next())?.content).toBe("Second and the rest");
  });

  it("leaves the owner's time on a copy of the owner's thread", async () => {
    await db
      .update(chatThreads)
      .set({ originInstanceId: "fixture-peer" })
      .where(eq(chatThreads.id, threadId));
    const before = (await next())?.updatedAt;
    await MessagesRemoteRepository.applyRemoteContentDelta({
      ...peerEvent(),
      payload: {},
      responseData: { messages: [{ id: nextId, content: " and the rest" }] },
    });

    expect((await next())?.updatedAt).toEqual(before);
  });
});
