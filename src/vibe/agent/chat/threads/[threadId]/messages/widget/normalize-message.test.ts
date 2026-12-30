import { describe, expect, it } from "bun:test";

import type { ChatMessage } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import { splitThinking } from "./details-display";
import { normalizeMessage } from "./normalize-message";

function cached(id: string, content: string): ChatMessage {
  return {
    id,
    threadId: "thread",
    role: ChatMessageRole.ASSISTANT,
    content,
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: true,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {},
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date("2026-11-30T21:00:00Z"),
    updatedAt: new Date("2026-11-30T21:00:00Z"),
  };
}

describe("normalizeMessage", () => {
  it("maps the same cached message to the same object", () => {
    const message = cached("a1", "done");
    const first = normalizeMessage(message);
    expect(normalizeMessage(message)).toBe(first);
    expect(first).toEqual(message);
  });

  it("gives a replaced cached message a new object", () => {
    const message = cached("a2", "Hel");
    const first = normalizeMessage(message);
    const next = normalizeMessage({ ...message, content: "Hello" });
    expect(next).not.toBe(first);
    expect(next.content).toBe("Hello");
  });

  it("ends the reasoning of an answer that was stopped while it thought", () => {
    const open = cached("a3", "<think>GUI r\n");
    const stopped = { ...open, metadata: { finishReason: "stopped" } };
    expect(normalizeMessage(open).content).toBe("<think>GUI r\n");
    expect(splitThinking(normalizeMessage(stopped).content ?? "")).toEqual({
      thinking: ["GUI r"],
      thinkingOpen: false,
      text: "",
    });
  });
});
