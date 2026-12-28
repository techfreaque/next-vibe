import { describe, expect, it } from "bun:test";

import type { ChatMessage } from "../../../../db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../enum";
import { getStreamProgressTarget } from "./stream-progress";

const user = {
  id: "question",
  role: ChatMessageRole.USER,
  content: "Question",
  metadata: {},
};
const assistant = {
  id: "assistant",
  role: ChatMessageRole.ASSISTANT,
  content: "",
  metadata: {},
};
const tool = {
  id: "tool",
  role: ChatMessageRole.TOOL,
  content: null,
  metadata: { toolCall: { toolCallId: "call", toolName: "search", args: {} } },
};

function whileStreaming(
  ...messages: Pick<ChatMessage, "id" | "role" | "content" | "metadata">[]
): ReturnType<typeof getStreamProgressTarget> {
  return getStreamProgressTarget(messages, ThreadStreamingState.STREAMING);
}

describe("chat stream progress", () => {
  it("shows at the thread level before there is an assistant row", () => {
    expect(whileStreaming()).toEqual({ location: "thread" });
    expect(whileStreaming(user)).toEqual({ location: "thread" });
  });

  it("moves into the empty assistant row when the thread is streaming", () => {
    expect(whileStreaming(user, assistant)).toEqual({
      location: "message",
      messageId: assistant.id,
    });
  });

  it("targets an optimistic assistant row before the thread state updates", () => {
    expect(
      getStreamProgressTarget(
        [
          user,
          {
            ...assistant,
            metadata: { isOptimistic: true, isStreaming: true },
          },
        ],
        ThreadStreamingState.IDLE,
      ),
    ).toEqual({ location: "message", messageId: assistant.id });
  });

  it("keeps working while a parked turn waits for its next step", () => {
    const waiting = (
      ...messages: Pick<ChatMessage, "id" | "role" | "content" | "metadata">[]
    ): ReturnType<typeof getStreamProgressTarget> =>
      getStreamProgressTarget(messages, ThreadStreamingState.WAITING);
    const returned = {
      ...tool,
      metadata: { toolCall: { ...tool.metadata.toolCall, result: "found" } },
    };
    expect(waiting(user, assistant, returned)).toEqual({
      location: "message",
      messageId: tool.id,
    });
    // A tool that still runs in the background, and an answer that is there.
    expect(waiting(user, assistant, tool)).toBeNull();
    expect(
      waiting(user, assistant, returned, { ...assistant, content: "Done." }),
    ).toBeNull();
  });

  it.each([" \n", "<think>\n"])(
    "keeps waiting inside the assistant row through %j",
    (content) => {
      expect(whileStreaming(user, { ...assistant, content })).toEqual({
        location: "message",
        messageId: assistant.id,
      });
    },
  );

  it.each([
    "<think>Working",
    "<think>Working</think>",
    "Answer",
    "<think>Working</think>Answer",
  ])("hides as soon as the assistant renders %s", (content) => {
    // Real stream rows can have output before carrying isStreaming metadata.
    expect(whileStreaming(user, { ...assistant, content })).toBeNull();
  });

  it("hides for a running tool, shows once the step's tools returned, and resumes for an empty follow-up step", () => {
    const result = {
      ...tool,
      metadata: { toolCall: { ...tool.metadata.toolCall, result: "Found" } },
    };
    const followUp = { ...assistant, id: "follow-up" };
    expect(whileStreaming(user, assistant, tool)).toBeNull();
    // The step's tools returned: the model works on its next step, which has
    // no assistant row until its first output.
    expect(whileStreaming(user, assistant, result)).toEqual({
      location: "message",
      messageId: result.id,
    });
    // A sibling tool of the same step is still running and shows its own state.
    expect(whileStreaming(user, assistant, tool, result)).toBeNull();
    expect(
      whileStreaming(user, assistant, {
        ...result,
        metadata: {
          toolCall: {
            ...result.metadata.toolCall,
            waitingForConfirmation: true,
          },
        },
      }),
    ).toBeNull();
    expect(
      whileStreaming(user, assistant, {
        ...result,
        metadata: {
          toolCall: { ...result.metadata.toolCall, isPartial: true },
        },
      }),
    ).toBeNull();
    expect(whileStreaming(user, assistant, result, followUp)).toEqual({
      location: "message",
      messageId: followUp.id,
    });
    expect(
      whileStreaming(user, assistant, result, {
        ...followUp,
        content: "Found it",
      }),
    ).toBeNull();
  });

  it("distinguishes a new prompt from queued prompts and earlier replies", () => {
    const answer = { ...assistant, content: "Earlier reply" };
    expect(whileStreaming(user, answer, user)).toEqual({ location: "thread" });
    expect(
      whileStreaming(user, answer, { ...user, metadata: { isQueued: true } }),
    ).toBeNull();
    expect(
      whileStreaming(user, assistant, {
        ...user,
        metadata: { isQueued: true },
      }),
    ).toEqual({ location: "message", messageId: assistant.id });
  });

  it("hides when idle or when compaction already has its own indicator", () => {
    expect(
      getStreamProgressTarget([user, assistant], ThreadStreamingState.IDLE),
    ).toBeNull();
    expect(
      whileStreaming(user, { ...assistant, metadata: { isCompacting: true } }),
    ).toBeNull();
  });
});
