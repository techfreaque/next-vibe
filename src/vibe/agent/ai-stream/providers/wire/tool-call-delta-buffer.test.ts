/**
 * Tool-call delta buffer: the AI SDK finalizes a streamed tool call on the
 * first parsable prefix of its arguments. Prod 2026-11-26/27: Kimi K3 on
 * OpenRouter (Wafer) recorded 120+ calls as `{"toolName": "<tool>"}` with the
 * nested input missing. The buffer holds tool deltas until the finish chunk,
 * repairs split arguments, returns nameless calls as errors and re-sends NanoGPT's
 * malformed-tool-call attempts once.
 */

import { OpenAICompatibleChatLanguageModel } from "@ai-sdk/openai-compatible";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { jsonSchema, type JSONValue, streamText, tool } from "ai";
import { describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { toolCancelledError } from "next-vibe/execute-tool/tool-cancel";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AbortReason,
  StreamAbortError,
  type StreamTimeoutDetail,
} from "../../repository/run-state/constants";
import {
  ATTEMPT_REPLACE_HEADER,
  attemptReplacedMarkerSchema,
} from "../openrouter/replacement-attempts";
import { isProviderRequestFailureLogged } from "./provider-failure-receipt";
import { repairToolArguments } from "./tool-args-repair";
import {
  preserveMalformedOpenRouterToolInput,
  providerToolErrorName,
  surfaceMissingToolCall,
  requestAnswersToolResults,
  requestOwesNoAnswer,
  takeToolCallWireEvidence,
  toolInputPreviewSchema,
  withBufferedToolCalls,
} from "./tool-call-delta-buffer";

const logger = createEndpointLogger(false, defaultLocale);
const encoder = new TextEncoder();

function sse(events: readonly string[]): Response {
  return new Response(
    new ReadableStream<Uint8Array>({
      start(controller): void {
        for (const event of events) {
          controller.enqueue(encoder.encode(event));
        }
        controller.close();
      },
    }),
    { status: 200, headers: { "content-type": "text/event-stream" } },
  );
}

function data(payload: Record<string, JSONValue>): string {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

function toolDelta(
  index: number,
  args: string,
  head?: { id: string; name: string },
): string {
  return data({
    id: "gen-1",
    provider: "Wafer",
    model: "moonshotai/kimi-k3",
    choices: [
      {
        index: 0,
        delta: {
          tool_calls: [
            head
              ? {
                  index,
                  id: head.id,
                  type: "function",
                  function: { name: head.name, arguments: args },
                }
              : { index, function: { arguments: args } },
          ],
        },
        finish_reason: null,
      },
    ],
  });
}

function text(content: string): string {
  return data({
    id: "gen-1",
    provider: "Wafer",
    choices: [{ index: 0, delta: { content }, finish_reason: null }],
  });
}

function finish(reason: string): string {
  return `${data({
    id: "gen-1",
    provider: "Wafer",
    choices: [{ index: 0, delta: {}, finish_reason: reason }],
    usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
  })}data: [DONE]\n\n`;
}

describe("repetition in Cortex write arguments", () => {
  const paragraph = "The door stood open and the same footsteps echoed across the dark hall.\n";

  it("passes repeated text and code through intact", async () => {
    const contents = [
      paragraph.repeat(50),
      "```text\n" + paragraph.repeat(50) + "```\n",
    ];
    for (const content of contents) {
      const response = withBufferedToolCalls(sse([
        toolDelta(0, JSON.stringify({ path: "chapter.md", content }), {
          id: "intentional-write", name: "cortex-write",
        }),
        finish("tool_calls"),
      ]), { provider: "NanoGPT", logger });
      const result = await response.text();
      expect(result).toContain("intentional-write");
      expect(result).toContain(JSON.stringify(JSON.stringify(content)).slice(3, -3));
    }
  });
});

const executeTool = tool({
  description: "Run a tool",
  inputSchema: jsonSchema<{ toolName: string; input?: { title: string } }>({
    type: "object",
    properties: {
      toolName: { type: "string" },
      input: { type: "object" },
    },
    required: ["toolName"],
  }),
});

/** NanoGPT's terminal frame for a request it closed without settling. */
const uncertainBilling = data({
  choices: [{ index: 0, delta: {}, finish_reason: "error" }],
  error: { message: "Billing status is uncertain. Please try again later." },
});

describe("OpenUncensored structured stream interruption", () => {
  it("keeps an error finish terminal without issuing its buffered tool call", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => sse([text("replacement"), finish("stop")]));
    const response = withBufferedToolCalls(
      sse([
        toolDelta(0, "{}", { id: "call-cut", name: "execute-tool" }),
        data({ ou: { request_id: "fixture-terminal-attempt" }, usage: {} }),
        data({
          choices: [{ index: 0, delta: {}, finish_reason: "error" }],
          usage: { prompt_tokens: 10, completion_tokens: 5 },
        }),
        text("late answer"),
        finish("stop"),
      ]),
      {
        provider: "OpenUncensored",
        logger: { ...logger, error },
        requiresTerminalEvent: true,
        retry: { resend, replaceVisible: true },
      },
    );

    const result = await response.text();
    expect(result).toContain('"usage":{"prompt_tokens":10,"completion_tokens":5}');
    expect(result).toContain('"error":{"message":"Upstream returned finish_reason=error"}');
    expect(result).not.toContain('"tool_calls"');
    expect(result).not.toContain("late answer");
    expect(result).not.toContain('"finish_reason":"stop"');
    expect(resend).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[OpenUncensored] Upstream ended the stream with an error finish",
      expect.objectContaining({
        providerRequestId: "fixture-terminal-attempt",
        upstreamFailureKind: "error-finish",
        recovered: false,
        heldToolCalls: 1,
      }),
    );
  });

  const interrupted = data({
    error: { message: "Model stopped responding" },
  });

  it("reports NanoGPT's terminal progress stop without replaying the partial reply", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => sse([text("Unexpected replay.")]));
    const stopped = data({
      choices: [{ index: 0, delta: {}, finish_reason: "error" }],
      error: { message: "The upstream stream stopped making progress. Please retry." },
    });
    const result = await withBufferedToolCalls(sse([text("Partial."), stopped]), {
      provider: "NanoGPT",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
    }).text();
    expect(result).toContain("Partial.");
    expect(resend).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Upstream reported an interrupted stream",
      expect.objectContaining({
        recovered: false,
        retryBlockedBy: "provider-error-finish",
        upstreamFailureKind: "interrupted",
      }),
    );
  });

  it("uses the existing replacement protocol when a partial answer can be replaced", async () => {
    const resend = mock(async () => sse([text("Recovered."), finish("stop")]));
    const result = await withBufferedToolCalls(
      sse([text("Partial."), interrupted]),
      {
        provider: "OpenUncensored",
        logger,
        retry: { resend, replaceVisible: true },
      },
    ).text();
    expect(resend).toHaveBeenCalledTimes(1);
    expect(result).toContain('"rule":"upstream-body-read"');
    expect(result).toContain("Recovered.");
    expect(result).not.toContain("Model stopped responding");
  });

  it("re-sends the host's 'provider stopped responding' stall before any output", async () => {
    // Prod 2026-12-19: OpenUncensored GLM 5.3 Uncensored sent this after 370 s
    // without output; unclassified, the turn ended without a re-send.
    const stalled = data({
      error: {
        message:
          "The provider stopped responding in the middle of the stream; please retry.",
      },
    });
    const resend = mock(async () => sse([text("Recovered."), finish("stop")]));
    const result = await withBufferedToolCalls(sse([stalled]), {
      provider: "OpenUncensored",
      logger,
      retry: { resend, replaceVisible: true },
    }).text();
    expect(resend).toHaveBeenCalledTimes(1);
    expect(result).toContain("Recovered.");
    expect(result).not.toContain("stopped responding");
  });

  it("leaves a second interruption visible and does not issue another retry", async () => {
    const resend = mock(async () => sse([interrupted]));
    const result = await withBufferedToolCalls(sse([interrupted]), {
      provider: "OpenUncensored",
      logger,
      retry: { resend, replaceVisible: true },
    }).text();
    expect(resend).toHaveBeenCalledTimes(1);
    expect(result).toBe(interrupted);
  });

  it("protects a terminal tool call or text without replacement permission", async () => {
    const resend = mock(async () => sse([text("Unexpected retry.")]));
    const retry = { resend, replaceVisible: false };
    const options = { provider: "OpenUncensored", logger, retry };
    const terminal = finish("tool_calls").replace("data: [DONE]\n\n", "");
    const finishedResult = await withBufferedToolCalls(
      sse([terminal, interrupted]),
      { ...options, retry: { ...retry, replaceVisible: true } },
    ).text();
    const partialResult = await withBufferedToolCalls(
      sse([text("Keep this."), interrupted]),
      options,
    ).text();
    expect(finishedResult).toContain(terminal);
    expect(finishedResult).toContain(interrupted);
    expect(partialResult).toContain("Keep this.");
    expect(partialResult).toContain(interrupted);
    expect(resend).not.toHaveBeenCalled();
  });
});

function openRouterReplayModel(
  upstream: Response,
): ReturnType<typeof preserveMalformedOpenRouterToolInput> {
  const provider = createOpenRouter({
    apiKey: "test",
    fetch: Object.assign(
      async (): Promise<Response> =>
        withBufferedToolCalls(upstream, { provider: "OpenRouter", logger }),
      { preconnect: fetch.preconnect },
    ),
  });
  return preserveMalformedOpenRouterToolInput(
    provider.chat("moonshotai/kimi-k3"),
  );
}

async function openRouterToolInputs(upstream: Response): Promise<{
  inputs: string[];
  errors: number;
}> {
  const result = streamText({
    model: openRouterReplayModel(upstream),
    prompt: "Rename the thread.",
    tools: { "execute-tool": executeTool },
  });
  const inputs: string[] = [];
  let errors = 0;
  for await (const part of result.fullStream) {
    if (part.type === "tool-call") {
      inputs.push(JSON.stringify(part.input));
    } else if (part.type === "error" || part.type === "tool-error") {
      errors++;
    }
  }
  return { inputs, errors };
}

describe("repairToolArguments", () => {
  it("leaves valid JSON alone", () => {
    expect(repairToolArguments('{"a":1}')).toEqual({
      text: '{"a":1}',
      repair: "none",
    });
  });

  it("rejoins an object closed before its remaining members", () => {
    const { text: repaired, repair } = repairToolArguments(
      '{"toolName": "rename-thread"}, "input": {"title": "Trip"}}',
    );
    expect(repair).toBe("premature-close");
    expect(JSON.parse(repaired)).toEqual({
      toolName: "rename-thread",
      input: { title: "Trip" },
    });
  });

  it("keeps the fuller object of a repeated call", () => {
    const { text: repaired, repair } = repairToolArguments(
      '{"toolName": "rename-thread"}{"toolName": "rename-thread", "input": {"title": "Trip"}}',
    );
    expect(repair).toBe("repeated-object");
    expect(JSON.parse(repaired)).toEqual({
      toolName: "rename-thread",
      input: { title: "Trip" },
    });
  });

  it("drops closing brackets after a complete object, never a cut-off one", () => {
    const call = '{"toolName":"cortex-write","input":{"path":"/a","content":"x }]"}}';
    for (const extra of ["}", "}]", "]\n}"]) {
      expect(repairToolArguments(`${call}${extra}`)).toEqual({
        text: call,
        repair: "surplus-close",
      });
    }
    // arya ends a list of calls with its markup tag.
    for (const extra of ["}]</tool_calls>", "}\n]\n</tool_call>\n", "</a></b>"]) {
      expect(repairToolArguments(`${call}${extra}`)).toEqual({
        text: call,
        repair: "surplus-close",
      });
    }
    expect(repairToolArguments('{"a":"</b>').repair).toBe("unparsable");
    expect(repairToolArguments(`${call}</b> more`).repair).toBe("unparsable");
    expect(repairToolArguments(call.slice(0, -1)).repair).toBe("unparsable");
    expect(repairToolArguments(`${call}} and more`).repair).toBe("unparsable");
  });

  it("reads one call sent twice in a call list", () => {
    const call = '{"toolName":"web-search","input":{"query":"a"}}';
    expect(
      repairToolArguments(`${call}]{"toolName":"execute-tool","input":${call}}]`),
    ).toEqual({
      text: `{"toolName":"execute-tool","input":${call}}`,
      repair: "repeated-object",
    });
  });

  it("quotes a field name that lacks a quote, never text inside a string", () => {
    expect(
      repairToolArguments('{"query": "a, b\\": c", maxResults": 5, news: true}'),
    ).toEqual({
      text: '{"query": "a, b\\": c", "maxResults": 5, "news": true}',
      repair: "unquoted-key",
    });
    expect(repairToolArguments('{"query": a, b}').repair).toBe("unparsable");
  });

  it("drops a comma before a closing bracket, never one inside a string", () => {
    expect(repairToolArguments('{"a":[1,2,],"b":"x,}", }')).toEqual({
      text: '{"a":[1,2],"b":"x,}" }',
      repair: "trailing-comma",
    });
  });

  it("joins two objects only when no field stands in both", () => {
    expect(repairToolArguments('{"a":1}, {"b":[2]}]')).toEqual({
      text: '{"a":1,"b":[2]}',
      repair: "split-object",
    });
    expect(repairToolArguments('{"a":1}, {"a":2}]').repair).toBe("unparsable");
  });

  it("reports other broken JSON unchanged", () => {
    expect(repairToolArguments('{"a": "unterminated').repair).toBe(
      "unparsable",
    );
  });
});

