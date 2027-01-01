import { expect, it, mock } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import {
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { NextRequest } from "next-vibe/ui/lib/request";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createSharedExpiryStore } from "next-vibe/realtime/shared-expiry-store";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ThreadStreamingState } from "../../../../enum";
import { scopedTranslation } from "./i18n";

const thread = {
  rootFolderId: DefaultFolderId.PRIVATE,
  streamingState: ThreadStreamingState.STREAMING,
  streamingRunId: "run-fixture",
  updatedAt: new Date(Date.now() - 2_000),
};
const idleThread = {
  ...thread,
  streamingState: ThreadStreamingState.IDLE,
  streamingRunId: null,
};
const limit =
  mock<
    () => Promise<(typeof thread | typeof idleThread | { deletedAt: Date })[]>
  >();
const where = (): { limit: typeof limit } => ({ limit });
const from = (): { where: typeof where } => ({ where });
const select = (): { from: typeof from } => ({ from });
void mock.module("next-vibe/database", () => ({ db: { select } }));
// Redis as both HA nodes see it: a delete one node made is read by the other.
const sharedKv = new Map<string, string>();
const readSharedKv = mock((key: string) =>
  Promise.resolve(sharedKv.get(key) ?? null),
);
const realCreateSharedExpiryStore = createSharedExpiryStore;
void mock.module("next-vibe/realtime/shared-expiry-store", () => ({
  createSharedExpiryStore: realCreateSharedExpiryStore,
  realtimeRedisKv: () => ({
    get: readSharedKv,
    setWithTtl: (key: string, value: string) => {
      sharedKv.set(key, value);
      return Promise.resolve();
    },
    setIfAbsent: (key: string, value: string) => {
      const created = !sharedKv.has(key);
      if (created) {
        sharedKv.set(key, value);
      }
      return Promise.resolve(created);
    },
    delete: (key: string) => {
      sharedKv.delete(key);
      return Promise.resolve();
    },
  }),
}));
const checkPermission = mock(() => Promise.resolve(false));
void mock.module("../../../../permissions/permissions", () => ({
  canDeleteMessage: checkPermission,
  canReadMessage: checkPermission,
  canWriteMessage: checkPermission,
}));

it("distinguishes a missing thread from a missing message during delete", async () => {
  const { MessageRepository } = await import("./repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const params = {
    threadId: crypto.randomUUID(),
    messageId: crypto.randomUUID(),
  };
  const warn = mock<EndpointLogger["warn"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn };
  const request = new NextRequest(
    "https://example.test/api/en-US/chat-delete",
    {
      method: "DELETE",
    },
  );
  setHttpSecurityContext(logger, request.headers, undefined, request);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  logger.info = info;
  // Thread, then its tombstone (deleted on this instance), then the thread.
  limit
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ deletedAt: new Date(Date.now() - 5_000) }])
    .mockResolvedValueOnce([idleThread]);
  // Message lookup in the thread, then the id across all threads.
  limit.mockResolvedValueOnce([]).mockResolvedValueOnce([]);

  const missingThread = await MessageRepository.deleteMessage(
    params,
    user,
    t,
    logger,
    defaultLocale,
  );
  const missingMessage = await MessageRepository.deleteMessage(
    params,
    user,
    t,
    logger,
    defaultLocale,
  );

  expect(missingThread).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
    message: t("delete.errors.threadNotFound.title"),
    gone: true,
  });
  expect(missingMessage).not.toHaveProperty("gone");
  expect(missingMessage).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
    message: t("delete.errors.messageNotFound.title"),
  });
  expect(
    missingThread.success ? null : httpFailureSource(missingThread),
  ).toEqual({
    stage: "handler-result",
    denialCode: "chat-delete-thread-missing",
    evidence: {
      threadDeletion: "deleted-on-this-instance",
      deletionAgeMs: expect.any(Number),
    },
  });
  expect(
    missingMessage.success ? null : httpFailureSource(missingMessage),
  ).toEqual({
    stage: "handler-result",
    denialCode: "chat-delete-message-missing",
  });
  // Mid-reply the row has not landed yet: say so instead of "not found".
  limit
    .mockResolvedValueOnce([thread])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([]);
  const duringReply = await MessageRepository.deleteMessage(
    params,
    user,
    t,
    logger,
    defaultLocale,
  );
  expect(duringReply).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
    message: t("delete.errors.messageStillStreaming"),
  });
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.MESSAGE_DELETE_DURING_REPLY,
    expect.objectContaining({
      operation: "delete-message",
      deleteEvidence: expect.objectContaining({ threadHasStreamingRun: true }),
    }),
  );
  expect(checkPermission).not.toHaveBeenCalled();
  expect(warn.mock.calls).toEqual([
    [
      "[Chat] Thread missing for message request",
      {
        operation: "delete-message",
        actor: "authenticated",
        refusalDetail: {
          ...params,
          threadDeletion: "deleted-on-this-instance",
          deletionAgeMs: expect.any(Number),
        },
        // The only row of the request names its caller.
        httpCaller: expect.objectContaining({ userAgentFamily: "none" }),
      },
    ],
    [
      "[Chat] Message missing from thread during delete",
      {
        operation: "delete-message",
        actor: "authenticated",
        rootFolder: DefaultFolderId.PRIVATE,
        deleteEvidence: {
          sendRefused: false,
          messageInOtherThread: false,
          threadStreamingState: ThreadStreamingState.IDLE,
          threadHasStreamingRun: false,
          threadUpdatedAgeMs: expect.any(Number),
          deletedAgoMs: null,
          sharedDeleteReceiptReadFailed: false,
          reportedPageBuildId: null,
        },
        refusalDetail: params,
      },
    ],
  ]);
});

