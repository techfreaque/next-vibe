/**
 * A delete in one view removes the row in every other open view of the
 * thread (prod jtBPthbbvud1IgfV 2026-12-19: other views kept the deleted
 * message and their own deletes found nothing).
 */

import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { buildEventFieldSchema } from "next-vibe/realtime/core/event-field-schema";

import type { ChatMessage } from "../../../db";
import { ChatMessageRole, ThreadStreamingState } from "../../../enum";
import definitions from "./definition";
import { getCachedMessages, upsertMessage } from "./hooks/update-messages";

it("removes the deleted row from every cache that holds it and re-parents its children", async () => {
  const threadId = crypto.randomUUID();
  const logger = createEndpointLogger(false, defaultLocale);
  const row = (id: string, parentId: string | null): ChatMessage => ({
    id,
    threadId,
    role: ChatMessageRole.USER,
    isAI: false,
    content: id,
    parentId,
    sequenceId: null,
    model: null,
    skill: null,
    metadata: {},
    createdAt: new Date(),
    updatedAt: new Date(),
    authorId: null,
    authorName: null,
    errorType: null,
    errorCode: null,
    errorMessage: null,
    upvotes: 0,
    downvotes: 0,
  });
  const root = crypto.randomUUID();
  const deleted = crypto.randomUUID();
  const child = crypto.randomUUID();
  for (const message of [
    row(root, null),
    row(deleted, root),
    row(child, deleted),
  ]) {
    upsertMessage(threadId, DefaultFolderId.PRIVATE, logger, message);
  }

  const { GET } = definitions;
  const declaration = GET.events?.["message-deleted"];
  expect(declaration?.onEvent).toBeDefined();
  // The wire payload parses against the event's own field schema.
  const responseData = buildEventFieldSchema(
    GET.responseSchema,
    declaration?.responseFields,
  ).parse({ messages: [{ id: deleted, threadId }] });
  expect(responseData).toEqual({ messages: [{ id: deleted, threadId }] });

  const user: JwtPayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.CUSTOMER],
  };
  await declaration?.onEvent?.({
    // The handler's type is the endpoint's full row; it reads only the id.
    responseData: {
      messages: [row(deleted, root)],
      streamingState: ThreadStreamingState.IDLE,
      backgroundTasks: [],
    },
    requestData: { rootFolderId: DefaultFolderId.PRIVATE },
    urlPathParams: { threadId },
    payload: undefined,
    user,
    logger,
    locale: defaultLocale,
  });

  const remaining = getCachedMessages(threadId, DefaultFolderId.PRIVATE, logger);
  expect(remaining.map((message) => message.id)).toEqual([root, child]);
  expect(remaining.find((message) => message.id === child)?.parentId).toBe(
    root,
  );
  // A folder cache that never held the thread is not created.
  const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
  expect(
    apiClient.getEndpointData(GET, logger, {
      urlPathParams: { threadId },
      requestData: { rootFolderId: DefaultFolderId.PUBLIC },
    }),
  ).toBeUndefined();
});