describe("withBufferedToolCalls through the OpenRouter SDK", () => {
  it("reports the stream boundary and JSON failure in wire evidence", async () => {
    const { inputs, errors } = await openRouterToolInputs(
      sse([
        toolDelta(0, '{"toolName": "private', {
          id: "call-truncated-json",
          name: "execute-tool",
        }),
        finish("length"),
      ]),
    );
    expect(errors).toBe(1);
    expect(inputs).not.toContain(JSON.stringify({ toolName: "private" }));
    expect(takeToolCallWireEvidence("call-truncated-json")).toEqual({
      provider: "OpenRouter",
      host: "Wafer",
      deltaCount: 1,
      firstParsableChars: null,
      finalChars: 21,
      repair: "unparsable",
      streamBoundary: "length",
      jsonFailure: "unterminated-string",
      // The chat loop's report carries the upstream facts the provider
      // log used to hold alone.
      providerRequestId: undefined,
      deltaShapes: [
        {
          chars: 21,
          named: true,
          withId: true,
          index: 0,
          keys: expect.any(Array),
          functionKeys: ["name", "arguments"],
        },
      ],
      argumentKeyPaths: [],
      textArgMarkers: {
        toolCallTag: 0,
        argKeyTag: 0,
        argValueTag: 0,
        functionTag: 0,
        keyNames: [],
      },
      streamFailureEvidence: {
        attempt: 1,
        selectedToolIndex: 0,
        pendingToolCalls: 1,
        parsedEvents: 2,
        usageEvents: 1,
        visibleForwarded: false,
      },
    });
  });

  it("counts GLM tool-call markup and key names in text, never the text", async () => {
    // Prod 2026-12-19 lx3yVHS6: glm-5.3 on OpenUncensored sent
    // {"input":{"toolName":...}} without url. If the host leaves the real
    // arguments in the text, the evidence must show it.
    await openRouterToolInputs(
      sse([
        text("<tool_call>execute-tool<arg_key>url</arg_"),
        text("key><arg_value>https://private.example/</arg_value>"),
        toolDelta(0, '{"input":{"toolName":"fetch-url-content"}}', {
          id: "call-glm-markup",
          name: "execute-tool",
        }),
        finish("tool_calls"),
      ]),
    );
    const evidence = takeToolCallWireEvidence("call-glm-markup");
    expect(evidence?.textArgMarkers).toEqual({
      toolCallTag: 1,
      argKeyTag: 1,
      argValueTag: 1,
      functionTag: 0,
      keyNames: ["url"],
    });
    expect(evidence?.argumentKeyPaths).toEqual(["input", "input.toolName"]);
    expect(JSON.stringify(evidence)).not.toContain("private.example");
  });

  it("never executes a tool with an empty-object fallback for malformed JSON", async () => {
    const execute = mock(async (): Promise<string> => "executed");
    const malformedArguments = '{"optional": "unterminated';
    const result = streamText({
      model: openRouterReplayModel(
        sse([
          toolDelta(0, malformedArguments, {
            id: "call-malformed-optional",
            name: "optional-tool",
          }),
          toolDelta(1, "{}", {
            id: "call-valid-empty",
            name: "optional-tool",
          }),
          finish("tool_calls"),
        ]),
      ),
      prompt: "Call a tool.",
      tools: {
        "optional-tool": tool({
          inputSchema: jsonSchema<{ optional?: string }>({
            type: "object",
            properties: { optional: { type: "string" } },
          }),
          execute,
        }),
      },
    });

    const rejected: string[] = [];
    for await (const part of result.fullStream) {
      if (part.type === "tool-error") {
        rejected.push(part.toolCallId);
        expect(part.input).toBe(malformedArguments);
      }
    }
    expect(rejected).toEqual(["call-malformed-optional"]);
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("delivers the complete arguments when a prefix was already valid JSON", async () => {
    const { inputs, errors } = await openRouterToolInputs(
      sse([
        text("Done."),
        toolDelta(0, '{"toolName": "rename-thread"}', {
          id: "call-split-1",
          name: "execute-tool",
        }),
        toolDelta(0, ', "input": {"title": "Trip plan"}}'),
        finish("tool_calls"),
      ]),
    );
    expect(errors).toBe(0);
    expect(inputs).toEqual([
      JSON.stringify({
        toolName: "rename-thread",
        input: { title: "Trip plan" },
      }),
    ]);
    expect(takeToolCallWireEvidence("call-split-1")).toMatchObject({
      provider: "OpenRouter",
      host: "Wafer",
      deltaCount: 2,
      repair: "premature-close",
    });
  });

  it("streams a normal call unchanged and keeps parallel calls apart", async () => {
    const upstream = sse([
      toolDelta(0, '{"toolName": "rena', { id: "a", name: "execute-tool" }),
      toolDelta(0, 'me-thread", "input": {"title": "A"}}'),
      toolDelta(1, '{"toolName": "web-search"}', {
        id: "b",
        name: "execute-tool",
      }),
      finish("tool_calls"),
    ]);
    upstream.headers.set("x-generation-id", "fixture-tool-receipt");
    const { inputs, errors } = await openRouterToolInputs(upstream);
    expect(errors).toBe(0);
    expect(inputs).toEqual([
      JSON.stringify({ toolName: "rename-thread", input: { title: "A" } }),
      JSON.stringify({ toolName: "web-search" }),
    ]);
    expect(takeToolCallWireEvidence("a")).toMatchObject({
      repair: "none",
      providerRequestId: "fixture-tool-receipt",
    });
  });

  it("surfaces a call without a function name as a failed tool step", async () => {
    const { inputs, errors } = await openRouterToolInputs(
      sse([
        text("Here you go."),
        data({
          id: "gen-1",
          choices: [
            {
              index: 0,
              delta: {
                tool_calls: [
                  {
                    index: 0,
                    id: "nameless",
                    type: "function",
                    function: { arguments: '{"title": "x"}' },
                  },
                ],
              },
            },
          ],
        }),
        finish("tool_calls"),
      ]),
    );
    expect(errors).toBe(1);
    expect(inputs).toEqual(["{}"]);
  });

  it("returns an empty tool-call finish to the model as a tool error", async () => {
    const requests: string[] = [];
    const model = surfaceMissingToolCall(
      new OpenAICompatibleChatLanguageModel("test", {
        provider: "test",
        headers: () => ({}),
        url: () => "https://provider.test/chat/completions",
        fetch: Object.assign(
          async (
            _input: RequestInfo | URL,
            init?: RequestInit,
          ): Promise<Response> => {
            requests.push(typeof init?.body === "string" ? init.body : "");
            return requests.length === 1
              ? sse([text("Checking."), finish("tool_calls")])
              : sse([text("Finished."), finish("stop")]);
          },
          { preconnect: fetch.preconnect },
        ),
      }),
    );
    const result = streamText({
      model,
      prompt: "Check something.",
      tools: { "execute-tool": executeTool },
      stopWhen: ({ steps }) => steps.length >= 2,
    });
    const failed: string[] = [];
    for await (const part of result.fullStream) {
      if (part.type === "tool-error") {
        failed.push(part.toolName);
      }
    }
    expect(failed).toEqual([providerToolErrorName.missingCall]);
    expect(requests).toHaveLength(2);
    expect(requests[1]).toContain('"role":"tool"');
    expect(requests[1]).toContain(providerToolErrorName.missingCall);
    expect(await result.text).toBe("Finished.");
  });
});

function nanoModel(
  responses: Array<() => Response>,
  supportsCallRepair = false,
): {
  model: OpenAICompatibleChatLanguageModel;
  calls: { count: number };
  resendWithBrokenCallNote: ReturnType<typeof mock<() => Promise<Response>>>;
} {
  const calls = { count: 0 };
  const next = (): Response => {
    const make = responses[calls.count];
    calls.count += 1;
    return make ? make() : sse([finish("stop")]);
  };
  const resendWithBrokenCallNote = mock(async (): Promise<Response> => next());
  const fetchImpl = async (
    ...[, init]: [input: RequestInfo | URL, init?: RequestInit]
  ): Promise<Response> => {
    const headers = new Headers(init?.headers);
    const replaceVisible = headers.get(ATTEMPT_REPLACE_HEADER) === "1";
    return withBufferedToolCalls(next(), {
      provider: "NanoGPT",
      logger,
      retry: {
        replaceVisible,
        resend: async () => next(),
        ...(supportsCallRepair && { resendWithBrokenCallNote }),
      },
    });
  };
  return {
    calls,
    resendWithBrokenCallNote,
    model: new OpenAICompatibleChatLanguageModel("z-ai/glm-5.3-uncensored", {
      provider: "nano-gpt",
      headers: (): Record<string, string> => ({}),
      url: ({ path }) => `https://nano.test${path}`,
      fetch: Object.assign(fetchImpl, { preconnect: fetch.preconnect }),
    }),
  };
}

it("recovers a malformed call framed with carriage returns and delivers the replacement finish at EOF", async () => {
  const error = data({ error: { code: "malformed_tool_call" } }).replaceAll("\n", "\r");
  const alternate = mock(async () =>
    sse([text("Recovered."), finish("stop").split("data: [DONE]")[0]?.trimEnd() ?? ""]),
  );
  const response = await withBufferedToolCalls(sse([error.slice(0, -1), "\r"]), {
    provider: "NanoGPT",
    logger,
    requiresTerminalEvent: true,
    failover: { route: "openuncensored:example-model", start: alternate },
  }).text();

  expect(alternate).toHaveBeenCalledTimes(1);
  expect(response).toContain("Recovered.");
  expect(response).toContain('"finish_reason":"stop"');
  expect(response.endsWith("\n\n")).toBe(true);
});

describe("malformed tool call retry (NanoGPT shape)", () => {
  const malformed = data({
    error: {
      message:
        "Partial response received, but the final tool call was malformed and was not executed.",
    },
  });

  it("re-sends once and the replace marker drops the failed attempt's text", async () => {
    const { model, calls, resendWithBrokenCallNote } = nanoModel(
      [
        (): Response =>
          sse([
            text("Writing the file now."),
            toolDelta(0, '{"toolName": "cortex-write", "input": {"pa', {
              id: "w1",
              name: "execute-tool",
            }),
            malformed,
          ]),
        (): Response =>
          sse([
            text("Writing it."),
            toolDelta(
              0,
              '{"toolName": "rename-thread", "input": {"title": "Notes"}}',
              {
                id: "w2",
                name: "execute-tool",
              },
            ),
            finish("tool_calls"),
          ]),
      ],
      true,
    );
    const result = streamText({
      model,
      prompt: "Save a note.",
      tools: { "execute-tool": executeTool },
      includeRawChunks: true,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });
    let markers = 0;
    let errors = 0;
    let textAfterMarker = "";
    const inputs: string[] = [];
    for await (const part of result.fullStream) {
      if (part.type === "raw") {
        if (attemptReplacedMarkerSchema.safeParse(part.rawValue).success) {
          markers++;
        }
      } else if (part.type === "text-delta" && markers > 0) {
        textAfterMarker += part.text;
      } else if (part.type === "tool-call") {
        inputs.push(JSON.stringify(part.input));
      } else if (part.type === "error") {
        errors++;
      }
    }
    expect(calls.count).toBe(2);
    expect(resendWithBrokenCallNote).not.toHaveBeenCalled();
    expect(errors).toBe(0);
    expect(markers).toBe(1);
    expect(textAfterMarker).toBe("Writing it.");
    expect(inputs).toEqual([
      JSON.stringify({ toolName: "rename-thread", input: { title: "Notes" } }),
    ]);
  });

  it("retries only once, then passes the error through", async () => {
    const { model, calls } = nanoModel([
      (): Response => sse([malformed]),
      (): Response => sse([malformed]),
    ]);
    const result = streamText({ model, prompt: "Save a note." });
    let errors = 0;
    for await (const part of result.fullStream) {
      if (part.type === "error") {
        errors++;
      }
    }
    expect(calls.count).toBe(2);
    expect(errors).toBe(1);
  });

  it("does not retry visible text without the replace opt-in", async () => {
    const { model, calls } = nanoModel([
      (): Response => sse([text("Partial."), malformed]),
    ]);
    const result = streamText({ model, prompt: "Save a note." });
    let errors = 0;
    for await (const part of result.fullStream) {
      if (part.type === "error") {
        errors++;
      }
    }
    expect(calls.count).toBe(1);
    expect(errors).toBe(1);
  });

  it("re-sends once when the upstream closes the socket mid-body", async () => {
    let sent = false;
    const broken = (): Response =>
      new Response(
        new ReadableStream<Uint8Array>({
          pull(controller): void {
            if (sent) {
              controller.error(new TypeError("terminated"));
              return;
            }
            sent = true;
            controller.enqueue(encoder.encode(text("Half an ans")));
          },
        }),
        { status: 200, headers: { "content-type": "text/event-stream" } },
      );
    const { model, calls } = nanoModel([
      broken,
      (): Response => sse([text("Full answer."), finish("stop")]),
    ]);
    const result = streamText({
      model,
      prompt: "Hi",
      includeRawChunks: true,
      headers: { [ATTEMPT_REPLACE_HEADER]: "1" },
    });
    let markers = 0;
    let errors = 0;
    let textAfterMarker = "";
    for await (const part of result.fullStream) {
      if (part.type === "raw") {
        if (attemptReplacedMarkerSchema.safeParse(part.rawValue).success) {
          markers++;
        }
      } else if (part.type === "text-delta" && markers > 0) {
        textAfterMarker += part.text;
      } else if (part.type === "error") {
        errors++;
      }
    }
    expect(calls.count).toBe(2);
    expect(errors).toBe(0);
    expect(markers).toBe(1);
    expect(textAfterMarker).toBe("Full answer.");
  });

  it("releases the upstream body after [DONE] without reading the socket again", async () => {
    const warn = mock<typeof logger.warn>(() => undefined);
    const pull = mock((controller: ReadableStreamDefaultController<Uint8Array>) => {
      controller.error(new DOMException("Connection closed", "AbortError"));
    });
    const cancel = mock(() => undefined);
    const body = new ReadableStream<Uint8Array>(
      {
        start(controller): void {
          controller.enqueue(
            encoder.encode(
              toolDelta(0, '{"toolName":"rename-thread"}', {
                id: "call_1",
                name: "execute-tool",
              }) + finish("tool_calls"),
            ),
          );
        },
        pull,
        cancel,
      },
      { highWaterMark: 0 },
    );
    const result = await withBufferedToolCalls(
      new Response(body, {
        headers: { "content-type": "text/event-stream" },
      }),
      {
        provider: "OpenUncensored",
        logger: { ...logger, warn },
      },
    ).text();
    expect(result).toContain("rename-thread");
    expect(result).toContain('"total_tokens":15');
    expect(result.endsWith("data: [DONE]\n\n")).toBe(true);
    expect(pull).not.toHaveBeenCalled();
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(body.locked).toBe(false);
    expect(warn).not.toHaveBeenCalled();
  });

  it("cancels a pending SSE read even when the provider cancel hook has not settled", async () => {
    const reading = Promise.withResolvers<void>();
    const pendingCancel = Promise.withResolvers<void>();
    let activeUpstream: ReadableStreamDefaultController<Uint8Array> | undefined;
    const cancel = mock((): Promise<void> => pendingCancel.promise);
    const upstream = new ReadableStream<Uint8Array>(
      {
        start(controller): void {
          activeUpstream = controller;
        },
        pull: (): void => reading.resolve(),
        cancel,
      },
      { highWaterMark: 0 },
    );
    const buffered = withBufferedToolCalls(
      new Response(upstream, {
        headers: { "content-type": "text/event-stream" },
      }),
      { provider: "OpenUncensored", logger, requiresTerminalEvent: true },
    );
    const reader = buffered.body?.getReader();
    expect(reader).toBeDefined();
    const read = reader?.read();
    await reading.promise;
    const cancelled = reader?.cancel();
    try {
      expect(
        await Promise.race([
          cancelled?.then(() => "cancelled"),
          Bun.sleep(200).then(() => "pending"),
        ]),
      ).toBe("cancelled");
      expect(await read).toEqual({ done: true, value: undefined });
      expect(cancel).toHaveBeenCalledTimes(1);
      expect(upstream.locked).toBe(false);
    } finally {
      if (cancel.mock.calls.length === 0) {
        activeUpstream?.close();
      }
      pendingCancel.resolve();
      await cancelled;
      reader?.releaseLock();
    }
  });

  it("reports native socket evidence and wire output before a nonterminal failure", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const cause = Object.assign(new Error("fixture socket detail"), {
      code: "UND_ERR_SOCKET",
    });
    const failure = new TypeError("terminated", { cause });
    const reasoning = data({
      choices: [{ index: 0, delta: { reasoning_content: "Think" } }],
    });
    const usage = data({ choices: [], usage: { prompt_tokens: 10 } });
    const resend = mock(async () => sse([text("Unexpected retry.")]));
    const body = new ReadableStream<Uint8Array>(
      {
        start(controller): void {
          controller.enqueue(
            encoder.encode(reasoning + text("Answer") + usage),
          );
        },
        pull(controller): void {
          controller.error(failure);
        },
      },
      { highWaterMark: 0 },
    );
    const buffered = withBufferedToolCalls(
      new Response(body, {
        headers: {
          "content-type": "text/event-stream",
          "x-request-id": "req_partial",
          "cf-ray": "0123456789abcdef-FRA",
        },
      }),
      {
        provider: "OpenUncensored",
        logger: { ...logger, error },
        retry: { resend, replaceVisible: true, bodyReadBeforeFirstByteOnly: true },
      },
    );

    await expect(buffered.text()).rejects.toBe(failure);
    expect(resend).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "[OpenUncensored] Upstream response body read failed",
      expect.objectContaining({
        providerRequestId: "req_partial",
        recovered: false,
        retryBlockedBy: "response-bytes-received",
        occurrenceEvidence: expect.objectContaining({
          answerChars: 6,
          reasoningChars: 5,
          failingOver: false,
          failoverBlockedBy: "no-failover-route",
        }),
        streamFailureEvidence: expect.objectContaining({
          providerEdgeId: "0123456789abcdef-FRA",
          nativeErrorCode: null,
          nativeCauseCode: "UND_ERR_SOCKET",
          nativeCauseName: "Error",
          lastOutputAgeMs: expect.any(Number),
          finishBoundary: null,
          answerChars: 6,
          reasoningChars: 5,
          usageEvents: 1,
        }),
      }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toContain(
      "fixture socket detail",
    );
  });

  it("replaces a partial OpenUncensored answer after a socket reset without resending to the same route", async () => {
    const body = new ReadableStream<Uint8Array>(
      {
        start(controller): void {
          controller.enqueue(encoder.encode(text("Partial")));
        },
        pull(controller): void {
          controller.error(new TypeError("terminated"));
        },
      },
      { highWaterMark: 0 },
    );
    const resend = mock(async () => sse([text("Unexpected retry")]));
    const replacement = mock(async () => sse([
      text("Full answer"),
      data({ choices: [{ index: 0, delta: {}, finish_reason: "stop" }] }),
      "data: [DONE]\n\n",
    ]));
    const error = mock<typeof logger.error>(() => undefined);
    const buffered = withBufferedToolCalls(
      new Response(body, {
        headers: { "content-type": "text/event-stream" },
      }),
      {
        provider: "OpenUncensored",
        logger: { ...logger, error },
        retry: { resend, replaceVisible: true, bodyReadBeforeFirstByteOnly: true },
        failover: { route: "nano-gpt:fixture", start: replacement },
      },
    );

    const output = await buffered.text();
    expect(resend).not.toHaveBeenCalled();
    expect(replacement).toHaveBeenCalledTimes(1);
    expect(output.split('"unbottled_attempt_replaced"')[1]).toContain("Full answer");
    expect(error).toHaveBeenCalledWith(
      "[OpenUncensored] Upstream response body read failed",
      expect.objectContaining({ recovered: true, retryBlockedBy: "response-bytes-received" }),
    );
  });

  it("keeps the Venice body abort receipt when neither caller nor transport aborted", async () => {
    const failure = new DOMException("Connection closed", "AbortError");
    const warn = mock<typeof logger.warn>(() => undefined);
    const body = new ReadableStream<Uint8Array>(
      {
        start(controller): void {
          controller.enqueue(encoder.encode(text("Partial answer.")));
        },
        pull(controller): void {
          controller.error(failure);
        },
      },
      { highWaterMark: 0 },
    );
    const buffered = withBufferedToolCalls(
      new Response(body, {
        headers: {
          "content-type": "text/event-stream",
          "x-request-id": "fixture-venice",
          "cf-ray": "0123456789abcdef-FRA",
        },
      }),
      { provider: "Venice.ai", logger: { ...logger, warn } },
    );

    await expect(buffered.text()).rejects.toBe(failure);
    expect(warn).toHaveBeenCalledWith(
      "[Venice.ai] Upstream response body read failed",
      expect.objectContaining({
        occurrenceEvidence: expect.objectContaining({
          providerRequestId: "fixture-venice",
          providerEdgeId: "0123456789abcdef-FRA",
          errorName: "AbortError",
          transportSignalAborted: false,
          callerSignalAborted: null,
          hasRetryTransport: false,
          abortReason: null,
          bodyBytes: expect.any(Number),
          parsedEvents: 1,
          finishBoundary: null,
          answerChars: 15,
        }),
      }),
    );
  });

  it.each([
    {
      abortReason: AbortReason.USER_CANCELLED,
      source: "cancel-request",
      message: "User cancelled upstream response body read",
    },
    {
      abortReason: AbortReason.SUPERSEDED,
      source: "replacement",
      message: "Replacement run ended upstream response body read",
    },
    {
      abortReason: AbortReason.CLIENT_DISCONNECTED,
      source: "request-signal",
      message: "Client disconnected during upstream response body read",
    },
    {
      abortReason: AbortReason.PROVIDER_STALL_TIMEOUT,
      source: undefined,
      message: "Upstream response body read failed",
    },
  ] satisfies {
    abortReason: AbortReason;
    source: ConstructorParameters<typeof StreamAbortError>[2];
    message: string;
  }[])(
    "attributes an aborted body read to $abortReason",
    async ({ abortReason, source, message }) => {
      const abort = new AbortController();
      const failure = new DOMException(
        "The operation was aborted",
        "AbortError",
      );
      const warn = mock<typeof logger.warn>(() => undefined);
      const info = mock<typeof logger.info>(() => undefined);
      const resend = mock(async () => sse([text("Unexpected retry.")]));
      const upstream = new Response(
        new ReadableStream<Uint8Array>({
          start(controller): void {
            controller.enqueue(encoder.encode(text("Partial answer.")));
            abort.signal.addEventListener(
              "abort",
              () => controller.error(failure),
              {
                once: true,
              },
            );
          },
        }),
        {
          headers: {
            "content-type": "text/event-stream",
            "x-request-id": "req_partial",
          },
        },
      );
      const buffered = withBufferedToolCalls(upstream, {
        provider: "OpenUncensored",
        logger: { ...logger, info, warn },
        retry: { resend, replaceVisible: true, signal: abort.signal },
      });
      const reader = buffered.body?.getReader();
      expect(await reader?.read()).toEqual({
        value: encoder.encode(text("Partial answer.")),
        done: false,
      });
      const timeout: StreamTimeoutDetail | undefined = source
        ? undefined
        : {
            kind: "stall",
            timeoutMs: 60_000,
            elapsedMs: 60_010,
            retryAttempted: false,
            provider: "OpenUncensored",
          };
      abort.abort(
        new StreamAbortError(
          abortReason,
          timeout,
          source,
        ),
      );
      await expect(reader?.read()).rejects.toBe(failure);
      expect(resend).not.toHaveBeenCalled();
      expect(source ? info : warn).toHaveBeenCalledWith(
        "[OpenUncensored] " + message,
        expect.objectContaining({
          providerRequestId: "req_partial",
          visibleForwarded: true,
          retrying: false,
          streamFailureEvidence: expect.objectContaining({
            enabled: true,
            upstreamAborted: true,
            abortReason,
            mayReplaceVisible: true,
            timeout: timeout ?? null,
            cancelSource: source ?? null,
            parsedEvents: 1,
            finishBoundary: null,
            answerChars: 15,
            reasoningChars: 0,
            usageEvents: 0,
            lastEventAgeMs: expect.any(Number),
          }),
        }),
      );
    },
  );

  it("reports a tool call stop that ended the read as a deliberate stop", async () => {
    // Prod 2026-12-18 03:48 (OH2iRakSWveyWugG): an OpenRouter read ended
    // with the tool's own "tool_cancelled" reason and was logged as an
    // upstream body-read failure.
    const abort = new AbortController();
    const cancel = toolCancelledError();
    const warn = mock<typeof logger.warn>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => sse([text("Unexpected retry.")]));
    const upstream = new Response(
      new ReadableStream<Uint8Array>({
        start(controller): void {
          controller.enqueue(encoder.encode(text("Partial answer.")));
          abort.signal.addEventListener(
            "abort",
            () => controller.error(abort.signal.reason),
            { once: true },
          );
        },
      }),
      {
        headers: {
          "content-type": "text/event-stream",
          "x-request-id": "req_partial",
        },
      },
    );
    const buffered = withBufferedToolCalls(upstream, {
      provider: "OpenRouter",
      logger: { ...logger, info, warn, error },
      retry: { resend, replaceVisible: true, signal: abort.signal },
    });
    const reader = buffered.body?.getReader();
    await reader?.read();
    abort.abort(cancel);
    await expect(reader?.read()).rejects.toBe(cancel);
    expect(resend).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[OpenRouter] Tool call stop ended upstream response body read",
      expect.objectContaining({
        errorMessage: "tool_cancelled",
        streamFailureEvidence: expect.objectContaining({
          upstreamAborted: true,
        }),
      }),
    );
  });

  it("records an interrupted attempt as an error after its retry delivers an answer", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () =>
      sse([text("Recovered answer."), finish("stop")]),
    );
    const original = sse([
      data({ error: { message: "Upstream connection closed" } }),
    ]);
    original.headers.set("x-request-id", "original-interruption");
    const buffered = withBufferedToolCalls(original, {
      provider: "OpenUncensored",
      logger: { ...logger, error },
      responseHost: "original-host",
      retry: { resend, replaceVisible: true },
    });

    expect(await buffered.text()).toContain("Recovered answer.");
    expect(resend).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[OpenUncensored] Upstream reported an interrupted stream",
      expect.objectContaining({
        providerRequestId: "original-interruption",
        responseHost: "original-host",
        recovered: true,
      }),
    );
  });

  it("keeps a usage receipt after a terminal error without forwarding queued choices", async () => {
    const buffered = withBufferedToolCalls(
      sse([
        data({ error: { message: "Upstream connection closed" } }),
        text("Queued text."),
        data({
          choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
          usage: { prompt_tokens: 20, completion_tokens: 3 },
        }),
        "data: [DONE]\n\n",
      ]),
      { provider: "OpenUncensored", logger, requiresTerminalEvent: true },
    );

    const body = await buffered.text();
    expect(body).toContain("Upstream connection closed");
    expect(body).toContain('"usage":{"prompt_tokens":20,"completion_tokens":3}');
    expect(body).not.toContain("Queued text.");
    expect(body).not.toContain("finish_reason");
  });

  it("keeps the gateway receipt and upstream cause when a router restart interrupts visible output", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () =>
      sse([text("Duplicate answer."), finish("stop")]),
    );
    const buffered = withBufferedToolCalls(
      sse([
        ": keep-alive\n\n",
        text("Partial answer."),
        data({
          error: { code: "router_restarting", message: "Restart in progress" },
          ou: { request_id: "fixture-restart-receipt" },
        }),
        "data: [DONE]\n\n",
      ]),
      {
        provider: "OpenUncensored",
        logger: { ...logger, error },
        retry: { resend, replaceVisible: false },
        requiresTerminalEvent: true,
      },
    );

    const body = await buffered.text();
    expect(body).toContain("Partial answer.");
    expect(body).toContain("router_restarting: Restart in progress");
    expect(body).toContain("data: [DONE]");
    expect(resend).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "[OpenUncensored] Upstream reported an interrupted stream",
      expect.objectContaining({
        providerRequestId: "fixture-restart-receipt",
        upstreamErrorCode: "router_restarting",
        upstreamReason: "errors.upstreamConnectionClosed",
        recovered: false,
      }),
    );
  });

  it.each([false, true])("lets an alternate answer when NanoGPT reports unavailable before output (error finish: %s)", async (errorFinish) => {
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => sse([text("Unexpected retry.")]));
    const start = mock(async () => sse([text("Replacement."), finish("stop")]));
    const original = sse([
      data({
        ...(errorFinish && { choices: [{ index: 0, delta: {}, finish_reason: "error" }] }),
        error: { message: "Service temporarily unavailable. Please try again later." },
      }),
    ]);

    const body = await withBufferedToolCalls(original, {
      provider: "NanoGPT",
      providerModel: "google/gemini-4-neon",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
      failover: { route: "aimlapi:google/gemini-4-neon", start },
    }).text();

    expect(body).toContain("Replacement.");
    expect(resend).not.toHaveBeenCalled();
    expect(start).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Upstream reported busy mid-stream",
      expect.objectContaining({ recovered: true, retrying: false }),
    );
  });

  it.each([
    { name: "before output", prelude: [] },
    { name: "after answer text", prelude: [text("Cut answer.")] },
  ])("continues on the next route when NanoGPT leaves the billing uncertain ($name)", async ({ prelude }) => {
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => sse([text("Unexpected retry.")]));
    const start = mock(async () => sse([text("Replacement."), finish("stop")]));
    const onUpstreamStall = mock(() => undefined);
    const body = await withBufferedToolCalls(sse([...prelude, uncertainBilling]), {
      provider: "NanoGPT",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
      failover: { route: "openuncensored:deepseek-flash", start },
      onUpstreamStall,
    }).text();

    expect(body).toContain("Replacement.");
    expect(body).not.toContain("Billing status is uncertain");
    // The route may still bill the first request: never send it there twice.
    expect(resend).not.toHaveBeenCalled();
    expect(start).toHaveBeenCalledTimes(1);
    expect(onUpstreamStall).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "billing-uncertain" }),
    );
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Upstream ended the stream with an error finish",
      expect.objectContaining({ upstreamReason: "errors.providerBillingUncertain", recovered: true }),
    );
  });

  it("asks a route that stayed silent once more when the model has no other", async () => {
    // Prod 2026-12-27 BmIPJUnh: cut after 60 s without output; the person's
    // own second try on the same route was answered.
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => sse([text("The answer."), finish("stop")]));
    const recovered = await withBufferedToolCalls(sse([uncertainBilling]), {
      provider: "NanoGPT",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
    }).text();
    expect(recovered).toContain("The answer.");
    expect(recovered).not.toContain("Billing status is uncertain");
    expect(resend).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Upstream ended the stream with an error finish",
      expect.objectContaining({
        upstreamReason: "errors.providerBillingUncertain",
        retrying: true,
        recovered: true,
      }),
    );

    error.mockClear();
    const silentAgain = mock(async () => sse([uncertainBilling]));
    const failed = await withBufferedToolCalls(sse([uncertainBilling]), {
      provider: "NanoGPT",
      logger: { ...logger, error },
      retry: { resend: silentAgain, replaceVisible: true },
    }).text();
    expect(failed).toContain("Billing status is uncertain");
    expect(silentAgain).toHaveBeenCalledTimes(1);
    // Both tries are in the log.
    expect(error).toHaveBeenCalledTimes(2);
  });

  it("ends the turn on uncertain billing after a long thought when the model has no other route", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => sse([text("Unexpected retry.")]));
    const reasoningChars = 261_658;
    const reasoningFrames = Array.from({ length: 1_775 }, (_, index) =>
      data({
        choices: [{
          index: 0,
          delta: { reasoning: "r".repeat(index < 733 ? 148 : 147) },
          finish_reason: null,
        }],
      }),
    );
    const body = await withBufferedToolCalls(sse([...reasoningFrames, uncertainBilling]), {
      provider: "NanoGPT",
      providerModel: "dealignai/qwen4-35b-a3b-abliterated",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
    }).text();

    expect(body).toContain("Billing status is uncertain");
    expect(resend).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Upstream ended the stream with an error finish",
      expect.objectContaining({
        upstreamReason: "errors.providerBillingUncertain",
        recovered: false,
        streamFailureEvidence: expect.objectContaining({
          parsedEvents: 1_776,
          answerChars: 0,
          reasoningChars,
        }),
      }),
    );
  });

  it.each(["malformed call", "dropped body"])(
    "asks again for an API client that has only seen plain reasoning (%s)",
    async (failure) => {
      const error = mock<typeof logger.error>(() => undefined);
      const reasoning = data({
        choices: [{ index: 0, delta: { reasoning_content: "First thought." } }],
      });
      const broken =
        failure === "malformed call"
          ? sse([
              reasoning,
              data({
                choices: [{ index: 0, delta: {}, finish_reason: "error" }],
                error: { code: "malformed_tool_call", message: "Malformed tool call" },
                usage: { prompt_tokens: 104, completion_tokens: 3 },
              }),
            ])
          : new Response(
              new ReadableStream<Uint8Array>({
                start(controller): void {
                  controller.enqueue(encoder.encode(reasoning));
                },
                pull(controller): void {
                  controller.error(new TypeError("ECONNRESET"));
                },
              }),
              { headers: { "content-type": "text/event-stream" } },
            );
      const resend = mock(async () =>
        sse([text("The whole answer."), finish("stop")]),
      );

      const body = await withBufferedToolCalls(broken, {
        provider: "NanoGPT",
        providerModel: "tencent/hy4.1-flash",
        logger: { ...logger, error },
        retry: { resend, replaceVisible: false },
      }).text();

      expect(resend).toHaveBeenCalledTimes(1);
      expect(body).toContain("First thought.");
      expect(body).toContain("The whole answer.");
      expect(body).not.toContain("Malformed tool call");
      // Only the chat understands the marker that takes old output back.
      expect(body).not.toContain("unbottled_attempt_replaced");
      expect(error).toHaveBeenCalledTimes(1);
      expect(error.mock.calls[0]?.[1]).toMatchObject({ recovered: true });
    },
  );

  it("reports a v1-style busy failure after signable reasoning and preserves terminal usage", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => sse([text("Unexpected retry.")]));
    const original = sse([
      data({
        provider: "Alibaba",
        choices: [{ index: 0, delta: { reasoning_details: [{ type: "reasoning.text", text: "Reasoning" }] } }],
      }),
      data({ error: { message: "Upstream request timed out (HTTP 504)" } }),
      finish("stop"),
    ]);
    original.headers.set("x-generation-id", "gen-fixture");

    const body = await withBufferedToolCalls(original, {
      provider: "OpenRouter",
      providerModel: "qwen/qwen3.8-flash",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: false },
    }).text();

    expect(resend).not.toHaveBeenCalled();
    expect(body).toContain("Reasoning");
    expect(body).toContain("Upstream request timed out (HTTP 504)");
    expect(body).toContain('"usage":{"prompt_tokens":10,"completion_tokens":5');
    expect(body).not.toContain("finish_reason");
    expect(error).toHaveBeenCalledWith(
      "[OpenRouter] Upstream reported busy mid-stream",
      expect.objectContaining({
        model: "qwen/qwen3.8-flash",
        host: "Alibaba",
        upstreamFailureKind: "upstream-timeout",
        upstreamStatus: 504,
        providerRequestId: "gen-fixture",
        recovered: false,
        retryBlockedBy: "cannot-replace-forwarded-output",
        streamFailureEvidence: expect.objectContaining({
          answerChars: 0,
          reasoningChars: 9,
        }),
      }),
    );
  });

  it.each(["Provider could not complete the request", null])(
    "records both NanoGPT attempts when the terminal frame carries malformed_tool_call (%s)",
    async (message) => {
    const error = mock<typeof logger.error>(() => undefined);
    const code = "malformed_tool_call";
    const malformedEvent = (cachedTokens: number): string => data({
      error: { code, message },
      usage: {
        prompt_tokens: 120,
        completion_tokens: 30,
        prompt_tokens_details: { cached_tokens: cachedTokens },
        completion_tokens_details: { reasoning_tokens: 10 },
      },
    });
    const original = sse([text("First partial answer"), malformedEvent(64)]);
    original.headers.set("x-request-id", "first-malformed");
    const replacement = sse([text("Second partial answer"), malformedEvent(0)]);
    replacement.headers.set("x-request-id", "second-malformed");
    const resend = mock(async () => replacement);

    const body = await withBufferedToolCalls(original, {
      provider: "NanoGPT",
      providerModel: "z-ai/glm-5.3-uncensored",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
    }).text();

    expect(body).toContain(`"code":"${code}"`);
    expect(body).toContain(`"message":"${message ?? code}"`);
    expect(resend).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(2);
    for (const id of ["first-malformed", "second-malformed"]) {
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] Upstream reported a malformed tool call",
        expect.objectContaining({
          model: "z-ai/glm-5.3-uncensored",
          providerRequestId: id,
          upstreamErrorCode: "malformed_tool_call",
          upstreamFailureKind: "malformed-tool-call",
          recovered: false,
          occurrenceEvidence: expect.objectContaining({
            providerRequestId: id,
            providerAttempt: id === "first-malformed" ? 1 : 2,
            previousRequestId:
              id === "first-malformed" ? null : "first-malformed",
            replacementRequestId:
              id === "first-malformed" ? "second-malformed" : null,
            retryBlockedBy:
              id === "first-malformed" ? null : "attempt-already-retried",
            failoverBlockedBy: "no-failover-route",
            recovered: false,
          }),
          streamFailureEvidence: expect.objectContaining({
            reportedUsage: {
              promptTokens: 120,
              completionTokens: 30,
              reasoningTokens: 10,
              cachedPromptTokens: id === "first-malformed" ? 64 : 0,
            },
          }),
        }),
      );
    }
    },
  );

  it("keeps the HTTP receipt when a malformed call cannot be retried", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const original = sse([data({ error: { code: "malformed_tool_call" } })]);
    original.headers.set("x-request-id", "original-generation");
    const retry = new Response("Unavailable", {
      status: 503,
      headers: {
        "x-request-id": "retry-generation",
        "cf-ray": "a1b2c3d4e5f67890-FRA",
        "retry-after": "5",
        "x-vibe-provider-failure": JSON.stringify({
          code: "all_fallbacks_failed",
          type: "server_error",
        }),
      },
    });

    await withBufferedToolCalls(original, {
      provider: "NanoGPT",
      logger: { ...logger, error },
      retry: { resend: async () => retry, replaceVisible: true },
    }).text();

    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Mid-stream retry could not start",
      expect.objectContaining({
        status: 503,
        firstFailure: expect.objectContaining({
          providerRequestId: "original-generation",
        }),
        recovered: false,
        occurrenceEvidence: expect.objectContaining({
          retryStatus: 503,
          retryAfterMs: 5000,
          retryUpstreamStatus: null,
          retryUpstreamCode: "all_fallbacks_failed",
          retryUpstreamType: "server_error",
          retryOpenMs: expect.any(Number),
        }),
        streamFailureEvidence: expect.objectContaining({
          retryOpenMs: expect.any(Number),
          retryRequestId: "retry-generation",
          retryEdgeId: "a1b2c3d4e5f67890-FRA",
          retryResponseHasBody: true,
        }),
      }),
    );
  });

  it("retries a NanoGPT malformed-call error finish before any output", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const malformedFinish = data({
      choices: [{ index: 0, delta: {}, finish_reason: "error" }],
      error: { code: "malformed_tool_call", message: "Malformed tool call" },
      usage: { prompt_tokens: 120, completion_tokens: 30 },
    });
    const original = sse([malformedFinish]);
    original.headers.set("x-request-id", "first-malformed-finish");
    const replacement = sse([text("Replacement answer."), finish("stop")]);
    replacement.headers.set("x-request-id", "recovered-malformed-finish");
    const resend = mock(async () => replacement);

    const body = await withBufferedToolCalls(original, {
      provider: "NanoGPT",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
    }).text();

    expect(resend).toHaveBeenCalledTimes(1);
    expect(body).toContain("Replacement answer.");
    expect(body).not.toContain('"tool_calls"');
    expect(body).not.toContain("malformed_tool_call");
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Upstream reported a malformed tool call",
      expect.objectContaining({
        providerRequestId: "first-malformed-finish",
        upstreamFailureKind: "malformed-tool-call",
        recovered: true,
      }),
    );

    // When the consumer cannot replace already-forwarded visible text (e.g.
    // /v1 API), an error finish after visible output stays terminal.
    const lateError = mock<typeof logger.error>(() => undefined);
    const lateResend = mock(async () => sse([text("Do not replay"), finish("stop")]));
    const alternate = mock(async () => sse([text("Do not replace"), finish("stop")]));
    const partial = sse([text("A visible answer."), malformedFinish]);
    partial.headers.set("x-request-id", "visible-malformed-finish");
    const visibleBody = await withBufferedToolCalls(
      partial,
      {
        provider: "NanoGPT",
        logger: { ...logger, error: lateError },
        retry: { resend: lateResend, replaceVisible: false },
        failover: { route: "openuncensored:deepseek-flash", start: alternate },
      },
    ).text();
    expect(lateResend).not.toHaveBeenCalled();
    expect(alternate).not.toHaveBeenCalled();
    expect(visibleBody).toContain("A visible answer.");
    expect(visibleBody).toContain("malformed_tool_call");
    expect(lateError).toHaveBeenCalledWith(
      "[NanoGPT] Upstream reported a malformed tool call",
      expect.objectContaining({
        providerRequestId: "visible-malformed-finish",
        upstreamFailureKind: "malformed-tool-call",
        retryBlockedBy: "provider-error-finish",
        visibleForwarded: true,
        recovered: false,
      }),
    );

    // When the consumer supports replacing visible text (chat stream), a
    // NanoGPT malformed_tool_call or timeout error finish after visible text
    // fails over and replaces the partial answer (prod 2026-12-22 yz7ImLxae7,
    // Jsq6l0uOlQcuf2Eu, LJpP0ZCJKQRu3yNe).
    const replaceError = mock<typeof logger.error>(() => undefined);
    const replaceResend = mock(async () => sse([text("Do not retry"), finish("stop")]));
    const replaceAlternate = mock(async () =>
      sse([text("Recovered on alternate route."), finish("stop")]),
    );
    const partialReplaceable = sse([text("Partial answer."), malformedFinish]);
    partialReplaceable.headers.set("x-request-id", "replaceable-malformed-finish");
    const replacedBody = await withBufferedToolCalls(partialReplaceable, {
      provider: "NanoGPT",
      logger: { ...logger, error: replaceError },
      retry: { resend: replaceResend, replaceVisible: true },
      failover: {
        route: "openuncensored:deepseek-flash",
        start: replaceAlternate,
      },
    }).text();
    expect(replaceResend).not.toHaveBeenCalled();
    expect(replaceAlternate).toHaveBeenCalledTimes(1);
    expect(replacedBody).toContain("Recovered on alternate route.");
    expect(replacedBody).toContain("route-failover");
    expect(replacedBody).not.toContain("malformed_tool_call");
    expect(replaceError).toHaveBeenCalledWith(
      "[NanoGPT] Upstream reported a malformed tool call",
      expect.objectContaining({
        providerRequestId: "replaceable-malformed-finish",
        upstreamFailureKind: "malformed-tool-call",
        failingOver: true,
        failoverBlockedBy: null,
        visibleForwarded: true,
        recovered: true,
      }),
    );

    const timeoutFinish = data({
      choices: [{ index: 0, delta: {}, finish_reason: "error" }],
      error: { message: "Upstream request timed out" },
    });
    const timeoutError = mock<typeof logger.error>(() => undefined);
    const timeoutAlternate = mock(async () =>
      sse([text("Recovered after timeout."), finish("stop")]),
    );
    const partialTimeout = sse([text("Partial before timeout."), timeoutFinish]);
    partialTimeout.headers.set("x-request-id", "replaceable-timeout-finish");
    const timeoutBody = await withBufferedToolCalls(partialTimeout, {
      provider: "NanoGPT",
      logger: { ...logger, error: timeoutError },
      retry: { resend: replaceResend, replaceVisible: true },
      failover: {
        route: "openuncensored:deepseek-flash",
        start: timeoutAlternate,
      },
    }).text();
    expect(timeoutAlternate).toHaveBeenCalledTimes(1);
    expect(timeoutBody).toContain("Recovered after timeout.");
    expect(timeoutBody).toContain("route-failover");
    expect(timeoutError).toHaveBeenCalledWith(
      "[NanoGPT] Upstream reported busy mid-stream",
      expect.objectContaining({
        providerRequestId: "replaceable-timeout-finish",
        upstreamFailureKind: "upstream-timeout",
        failingOver: true,
        failoverBlockedBy: null,
        visibleForwarded: true,
        recovered: true,
      }),
    );
  });

  it("asks the same host again when the next route cannot start", async () => {
    // Prod 2026-12-19 17:37 (uQsFM4cc): NanoGPT terra reset after 905 answer
    // chars; whichever host cannot take over, the other one still may.
    const error = mock<typeof logger.error>(() => undefined);
    let sent = false;
    const original = new Response(
      new ReadableStream<Uint8Array>({
        pull(controller): void {
          if (sent) {
            controller.error(new TypeError("ECONNRESET"));
            return;
          }
          sent = true;
          controller.enqueue(encoder.encode(text("Half an ans")));
        },
      }),
      { status: 200, headers: { "content-type": "text/event-stream" } },
    );
    const start = mock(async () => new Response("Bad Gateway", { status: 502 }));
    const resend = mock(async () => sse([text("Replacement."), finish("stop")]));

    const body = await withBufferedToolCalls(original, {
      provider: "NanoGPT",
      providerModel: "openai/gpt-6.1-terra",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
      failover: { route: "aimlapi:openai/gpt-6.1-terra", start },
    }).text();

    expect(resend).toHaveBeenCalledTimes(1);
    expect(start).toHaveBeenCalledTimes(1);
    expect(body).toContain("Replacement.");
    expect(body).toContain('"rule":"upstream-body-read"');
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Upstream response body read failed",
      expect.objectContaining({ recovered: true }),
    );
  });

  it("fails a busy attempt over when its re-send cannot start", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const start = mock(async () => sse([text("Replacement."), finish("stop")]));
    const body = await withBufferedToolCalls(
      sse([
        data({
          error: {
            code: "stream_truncated",
            message: "Service temporarily unavailable. Please try again later.",
          },
        }),
      ]),
      {
        provider: "NanoGPT",
        logger: { ...logger, error },
        retry: {
          resend: async () => new Response("Unavailable", { status: 503 }),
          replaceVisible: true,
        },
        failover: { route: "openuncensored:glm-5.3-uncensored", start },
      },
    ).text();

    expect(start).toHaveBeenCalledTimes(1);
    expect(body).toContain("Replacement.");
    expect(body).not.toContain("stream_truncated");
  });

  it.each([true, false])(
    "resends a truncated answer once without an alternate (replacement finishes: %s)",
    async (finishes) => {
      const error = mock<typeof logger.error>(() => undefined);
      const resend = mock(async () =>
        sse([text("Replacement."), ...(finishes ? [finish("stop")] : [])]),
      );
      const result = await withBufferedToolCalls(sse([text("Partial.")]), {
        provider: "NanoGPT",
        providerModel: "fixture-model",
        logger: { ...logger, error },
        retry: { resend, replaceVisible: true },
        requiresTerminalEvent: "finish-or-done",
      }).text();

      expect(resend).toHaveBeenCalledTimes(1);
      expect(result).toContain("Partial.");
      expect(result.indexOf("Partial.")).toBeLessThan(
        result.indexOf('"rule":"upstream-body-read"'),
      );
      expect(result.indexOf('"rule":"upstream-body-read"')).toBeLessThan(
        result.indexOf("Replacement."),
      );
      expect(
        result.includes("Upstream connection closed before the completion event"),
      ).toBe(!finishes);
      expect(error).toHaveBeenCalledTimes(finishes ? 1 : 2);
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] Upstream stream ended before the completion event",
        expect.objectContaining({
          recovered: finishes,
          occurrenceEvidence: expect.objectContaining({ answerChars: 8 }),
        }),
      );
    },
  );

  it("records an early DONE before an answer even when a failover completes", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const start = mock(async () => sse([text("Replacement."), finish("stop")]));
    const response = withBufferedToolCalls(sse(["data: [DONE]\n\n"]), {
      provider: "OpenUncensored",
      providerModel: "glm-5.3-uncensored",
      logger: { ...logger, error },
      failover: { route: "nano-gpt:glm-5.3", start },
      requiresTerminalEvent: true,
    });

    expect(await response.text()).toContain("Replacement.");
    expect(start).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[OpenUncensored] Upstream stream ended before the completion event",
      expect.objectContaining({
        upstreamFailureKind: "eof-before-finish",
        recovered: true,
        streamFailureEvidence: expect.objectContaining({ doneMarker: true }),
      }),
    );
  });

  it.each([true, false])(
    "replaces incomplete answer text at clean EOF when opted in: %s",
    async (replaceVisible) => {
      const error = mock<typeof logger.error>(() => undefined);
      const alternate = sse([
        toolDelta(0, "{}", { id: "replacement-call", name: "lookup" }),
        finish("tool_calls"),
      ]);
      const start = mock(async () => alternate);
      const resend = mock(async () => new Response("", { status: 503 }));
      const original = sse(
        Array.from({ length: 7 }, (_, index) => text(`Answer chunk ${index}`)),
      );
      const result = await withBufferedToolCalls(original, {
        provider: "NanoGPT",
        providerModel: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
        logger: { ...logger, error },
        retry: { resend, replaceVisible },
        failover: {
          route: "openuncensored:deepseek-v4.1-flash-1214-uncensored",
          start,
        },
        requiresTerminalEvent: true,
      }).text();

      expect(resend).not.toHaveBeenCalled();
      expect(start).toHaveBeenCalledTimes(replaceVisible ? 1 : 0);
      if (replaceVisible) {
        expect(result).toContain('"rule":"route-failover"');
        expect(result).toContain('"finish_reason":"tool_calls"');
        expect(result).toContain("replacement-call");
      } else {
        expect(result).toContain("Upstream connection closed before the completion event");
      }
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] Upstream stream ended before the completion event",
        expect.objectContaining({
          upstreamFailureKind: "eof-before-finish",
          recovered: replaceVisible,
          streamFailureEvidence: expect.objectContaining({
            doneMarker: false,
            parsedEvents: 7,
          }),
        }),
      );
    },
  );

  it("moves a malformed answer straight to the next route", async () => {
    // Prod 2026-12-12..14 (NanoGPT GLM 5.3 Uncensored): the answer began,
    // then the host reported a malformed call.
    const error = mock<typeof logger.error>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    const broken = sse([
      text("Partial."),
      data({
        error: { code: "malformed_tool_call", message: "Malformed tool call" },
        x_nanogpt_pricing: { costUsd: 0.0004, currency: "USD" },
      }),
    ]);
    const resend = mock(async () => sse([text("Same host."), finish("stop")]));
    const start = mock(async () => sse([text("Replacement."), finish("stop")]));

    const body = await withBufferedToolCalls(broken, {
      provider: "NanoGPT",
      providerModel: "z-ai/glm-5.3-uncensored",
      exposeReceiptId: true,
      logger: { ...logger, error, info },
      retry: { resend, replaceVisible: true },
      failover: { route: "openuncensored:glm-5.3-uncensored", start },
    }).text();

    expect(resend).not.toHaveBeenCalled();
    expect(start).toHaveBeenCalledTimes(1);
    const events = body
      .split("\n\n")
      .filter((line) => line.startsWith("data: {"))
      .map((line) => line.slice(6));
    const markerAt = events.findIndex((event) => event.includes('"rule":"route-failover"'));
    const receiptAt = events.findIndex((event) => event.includes('"costUsd":0.0004'));
    const failoverAt = events.findIndex((event) =>
      event.includes('"nano_gpt_route_failover":"openuncensored:glm-5.3-uncensored"'),
    );
    // Replace marker, then this route's receipt, then the failover marker,
    // then the next route's answer.
    expect(markerAt).toBeGreaterThan(-1);
    expect(receiptAt).toBeGreaterThan(markerAt);
    expect(failoverAt).toBeGreaterThan(receiptAt);
    expect(body.indexOf("Replacement.")).toBeGreaterThan(body.indexOf("nano_gpt_route_failover"));
    expect(body).not.toContain('"Malformed tool call"');
    expect(info).toHaveBeenCalledWith(
      "[NanoGPT] Failing over after a malformed tool call before forwarding a tool call",
      expect.objectContaining({
        stallKind: "malformed-tool-call",
        failoverRoute: "openuncensored:glm-5.3-uncensored",
        answerForwarded: true,
      }),
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenLastCalledWith(
      "[NanoGPT] Upstream reported a malformed tool call",
      expect.objectContaining({
        recovered: true,
        alreadyRetried: false,
        failingOver: true,
      }),
    );
  });

  it("fails an empty response after NanoGPT's own retries over to the next route", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    const onUpstreamStall = mock(() => undefined);
    const emptyEvent = data({
      error: {
        message:
          "The model returned an empty response despite retries across available sources. This is usually a temporary upstream issue.",
      },
    });
    const start = mock(async () => sse([text("Replacement."), finish("stop")]));

    const body = await withBufferedToolCalls(sse([emptyEvent]), {
      provider: "NanoGPT",
      providerModel: "openai/gpt-6.1-terra",
      logger: { ...logger, error, info },
      onUpstreamStall,
      failover: { route: "gab-ai:gpt-6-1-terra", start },
    }).text();

    expect(start).toHaveBeenCalledTimes(1);
    expect(body).toContain("Replacement.");
    expect(body).not.toContain("empty response despite retries");
    expect(onUpstreamStall).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "upstream-empty-after-retries" }),
    );
    expect(info).toHaveBeenCalledWith(
      "[NanoGPT] Upstream returned an empty response after its retries: failing over to the next route",
      expect.objectContaining({ stallKind: "empty-after-retries" }),
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenLastCalledWith(
      "[NanoGPT] Upstream reported an empty response after its retries",
      expect.objectContaining({
        recovered: true,
        failingOver: true,
        upstreamFailureKind: "empty-after-retries",
      }),
    );
  });

  it("keeps replacement usage with the empty response it describes", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const empty = data({
      error: { message: "The model returned an empty response despite retries across available sources." },
    });
    const usage = data({
      choices: [],
      usage: { prompt_tokens: 80, completion_tokens: 1, completion_tokens_details: { reasoning_tokens: 0 } },
    });
    const original = sse([empty]);
    original.headers.set("x-request-id", "nano-empty-after-retries-fixture");
    const body = await withBufferedToolCalls(original, {
      provider: "NanoGPT",
      logger: { ...logger, error },
      failover: {
        route: "aimlapi:fixture",
        start: async () => sse([finish("stop").replace("data: [DONE]\n\n", ""), usage, "data: [DONE]\n\n"]),
      },
    }).text();
    // This row is the request's error row: the turn's empty-answer line for
    // the same request is info (prod 2026-12-17 23:03: w7mY + ZkKw).
    expect(isProviderRequestFailureLogged("nano-empty-after-retries-fixture")).toBe(true);

    expect(body).toContain('"completion_tokens":1');
    const failure = error.mock.calls.find(
      ([message]) => message === "[NanoGPT] Upstream reported an empty response after its retries",
    );
    expect(failure?.[1]).toMatchObject({
      recovered: false,
      replacementReceipt: {
        servingHost: "aimlapi:fixture",
        answerChars: 0,
        finishBoundary: "stop",
        reportedUsage: { promptTokens: 80, completionTokens: 1, reasoningTokens: 0 },
      },
    });
  });

  it("keeps the empty-response error part when no next route starts", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const emptyEvent = data({
      error: {
        message:
          "The model returned an empty response despite retries across available sources.",
      },
    });
    const start = mock(async () =>
      new Response("down", {
        status: 413,
        headers: {
          "x-request-id": "fixture-alternate",
          "cf-ray": "f0123456789abcde-FRA",
        },
      }),
    );

    const body = await withBufferedToolCalls(sse([emptyEvent]), {
      provider: "NanoGPT",
      providerModel: "openai/gpt-6.1-terra",
      logger: { ...logger, error },
      failover: { route: "gab-ai:gpt-6-1-terra", start },
    }).text();

    expect(start).toHaveBeenCalledTimes(1);
    expect(body).toContain("empty response despite retries");
    // Only the failed start is logged here; the turn records the error part.
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenLastCalledWith(
      "[NanoGPT] Route failover could not start",
      expect.objectContaining({
        stallKind: "empty-after-retries",
        recovered: false,
        status: 413,
        streamFailureEvidence: {
          failoverRequestId: "fixture-alternate",
          failoverEdgeId: "f0123456789abcde-FRA",
          failoverResponseHasBody: true,
          failoverOpenMs: expect.any(Number),
        },
      }),
    );
  });

  it.each(["", "data: [DONE]\n\n"])(
    "surfaces an unfinished OpenUncensored replacement after NanoGPT failover (%j)",
    async (ending) => {
      const error = mock<typeof logger.error>(() => undefined);
      const body = await withBufferedToolCalls(
        sse([data({ error: { code: "malformed_tool_call" } })]),
        {
          provider: "NanoGPT",
          logger: { ...logger, error },
          failover: {
            route: "openuncensored:fixture",
            start: async () => sse([text("Partial"), ending]),
          },
        },
      ).text();

      expect(body).toContain("Partial");
      expect(body).toContain('"error"');
      expect(body).not.toContain("[DONE]");
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] Upstream reported a malformed tool call",
        expect.objectContaining({
          recovered: false,
          replacementReceipt: expect.objectContaining({
            servingHost: "openuncensored:fixture",
            finishBoundary: null,
            answerChars: 7,
          }),
        }),
      );
    },
  );

  it("fails an empty final step after tool results over to the next route", async () => {
    // Prod 2026-12-15: Gemini 4 Argon ended a turn on a 1-token empty finish
    // after its tool calls; the user saw only the earlier step's text.
    const error = mock<typeof logger.error>(() => undefined);
    const info = mock<typeof logger.info>(() => undefined);
    const start = mock(async () => sse([text("Final answer."), finish("stop")]));

    const body = await withBufferedToolCalls(sse([finish("stop")]), {
      provider: "NanoGPT",
      providerModel: "google/gemini-4-argon",
      logger: { ...logger, error, info },
      answersToolResults: true,
      failover: { route: "aimlapi:google/gemini-4-argon", start },
    }).text();

    expect(start).toHaveBeenCalledTimes(1);
    expect(body).toContain("Final answer.");
    // The empty attempt's finish never reaches the SDK.
    expect(body.split('"finish_reason":"stop"').length - 1).toBe(1);
    expect(info).toHaveBeenCalledWith(
      "[NanoGPT] Final step after tool results returned no answer: failing over to the next route",
      expect.objectContaining({ stallKind: "empty-final-step" }),
    );
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenLastCalledWith(
      "[NanoGPT] Upstream returned no answer to tool results",
      expect.objectContaining({
        recovered: true,
        failingOver: true,
        upstreamFailureKind: "empty-final-step",
        finishReason: "stop",
      }),
    );
  });

  it("leaves an empty finish alone when the request does not answer tool results", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const start = mock(async () => sse([text("Final answer."), finish("stop")]));

    const body = await withBufferedToolCalls(sse([finish("stop")]), {
      provider: "NanoGPT",
      providerModel: "google/gemini-4-argon",
      logger: { ...logger, error },
      failover: { route: "aimlapi:google/gemini-4-argon", start },
    }).text();

    expect(start).not.toHaveBeenCalled();
    expect(body).toContain('"finish_reason":"stop"');
    expect(error).not.toHaveBeenCalled();
  });

  it("never fails over a final step that answered or called a tool", async () => {
    const start = mock(async () => sse([text("Other route."), finish("stop")]));
    const answered = await withBufferedToolCalls(
      sse([text("Here it is."), finish("stop")]),
      {
        provider: "NanoGPT",
        providerModel: "google/gemini-4-argon",
        logger,
        answersToolResults: true,
        failover: { route: "aimlapi:google/gemini-4-argon", start },
      },
    ).text();
    expect(answered).toContain("Here it is.");
    expect(start).not.toHaveBeenCalled();
  });

  it("passes the empty finish through when the next route cannot start", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const start = mock(async () => new Response("down", { status: 500 }));

    const body = await withBufferedToolCalls(sse([finish("stop")]), {
      provider: "NanoGPT",
      providerModel: "google/gemini-4-argon",
      logger: { ...logger, error },
      answersToolResults: true,
      failover: { route: "aimlapi:google/gemini-4-argon", start },
    }).text();

    expect(start).toHaveBeenCalledTimes(1);
    expect(body).toContain('"finish_reason":"stop"');
    // The turn shows and logs the missing answer; here only the failed start.
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenLastCalledWith(
      "[NanoGPT] Route failover could not start",
      expect.objectContaining({ stallKind: "empty-final-step", recovered: false }),
    );
  });

  it("reads whether a request answers tool results", () => {
    const body = (roles: string[]): string =>
      JSON.stringify({ model: "m", messages: roles.map((role) => ({ role, content: "x" })) });
    expect(requestAnswersToolResults(body(["user", "assistant", "tool"]))).toBe(true);
    expect(requestAnswersToolResults(body(["user", "assistant", "tool", "user"]))).toBe(false);
    expect(requestAnswersToolResults(body(["user"]))).toBe(false);
    expect(requestAnswersToolResults("not json")).toBe(false);
    expect(requestAnswersToolResults(undefined)).toBe(false);
  });

  it("an answer that fired only the silent rename leaves nothing to answer", () => {
    // Prod 2026-12-15: Gemini 4 Argon / GPT-6.1 Terra wrote the answer, called
    // rename-thread without endLoop, then closed with 1-4 tokens on NanoGPT and
    // on AI/ML API alike; the failover bought a second empty request.
    const call = (name: string, args = "{}"): object => ({
      id: `call-${name}`,
      type: "function",
      function: { name, arguments: args },
    });
    const body = (content: string | null, calls: object[]): string =>
      JSON.stringify({
        model: "m",
        messages: [
          { role: "user", content: "q" },
          { role: "assistant", content, tool_calls: calls },
          ...calls.map(() => ({ role: "tool", content: "{}" })),
        ],
      });
    const rename = call("rename-thread", '{"title":"t"}');
    const wrapped = call("execute-tool", '{"toolName":"rename-thread"}');
    expect(requestAnswersToolResults(body("The answer.", [rename]))).toBe(false);
    expect(requestAnswersToolResults(body("The answer.", [wrapped]))).toBe(false);
    // Still owed: no answer text yet, or any other tool result.
    expect(requestAnswersToolResults(body(null, [rename]))).toBe(true);
    expect(requestAnswersToolResults(body("  ", [rename]))).toBe(true);
    expect(
      requestAnswersToolResults(body("Looking.", [rename, call("web-search")])),
    ).toBe(true);
    expect(
      requestAnswersToolResults(
        body("Looking.", [call("execute-tool", '{"toolName":"web-search"}')]),
      ),
    ).toBe(true);
  });

  it("walks back past a textless rename step to the written answer", async () => {
    // Prod 2026-12-18 14:00 (w7mYmQaSJtnKOTll, GPT-6.1 Terra): answer step,
    // then a textless rename-only step, then the closing request. NanoGPT
    // answered 502 empty_response, AI/ML API closed cleanly with no text, and
    // the rows said recovered: false.
    const call = (name: string, args = "{}"): object => ({
      id: `call-${name}`,
      type: "function",
      function: { name, arguments: args },
    });
    const body = (answerCalls: object[]): string =>
      JSON.stringify({
        model: "m",
        messages: [
          { role: "user", content: "q" },
          { role: "assistant", content: "The answer.", tool_calls: answerCalls },
          ...answerCalls.map(() => ({ role: "tool", content: "{}" })),
          {
            role: "assistant",
            content: null,
            tool_calls: [call("rename-thread", '{"title":"t"}')],
          },
          { role: "tool", content: "{}" },
        ],
      });
    const rename = call("rename-thread", '{"title":"x"}');
    expect(requestOwesNoAnswer(body([rename]))).toBe(true);
    expect(requestAnswersToolResults(body([rename]))).toBe(false);
    // A lookup the answer step called still owes its answer.
    expect(requestOwesNoAnswer(body([call("web-search")]))).toBe(false);
    expect(requestAnswersToolResults(body([call("web-search")]))).toBe(true);
    // Not a tool follow-up at all.
    expect(
      requestOwesNoAnswer(
        JSON.stringify({ messages: [{ role: "user", content: "q" }] }),
      ),
    ).toBe(false);

    const outcomes: Array<
      Parameters<
        NonNullable<Parameters<typeof withBufferedToolCalls>[1]["onStreamOutcome"]>
      >[0]
    > = [];
    for (const owesNoAnswer of [true, false]) {
      const response = withBufferedToolCalls(sse([finish("stop")]), {
        provider: "NanoGPT",
        logger,
        owesNoAnswer,
        onStreamOutcome: (outcome) => {
          outcomes.push({ ...outcome });
        },
      });
      await response.text();
    }
    expect(outcomes[0]).toMatchObject({
      recovered: true,
      nothingOwed: true,
      finishBoundary: "stop",
      answerChars: 0,
    });
    expect(outcomes[1]).toMatchObject({ recovered: false, answerChars: 0 });
    expect(outcomes[1]?.nothingOwed).toBeUndefined();
  });

  it("keeps the malformed error when answer text went out and cannot be replaced", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const malformedEvent = data({
      error: { code: "malformed_tool_call", message: "Malformed tool call" },
      usage: { prompt_tokens: 104, completion_tokens: 3 },
    });
    const broken = sse([text("Partial."), malformedEvent]);
    broken.headers.set("date", "Thu, 17 Dec 2026 03:43:21 GMT");
    const resend = mock(async () => sse([text("Same host."), finish("stop")]));
    const start = mock(async () => sse([text("Replacement."), finish("stop")]));

    const body = await withBufferedToolCalls(broken, {
      provider: "NanoGPT",
      providerModel: "z-ai/glm-5.3-uncensored",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: false },
      failover: { route: "openuncensored:glm-5.3-uncensored", start },
    }).text();

    expect(resend).not.toHaveBeenCalled();
    expect(start).not.toHaveBeenCalled();
    expect(body).toContain("Malformed tool call");
    expect(body).not.toContain("Replacement.");
    expect(error).toHaveBeenLastCalledWith(
      "[NanoGPT] Upstream reported a malformed tool call",
      expect.objectContaining({
        recovered: false,
        failingOver: false,
        failoverBlockedBy: "answer-text-forwarded",
        streamFailureEvidence: expect.objectContaining({
          providerResponseDate: "2026-12-17T03:43:21.000Z",
          usageOnErrorFrame: true,
          pricingOnErrorFrame: false,
        }),
      }),
    );
  });

  it("reports the original and replacement hosts when the retry also fails", async () => {
    const first = new Response(
      new ReadableStream<Uint8Array>({
        start(controller): void {
          controller.error(new TypeError("terminated"));
        },
      }),
      { headers: { "content-type": "text/event-stream" } },
    );
    const error = mock<typeof logger.error>(() => undefined);
    const replacement = sse([
      data({ error: { message: "provider overloaded" } }),
    ]);
    replacement.headers.set("x-ou-provider", "replacement-host");
    const resend = mock(async () => replacement);
    const buffered = withBufferedToolCalls(first, {
      provider: "OpenUncensored",
      logger: { ...logger, error },
      responseHost: "original-host",
      readResponseHost: (response) =>
        response.headers.get("x-ou-provider") ?? undefined,
      retry: { resend, replaceVisible: true },
    });

    await buffered.text();
    expect(resend).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[OpenUncensored] Upstream reported busy mid-stream",
      expect.objectContaining({
        responseHost: "replacement-host",
        recovered: false,
        firstFailure: expect.objectContaining({
          kind: "body-read",
          host: "original-host",
        }),
        retryBlockedBy: "attempt-already-retried",
      }),
    );
    expect(error).toHaveBeenCalledWith(
      "[OpenUncensored] Upstream response body read failed",
      expect.objectContaining({
        responseHost: "original-host",
        recovered: false,
      }),
    );
  });

  it("re-sends a busy error part after a short pause", async () => {
    const { model, calls } = nanoModel([
      (): Response =>
        sse([
          data({
            error: {
              message:
                "The requested service is temporarily unavailable. Please try again later.",
            },
          }),
        ]),
      (): Response => sse([text("Recovered."), finish("stop")]),
    ]);
    const result = streamText({ model, prompt: "Hi" });
    let answer = "";
    let errors = 0;
    for await (const part of result.fullStream) {
      if (part.type === "text-delta") {
        answer += part.text;
      } else if (part.type === "error") {
        errors++;
      }
    }
    expect(calls.count).toBe(2);
    expect(errors).toBe(0);
    expect(answer).toBe("Recovered.");
  });

  it("keeps recovery true when consumer cancels right after [DONE] and records caller abort progress on early cancel", async () => {
    const outcomes: Array<
      Parameters<
        NonNullable<Parameters<typeof withBufferedToolCalls>[1]["onStreamOutcome"]>
      >[0]
    > = [];
    const completed = withBufferedToolCalls(
      sse([text("Done."), finish("stop")]),
      {
        provider: "NanoGPT",
        logger,
        onStreamOutcome: (outcome) => {
          outcomes.push({ ...outcome });
        },
      },
    );
    const reader = completed.body?.getReader();
    const chunks: string[] = [];
    const decoder = new TextDecoder();
    while (reader) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }
      const chunk = decoder.decode(value);
      chunks.push(chunk);
      if (chunk.includes("[DONE]")) {
        // Consumer cancels right after [DONE] without calling pull() again.
        await reader.cancel();
        break;
      }
    }
    expect(chunks.join("")).toContain("Done.");
    expect(outcomes[0]).toMatchObject({
      recovered: true,
      cancelled: false,
      cancelSource: null,
      abortReason: null,
      finishBoundary: "stop",
      answerChars: 5,
    });

    const callerAbort = new AbortController();
    const wire = new TransformStream<Uint8Array, Uint8Array>();
    const writer = wire.writable.getWriter();
    const encoder = new TextEncoder();
    const partial = withBufferedToolCalls(
      new Response(wire.readable, {
        headers: { "content-type": "text/event-stream" },
      }),
      {
        provider: "NanoGPT",
        logger,
        retry: {
          replaceVisible: true,
          signal: callerAbort.signal,
          resend: async () => sse([text("unused"), finish("stop")]),
        },
        onStreamOutcome: (outcome) => {
          outcomes.push({ ...outcome });
        },
      },
    );
    const partialReader = partial.body?.getReader();
    await writer.write(encoder.encode(text("Partial")));
    const first = await partialReader?.read();
    expect(first?.done).toBe(false);
    callerAbort.abort(new DOMException("Timed out", "TimeoutError"));
    await partialReader?.cancel();
    await writer.close().catch(() => undefined);
    expect(outcomes[1]).toMatchObject({
      recovered: false,
      cancelled: true,
      cancelSource: "caller-abort",
      abortReason: "signal_timeout",
      answerChars: 7,
      parsedEvents: 1,
    });
  });
});

