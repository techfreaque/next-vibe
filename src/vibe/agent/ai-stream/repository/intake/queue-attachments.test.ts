/**
 * A send that arrives while a reply is running is queued. The queue must
 * carry the whole send: an image sent mid-reply was stored as a text-only
 * queued message and the image was lost without an error, and a voice
 * recording was refused with 409 "A reply is still running" (prod
 * 2026-12-19, lGaUlF8BGhJEM-rz). Attachments are stored with the queued row;
 * a recording is stored for the queued run's own setup to transcribe.
 */

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { startCliEventTap } from "next-vibe/realtime/core/cli-event-tap";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { messageMetadataSchema } from "../../../chat/message-schema";
import { getStorageAdapter } from "../../../chat/storage";
import messagesDefinitions from "../../../chat/threads/[threadId]/messages/definition";
import { ChatModelId } from "../../models";
import definitions from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import { QueueRegistry } from "../run-state/stream";
import { injectQueuedMessage } from "../loop/inject-queued-message";
import { createUserMessageWithAttachments } from "./messages";
import { readQueuedRecording, runAutoQueueBranch } from "./queue";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

/** 1x1 transparent PNG. */
const PNG_BYTES = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

describe("runAutoQueueBranch keeps the whole send while a reply runs", () => {
  const threadId = crypto.randomUUID();
  let userId = "";
  let testUser: Awaited<ReturnType<typeof createTestUser>> | undefined;

  beforeAll(async () => {
    testUser = await createTestUser(
      `queue-attachments-${crypto.randomUUID()}@example.com`,
      "Queue attachments tester",
    );
    if (!testUser.success) {
      throw new Error(testUser.message);
    }
    userId = testUser.data.user.id;
    await db.insert(chatThreads).values({
      id: threadId,
      title: "queue attachments test",
      rootFolderId: DefaultFolderId.PRIVATE,
      userId,
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: crypto.randomUUID(),
    });
  }, 60_000);

  afterAll(async () => {
    await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
    if (userId) {
      await deleteTestUser(userId);
    }
  });

  const send = (
    userMessageId: string,
    extra: {
      attachments?: File[];
      audioInput?: { file: File; language?: "en" };
      parentMessageId?: string;
    },
  ) => {
    if (!testUser?.success) {
      throw new Error("test user missing");
    }
    return runAutoQueueBranch({
      data: {
        ...definitions.POST.requestSchema.parse(
          definitions.POST.examples.requests?.default,
        ),
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        userMessageId,
        parentMessageId: extra.parentMessageId,
        content: extra.audioInput ? "" : "what is in this picture?",
        attachments: extra.attachments ?? null,
        audioInput: extra.audioInput ?? { file: null },
      },
      user: testUser.data.user,
      userId,
      t,
      logger,
      fixtureScopeId: undefined,
      lease: {},
    });
  };

  it("publishes the stored parent when a queued send requests a missing parent", async () => {
    const parentId = crypto.randomUUID();
    const messageId = crypto.randomUUID();
    await db.insert(chatMessages).values({
      id: parentId,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "Current answer",
      isAI: true,
    });
    const tap = startCliEventTap({ endpoint: messagesDefinitions.GET, logger });
    try {
      expect(
        (await send(messageId, { parentMessageId: crypto.randomUUID() }))
          ?.success,
      ).toBe(true);
      const [stored] = await db
        .select({ parentId: chatMessages.parentId })
        .from(chatMessages)
        .where(eq(chatMessages.id, messageId));
      expect(stored?.parentId).toBe(parentId);
      expect(tap.current()).toMatchObject({
        messages: [{ id: messageId, parentId }],
      });
    } finally {
      tap.stop();
    }
  });

  const storedMetadata = async (messageId: string) => {
    const [row] = await db
      .select({
        content: chatMessages.content,
        metadata: chatMessages.metadata,
      })
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId));
    return row
      ? {
          content: row.content,
          metadata: messageMetadataSchema.parse(row.metadata ?? {}),
        }
      : undefined;
  };

  it("stores an image sent mid-reply with the queued message", async () => {
    const messageId = crypto.randomUUID();
    const result = await send(messageId, {
      attachments: [new File([PNG_BYTES], "dot.png", { type: "image/png" })],
    });
    expect(result?.success).toBe(true);

    const stored = await storedMetadata(messageId);
    expect(stored?.metadata.isQueued).toBe(true);
    // Files never join the running turn: the bubble says it runs after.
    expect(stored?.metadata.queueDelivery).toBe("after-reply");
    const attachments = stored?.metadata.attachments ?? [];
    expect(attachments).toHaveLength(1);
    expect(attachments[0]?.mimeType).toBe("image/png");
    const bytes = await getStorageAdapter().readFileAsBase64(
      attachments[0]?.id ?? "",
      threadId,
    );
    expect(bytes).toBe(PNG_BYTES.toString("base64"));
  });

  it("queues a voice recording sent mid-reply instead of refusing it", async () => {
    const messageId = crypto.randomUUID();
    const recordingBytes = Buffer.from("fake opus frames");
    const result = await send(messageId, {
      audioInput: {
        file: new File([recordingBytes], "voice.webm", { type: "audio/webm" }),
        language: "en",
      },
    });
    expect(result?.success).toBe(true);

    const stored = await storedMetadata(messageId);
    expect(stored?.metadata.isQueued).toBe(true);
    expect(stored?.metadata.queueDelivery).toBe("after-reply");
    // The recording is not an attachment: the dequeued run transcribes it.
    expect(stored?.metadata.attachments ?? []).toHaveLength(0);
    const recording = stored?.metadata.queuedSettings?.recording;
    expect(recording?.mimeType).toBe("audio/webm");
    expect(recording?.language).toBe("en");
    const bytes = await getStorageAdapter().readFileAsBase64(
      recording?.id ?? "",
      threadId,
    );
    expect(bytes).toBe(recordingBytes.toString("base64"));
  });
});

