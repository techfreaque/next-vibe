import { expect, it } from "bun:test";
import {
  ChatModelId,
  chatModelOptionsPool,
} from "next-vibe/agent/ai-stream/models";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { InferenceRequest } from "./inference";
import { withPortableToolNames } from "./tool-names";

function requestWith(names: string[]): InferenceRequest {
  const model = chatModelOptionsPool.find(
    ({ id }) => id === ChatModelId.MISTRAL_5_NANO_ABLITERATED,
  );
  if (!model) {
    // oxlint-disable-next-line restricted/restricted-syntax -- test setup
    throw new Error("model missing");
  }
  return {
    model,
    messages: [],
    temperature: undefined,
    topP: undefined,
    maxOutputTokens: undefined,
    stopSequences: undefined,
    abortSignal: undefined,
    tools: names.map((name) => ({
      name,
      description: undefined,
      parameters: undefined,
    })),
    toolChoice: undefined,
    logger: createEndpointLogger(false, defaultLocale),
    toolExecutionContext: rootlessToolExecutionContext(),
  };
}

it("leaves a request alone whose names every provider accepts", () => {
  const request = requestWith(["read_file", "get-weather"]);
  expect(withPortableToolNames(request).request).toBe(request);
});

it("sends an accepted name and gives the client its own back", () => {
  const long = "a".repeat(128);
  const names = ["mcp.files.read", "a/b", "a b", "1st", long, "a_b"];
  const { request, clientName } = withPortableToolNames(requestWith(names));
  const sent = request.tools?.map(({ name }) => name) ?? [];
  expect(new Set(sent).size).toBe(names.length);
  for (const name of sent) {
    expect(name).toMatch(/^[a-zA-Z_][a-zA-Z0-9_-]{0,63}$/);
  }
  expect(sent.map(clientName)).toEqual(names);
  expect(sent[0]).toBe("mcp_files_read");
  expect(sent.at(-1)).toBe("a_b");
});

it("renames the tool choice and the calls of earlier turns alike", () => {
  const base = requestWith(["mcp.files.read"]);
  const { request } = withPortableToolNames({
    ...base,
    toolChoice: { toolName: "mcp.files.read" },
    messages: [
      { role: "user", content: "go" },
      {
        role: "assistant",
        content: [
          {
            type: "tool-call",
            toolCallId: "1",
            toolName: "mcp.files.read",
            input: {},
          },
        ],
      },
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId: "1",
            toolName: "mcp.files.read",
            output: { type: "text", value: "ok" },
          },
        ],
      },
    ],
  });
  expect(request.toolChoice).toEqual({ toolName: "mcp_files_read" });
  expect(request.messages[1]?.content).toMatchObject([
    { toolName: "mcp_files_read" },
  ]);
  expect(request.messages[2]?.content).toMatchObject([
    { toolName: "mcp_files_read" },
  ]);
});