describe("malformed tool call retry (OpenRouter host shape)", () => {
  it("re-sends a mismatched-argument-tags failure and names the failed host", async () => {
    const hosts: Array<string | null> = [];
    const response = withBufferedToolCalls(
      sse([
        toolDelta(0, '{"toolName": "tool-help", "input": {"tool', {
          id: "h1",
          name: "execute-tool",
        }),
        data({
          provider: "Inferact",
          error: {
            message:
              "Upstream error from Inferact vLLM: Treat this response as failed. The model generated a tool call with mismatched argument tags. Retry the request.",
          },
        }),
      ]),
      {
        provider: "OpenRouter",
        logger,
        retry: {
          replaceVisible: true,
          resend: async (failedHost) => {
            hosts.push(failedHost);
            return sse([text("Retried."), finish("stop")]);
          },
        },
      },
    );
    const body = await response.text();
    expect(hosts).toEqual(["Inferact"]);
    expect(body).toContain("Retried.");
    expect(body).not.toContain("mismatched argument tags");
  });
});

describe("host context overflow retry (OpenRouter)", () => {
  const overflow = data({
    provider: "Amazon Bedrock",
    error: {
      message:
        "Mantle streaming error for requestId 29a7c8cb: Your input exceeds the context window of this model. Please adjust your input and try again.",
    },
  });

  it("re-sends once past the host that rejected the prompt", async () => {
    const hosts: Array<string | null> = [];
    const response = withBufferedToolCalls(sse([overflow]), {
      provider: "OpenRouter",
      logger,
      retry: {
        replaceVisible: true,
        routesPastHost: true,
        resend: async (failedHost) => {
          hosts.push(failedHost);
          return sse([text("Seen."), finish("stop")]);
        },
      },
    });
    const body = await response.text();
    expect(hosts).toEqual(["Amazon Bedrock"]);
    expect(body).toContain("Seen.");
    expect(body).not.toContain("exceeds the context window");
  });

  it("passes the overflow through when the resend cannot route past the host", async () => {
    const hosts: Array<string | null> = [];
    const response = withBufferedToolCalls(sse([overflow]), {
      provider: "NanoGPT",
      logger,
      retry: {
        replaceVisible: true,
        resend: async (failedHost) => {
          hosts.push(failedHost);
          return sse([text("Seen."), finish("stop")]);
        },
      },
    });
    const body = await response.text();
    expect(hosts).toEqual([]);
    expect(body).toContain("exceeds the context window");
  });
});

