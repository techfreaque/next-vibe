/**
 * A stored call that used an incognito picture holds the whole picture as an
 * argument. Atlas 2026-12-27: after a Confirm it went to the chat model as
 * text, 225,000 tokens and 3.3 credits for a turn that costs 0.2.
 */
import { expect, it } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ChatMessage, ToolCall } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { startChatMediaNames } from "../../../chat/storage/chat-media-names";
import { buildNativeHistory } from "../../providers/native-agent/structured-history";
import { getChatModelById } from "../../models";
import { ChatModelId } from "../../models-definitions";
import { toAiSdkMessages } from "./convert";

const bytes = Buffer.alloc(200_000, "picture").toString("base64");
const picture = `data:image/png;base64,${bytes}`;
const threadId = "00000000-0000-4000-8000-0000000000b0";
const logger = createEndpointLogger(false, defaultLocale);

function message(
  index: number,
  role: ChatMessage["role"],
  metadata: ChatMessage["metadata"],
  content: string | null = null,
): ChatMessage {
  return {
    id: `00000000-0000-4000-8000-0000000000b${String(index)}`,
    threadId,
    role,
    content,
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: role !== ChatMessageRole.USER,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata,
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(1_700_000_000_000 + index),
    updatedAt: new Date(1_700_000_000_000 + index),
  };
}

const input = {
  prompt: "make the sky red",
  model: "flux-3-klein",
  inputMediaUrl: picture,
};
const wrapped: ToolCall = {
  toolCallId: "call-1",
  toolName: "execute-tool",
  args: { toolName: "generate_image", input },
};
const direct: ToolCall = {
  toolCallId: "call-1",
  toolName: "generate_image",
  args: input,
};
const outcomes: Record<string, Partial<ToolCall>> = {
  approved: { isConfirmed: true, result: { result: { text: "done" } } },
  waiting: { waitingForConfirmation: true },
  deferred: { isDeferred: true, result: { result: { text: "done" } } },
};

function chat(toolCall: ToolCall): ChatMessage[] {
  return [
    message(1, ChatMessageRole.USER, {
      attachments: [
        {
          id: "beach",
          url: "",
          data: bytes,
          filename: "beach.png",
          mimeType: "image/png",
          size: 200_000,
        },
      ],
    }, "Edit this picture."),
    message(2, ChatMessageRole.TOOL, { toolCall }),
    message(3, ChatMessageRole.USER, {}, "And now green."),
  ];
}

for (const [form, call] of Object.entries({ wrapped, direct })) {
  for (const [outcome, extra] of Object.entries(outcomes)) {
    for (const mode of ["inline", "estimate"] as const) {
      it(`hands a ${outcome} ${form} call back without the picture's bytes (${mode})`, async () => {
        const context = rootlessToolExecutionContext();
        startChatMediaNames(
          context,
          {
            isPublic: true,
            leadId: "33333333-3333-4333-8333-333333333333",
            roles: [UserPermissionRole.PUBLIC],
          },
          defaultLocale,
          logger,
        );
        const messages = await toAiSdkMessages(
          chat({ ...call, ...extra }),
          logger,
          "UTC",
          DefaultFolderId.INCOGNITO,
          getChatModelById(ChatModelId.GLM_5_3_FLASH_UNCENSORED),
          false,
          context,
          defaultLocale,
          mode,
        );
        const calls = messages.flatMap((entry) =>
          entry.role === "assistant" && Array.isArray(entry.content)
            ? entry.content.filter((part) => part.type === "tool-call")
            : [],
        );
        expect(calls).toHaveLength(1);
        const sent = JSON.stringify(calls);
        expect(sent.length).toBeLessThan(1_000);
        expect(sent).toContain(mode === "inline" ? ".png" : "image/png");
        // As text nowhere; the picture itself still goes out as a picture.
        const text = JSON.stringify(
          messages.map((entry) =>
            Array.isArray(entry.content)
              ? entry.content.filter(
                  (part) => part.type !== "image" && part.type !== "file",
                )
              : entry.content,
          ),
        );
        expect(text).not.toContain(bytes.slice(0, 200));
      });
    }
  }
}

it("hands it to a native agent without the bytes", async () => {
  const { history } = await buildNativeHistory(
    chat({ ...wrapped, ...outcomes["approved"] }),
    () => "beach.png",
  );
  expect(JSON.stringify(history)).not.toContain(bytes.slice(0, 200));
});
