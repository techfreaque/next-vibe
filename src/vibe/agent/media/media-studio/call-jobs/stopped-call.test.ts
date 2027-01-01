/**
 * Stop on a media call of a chat. Before the paid request it is never sent.
 * After it the provider finishes and bills, so the call says that it is still
 * being made and ends with its file or its failure, never with "cancelled".
 */

import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";

import { eq, sql } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  failInline,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { toolCancelledResult } from "next-vibe/execute-tool/tool-cancel";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { cronTasks } from "next-vibe/tasks/cron/db";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { creditTransactions } from "@/credits/db";

import { ChatModelId } from "../../../ai-stream/models";
import { restorePendingToolMessage } from "../../../ai-stream/repository/messages/db-writer/tools";
import {
  AbortReason,
  StreamAbortError,
} from "../../../ai-stream/repository/run-state/constants";
import { chatMessages, chatThreads, type ToolCall } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { ApiProvider } from "../../../models/models";
import { ImageGenModelId } from "../../image-generation/models";
import {
  currentMediaCall,
  openMediaCalls,
  sendMediaOrder,
  withMediaCall,
} from "../../shared/media-call-scope";
import { mediaCallJobs } from "./db";
import { LiveMediaCall } from "./live-call";
import { MEDIA_KIND_ALIAS, mediaCallTaskId } from "./park";
import { PeerMediaCall } from "./peer-call";
import { MediaCallJobsRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const picture = { imageUrl: "/files/thread/picture.png", creditCost: 3 };
let user: JwtPrivatePayloadType;
const threads: string[] = [];

beforeAll(async () => {
  const account = await createTestUser(
    `media-stop-${crypto.randomUUID()}@example.com`,
  );
  if (account.success) {
    user = account.data.user;
  }
  expect(account.success).toBe(true);
});

afterAll(async () => {
  for (const id of threads) {
    await db
      .delete(cronTasks)
      .where(sql`${cronTasks.taskInput}->>'threadId' = ${id}`);
    await db.delete(chatThreads).where(eq(chatThreads.id, id));
  }
  if (user) {
    await deleteTestUser(user.id);
  }
});

function pendingCall(messageId: string): ToolCall {
  return {
    toolCallId: `call-${messageId}`,
    toolName: MEDIA_KIND_ALIAS.image,
    args: {},
    status: "pending",
  };
}

/** A running turn with one picture call, and everything Stop does to it. */
async function turn(rootFolderId = DefaultFolderId.PRIVATE): Promise<{
  messageId: string;
  call: LiveMediaCall;
  stop: () => Promise<void>;
  stored: () => Promise<ToolCall | undefined>;
}> {
  const threadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  const streamRunId = crypto.randomUUID();
  const abort = new AbortController();
  threads.push(threadId);
  await db.insert(chatThreads).values({
    id: threadId,
    userId: user.id,
    leadId: user.leadId,
    title: "Stopped call test",
    rootFolderId: DefaultFolderId.PRIVATE,
    streamingState: ThreadStreamingState.STREAMING,
    streamingRunId: streamRunId,
  });
  await db.insert(chatMessages).values({
    id: messageId,
    threadId,
    role: ChatMessageRole.TOOL,
    isAI: true,
    model: ChatModelId.GPT_5_MINI,
    metadata: { toolCall: pendingCall(messageId) },
  });
  const call = new LiveMediaCall({
    kind: "image",
    user,
    locale: defaultLocale,
    logger,
    toolExecutionContext: {
      ...rootlessToolExecutionContext(),
      rootFolderId,
      threadId,
      streamRunId,
      abortSignal: abort.signal,
      enclosingCall: {
        toolMessageId: messageId,
        toolName: MEDIA_KIND_ALIAS.image,
      },
    },
  });
  call.quoted({
    credits: 3,
    modelId: ImageGenModelId.Z_IMAGE_TURBO,
    apiProvider: ApiProvider.VENICE_AI,
  });
  return {
    messageId,
    call,
    stop: async () => {
      abort.abort(new StreamAbortError(AbortReason.USER_CANCELLED));
      await restorePendingToolMessage({
        messageId,
        threadId,
        parentId: null,
        userId: user.id,
        sequenceId: null,
        model: ChatModelId.GPT_5_MINI,
        toolCall: pendingCall(messageId),
        logger,
        interruptionError: toolCancelledResult(defaultLocale),
        stopped: true,
      });
    },
    stored: async () => {
      const [row] = await db
        .select({ metadata: chatMessages.metadata })
        .from(chatMessages)
        .where(eq(chatMessages.id, messageId));
      return row?.metadata?.toolCall;
    },
  };
}

async function jobOf(
  messageId: string,
): Promise<{ id: string; settledAt: Date | null } | undefined> {
  const [job] = await db
    .select({ id: mediaCallJobs.id, settledAt: mediaCallJobs.settledAt })
    .from(mediaCallJobs)
    .where(eq(mediaCallJobs.toolMessageId, messageId));
  return job;
}

/** One paid request whose answer the test decides. */
function provider(): {
  send: ReturnType<typeof mock<() => Promise<ResponseType<typeof picture>>>>;
  sent: Promise<void>;
  answer: (result: ResponseType<typeof picture>) => void;
} {
  const sent = Promise.withResolvers<void>();
  const answer = Promise.withResolvers<ResponseType<typeof picture>>();
  return {
    send: mock(() => {
      sent.resolve();
      return answer.promise;
    }),
    sent: sent.promise,
    answer: answer.resolve,
  };
}

describe("Stop on a picture of a chat", () => {
  it("never sends a request that was not out yet", async () => {
    const { call, stop, stored } = await turn();
    const { send } = provider();
    const prepared = Promise.withResolvers<void>();
    const release = mock(async () => undefined);
    call.reserved({ holdId: crypto.randomUUID() }, release);
    const running = withMediaCall(call, () =>
      call.run(async () => {
        await prepared.promise;
        return await sendMediaOrder(send)(undefined);
      }),
    );
    await stop();
    prepared.resolve();

    expect((await running).success).toBe(false);
    expect(send).not.toHaveBeenCalled();
    expect(release).toHaveBeenCalled();
    expect(call.toolExecutionContext.abortSignal.aborted).toBe(true);
    expect(await stored()).toMatchObject({ status: "failed", isStopped: true });
  });

  it("says that it is still being made, then shows the charged file", async () => {
    const { call, stop, stored, messageId } = await turn();
    const { send, sent, answer } = provider();
    let charged = false;
    const running = withMediaCall(call, () =>
      call.run(async () => {
        const result = await sendMediaOrder(send)(undefined);
        charged = (await currentMediaCall()?.claimDelivery()) === true;
        return result;
      }),
    );
    await sent;
    await stop();

    const waiting = await stored();
    expect(waiting).toMatchObject({ status: "pending", isStopped: true });
    expect(waiting?.error).toBeUndefined();
    expect(call.toolExecutionContext.abortSignal.aborted).toBe(false);

    answer(success(picture));
    await running;
    expect(charged).toBe(true);
    const shown = await stored();
    expect(shown).toMatchObject({
      status: "completed",
      isStopped: false,
      result: picture,
    });
    expect(openMediaCalls().has(messageId)).toBe(false);
    // Kept for another server while it ran, closed with the file.
    const job = await jobOf(messageId);
    expect(job?.settledAt).not.toBeNull();
    const [park] = await db
      .select({ input: cronTasks.taskInput, enabled: cronTasks.enabled })
      .from(cronTasks)
      .where(
        sql`${cronTasks.taskInput}->>'wakeUpTaskId' = ${mediaCallTaskId(job?.id ?? "")}`,
      );
    expect(park?.input).toMatchObject({
      turnStopped: true,
      wakeUpStatus: "completed",
    });
    expect(park?.enabled).toBe(false);
  });

  it("says that it failed when the provider fails", async () => {
    const { call, stop, stored } = await turn();
    const { send, sent, answer } = provider();
    const running = withMediaCall(call, () =>
      call.run(() => sendMediaOrder(send)(undefined)),
    );
    await sent;
    await stop();
    answer(
      failInline({
        message: "No image came back",
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
    await running;
    expect(await stored()).toMatchObject({
      status: "failed",
      isStopped: false,
      error: { message: "No image came back" },
    });
  });

  it("ends as failed without a charge when its server dies", async () => {
    const { call, stop, stored, messageId } = await turn();
    const { send, sent } = provider();
    void withMediaCall(call, () =>
      call.run(() => sendMediaOrder(send)(undefined)),
    );
    await sent;
    await stop();
    await call.betweenPolls();
    const job = await jobOf(messageId);
    await db
      .update(mediaCallJobs)
      .set({
        heartbeatAt: new Date(Date.now() - 600_000),
        createdAt: new Date(Date.now() - 3 * 86_400_000),
      })
      .where(eq(mediaCallJobs.toolMessageId, messageId));
    expect(
      await MediaCallJobsRepository.finish(job?.id ?? "", { logger }),
    ).toBe("delivered");
    expect(await stored()).toMatchObject({ status: "failed", isStopped: false });
    expect(
      await db
        .select({ id: creditTransactions.id })
        .from(creditTransactions)
        .where(eq(creditTransactions.messageId, job?.id ?? "")),
    ).toEqual([]);
  });

  it("does not try a second provider after the Stop", async () => {
    const { call, stop, stored } = await turn();
    const first = provider();
    const second = provider();
    const running = withMediaCall(call, () =>
      call.run(async () => {
        const result = await sendMediaOrder(first.send)(undefined);
        return result.success
          ? result
          : await sendMediaOrder(second.send)(undefined);
      }),
    );
    await first.sent;
    await stop();
    first.answer(
      failInline({
        message: "busy",
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
    await running;
    expect(second.send).not.toHaveBeenCalled();
    expect(await stored()).toMatchObject({ status: "failed", isStopped: true });
  });

  it("keeps a file that came in the same moment as the Stop", async () => {
    const { call, stop, stored } = await turn();
    const { send, sent, answer } = provider();
    const running = withMediaCall(call, () =>
      call.run(() => sendMediaOrder(send)(undefined)),
    );
    await sent;
    await stop();
    answer(success(picture));
    await running;
    await stop();
    expect((await stored())?.status).toBe("completed");
  });

  it("ends an incognito call at once: no message could show its file", async () => {
    const { call, stop, messageId } = await turn(DefaultFolderId.INCOGNITO);
    const { send, sent, answer } = provider();
    const running = withMediaCall(call, () =>
      call.run(() => sendMediaOrder(send)(undefined)),
    );
    await sent;
    await stop();
    expect(call.toolExecutionContext.abortSignal.aborted).toBe(true);
    expect(await jobOf(messageId)).toBeUndefined();
    answer(
      fail({
        message: toolCancelledResult(defaultLocale).message,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
    );
    await running;
  });
});

describe("Stop on a picture made for a connected instance", () => {
  for (const when of ["before", "after"] as const) {
    it(`charges nothing ${when} the request, the caller takes no file`, async () => {
      const abort = new AbortController();
      const enclosingCall = { toolMessageId: crypto.randomUUID() };
      const call = new PeerMediaCall({
        kind: "image",
        user,
        locale: defaultLocale,
        logger,
        enclosingCall,
        dispatch: {
          requester: "requester",
          callId: crypto.randomUUID(),
          signalId: crypto.randomUUID(),
          handedOver: () => undefined,
        },
        toolExecutionContext: {
          ...rootlessToolExecutionContext(),
          abortSignal: abort.signal,
          enclosingCall,
        },
        connectionId: crypto.randomUUID(),
      });
      const { send, sent, answer } = provider();
      if (when === "before") {
        abort.abort();
      }
      let charged = false;
      const running = withMediaCall(call, () =>
        call.run(async () => {
          const result = await sendMediaOrder(send)(undefined);
          charged = (await currentMediaCall()?.claimDelivery()) === true;
          return result;
        }),
      );
      if (when === "after") {
        await sent;
        abort.abort();
        answer(success(picture));
      }
      await running;
      expect(charged).toBe(false);
      expect(send).toHaveBeenCalledTimes(when === "before" ? 0 : 1);
    });
  }
});