describe("content-filter boundary, reasoning_details and NanoGPT malformed stall", () => {
  it("records content-filter on replacementReceipt when the replacement hits content_filter", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const interrupted = sse([
      data({
        id: "gen-fixture-1",
        provider: "HostA",
        choices: [{ index: 0, delta: { content: "Partial" } }],
      }),
      data({
        id: "gen-fixture-1",
        provider: "HostA",
        error: {
          code: 502,
          message: "Upstream connection closed unexpectedly",
        },
      }),
    ]);
    const filteredReplacement = new Response(
      [
        data({
          id: "gen-fixture-2",
          provider: "HostB",
          choices: [{ index: 0, delta: {}, finish_reason: "content_filter" }],
        }),
        "data: [DONE]\n\n",
      ].join(""),
      {
        status: 200,
        headers: {
          "content-type": "text/event-stream",
          "x-request-id": "gen-fixture-2",
        },
      },
    );
    const response = withBufferedToolCalls(interrupted, {
      provider: "OpenRouter",
      providerModel: "x-ai/grok-4.7",
      logger: { ...logger, error },
      retry: {
        replaceVisible: true,
        routesPastHost: true,
        resend: async () => filteredReplacement,
      },
    });
    await response.text();
    expect(error).toHaveBeenCalledWith(
      "[OpenRouter] Upstream reported an interrupted stream",
      expect.objectContaining({
        recovered: false,
        replacementReceipt: expect.objectContaining({
          providerRequestId: "gen-fixture-2",
          servingHost: "HostB",
          finishBoundary: "content-filter",
        }),
      }),
    );
  });

  it("names the failure that ended an unrecovered replacement on the first row", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const interrupted = (id: string): Response =>
      sse([
        data({ id, choices: [{ index: 0, delta: { content: "Partial" } }] }),
        data({
          id,
          error: {
            code: 502,
            message: "Upstream connection closed unexpectedly",
          },
        }),
      ]);
    const response = withBufferedToolCalls(interrupted("req_first"), {
      provider: "NanoGPT",
      providerModel: "z-ai/glm-5.3-uncensored",
      logger: { ...logger, error },
      retry: {
        replaceVisible: true,
        resend: async () => interrupted("req_second"),
      },
    });
    await response.text();
    const firstRow = error.mock.calls.find(
      ([, evidence]) =>
        typeof evidence === "object" &&
        evidence !== null &&
        "replacementReceipt" in evidence,
    );
    expect(firstRow?.[1]).toEqual(
      expect.objectContaining({
        recovered: false,
        replacementReceipt: expect.objectContaining({
          recovered: false,
          endedBy: "[NanoGPT] Upstream reported an interrupted stream",
        }),
      }),
    );
  });

  it("keeps the NanoGPT route when its re-send of a malformed_tool_call answered", async () => {
    const stalls: Array<{ kind: string }> = [];
    const malformedAfterText = sse([
      data({
        id: "req_fixture_1",
        choices: [{ index: 0, delta: { content: "Working on it." } }],
      }),
      data({
        id: "req_fixture_1",
        error: {
          code: "malformed_tool_call",
          message: "Malformed tool call",
        },
      }),
    ]);
    const recovered = sse([
      data({
        id: "req_fixture_2",
        choices: [
          {
            index: 0,
            delta: {
              tool_calls: [
                {
                  index: 0,
                  id: "call_1",
                  type: "function",
                  function: { name: "search", arguments: '{"q":"ok"}' },
                },
              ],
            },
            finish_reason: "tool_calls",
          },
        ],
      }),
      "data: [DONE]\n\n",
    ]);
    const response = withBufferedToolCalls(malformedAfterText, {
      provider: "NanoGPT",
      providerModel: "z-ai/glm-5.3-uncensored",
      logger,
      onUpstreamStall: (ev) => {
        stalls.push({ kind: ev.kind });
      },
      retry: {
        replaceVisible: true,
        resend: async () => recovered,
      },
    });
    const body = await response.text();
    expect(body).toContain("call_1");
    // Prod 2026-12-30 15:24: the re-send answered in full, yet the person's
    // next turns went to a dearer host for 15 minutes.
    expect(stalls).toEqual([]);
  });
});

