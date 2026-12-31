/**
 * An incognito chat lives only in this browser. A spoken message is saved
 * there before it is transcribed, so its words have to be saved as well: a
 * reload would show "transcribing" for good and send an empty turn later.
 */

import { expect, it, mock } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ChatMessage } from "../../../db";
import { ChatMessageRole, ThreadStreamingState } from "../../../enum";
import * as storage from "../../../incognito/storage";
import definitions from "./definition";
import { upsertMessage } from "./hooks/update-messages";

const saved: ChatMessage[] = [];
const realStorage = { ...storage };
void mock.module("../../../incognito/storage", () => ({
  ...realStorage,
  saveMessage: async (message: ChatMessage): Promise<ChatMessage> => {
    saved.push(message);
    return message;
  },
}));

it("saves the words of a spoken message in an incognito chat only", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  for (const rootFolderId of [
    DefaultFolderId.PRIVATE,
    DefaultFolderId.INCOGNITO,
  ]) {
    const threadId = crypto.randomUUID();
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      threadId,
      role: ChatMessageRole.USER,
      isAI: false,
      content: "what I said",
      parentId: null,
      sequenceId: null,
      model: null,
      skill: null,
      metadata: { isTranscribing: false },
      createdAt: new Date(),
      updatedAt: new Date(),
      authorId: null,
      authorName: null,
      errorType: null,
      errorCode: null,
      errorMessage: null,
      upvotes: 0,
      downvotes: 0,
    };
    // The event is merged into the cache before its handler runs.
    upsertMessage(threadId, rootFolderId, logger, message);
    await definitions.GET.events?.["voice-transcribed"]?.onEvent?.({
      responseData: {
        messages: [message],
        streamingState: ThreadStreamingState.STREAMING,
        backgroundTasks: [],
      },
      requestData: { rootFolderId },
      urlPathParams: { threadId },
      payload: undefined,
      user,
      logger,
      locale: defaultLocale,
    });
    expect(saved.map(({ content }) => content)).toEqual(
      rootFolderId === DefaultFolderId.INCOGNITO ? ["what I said"] : [],
    );
  }
});
