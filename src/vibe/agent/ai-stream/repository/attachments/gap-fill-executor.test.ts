import { expect, spyOn, test } from "bun:test";

import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { createMessagesEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import { IMAGE_GEN_ALIAS } from "../../../media/image-generation/constants";
import { chatModelOptions } from "../../models";
import { MessageDbWriter } from "../messages/message-db-writer";
import { BridgeCall } from "./bridge-call";
import { GapFillExecutor } from "./gap-fill-executor";

test("an attached and a generated picture are described at the same time", async () => {
  const textModel = chatModelOptions.find(
    (model) => !model.inputs.includes("image"),
  );
  if (!textModel) {
    expect.unreachable("the catalog has no text-only chat model");
  }
  const logger = createEndpointLogger(false, Date.now(), defaultLocale);
  const user: JwtPayloadType = {
    isPublic: false,
    id: "00000000-0000-4000-8000-000000000003",
    leadId: "00000000-0000-4000-8000-000000000001",
    roles: [UserPermissionRole.CUSTOMER],
  };
  const toolExecutionContext = rootlessToolExecutionContext();
  const dbWriter = new MessageDbWriter(
    true,
    logger,
    creditsScopedTranslation.scopedT(defaultLocale).t,
    defaultLocale,
    createMessagesEmitter(logger, user, {
      threadId: "00000000-0000-4000-8000-000000000002",
      rootFolderId: DefaultFolderId.PRIVATE,
    }),
    () => undefined,
    toolExecutionContext,
  );

  // The attachment is described only once the generated picture has started.
  const toolMediaStarted = Promise.withResolvers<void>();
  const order: string[] = [];
  const attachment = spyOn(BridgeCall, "bridgeAttachment").mockImplementation(
    async () => {
      order.push("attachment started");
      await toolMediaStarted.promise;
      order.push("attachment described");
      return "a red square";
    },
  );
  const toolMedia = spyOn(BridgeCall, "bridgeMediaUrl").mockImplementation(
    async () => {
      order.push("tool media started");
      toolMediaStarted.resolve();
      return "a blue circle";
    },
  );
  try {
    const messages = await GapFillExecutor.runGapFill({
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Compare them" },
            { type: "image", image: "aGVsbG8=", mediaType: "image/png" },
          ],
        },
        {
          role: "tool",
          content: [
            {
              type: "tool-result",
              toolCallId: "call-1",
              toolName: IMAGE_GEN_ALIAS,
              output: {
                type: "json",
                value: { imageUrl: "https://example.com/circle.png" },
              },
            },
          ],
        },
      ],
      chatHistory: [],
      activeModel: textModel,
      bridgeContext: { skill: null, favorite: null },
      dbWriter,
      abortSignal: new AbortController().signal,
      isIncognito: true,
      logger,
      user,
      locale: defaultLocale,
      toolExecutionContext,
    });

    expect(order).toEqual([
      "attachment started",
      "tool media started",
      "attachment described",
    ]);
    expect(messages.map((message) => message.role)).toEqual(["user", "tool"]);
    expect(JSON.stringify(messages[0])).toContain("a red square");
    expect(JSON.stringify(messages[1])).toContain("a blue circle");
  } finally {
    attachment.mockRestore();
    toolMedia.mockRestore();
  }
}, 5000);
