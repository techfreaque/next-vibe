import { describe, expect, it } from "bun:test";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { resolveSendParentId } from "./send-parent";

let clock = Date.parse("2026-11-29T18:00:00Z");

function msg(
  id: string,
  role: ChatMessageRole,
  parentId: string | null,
  metadata: ChatMessage["metadata"] = {},
): ChatMessage {
  clock += 1000;
  return {
    id,
    threadId: "thread",
    role,
    content: "",
    parentId,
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
    createdAt: new Date(clock),
    updatedAt: new Date(clock),
  };
}

// Prod thread 48f1c9fe (2026-11-29): the turn after user message "u2" was
// stopped before any content. The server stored an error row under "u2"; the
// client still held its optimistic assistant placeholder under "u2".
const a1 = msg("a1", ChatMessageRole.ASSISTANT, null);
const u2 = msg("u2", ChatMessageRole.USER, "a1");
const placeholder = msg("placeholder", ChatMessageRole.ASSISTANT, "u2", {
  isStreaming: true,
  isOptimistic: true,
});
const stopped = msg("stopped", ChatMessageRole.ERROR, "u2");
const thread = [a1, u2, placeholder, stopped];

describe("resolveSendParentId", () => {
  it("chains a new message under the error row that ended the turn", () => {
    expect(
      resolveSendParentId({
        threadMessages: thread,
        explicitParentId: null,
        leafMessageId: "u2",
      }),
    ).toBe("stopped");
  });

  it("never names a client-only leaf", () => {
    expect(
      resolveSendParentId({
        threadMessages: thread,
        explicitParentId: null,
        leafMessageId: "placeholder",
      }),
    ).toBe("stopped");
  });

  it("uses the last saved tool while the next tool is still a preview", () => {
    const storedTool = msg("stored-tool", ChatMessageRole.TOOL, u2.id);
    const call = { toolCallId: "next-call", toolName: "tool-help", args: {} };
    const preview = msg("next-tool", ChatMessageRole.TOOL, storedTool.id, {
      toolCall: { ...call, isInputStreaming: true },
    });
    const context = {
      threadMessages: [a1, u2, storedTool, preview],
      explicitParentId: null,
      leafMessageId: preview.id,
    };
    expect(resolveSendParentId(context)).toBe(storedTool.id);
    expect(resolveSendParentId({ ...context, explicitParentId: preview.id }))
      .toBe(storedTool.id);
    const created = {
      ...preview,
      metadata: { toolCall: { ...call, isInputStreaming: false } },
    };
    expect(resolveSendParentId({
      ...context,
      threadMessages: [a1, u2, storedTool, created],
    })).toBe(created.id);
  });

  it("resolves a reply to a lingering placeholder to a stored row", () => {
    expect(
      resolveSendParentId({
        threadMessages: thread,
        explicitParentId: "placeholder",
        leafMessageId: "a1",
      }),
    ).toBe("stopped");
  });

  it("resolves a reply to a local error bubble to a stored row", () => {
    const localError = msg("local-error", ChatMessageRole.ERROR, "a1", {
      isLocalOnly: true,
    });
    expect(
      resolveSendParentId({
        threadMessages: [a1, localError],
        explicitParentId: "local-error",
        leafMessageId: "local-error",
      }),
    ).toBe("a1");
  });

  it("continues from the local error's saved work even when a sibling branch is newer", () => {
    const completedTool = msg("result", ChatMessageRole.TOOL, "u2");
    const localError = msg("local-error", ChatMessageRole.ERROR, completedTool.id, {
      isLocalOnly: true,
    });
    const newerBranch = msg("other-branch", ChatMessageRole.USER, completedTool.id);
    expect(
      resolveSendParentId({
        threadMessages: [...thread, completedTool, localError, newerBranch],
        explicitParentId: localError.id,
        leafMessageId: newerBranch.id,
      }),
    ).toBe(completedTool.id);
  });

  it("keeps an explicit stored parent as is (branching reply)", () => {
    expect(
      resolveSendParentId({
        threadMessages: thread,
        explicitParentId: "a1",
        leafMessageId: "stopped",
      }),
    ).toBe("a1");
  });

  it("keeps an explicit parent the cache does not know (server validates it)", () => {
    expect(
      resolveSendParentId({
        threadMessages: [],
        explicitParentId: "elsewhere",
        leafMessageId: null,
      }),
    ).toBe("elsewhere");
  });

  // Prod eJqPy_UiyvCN4EBp 2026-12-24: the parent was a message of another chat.
  it("keeps a send that names another chat's message on the open branch", () => {
    const sibling = msg("sibling", ChatMessageRole.USER, "a1");
    expect(
      resolveSendParentId({
        threadMessages: [...thread, sibling],
        explicitParentId: "elsewhere",
        leafMessageId: "u2",
      }),
    ).toBe("stopped");
  });

  it("returns null for an empty thread without explicit parent", () => {
    expect(
      resolveSendParentId({
        threadMessages: [],
        explicitParentId: null,
        leafMessageId: null,
      }),
    ).toBeNull();
  });
});
