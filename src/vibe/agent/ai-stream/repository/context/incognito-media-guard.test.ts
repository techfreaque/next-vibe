/**
 * No picture, sound, video or file of an incognito chat reaches a model as
 * text, whichever tool used or made it. The tools come from the list the chat
 * itself works with, so a new media tool is covered the day it is added.
 */
import { describe, expect, it } from "bun:test";
import type { ModelMessage } from "ai";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  CHAT_MEDIA_TOOLS,
  chatMediaFieldTexts,
} from "next-vibe/platforms/ai/chat-arguments";

import type { ChatMessage, ToolCall } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  chatMediaNames,
  startChatMediaNames,
} from "../../../chat/storage/chat-media-names";
import { getChatModelById } from "../../models";
import { ChatModelId } from "../../models-definitions";
import { toAiSdkMessages } from "./convert";
import { nameStepMedia } from "./step-media-names";
import { liveExecuteToolOutput, toolOutputForModel } from "./tool-output";

/** A name and a description fit; the smallest file here is 80,000 long. */
const LONGEST_TEXT = 1_500;
const logger = createEndpointLogger(false, defaultLocale);
const threadId = "00000000-0000-4000-8000-0000000000c0";

function file(head: readonly number[], fill: string): string {
  return Buffer.concat([
    Buffer.from(head),
    Buffer.alloc(60_000, fill),
  ]).toString("base64");
}
const png = file([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "picture");
const mp3 = file([0x49, 0x44, 0x33, 0x04], "sound");
const mp4 = file(
  [0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d],
  "video",
);
const pdf = file([0x25, 0x50, 0x44, 0x46, 0x2d], "document");
const uri = (type: string, data: string): string =>
  `data:${type};base64,${data}`;
const everyFile = [png, mp3, mp4, pdf];

/** Every form in which a tool hands back a file. */
const results: Record<string, WidgetData> = {
  parts: {
    type: "content",
    value: [
      { type: "text", text: "small.jpg, 640x480" },
      { type: "file", data: { type: "data", data: png }, mediaType: "image/png" },
    ],
  },
  "older parts": {
    type: "content",
    value: [{ type: "image-data", data: png, mediaType: "image/png" }],
  },
  blocks: {
    isContentResponse: true,
    content: [{ type: "image", data: png, mimeType: "image/png" }],
  },
  picture: { imageUrl: uri("image/png", png), creditCost: 1 },
  sound: { file: uri("audio/mpeg", mp3), mediaType: "audio/mpeg" },
  video: { videoUrl: uri("video/mp4", mp4), durationSeconds: 4 },
  document: { document: uri("application/pdf", pdf) },
  "bare base64": { image: png, audio: mp3, clip: mp4, pdf },
  "inside a text": { markdown: `Done: ![x](${uri("image/png", png)}) Bye.` },
  "in a list": { items: [{ url: uri("image/png", png) }, png] },
};

function row(
  index: number,
  role: ChatMessage["role"],
  content: string | null,
  metadata: ChatMessage["metadata"] = {},
): ChatMessage {
  return {
    id: `00000000-0000-4000-8000-0000000000c${String(index)}`,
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

function incognito(): ReturnType<typeof rootlessToolExecutionContext> {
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
    true,
  );
  return context;
}

/** Every string of a request that a model reads as text. */
function texts(value: WidgetData | ModelMessage | ModelMessage[], found: string[] = []): string[] {
  if (typeof value === "string") {
    found.push(value);
  } else if (Array.isArray(value)) {
    for (const entry of value) {
      texts(entry, found);
    }
  } else if (value && typeof value === "object" && !(value instanceof Date)) {
    const isMediaPart =
      "type" in value &&
      (value.type === "file" || value.type === "image") &&
      ("mediaType" in value || "image" in value);
    if (!isMediaPart) {
      for (const entry of Object.values(value)) {
        texts(entry, found);
      }
    }
  }
  return found;
}

function expectNoBytes(messages: ModelMessage[]): void {
  const found = texts(messages);
  expect(found.length).toBeGreaterThan(0);
  expect(Math.max(...found.map((text) => text.length))).toBeLessThan(
    LONGEST_TEXT,
  );
  const all = found.join("\n");
  for (const bytes of everyFile) {
    expect(all).not.toContain(bytes.slice(0, 120));
  }
}

/** The arguments of a call with the bytes in every media field it has. */
function argumentsOf(toolName: string): Record<string, WidgetData> {
  const picture = uri("image/png", png);
  return {
    prompt: "make it red",
    ...Object.fromEntries(
      [...chatMediaFieldTexts(toolName).keys()].map((field) => [
        field,
        field === "frameReferences"
          ? [{ url: picture, role: "first" }]
          : field.endsWith("Urls")
            ? [picture, uri("video/mp4", mp4)]
            : /audio/i.test(field)
              ? uri("audio/mpeg", mp3)
              : /video/i.test(field)
                ? uri("video/mp4", mp4)
                : picture,
      ]),
    ),
  };
}

const models = {
  "a model that sees pictures": getChatModelById(ChatModelId.GLM_5_3_FLASH),
  "a model that reads text": getChatModelById(
    ChatModelId.GLM_5_3_FLASH_UNCENSORED,
  ),
};

for (const [reader, model] of Object.entries(models)) {
  describe(`an incognito request to ${reader}`, () => {
    for (const toolName of CHAT_MEDIA_TOOLS) {
      for (const [form, result] of Object.entries(results)) {
        it(`${toolName} (${form}): stored calls and results carry names only`, async () => {
          const input = argumentsOf(toolName);
          const direct: ToolCall = {
            toolCallId: "direct",
            toolName,
            args: input,
            result,
          };
          const wrapped: ToolCall = {
            toolCallId: "wrapped",
            toolName: "execute-tool",
            args: { toolName, input },
            result: { result, durationMs: 12 },
          };
          expectNoBytes(
            await toAiSdkMessages(
              [
                row(1, ChatMessageRole.USER, "Use the picture."),
                row(2, ChatMessageRole.TOOL, null, { toolCall: direct }),
                row(3, ChatMessageRole.TOOL, null, { toolCall: wrapped }),
                // A chat damaged before the fix: the answer holds the bytes.
                row(
                  4,
                  ChatMessageRole.ASSISTANT,
                  `Here: ![picture](${uri("image/png", png)})`,
                ),
                row(5, ChatMessageRole.USER, "And now?"),
              ],
              logger,
              "UTC",
              DefaultFolderId.INCOGNITO,
              model,
              false,
              incognito(),
            ),
          );
        });
      }

      it(`${toolName}: two calls in one turn stay small before each step`, async () => {
        const context = incognito();
        const names = chatMediaNames(context);
        const request: ModelMessage[] = [
          { role: "user", content: "Do both steps." },
        ];
        for (const [step, form] of ["parts", "picture"].entries()) {
          const toolCallId = `call-${String(step)}`;
          request.push(
            ...(await nameStepMedia(
              [
                {
                  role: "assistant",
                  content: [
                    {
                      type: "tool-call",
                      toolCallId,
                      toolName: "execute-tool",
                      input: { toolName, input: argumentsOf(toolName) },
                    },
                  ],
                },
                {
                  role: "tool",
                  content: [
                    {
                      type: "tool-result",
                      toolCallId,
                      toolName: "execute-tool",
                      output: await toolOutputForModel(
                        await liveExecuteToolOutput(
                          { result: results[form] ?? null },
                          model,
                          logger,
                          names,
                        ),
                        names,
                        model.contextWindow,
                      ),
                    },
                  ],
                },
              ],
              names,
            )),
          );
          expectNoBytes(request);
        }
      });
    }
  });
}
