import { expect, it } from "bun:test";

import {
  summarizePromptImages,
  summarizePromptSize,
  summarizePromptToolHistory,
} from "./prompt-size";

it("identifies prompt image positions, formats and lengths without retaining the inputs", () => {
  const privateUrl = "https://example.com/private/image.png";
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]).toString("base64");
  const summary = summarizePromptImages([
    { role: "system", content: "Private instructions" },
    {
      role: "user",
      content: [
        { type: "text", text: "Private text" },
        { type: "image", image: `data:image/png;base64,${jpeg}` },
        { type: "image", image: new URL(privateUrl) },
        {
          type: "file",
          mediaType: "image/webp",
          data: Uint8Array.from([1, 2, 3]),
        },
        { type: "image", image: "YmFkY" },
        { type: "image", image: privateUrl },
        { type: "image", image: privateUrl },
      ],
    },
  ]);

  expect(summary.count).toBe(6);
  expect(summary.urlCount).toBe(3);
  expect(summary.samples).toEqual([
    {
      messageIndex: 1,
      partIndex: 1,
      encoding: "data-url",
      declaredMediaType: "image/png",
      detectedMediaType: "image/jpeg",
      encodedChars: 8,
      encodedLengthRemainder: 0,
    },
    { messageIndex: 1, partIndex: 2, encoding: "url" },
    {
      messageIndex: 1,
      partIndex: 3,
      encoding: "binary",
      declaredMediaType: "image/webp",
      byteLength: 3,
    },
    {
      messageIndex: 1,
      partIndex: 4,
      encoding: "base64",
      detectedMediaType: null,
      encodedChars: 5,
      encodedLengthRemainder: 1,
    },
    { messageIndex: 1, partIndex: 5, encoding: "url" },
  ]);
  expect(JSON.stringify(summary)).not.toContain(privateUrl);
  expect(JSON.stringify(summary)).not.toContain(jpeg);
});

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

it("context overflow evidence carries text composition and the pre-call estimate", () => {
  const summary = summarizePromptSize("You are helpful.", [
    { role: "user", content: [{ type: "text", text: "Row 12, 34.5; ok!" }] },
  ]);
  const { textComposition, preCallEstimateTokens } =
    summary.streamFailureEvidence;
  expect(textComposition.chars).toBe("You are helpful.".length + 17);
  expect(textComposition.digits).toBe(5);
  expect(textComposition.asciiSymbols).toBe(5);
  expect(textComposition.latinWords).toBe(5);
  expect(preCallEstimateTokens).toBeGreaterThan(0);
  expect(JSON.stringify(summary)).not.toContain("Row 12");
});
