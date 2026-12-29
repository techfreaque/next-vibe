import { expect, it, mock } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatMessageRole } from "../../../chat/enum";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { getChatModelById } from "../../models";
import { ChatModelId } from "../../models-definitions";
import {
  buildCurrentUserChatMessage,
  buildMessageContext,
  type HistoryPreparationTiming,
} from "./history";

it("continues as the replacement assistant with the original attachments", async () => {
  const threadId = crypto.randomUUID();
  const request = "Put both images side by side.";
  const attachments = ["blue.png", "green.png"].map((filename) => ({
    id: crypto.randomUUID(),
    filename,
    url: buildStorageFilePath(threadId, filename),
    mimeType: "image/png",
    size: 1,
  }));
  const userMessage = buildCurrentUserChatMessage({
    id: crypto.randomUUID(),
    threadId,
    parentId: null,
    role: ChatMessageRole.USER,
    content: request,
    metadata: { attachments },
    authorId: null,
  });
  const previousReply = {
    ...userMessage,
    id: crypto.randomUUID(),
    parentId: userMessage.id,
    role: ChatMessageRole.ASSISTANT,
    content: "I won't put them together.",
    metadata: null,
    isAI: true,
  };
  const params = {
    operation: "answer-as-ai",
    threadId,
    parentMessageId: previousReply.id,
    locale: defaultLocale,
    content: "",
    role: ChatMessageRole.ASSISTANT,
    userId: undefined,
    isIncognito: true,
    rootFolderId: DefaultFolderId.INCOGNITO,
    messageHistory: [userMessage, previousReply],
    logger: createEndpointLogger(false, defaultLocale),
    timezone: "UTC",
    userMessageId: null,
    upcomingAssistantMessageId: crypto.randomUUID(),
    upcomingAssistantMessageCreatedAt: new Date(),
    modelConfig: getChatModelById(ChatModelId.GLM_5_3_UNCENSORED),
    trailingSystemMessage: "",
    toolExecutionContext: rootlessToolExecutionContext(),
  } satisfies Parameters<typeof buildMessageContext>[0];

  const reportHistoryPreparation =
    mock<(timing: HistoryPreparationTiming) => void>(() => undefined);
  const messages = await buildMessageContext({ ...params, reportHistoryPreparation });
  expect(reportHistoryPreparation).toHaveBeenCalledWith({
    historySource: "client",
    historyMessageCount: 2,
    branchReadMs: undefined,
    attachmentReadMs: undefined,
    attachmentReadCount: undefined,
    conversionMs: expect.any(Number),
    convertedMessageCount: 2,
    firstTurn: false,
    attachments: [
      expect.objectContaining({ kind: "image", bytes: 1 }),
      expect.objectContaining({ kind: "image", bytes: 1 }),
    ],
  });
  expect(messages.filter((message) => message.role !== "system").map((message) => message.role)).toEqual([
    "user",
    "assistant",
  ]);
  const originalRequest = messages.find((message) => message.role === "user");
  expect(JSON.stringify(originalRequest)).toContain(request);
  for (const { url } of attachments) {
    expect(JSON.stringify(originalRequest)).toContain(url);
  }
  expect(messages.at(-1)?.content).toContain("Continue as the assistant.");
  expect(messages.at(-1)?.content).toContain("attempt it yourself with the available tools");

  const directReply = await buildMessageContext({
    ...params,
    parentMessageId: userMessage.id,
    messageHistory: [userMessage],
  });
  expect(directReply.at(-1)?.role).toBe("user");
});

it("puts a sent attachment in the prompt when there is no caption", async () => {
  const messages = await buildMessageContext({
    operation: "send",
    threadId: crypto.randomUUID(),
    parentMessageId: null,
    locale: defaultLocale,
    content: "",
    role: ChatMessageRole.USER,
    userId: undefined,
    isIncognito: true,
    rootFolderId: DefaultFolderId.INCOGNITO,
    userMessageMetadata: {
      attachments: [{
        id: crypto.randomUUID(),
        filename: "notes.txt",
        mimeType: "text/plain",
        size: 12,
        url: "",
        data: Buffer.from("sample notes").toString("base64"),
      }],
    },
    logger: createEndpointLogger(false, defaultLocale),
    timezone: "UTC",
    userMessageId: crypto.randomUUID(),
    upcomingAssistantMessageId: crypto.randomUUID(),
    upcomingAssistantMessageCreatedAt: new Date(),
    modelConfig: getChatModelById(ChatModelId.GLM_5_3_UNCENSORED),
    trailingSystemMessage: "",
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const user = messages.find((message) => message.role === "user");
  expect(JSON.stringify(user)).toContain("sample notes");
});