it("previews a tool name across partial chunks before releasing its arguments", async () => {
  const { readable, writable } = new TransformStream<Uint8Array>();
  const writer = writable.getWriter();
  const response = withBufferedToolCalls(new Response(readable, {
    headers: { "content-type": "text/event-stream" },
  }), {
    provider: "OpenRouter",
    logger,
    retry: {
      replaceVisible: true,
      resend: async () => new Response(null, { status: 503 }),
    },
  });
  const reader = response.body?.pipeThrough(new TextDecoderStream()).getReader();
  if (!reader) {
    expect.unreachable("missing buffered stream");
  }

  const nextRawPreview = async (event: string): Promise<ReturnType<typeof toolInputPreviewSchema.parse>> => {
    const written = writer.write(encoder.encode(event));
    const { value } = await reader.read();
    await written;
    return toolInputPreviewSchema.parse(JSON.parse(value?.trim().slice(6) ?? ""));
  };

  try {
    expect(await nextRawPreview(toolDelta(0, ""))).toEqual({
      index: 0, id: null, name: null,
    });
    expect(await nextRawPreview(toolDelta(0, "", { id: "streamed-call", name: "generate_" }))).toEqual({
      index: 0, id: "streamed-call", name: "generate_",
    });
    expect(await nextRawPreview(toolDelta(0, '{"prompt":"A', { id: "streamed-call", name: "image" }))).toEqual({
      index: 0, id: "streamed-call", name: "generate_image",
    });

    const completion = (async (): Promise<string> => {
      let text = "";
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        text += part.value;
      }
      return text;
    })();
    await writer.write(encoder.encode(toolDelta(0, ' tree"}')));
    await writer.write(encoder.encode(finish("tool_calls")));
    await writer.close();
    expect(await completion).toContain(
      '"function":{"name":"generate_image","arguments":"{\\"prompt\\":\\"A tree\\"}"}',
    );
  } finally {
    await reader.cancel().catch(() => undefined);
    await writer.abort().catch(() => undefined);
  }
});

