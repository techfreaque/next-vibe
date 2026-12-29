/**
 * Setup-failure error cards (emitSetupError).
 *
 * Atlas thread 2f316757 (2026-12-09): three voice-call clips failed STT in
 * setup within five seconds and left three identical "external service
 * error" cards stacked under each other. A repeated identical failure keeps
 * the one card; a recording refusal (too short, rejected audio) is about the
 * clip and leaves no thread card at all.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import streamDefinition from "next-vibe/agent/ai-stream/stream/definition";
import messagesDefinition from "next-vibe/agent/chat/threads/[threadId]/messages/definition";
import { MessagesRepository } from "next-vibe/agent/chat/threads/[threadId]/messages/repository";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { buildUserWsChannel } from "next-vibe/realtime/core/channel";
import { clearLocalBroadcast, registerLocalBroadcast } from "next-vibe/realtime/core/local-broadcast";

import { scopedTranslation as sttScopedTranslation } from "../../../media/speech-to-text/i18n";

const pg = new PGlite();
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const logger = createEndpointLogger(false, defaultLocale);
const { t } = sttScopedTranslation.scopedT(defaultLocale);

const threadId = crypto.randomUUID();
const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};
const sttFailure: ErrorResponseType = fail({
  message: t("post.errors.providerUnavailable"),
  errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
});

beforeAll(async () => {
  // Only the columns the repeated-error lookup reads.
  await pg.exec(`
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY, thread_id uuid, parent_id uuid, role text,
      content text, error_type text, created_at timestamp
    );
  `);
});
afterAll(async () => {
  await pg.close();
});

function request(params: {
  parentMessageId: string | null;
  audio: boolean;
}): ReturnType<typeof streamDefinition.POST.requestSchema.parse> {
  return streamDefinition.POST.requestSchema.parse({
    ...streamDefinition.POST.examples?.requests?.default,
    rootFolderId: DefaultFolderId.PRIVATE,
    threadId,
    parentMessageId: params.parentMessageId,
    audioInput: params.audio
      ? {
          file: new File([new Uint8Array(4096)], "call-1.ogg", {
            type: "audio/ogg",
          }),
        }
      : { file: null },
  });
}

it("keeps one card when the identical failure repeats right below it", async () => {
  const { emitSetupError } = await import("./errors");
  const { serializeError } = await import("./error-utils");
  const create = spyOn(
    MessagesRepository,
    "createErrorMessage",
  ).mockResolvedValue(undefined);
  const existingErrorId = crypto.randomUUID();
  const userTurnId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO chat_messages VALUES ($1, $2, $3, 'error', $4, '500', now())`,
    [existingErrorId, threadId, userTurnId, serializeError(sttFailure)],
  );
  try {
    await emitSetupError({
      setupResult: sttFailure,
      data: request({ parentMessageId: existingErrorId, audio: false }),
      user,
      logger,
    });
    expect(create).not.toHaveBeenCalled();

    // A different failure below it is new information: its own card.
    await emitSetupError({
      setupResult: fail({
        message: t("post.errors.noSttProvider"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      data: request({ parentMessageId: existingErrorId, audio: false }),
      user,
      logger,
    });
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0]?.[0]).toMatchObject({
      parentId: existingErrorId,
    });
  } finally {
    create.mockRestore();
  }
});

it("puts the same setup report on the stored and broadcast cards", async () => {
  const { emitSetupError } = await import("./errors");
  const create = spyOn(
    MessagesRepository,
    "createErrorMessage",
  ).mockResolvedValue(undefined);
  const requestId = "test-setup-request";
  const broadcast =
    mock<Parameters<typeof registerLocalBroadcast>[0]["broadcastToAll"]>();
  registerLocalBroadcast({
    broadcastToAll: broadcast,
    broadcastBatch: () => undefined,
    isChannelLive: () => true,
    closeConnectorSocket: () => undefined,
  });
  const failure = fail({
    message: t("post.errors.audioRejected"),
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  try {
    await emitSetupError({
      setupResult: failure,
      data: request({ parentMessageId: null, audio: false }),
      user,
      logger,
      requestHeaders: new Headers({ "x-request-id": requestId }),
    });
    const streamError = {
      key: failure.errorType.errorKey,
      status: failure.errorType.errorCode,
      reportedSetupRequestId: requestId,
    };
    expect(create.mock.calls[0]?.[0]).toMatchObject({ streamError });
    expect(broadcast.mock.calls[0]?.[2]).toMatchObject({
      responseData: {
        messages: [
          {
            id: create.mock.calls[0]?.[0].messageId,
            metadata: { streamError },
          },
        ],
      },
    });
  } finally {
    clearLocalBroadcast();
    create.mockRestore();
  }
});

it("leaves no thread card for a recording the speech provider refused", async () => {
  const { emitSetupError } = await import("./errors");
  const create = spyOn(
    MessagesRepository,
    "createErrorMessage",
  ).mockResolvedValue(undefined);
  try {
    await emitSetupError({
      setupResult: fail({
        message: t("post.errors.audioRejected"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
      data: request({ parentMessageId: null, audio: true }),
      user,
      logger,
    });
    expect(create).not.toHaveBeenCalled();
  } finally {
    create.mockRestore();
  }
});

it("emits a setup failure without trying to persist it for an uncreated thread", async () => {
  const { emitSetupError } = await import("./errors");
  const create = spyOn(
    MessagesRepository,
    "createErrorMessage",
  ).mockResolvedValue(undefined);
  const info = spyOn(logger, "info");
  try {
    await emitSetupError({
      setupResult: sttFailure,
      data: request({ parentMessageId: null, audio: false }),
      user,
      logger,
      threadUncreated: true,
    });

    expect(create).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "AI stream error bubble created",
      expect.objectContaining({ threadId, willPersist: false }),
    );
  } finally {
    create.mockRestore();
    info.mockRestore();
  }
});

it("delivers a Public credit refusal only to the sender's channel", async () => {
  const { emitSetupError } = await import("./errors");
  const create = spyOn(MessagesRepository, "createErrorMessage").mockResolvedValue(undefined);
  const channels: string[] = [];
  registerLocalBroadcast({
    broadcastToAll: (channel): void => { channels.push(channel); },
    broadcastBatch: () => undefined,
    isChannelLive: () => true,
    closeConnectorSocket: () => undefined,
  });
  const rootFolderId = DefaultFolderId.PUBLIC;
  try {
    await emitSetupError({
      setupResult: fail({
        message: t("post.errors.providerUnavailable"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
      data: { ...request({ parentMessageId: null, audio: false }), rootFolderId },
      user,
      logger,
    });
    expect(create).not.toHaveBeenCalled();
    expect(channels).toEqual([
      buildUserWsChannel(
        messagesDefinition.GET,
        user.id,
        { threadId },
        { rootFolderId },
        logger,
      ),
    ]);
  } finally {
    clearLocalBroadcast();
    create.mockRestore();
  }
});
