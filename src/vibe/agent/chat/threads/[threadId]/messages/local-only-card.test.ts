/**
 * A refused first send shows its card in a chat the server never stored.
 * Reading that thread, or its votes, would only answer 404.
 */

import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatMessageRole, ThreadStreamingState } from "../../../enum";
import { useChatStore } from "../../../hooks/store";
import definitions from "./definition";

it.each([true, false])(
  "keeps a new thread unread only while its card is local (%p)",
  async (isLocalOnly) => {
    const threadId = crypto.randomUUID();
    useChatStore.getState().markThreadPendingCreate(threadId);
    await definitions.GET.events?.["message-created"]?.onEvent?.({
      responseData: {
        streamingState: ThreadStreamingState.IDLE,
        backgroundTasks: [],
        messages: [
          {
            id: crypto.randomUUID(),
            threadId,
            role: ChatMessageRole.ERROR,
            isAI: false,
            content: "refused",
            parentId: null,
            sequenceId: null,
            model: null,
            skill: null,
            metadata: isLocalOnly ? { isLocalOnly } : {},
            createdAt: new Date(),
            updatedAt: new Date(),
            authorId: null,
            authorName: null,
            errorType: "400",
            errorCode: null,
            errorMessage: null,
            upvotes: 0,
            downvotes: 0,
          },
        ],
      },
      requestData: { rootFolderId: DefaultFolderId.PRIVATE },
      urlPathParams: { threadId },
      payload: undefined,
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
      logger: createEndpointLogger(false, defaultLocale),
      locale: defaultLocale,
    });
    expect(useChatStore.getState().isThreadPendingCreate(threadId)).toBe(
      isLocalOnly,
    );
  },
);
