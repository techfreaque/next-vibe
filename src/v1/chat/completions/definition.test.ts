import { describe, expect, test } from "bun:test";

import definitions from "./definition";

describe("POST /v1/chat/completions request schema", () => {
  test("accepts null for unset OpenAI parameters, as OpenAI SDK clients send them", () => {
    const parsed = definitions.POST.requestSchema.safeParse({
      model: "some-model",
      messages: [{ role: "user", content: "hi" }],
      stream: null,
      stream_options: null,
      max_tokens: null,
      max_completion_tokens: null,
      temperature: null,
      top_p: null,
      stop: null,
      n: null,
      tools: null,
      tool_choice: null,
      parallel_tool_calls: null,
      user: null,
      safety_identifier: null,
    });
    expect(parsed.success).toBe(true);
  });

  test("still rejects a wrong type", () => {
    const parsed = definitions.POST.requestSchema.safeParse({
      model: "some-model",
      messages: [{ role: "user", content: "hi" }],
      max_tokens: "lots",
    });
    expect(parsed.success).toBe(false);
  });
});