it("remembers which messages were deleted lately (prod D5xAQp8MUuccivAl)", async () => {
  const { messageDeletedAgoMs, rememberMessageDelete } = await import(
    "./repository"
  );
  const id = crypto.randomUUID();
  const now = 1_797_600_000_000;
  expect(await messageDeletedAgoMs(id, now)).toBeNull();
  rememberMessageDelete(id, now);
  expect(await messageDeletedAgoMs(id, now + 54_000)).toBe(54_000);
  // Past the window the id is no longer evidence of a repeated delete.
  expect(await messageDeletedAgoMs(id, now + 16 * 60_000)).toBeNull();
});

it("keeps a failed cross-node receipt lookup distinct from an absent receipt", async () => {
  const { MessageRepository } = await import("./repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const warn = mock<EndpointLogger["warn"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn };
  const { t } = scopedTranslation.scopedT(defaultLocale);
  limit
    .mockResolvedValueOnce([idleThread])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([]);
  readSharedKv.mockRejectedValueOnce(new Error("Fixture cross-node read failed"));

  const result = await MessageRepository.deleteMessage(
    { threadId: crypto.randomUUID(), messageId: crypto.randomUUID() },
    user,
    t,
    logger,
    defaultLocale,
  );

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  expect(warn).toHaveBeenCalledWith(
    "[Chat] Message missing from thread during delete",
    expect.objectContaining({
      deleteEvidence: expect.objectContaining({
        deletedAgoMs: null,
        sharedDeleteReceiptReadFailed: true,
      }),
    }),
  );
});

it("knows a delete the other node made (prod axGk0x5ADZWw_eIa: a resend after a lost answer)", async () => {
  const { messageDeletedAgoMs } = await import("./repository");
  const id = crypto.randomUUID();
  const now = Date.now();
  // The other node deleted it 30 s ago and recorded it for 15 minutes.
  sharedKv.set(`chat:message-deleted:${id}`, String(now - 30_000 + 15 * 60_000));
  expect(await messageDeletedAgoMs(id, now)).toBe(30_000);
});

it("answers a repeat delete of a row just deleted as an outcome (prod jtBPthbbvud1IgfV)", async () => {
  const { MessageRepository, rememberMessageDelete } = await import(
    "./repository"
  );
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const params = {
    threadId: crypto.randomUUID(),
    messageId: crypto.randomUUID(),
  };
  rememberMessageDelete(params.messageId, Date.now() - 2_500);
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn, info };
  const { t } = scopedTranslation.scopedT(defaultLocale);
  // Thread, message in the thread, the id across all threads.
  limit
    .mockResolvedValueOnce([idleThread])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([]);

  const repeated = await MessageRepository.deleteMessage(
    params,
    user,
    t,
    logger,
    defaultLocale,
  );

  expect(repeated).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
    message: t("delete.errors.messageNotFound.title"),
  });
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CHAT_MESSAGE_DELETE_REPEATED,
    expect.objectContaining({
      operation: "delete-message",
      deleteEvidence: expect.objectContaining({
        messageInOtherThread: false,
        deletedAgoMs: expect.any(Number),
      }),
    }),
  );
});

it("deletes a message whose send was refused and never stored (prod E2xQK3qPUHQKQB-W)", async () => {
  const { MessageRepository } = await import("./repository");
  const { rememberSendRefusal } = await import(
    "../../../../../ai-stream/stream/send-answer"
  );
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const params = {
    threadId: crypto.randomUUID(),
    messageId: crypto.randomUUID(),
  };
  await rememberSendRefusal(
    user,
    { operation: "send", userMessageId: params.messageId },
    fail({
      message: scopedTranslation
        .scopedT(defaultLocale)
        .t("delete.errors.forbidden.title"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn, info };
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const remove = (
    caller: JwtPrivatePayloadType,
  ): ReturnType<typeof MessageRepository.deleteMessage> => {
    // Thread, message in the thread, the id across all threads.
    limit
      .mockResolvedValueOnce([idleThread])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    return MessageRepository.deleteMessage(
      params,
      caller,
      t,
      logger,
      defaultLocale,
    );
  };

  expect((await remove(user)).success).toBe(true);
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.REFUSED_SEND_DELETED,
    expect.objectContaining({ operation: "delete-message" }),
  );

  // Another person's refusal says nothing about this caller's message.
  expect(
    await remove({ ...user, id: crypto.randomUUID() }),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  expect(warn).toHaveBeenCalledTimes(1);
});
