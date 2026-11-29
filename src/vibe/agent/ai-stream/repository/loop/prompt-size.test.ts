import { expect, it } from "bun:test";

import { summarizePromptSize, summarizePromptToolHistory } from "./prompt-size";

it("counts unanswered, unmatched and reused calls without exposing tool input or IDs", () => {
  const summary = summarizePromptToolHistory([
    {
      role: "assistant",
      content: [
        { type: "tool-call", toolCallId: "a", toolName: "one", input: {} },
        { type: "tool-call", toolCallId: "a", toolName: "one", input: {} },
      ],
    },
    {
      role: "tool",
      content: [
        {
          type: "tool-result",
          toolCallId: "a",
          toolName: "one",
          output: { type: "text", value: "private" },
        },
        {
          type: "tool-result",
          toolCallId: "b",
          toolName: "two",
          output: { type: "text", value: "private" },
        },
      ],
    },
  ]);
  expect(summary).toEqual({
    calls: 2,
    results: 2,
    unanswered: 1,
    unmatchedResults: 1,
    reusedCallIds: 1,
  });
});

it("distinguishes tool-result text from inline media without logging either payload", () => {
  const text = { type: "text", text: "private tool result" };
  const image = {
    type: "image-data",
    mediaType: "image/png",
    data: "eHh4".repeat(2_000),
  };
  const summary = summarizePromptSize(undefined, [
    {
      role: "tool",
      content: [
        {
          type: "tool-result",
          toolCallId: "call-fixture",
          toolName: "execute-tool",
          output: {
            type: "content",
            value: [
              { type: "text", text: text.text },
              { type: "image-data", mediaType: image.mediaType, data: image.data },
            ],
          },
        },
      ],
    },
  ]);
  expect(summary.streamFailureEvidence.toolResultContentCharsByType).toEqual({
    text: JSON.stringify(text).length,
    "image-data": JSON.stringify(image).length,
  });
  expect(JSON.stringify(summary)).not.toContain(text.text);
  expect(JSON.stringify(summary)).not.toContain(image.data);
});
