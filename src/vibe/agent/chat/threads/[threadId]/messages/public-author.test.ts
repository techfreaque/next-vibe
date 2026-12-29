import { expect, it } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { success } from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { createEndpointLogger } from "next-vibe/logger/server";
import { buildEventFieldSchema } from "next-vibe/realtime/core/event-field-schema";
import { applyPartialToCache } from "next-vibe/unified-ui/hooks/cache-merger";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import meEndpoints, { type MeGetResponseOutput } from "@/user/private/me/definition";

import { ChatModelId } from "../../../../ai-stream/models";
import { ToolExecutionContextImpl } from "../../../../ai-stream/repository/run-state/stream";
import { InitialEventsHandler } from "../../../../ai-stream/repository/setup/initial-events-handler";
import { createAndSendUserMessage } from "../../../../ai-stream/stream/hooks/shared";
import { ChatMessageRole } from "../../../enum";
import definitions from "./definition";
import { getCachedMessages } from "./hooks/update-messages";
import { canDeleteChatMessage } from "./widget/message-delete-permission";

it("keeps the public author and action permissions on the optimistic row and live echo", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const threadId = crypto.randomUUID();
  const rootFolderId = DefaultFolderId.PUBLIC;
  const author: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.CUSTOMER],
  };
  const reader = { ...author, id: crypto.randomUUID() };
  const authorName = "Public test author";
  apiClient.updateEndpointData(meEndpoints.GET, logger, () =>
    success<MeGetResponseOutput>({
      isPublic: false,
      id: author.id,
      leadId: author.leadId,
      publicName: authorName,
      privateName: "Private test name",
      email: "author@example.com",
      locale: defaultLocale,
      isActive: true,
      emailVerified: true,
      userRoles: [],
      roles: author.roles,
      createdAt: new Date(),
      updatedAt: new Date(),
      skills: [],
    }),
  );

  const model = ChatModelId.GPT_5_NANO;
  const content = "Live forum reply";
  const sent = await createAndSendUserMessage(
    { content, parentMessageId: null, threadId, operation: "send" },
    {
      logger,
      startStream: () => Promise.resolve(true),
      currentRootFolderId: rootFolderId,
      currentSubFolderId: null,
      user: author,
      settings: { selectedModel: model, selectedSkill: "default", ttsAutoplay: false },
      favoriteConfig: null,
      locale: defaultLocale,
    },
  );
  expect(sent).toBe(true);
  const optimistic = getCachedMessages(threadId, rootFolderId, logger).find(
    (message) => message.role === ChatMessageRole.USER,
  );
  expect(optimistic).toMatchObject({ authorId: author.id, authorName });
  expect(canDeleteChatMessage({
    authorId: optimistic?.authorId,
    user: author,
    rootFolderId,
    canDeleteThread: false,
  })).toBe(true);
  if (!optimistic) {
    return;
  }

  let wire: WidgetData;
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: optimistic.id,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: false,
    logger,
    creditsT: creditsTranslation.scopedT(defaultLocale).t,
    locale: defaultLocale,
    wsEmit: (event, data) => {
      if (event === "message-created") {
        wire = data?.responseData;
      }
      return { delivered: true, relayed: false, dropped: false };
    },
    emitTitle: () => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  InitialEventsHandler.emitUserMessage({
    userMessageId: optimistic.id,
    threadId,
    operation: "send",
    effectiveParentMessageId: null,
    effectiveContent: content,
    model,
    skill: null,
    user: author,
    author: { authorId: author.id, authorName },
    dbWriter: ctx.dbWriter,
    logger,
  });
  const { GET } = definitions;
  const patch = buildEventFieldSchema(
    GET.responseSchema,
    GET.events?.["message-created"].responseFields,
  ).parse(wire);
  const updated = applyPartialToCache({ messages: [optimistic] }, patch, true);
  expect(updated).toMatchObject({ messages: [{ authorId: author.id, authorName }] });
  const viewerCache = applyPartialToCache({ messages: [] }, patch, true);
  expect(viewerCache).toMatchObject({ messages: [{ authorId: author.id, authorName }] });
  const viewerMessage = GET.responseSchema.pick({ messages: true }).parse(viewerCache).messages[0];
  expect(canDeleteChatMessage({
    authorId: viewerMessage?.authorId,
    user: reader,
    rootFolderId,
    canDeleteThread: false,
  })).toBe(false);
  expect(canDeleteChatMessage({
    authorId: viewerMessage?.authorId,
    user: reader,
    rootFolderId,
    canDeleteThread: true,
  })).toBe(true);
});
