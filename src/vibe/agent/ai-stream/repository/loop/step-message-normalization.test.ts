import { expect, it } from "bun:test";
import { type ModelMessage, modelMessageSchema } from "ai";
import { z } from "zod";

import { sanitizeStepMessages } from "./step-message-normalization";

it("preserves the former JSON round trip for bulk tool output, dates and marker strings", async () => {
  const text = 'quoted "output" with emoji 🐱 and a newline\n'.repeat(10_000);
  const messages: ModelMessage[] = [
    { role: "user", content: "\u00001" },
    {
      role: "assistant",
      content: [
        {
          type: "tool-call",
          toolName: "run-code",
          toolCallId: "example",
          input: {
            date: new Date("2026-12-27T08:57:04.706Z"),
            optional: undefined,
            nested: [undefined, "\u00000"],
          },
        },
      ],
    },
    {
      role: "tool",
      content: [
        {
          type: "tool-result",
          toolName: "run-code",
          toolCallId: "example",
          output: {
            type: "json",
            value: { text, "\u00000": "\u00002" },
          },
        },
      ],
    },
  ];
  const expected = z.array(modelMessageSchema).parse(
    JSON.parse(JSON.stringify(messages)),
  );
  expect(await sanitizeStepMessages(messages, () => undefined)).toEqual(expected);
});

it("retains SDK-native files if their JSON form fails validation", async () => {
  const messages: ModelMessage[] = [
    {
      role: "user",
      content: [
        {
          type: "file",
          mediaType: "image/png",
          data: { type: "data", data: Uint8Array.of(1, 2, 3) },
        },
      ],
    },
  ];
  expect(await sanitizeStepMessages(messages, () => undefined)).toBe(messages);
});

it("lets other work run while it reads a long chat", async () => {
  const messages: ModelMessage[] = Array.from({ length: 4000 }, (...[, i]) => ({
    role: "assistant",
    content: Array.from({ length: 10 }, () => ({
      type: "text",
      text: `part of message ${String(i)}`,
    })),
  }));
  let turns = 0;
  const count = setInterval(() => {
    turns++;
  }, 0);
  const cleaned = await sanitizeStepMessages(messages, () => undefined);
  clearInterval(count);
  expect(cleaned).toEqual(messages);
  expect(turns).toBeGreaterThan(1);
});