it("does not resend a step when the socket resets after its tool call and finish", async () => {
  const request = new Response(
    new ReadableStream<Uint8Array>({
      start(controller): void {
        controller.enqueue(
          encoder.encode(
            toolDelta(0, '{"q":"test"}', { id: "call_once", name: "search" }) +
              data({
                choices: [{ index: 0, delta: {}, finish_reason: "tool_calls" }],
              }),
          ),
        );
      },
      pull(controller): void {
        controller.error(new TypeError("Socket reset"));
      },
    }),
    { headers: { "content-type": "text/event-stream" } },
  );
  const error = mock<typeof logger.error>(() => undefined);
  const resend = mock(async () => sse([text("Unexpected retry."), finish("stop")]));
  const wrapped = withBufferedToolCalls(request, {
    provider: "NanoGPT",
    logger: { ...logger, error },
    retry: { resend, replaceVisible: true },
  });
  await expect(wrapped.text()).rejects.toThrow("Socket reset");
  expect(resend).not.toHaveBeenCalled();
  expect(error).toHaveBeenCalledWith(
    "[NanoGPT] Upstream response body read failed",
    expect.objectContaining({ retryBlockedBy: "tool-call-forwarded" }),
  );
});

it.each([true, false])("passes a multiline NanoGPT malformed-call frame through failover (coded: %s)", async (coded) => {
  const malformed = [
    "data: {",
    'data:   "error": {',
    ...(coded ? ['data:     "code": "malformed_tool_call",'] : []),
    'data:     "message": "Partial response received, but the final tool call was malformed and was not executed."',
    "data:   }",
    "data: }",
    "",
    "",
  ].join("\r\n");
  const error = mock<typeof logger.error>(() => undefined);
  const resend = mock(async () => sse([text("Unexpected retry."), finish("stop")]));
  const start = mock(async () => sse([text("Alternate."), finish("stop")]));
  const wrapped = withBufferedToolCalls(
    sse([toolDelta(0, '{"q":', { id: "incomplete", name: "search" }), malformed]),
    {
      provider: "NanoGPT",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
      failover: { route: "openuncensored:glm-5.3-uncensored", start },
    },
  );

  const reply = await wrapped.text();
  expect(reply).toContain("Alternate.");
  expect(reply).not.toContain('"tool_calls"');
  expect(start).toHaveBeenCalledTimes(1);
  expect(resend).not.toHaveBeenCalled();
  expect(error).toHaveBeenCalledWith(
    "[NanoGPT] Upstream reported a malformed tool call",
    expect.objectContaining({ recovered: true }),
  );
});

