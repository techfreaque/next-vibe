/**
 * A file that comes inside a message, from an older app or an older instance,
 * is stored on the way in: the row gets a link, the sender keeps the file and
 * the text is never lost. Runs against the dev DB and storage.
 */

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
} from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { chatMessages, type MessageMetadata } from "../db";
import { ChatMessageRole, ThreadStatus, ThreadStreamingState } from "../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedThread,
  TINY_PNG,
} from "../testing/e2e-seed";
import messagesEndpoints from "../threads/[threadId]/messages/definition";
import { MessagesRemoteRepository } from "../threads/[threadId]/messages/repository";
import { threadsSyncProvider } from "../threads/sync-provider";
import { getStorageAdapter } from "./index";
import { parseStorageUrl } from "./url-utils";

const error = mock<EndpointLogger["error"]>();
const logger = { ...createEndpointLogger(false, defaultLocale), error };

type Attachment = NonNullable<MessageMetadata["attachments"]>[number];

const picture = (data = TINY_PNG.toString("base64")): Attachment => ({
  id: crypto.randomUUID(),
  url: "",
  filename: "a.png",
  mimeType: "image/png",
  size: TINY_PNG.length,
  data,
});

const read = async (id: string) => {
  const [row] = await db
    .select({
      content: chatMessages.content,
      metadata: chatMessages.metadata,
      threadId: chatMessages.threadId,
    })
    .from(chatMessages)
    .where(eq(chatMessages.id, id));
  return row;
};

describe("a file that comes inside a message", () => {
  let owner: E2EAccount;
  let threadId: string;

  beforeAll(async () => {
    owner = await createE2EUser(
      `e2e-received-${crypto.randomUUID().slice(0, 8)}@example.invalid`,
    );
  });

  beforeEach(async () => {
    error.mockClear();
    threadId = await seedThread(owner, {
      rootFolderId: DefaultFolderId.PRIVATE,
      title: "received files",
    });
  });

  afterAll(async () => {
    await deleteE2EUser(owner);
  });

  async function expectStored(id: string): Promise<string> {
    const row = await read(id);
    const [file] = row?.metadata?.attachments ?? [];
    expect(file?.data).toBeUndefined();
    expect(file?.unavailable).toBeUndefined();
    const place = parseStorageUrl(file?.url ?? "");
    expect(place?.threadId).toBe(threadId);
    const stored = await getStorageAdapter().readFileBytes(
      place?.fileId ?? "",
      threadId,
    );
    expect(stored?.bytes.equals(TINY_PNG)).toBe(true);
    return file?.url ?? "";
  }

  const post = async (attachment: Attachment): Promise<string> => {
    const posted = await sendTestRequest({
      endpoint: messagesEndpoints.POST,
      urlPathParams: { threadId },
      data: {
        rootFolderId: DefaultFolderId.PRIVATE,
        role: ChatMessageRole.USER,
        content: "what I typed",
        metadata: { attachments: [attachment] },
      },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    return posted.success
      ? posted.data.messageId
      : expect.unreachable(posted.message);
  };

  it("is stored when an older app posts it", async () => {
    await expectStored(await post(picture()));
    await expectStored(
      await post({
        ...picture(),
        data: undefined,
        url: `data:image/png;base64,${TINY_PNG.toString("base64")}`,
      }),
    );
  });

  it("keeps the text and says that the file is unavailable when it is broken", async () => {
    const row = await read(await post(picture("not base64!")));
    expect(row?.content).toBe("what I typed");
    expect(row?.metadata?.attachments).toMatchObject([
      { filename: "a.png", url: "", unavailable: true },
    ]);
  });

  const message = (id: string, attachment: Attachment) => ({
    id,
    threadId,
    role: ChatMessageRole.USER,
    content: "from the other instance",
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: false,
    model: null,
    skill: null,
    metadata: { attachments: [attachment] },
  });

  const relay = (id: string, attachment: Attachment): Promise<void> =>
    MessagesRemoteRepository.applyRemoteMessageCreated({
      user: owner.user,
      requestData: {},
      payload: undefined,
      urlPathParams: { threadId },
      instanceId: "fixture-local",
      originInstanceId: "fixture-peer",
      locale: defaultLocale,
      logger,
      isServer: true,
      responseData: {
        streamingState: ThreadStreamingState.IDLE,
        messages: [
          {
            ...message(id, attachment),
            errorType: null,
            errorMessage: null,
            errorCode: null,
            upvotes: 0,
            downvotes: 0,
            createdAt: new Date("2026-01-01T00:00:00Z"),
            updatedAt: new Date("2026-01-01T00:00:00Z"),
          },
        ],
      },
    });

  const sync = async (
    id: string,
    attachment: Attachment,
    at: string,
  ): Promise<void> => {
    await threadsSyncProvider.upsertFromJson(
      JSON.stringify({
        senderInstanceId: "fixture-peer",
        threads: [
          {
            id: threadId,
            originInstanceId:
              await RemoteConnectionRepository.getLocalInstanceId(
                owner.user.id,
              ),
            folderId: null,
            originRootFolderId: DefaultFolderId.PRIVATE,
            loopInstanceId: null,
            title: "received files",
            status: ThreadStatus.ACTIVE,
            defaultModel: null,
            defaultSkill: null,
            systemPrompt: null,
            description: null,
            tags: [],
            pinned: false,
            archived: false,
            updatedAt: at,
            messages: [
              { ...message(id, attachment), createdAt: at, updatedAt: at },
            ],
          },
        ],
      }),
      owner.user.id,
      logger,
    );
  };

  it("is stored once when another instance sends it, live or in a sync", async () => {
    const live = crypto.randomUUID();
    const file = picture();
    await relay(live, file);
    const url = await expectStored(live);
    await relay(live, file);
    await sync(live, file, new Date(Date.now() + 1000).toISOString());
    expect(await expectStored(live)).toBe(url);
    const pulled = crypto.randomUUID();
    await sync(pulled, picture(), new Date(Date.now() + 2000).toISOString());
    await expectStored(pulled);
    expect(await getStorageAdapter().listFilesByThread(threadId)).toHaveLength(
      2,
    );
    expect(error).not.toHaveBeenCalled();
  });

  it("names the way in when it cannot be stored", async () => {
    const id = crypto.randomUUID();
    await relay(id, picture("not base64!"));
    expect((await read(id))?.content).toBe("from the other instance");
    expect(error.mock.calls).toMatchObject([
      [
        "[Chat] A file sent inside a message could not be stored",
        { path: "relay-message-created", failure: "undecodable" },
      ],
    ]);
  });
});