describe("the dequeued run gets the queued send's files", () => {
  const threadId = crypto.randomUUID();
  let testUser: Awaited<ReturnType<typeof createTestUser>> | undefined;

  beforeAll(async () => {
    testUser = await createTestUser(
      `queue-dequeue-${crypto.randomUUID()}@example.com`,
      "Queue dequeue tester",
    );
    if (!testUser.success) {
      throw new Error(testUser.message);
    }
    await db.insert(chatThreads).values({
      id: threadId,
      title: "queue dequeue test",
      rootFolderId: DefaultFolderId.PRIVATE,
      userId: testUser.data.user.id,
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: crypto.randomUUID(),
    });
  }, 60_000);

  afterAll(async () => {
    await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
    if (testUser?.success) {
      await deleteTestUser(testUser.data.user.id);
    }
  });

  const queue = async (
    userMessageId: string,
    extra: {
      content: string;
      attachments?: File[];
      audioInput?: { file: File; language?: "en" };
      model?: ChatModelId;
    },
  ): Promise<void> => {
    if (!testUser?.success) {
      throw new Error("test user missing");
    }
    const result = await runAutoQueueBranch({
      data: {
        ...definitions.POST.requestSchema.parse(
          definitions.POST.examples.requests?.default,
        ),
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        userMessageId,
        content: extra.content,
        attachments: extra.attachments ?? null,
        audioInput: extra.audioInput ?? { file: null },
        ...(extra.model && { model: extra.model }),
      },
      user: testUser.data.user,
      userId: testUser.data.user.id,
      t,
      logger,
      fixtureScopeId: undefined,
      lease: {},
    });
    expect(result?.success).toBe(true);
  };

  const createForRun = (userMessageId: string, content: string) => {
    if (!testUser?.success) {
      throw new Error("test user missing");
    }
    return createUserMessageWithAttachments({
      userMessageId,
      operation: "send",
      hasToolConfirmations: false,
      isIncognito: false,
      threadId,
      rootFolderId: DefaultFolderId.PRIVATE,
      effectiveRole: ChatMessageRole.USER,
      effectiveContent: content,
      effectiveParentMessageId: null,
      userId: testUser.data.user.id,
      user: testUser.data.user,
      logger,
      t,
    });
  };

  it("hands the stored image, with its bytes, to the run's own turn", async () => {
    const messageId = crypto.randomUUID();
    await queue(messageId, {
      content: "what is in this picture?",
      attachments: [new File([PNG_BYTES], "dot.png", { type: "image/png" })],
    });
    const result = await createForRun(messageId, "what is in this picture?");
    expect(result.success).toBe(true);
    const attachments = result.success ? result.data.attachmentMetadata : [];
    expect(attachments).toHaveLength(1);
    expect(attachments?.[0]?.data).toBe(PNG_BYTES.toString("base64"));
  });

  it("reads the recording back as audio input and fills the row with the transcript", async () => {
    const messageId = crypto.randomUUID();
    const recordingBytes = Buffer.from("fake opus frames");
    await queue(messageId, {
      content: "",
      audioInput: {
        file: new File([recordingBytes], "voice.webm", { type: "audio/webm" }),
        language: "en",
      },
    });
    const [row] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId));
    const recording = messageMetadataSchema.parse(row?.metadata ?? {})
      .queuedSettings?.recording;
    if (!recording) {
      throw new Error("recording missing");
    }
    const input = await readQueuedRecording({
      recording,
      threadId,
      messageId,
      logger,
    });
    expect(input?.language).toBe("en");
    expect(input?.file.type).toBe("audio/webm");
    expect(
      Buffer.from(await (input?.file ?? new File([], "")).arrayBuffer()),
    ).toEqual(recordingBytes);

    const result = await createForRun(messageId, "hello from my voice note");
    expect(result.success).toBe(true);
    const [filled] = await db
      .select({ content: chatMessages.content })
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId));
    expect(filled?.content).toBe("hello from my voice note");
  });

  const deliveryOf = async (messageId: string) => {
    const [row] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId));
    return messageMetadataSchema.parse(row?.metadata ?? {}).queueDelivery;
  };

  it("joins a text send queued behind a file send to the queue, not the running turn", async () => {
    const fileId = crypto.randomUUID();
    const textId = crypto.randomUUID();
    await queue(fileId, {
      content: "look",
      attachments: [new File([PNG_BYTES], "dot.png", { type: "image/png" })],
    });
    await queue(textId, { content: "and this" });
    const injected: string[] = [];
    for (
      let entry = QueueRegistry.shift(threadId);
      entry;
      entry = QueueRegistry.shift(threadId)
    ) {
      injected.push(entry.id);
    }
    expect(injected).not.toContain(fileId);
    expect(injected).not.toContain(textId);
    expect(await deliveryOf(textId)).toBe("after-reply");
  });

  it("marks a lone text send for the running turn's next step (T-165)", async () => {
    await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
    while (QueueRegistry.shift(threadId)) {
      // drop entries of earlier tests
    }
    const textId = crypto.randomUUID();
    await queue(textId, { content: "one more thing" });
    expect(await deliveryOf(textId)).toBe("next-step");
    const entry = QueueRegistry.shift(threadId);
    expect(entry?.id).toBe(textId);
    expect(entry?.metadata.queueDelivery).toBe("next-step");
  });

  it("keeps a model switch and later sends in order for their own runs", async () => {
    await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
    QueueRegistry.clear(threadId);
    const runningModel = ChatModelId.GLM_5_3_UNCENSORED;
    const cheaperModel = ChatModelId.GLM_5_3_FLASH_UNCENSORED;
    const switchedId = crypto.randomUUID();
    const laterId = crypto.randomUUID();
    const skill = definitions.POST.requestSchema.parse(
      definitions.POST.examples.requests?.default,
    ).skill;

    await queue(switchedId, { content: "follow-up", model: cheaperModel });
    const [before] = await db
      .select({ createdAt: chatMessages.createdAt })
      .from(chatMessages)
      .where(eq(chatMessages.id, switchedId));
    const currentParentId = crypto.randomUUID();
    const injected = await injectQueuedMessage(
      {
        p: {
          threadId,
          model: runningModel,
          skill,
          logger,
          ctx: {
            currentParentId,
            lastParentId: currentParentId,
            sequenceId: crypto.randomUUID(),
            queueInjectedInStream: false,
            dbWriter: { runMessages: new Map(), wsEmit: () => undefined },
          },
        },
      },
      [],
      1,
    );
    expect(injected).toBeNull();
    expect(QueueRegistry.hasQueued(threadId)).toBe(false);

    await queue(laterId, { content: "later follow-up", model: runningModel });
    const [stored] = await db
      .select({
        metadata: chatMessages.metadata,
        createdAt: chatMessages.createdAt,
      })
      .from(chatMessages)
      .where(eq(chatMessages.id, switchedId));
    expect(stored?.createdAt).toEqual(before?.createdAt);
    expect(stored?.metadata).toMatchObject({
      isQueued: true,
      queueDelivery: "after-reply",
      queuedSettings: { model: cheaperModel },
    });
    expect(await deliveryOf(laterId)).toBe("after-reply");
    expect(QueueRegistry.hasQueued(threadId)).toBe(false);
  });
});
