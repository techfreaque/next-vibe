import { expect, it } from "bun:test";
import { IMAGE_GEN_ALIAS } from "next-vibe/agent/media/image-generation/constants";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ChatMessage, ToolCall } from "../../../db";
import { ChatMessageRole } from "../../../enum";
import { withCompactVerdicts } from "./compact-verdicts";
import { getCompactDisplay, getResultSummary } from "./widget/tool-call-view";

const guest: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.PUBLIC],
};

function message(toolCall?: ToolCall): ChatMessage {
  const at = new Date("2027-01-02T10:00:00Z");
  return {
    id: crypto.randomUUID(),
    threadId: "00000000-0000-4000-8000-000000000003",
    role: toolCall ? ChatMessageRole.TOOL : ChatMessageRole.USER,
    isAI: Boolean(toolCall),
    content: toolCall ? null : "A harbor, please",
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    model: null,
    skill: null,
    metadata: toolCall ? { toolCall } : {},
    upvotes: 0,
    downvotes: 0,
    createdAt: at,
    updatedAt: at,
  };
}

it("tells a page without definitions what it would say with them", async () => {
  const picture: ToolCall = {
    toolCallId: "picture",
    toolName: "execute-tool",
    args: { toolName: IMAGE_GEN_ALIAS, input: { prompt: "A harbor" } },
    result: { result: { imageUrl: "/harbor.png", creditCost: 1 } },
    status: "completed",
  };
  const closed: ToolCall = {
    toolCallId: "closed",
    toolName: "cortex-read",
    args: {},
    status: "completed",
  };
  const unknown: ToolCall = { ...closed, toolName: "no-such-tool" };
  const question = message();

  const shown = await withCompactVerdicts(
    [question, ...[picture, closed, unknown].map(message)],
    {
      locale: defaultLocale,
      user: guest,
      logger: createEndpointLogger(false, defaultLocale),
    },
  );
  const calls = shown.flatMap(({ metadata }) => metadata?.toolCall ?? []);

  expect(shown[0]).toBe(question);
  expect(calls.map(({ compact }) => compact?.display)).toEqual([
    "open",
    "row",
    undefined,
  ]);
  const nothingLoaded = new Map();
  expect(getCompactDisplay(calls[0]!, nothingLoaded)).toBe("open");
  expect(getResultSummary(calls[0]!, nothingLoaded)).toEqual(
    calls[0]?.compact?.results,
  );
  expect(calls[0]?.compact?.results).toBeDefined();
});