it("lets the alternate finish when only a discarded attempt had emitted answer text", async () => {
  const error = mock<typeof logger.error>(() => undefined);
  const resend = mock(async () => sse([text("Same host."), finish("stop")]));
  const start = mock(async () =>
    sse([
      toolDelta(0, '{"q":"test"}', { id: "alternate_call", name: "search" }).replace(
        "gen-1",
        "alternate_attempt",
      ),
      finish("tool_calls"),
    ]),
  );
  const response = withBufferedToolCalls(
    sse([text("Discarded."), data({ error: { message: "Malformed tool call" } })]),
    {
      provider: "NanoGPT",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
      failover: { route: "openuncensored:glm-5.3-uncensored", start },
    },
  );

  const reply = await response.text();
  expect(resend).not.toHaveBeenCalled();
  expect(start).toHaveBeenCalledTimes(1);
  expect(reply).toContain('"id":"alternate_attempt","object":"chat.completion.chunk"');
  expect(reply).toContain('"id":"alternate_call"');
});

describe("a next route that is too dear at the shown price", () => {
  const broken: Record<string, () => Response> = {
    "a busy event": () =>
      sse([text("Partial."), data({ error: { message: "Service temporarily unavailable" } })]),
    "a malformed call": () =>
      sse([text("Partial."), data({ error: { message: "Malformed tool call" } })]),
    "an end without finish": () => sse([text("Partial.")]),
  };
  const cases = Object.keys(broken).flatMap((name) =>
    (["answers", "breaks again", "cannot start"] as const).map((again) => ({ name, again })),
  );
  it.each(cases)("comes after the same host: $name, which then $again", async ({ name, again }) => {
    const resend = mock(async () =>
      again === "answers"
        ? sse([text("Same host."), finish("stop")])
        : again === "cannot start"
          ? new Response("Bad Gateway", { status: 502 })
          : (broken[name]?.() ?? sse([])),
    );
    const start = mock(async () => sse([text("Dear host."), finish("stop")]));
    const reply = await withBufferedToolCalls(broken[name]?.() ?? sse([]), {
      provider: "NanoGPT",
      logger: { ...logger, error: () => undefined },
      requiresTerminalEvent: true,
      retry: { resend, replaceVisible: true },
      failover: { route: "aimlapi:fixture", sameHostFirst: true, start },
    }).text();
    expect(resend).toHaveBeenCalledTimes(1);
    expect(start).toHaveBeenCalledTimes(again === "answers" ? 0 : 1);
    expect(reply).toContain(again === "answers" ? "Same host." : "Dear host.");
    expect(reply).not.toContain('"error"');
  });
});

