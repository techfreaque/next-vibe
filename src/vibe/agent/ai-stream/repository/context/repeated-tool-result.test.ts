import { describe, expect, it } from "bun:test";
import type { ModelMessage, ToolResultPart } from "ai";

import {
  noteRepeatedToolResults,
  REPEATED_TOOL_RESULT_NOTE,
} from "./repeated-tool-result";

function search(
  id: string,
  query: string,
  output: ToolResultPart["output"],
): ModelMessage[] {
  const toolName = "execute-tool";
  return [
    { role: "user", content: `Question ${id}` },
    {
      role: "assistant",
      content: [
        {
          type: "tool-call",
          toolCallId: id,
          toolName,
          input: { toolName: "web-search", input: { query } },
        },
      ],
    },
    {
      role: "tool",
      content: [{ type: "tool-result", toolCallId: id, toolName, output }],
    },
  ];
}

const found = (value: string): ToolResultPart["output"] => ({
  type: "text",
  value,
});

function outputs(messages: ModelMessage[]): ToolResultPart["output"][] {
  return messages.flatMap((message) =>
    message.role === "tool"
      ? message.content.flatMap((part) =>
          part.type === "tool-result" ? [part.output] : [],
        )
      : [],
  );
}

describe("noteRepeatedToolResults", () => {
  it("notes every repeat of a call that brought the same result, across messages", () => {
    const messages = [
      ...search("a", "lighthouse history", found("five results")),
      ...search("b", "lighthouse history", found("five results")),
      ...search("c", "lighthouse history", found("five results")),
    ];
    expect(outputs(noteRepeatedToolResults(messages))).toEqual([
      found("five results"),
      found(`five results${REPEATED_TOOL_RESULT_NOTE}`),
      found(`five results${REPEATED_TOOL_RESULT_NOTE}`),
    ]);
  });

  it("leaves other arguments, new results, errors and files alone", () => {
    const file: ToolResultPart["output"] = {
      type: "content",
      value: [
        { type: "text", text: "one picture" },
        { type: "image-data", data: "AAAA", mediaType: "image/png" },
      ],
    };
    const failed: ToolResultPart["output"] = {
      type: "error-text",
      value: "timeout",
    };
    const messages = [
      ...search("a", "first words", found("five results")),
      ...search("b", "other words", found("five results")),
      ...search("c", "first words", found("newer results")),
      ...search("d", "broken", failed),
      ...search("e", "broken", failed),
      ...search("f", "picture", file),
      ...search("g", "picture", file),
    ];
    expect(noteRepeatedToolResults(messages)).toBe(messages);
  });

  it("maps a history that already carries the note to the same text", () => {
    const once = noteRepeatedToolResults([
      ...search("a", "same", { type: "json", value: { hits: 5 } }),
      ...search("b", "same", { type: "json", value: { hits: 5 } }),
    ]);
    expect(noteRepeatedToolResults(once)).toBe(once);
    const later = [
      ...once,
      ...search("c", "same", { type: "json", value: { hits: 5 } }),
    ];
    expect(outputs(noteRepeatedToolResults(later)).at(-1)).toEqual(
      found(`{"hits":5}${REPEATED_TOOL_RESULT_NOTE}`),
    );
  });
});
