import { expect, it } from "bun:test";

import type { NativeEvent } from "../../../../../coding-agent/runtime/native-events";
import { OpenCodeNativeMapper } from "../mapper";
import { openCodeConfig } from "../sandbox";

it("maps ACP reasoning, content and usage without emitting an artificial cursor or provider cost", () => {
  const events: NativeEvent[] = [];
  const mapper = new OpenCodeNativeMapper((event) => events.push(event));
  mapper.open("ses_synthetic", "opencode-go/synthetic");
  for (const [sessionUpdate, text] of [
    ["agent_thought_chunk", "Consider."],
    ["agent_message_chunk", "Result."],
    ["user_message_chunk", "Ignore prompt echo."],
  ]) {
    mapper.update({
      sessionId: "ses_synthetic",
      update: {
        sessionUpdate: sessionUpdate ?? "",
        content: { type: "text", text: text ?? "" },
      },
    });
  }
  expect(
    mapper.settle({
      stopReason: "end_turn",
      usage: {
        inputTokens: 20,
        outputTokens: 2,
        cachedReadTokens: 4,
        cachedWriteTokens: 1,
      },
    }),
  ).toEqual({ status: "completed" });
  mapper.finish("completed");
  expect(events).toEqual([
    {
      type: "session",
      sessionId: "ses_synthetic",
      model: "opencode-go/synthetic",
    },
    { type: "reasoning-delta", blockId: "opencode-1", text: "Consider." },
    { type: "reasoning-end", blockId: "opencode-1" },
    { type: "text-delta", blockId: "opencode-2", text: "Result." },
    {
      type: "usage",
      scope: "turn",
      usage: {
        inputTokens: 15,
        outputTokens: 2,
        cacheReadTokens: 4,
        cacheWriteTokens: 1,
      },
    },
    { type: "text-end", blockId: "opencode-2" },
    { type: "turn-end", status: "completed", finalText: "Result." },
  ]);
});

it("keeps credential and file interpolation inert in the system prompt", () => {
  const prompt =
    "Use literal {env:OPENCODE_API_KEY} and {file:/profile/data/example}.";
  const config = openCodeConfig("opencode-go/synthetic", prompt);
  expect(config).not.toContain("{env:");
  expect(config).not.toContain("{file:");
  expect(JSON.parse(config)).toMatchObject({
    agent: { build: { prompt, tools: { "*": false } } },
  });
});