it("does not go back to the first host once the next route has started", async () => {
  // The first host's bill is closed by then: another answer from it would be
  // booked to the next route.
  const resend = mock(async () => sse([text("Same host."), finish("stop")]));
  const start = mock(async () =>
    sse([text("Alternate."), data({ error: { message: "Upstream connection closed unexpectedly" } })]),
  );
  const reply = await withBufferedToolCalls(
    sse([text("Partial."), data({ error: { message: "Malformed tool call" } })]),
    {
      provider: "NanoGPT",
      logger: { ...logger, error: () => undefined },
      retry: { resend, replaceVisible: true },
      failover: { route: "openuncensored:glm-5.3-uncensored", start },
    },
  ).text();
  expect(start).toHaveBeenCalledTimes(1);
  expect(resend).not.toHaveBeenCalled();
  expect(reply).toContain("Upstream connection closed unexpectedly");
});

it("gives an answer that ends with DONE alone a finish reason", async () => {
  const resend = mock(async () => sse([text("Same host."), finish("stop")]));
  const reply = await withBufferedToolCalls(
    sse([text("Whole answer."), "data: [DONE]\n\n"]),
    {
      provider: "NanoGPT",
      logger,
      retry: { resend, replaceVisible: true },
      requiresTerminalEvent: "finish-or-done",
    },
  ).text();
  expect(resend).not.toHaveBeenCalled();
  expect(reply).toContain('"finish_reason":"stop"');
  expect(reply.indexOf('"finish_reason":"stop"')).toBeLessThan(reply.indexOf("[DONE]"));
});

describe("socket closed in the middle of an answer", () => {
  const brokenAfter = (content: string, id = "initial-reset"): Response => {
    let sent = false;
    return new Response(
      new ReadableStream<Uint8Array>({
        pull(controller): void {
          if (sent) {
            const cause = Object.assign(new Error("peer closed"), {
              code: "ECONNRESET",
            });
            controller.error(new TypeError("terminated", { cause }));
            return;
          }
          sent = true;
          controller.enqueue(new TextEncoder().encode(text(content)));
        },
      }),
      {
        headers: {
          "content-type": "text/event-stream",
          "x-request-id": id,
        },
      },
    );
  };

  it("moves a replaceable answer to the next route", async () => {
    // Prod 2026-12-19 oMan7v4V / XcM528ik: a NanoGPT summary lost its
    // socket at 472 s and again at 898 s on the same host.
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => brokenAfter("Second half", "resend-reset"));
    const replacement = sse([text("Replacement."), finish("stop")]);
    replacement.headers.set("x-request-id", "alternate-complete");
    const start = mock(async () => replacement);
    const body = await withBufferedToolCalls(brokenAfter("First half"), {
      provider: "NanoGPT",
      providerModel: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: true },
      failover: { route: "openuncensored:deepseek-v4.1-flash-1214-uncensored", start },
    }).text();
    expect(resend).not.toHaveBeenCalled();
    expect(start).toHaveBeenCalledTimes(1);
    expect(body).toContain("Replacement.");
    expect(error).toHaveBeenCalledTimes(1);
    for (const [providerAttempt, providerRequestId] of [
      [1, "initial-reset"],
    ]) {
      expect(error).toHaveBeenCalledWith(
        "[NanoGPT] Upstream response body read failed",
        expect.objectContaining({
          providerAttempt,
          providerRequestId,
          terminal: expect.objectContaining({
            kind: "body-error",
            nativeCauseCode: "ECONNRESET",
          }),
          recovered: true,
          occurrenceEvidence: expect.objectContaining({
            model: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
            providerRequestId,
            providerAttempt,
            replacementRequestId: "alternate-complete",
            replacementFinish: "stop",
            replacementTerminal: "completed",
            recovered: true,
          }),
          replacementReceipt: expect.objectContaining({
            attempt: 2,
            providerRequestId: "alternate-complete",
            terminal: { kind: "completed" },
          }),
        }),
      );
    }
  });

  it("keeps a visible chat answer on its route without the replace opt-in", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const resend = mock(async () => brokenAfter("Second half"));
    const start = mock(async () => sse([text("Replacement."), finish("stop")]));
    const read = withBufferedToolCalls(brokenAfter("First half"), {
      provider: "NanoGPT",
      providerModel: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
      logger: { ...logger, error },
      retry: { resend, replaceVisible: false },
      failover: { route: "openuncensored:deepseek-v4.1-flash-1214-uncensored", start },
    }).text();
    expect(await read.then(() => "read", () => "failed")).toBe("failed");
    expect(start).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "[NanoGPT] Upstream response body read failed",
      expect.objectContaining({
        occurrenceEvidence: expect.objectContaining({
          model: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
          providerRequestId: "initial-reset",
          replacementRequestId: null,
          replacementFinish: null,
          retryBlockedBy: "cannot-replace-forwarded-output",
          recovered: false,
        }),
      }),
    );
  });
});

describe("Gab writes its failure into the answer text", () => {
  const line = "[gab.ai error] The output budget ran out before an answer.";
  const read = (events: string[], provider = "GabAI"): Promise<string> =>
    withBufferedToolCalls(sse(events), { provider, logger }).text();
  const exhausted = data({
    error: { code: "response_budget_exhausted", message: "Budget exhausted" },
  });

  it("drops the line and keeps the error event that follows it", async () => {
    const result = await read([text(line), exhausted, "data: [DONE]\n\n"]);
    expect(result).not.toContain("[gab.ai error]");
    expect(result).toContain("response_budget_exhausted");
  });

  it.each([
    ["a stop", [text(line), finish("stop")]],
    ["a bare [DONE]", [text(line), "data: [DONE]\n\n"]],
    ["the end of the body", [text(line)]],
  ])("reports the line as the failure when only %s follows", async (_, events) => {
    const result = await read(events);
    expect(result).toContain(`"message":${JSON.stringify(line)}`);
    expect(result).not.toContain('"content":"[gab.ai error]');
    expect(result).not.toContain('"finish_reason":"stop"');
  });

  it("keeps the same words of another provider and inside an answer", async () => {
    const other = await read([text(line), finish("stop")], "NanoGPT");
    expect(other).toContain(line);
    const quoted = await read([
      text(`The log says ${line}`),
      finish("stop"),
    ]);
    expect(quoted).toContain(line);
    expect(quoted).toContain('"finish_reason":"stop"');
  });
});
