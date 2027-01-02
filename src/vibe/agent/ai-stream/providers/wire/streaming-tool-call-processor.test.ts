/**
 * Prompt-engineered tool calling stream (Venice, FreedomGPT, Gab, Uncensored).
 * Prod 2026-11-16: Venice Uncensored looped inside a <tool_calls> block for
 * 5 minutes (~110k hidden tokens, finish=length), the user saw nothing and
 * was billed for all of it. A "<" at a chunk edge also hid the rest of a
 * normal answer for good.
 */

import { providerToolErrorName } from "./tool-call-delta-buffer";
import { streamText, tool } from "ai";
import { describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { ApiProvider } from "../../../models/models";
import { ChatModelId } from "../../models";
import { TurnTiming } from "../../repository/timing/turn-timing";
import { readRawStreamResponseId } from "../../repository/errors/cut-off-cost";
import { createGabAI } from "../gab-ai/gab-ai";
import { createUncensoredAI } from "../uncensored-ai/uncensored-ai";
import { createPromptEngineeredProvider } from "./openai-compatible-provider";
import {
  isProviderFailureLogged,
  isProviderRequestFailureLogged,
  takeStreamFailureReceipt,
} from "./provider-failure-receipt";
import {
  indexPromptTools,
  maskedMarkupShape,
  maskedMarkupTailShape,
  stripEchoedToolResults,
  type ToolCallHoldKind,
} from "./prompt-tool-call-parser";
import { waitForProviderStream } from "./stream-transport";
import {
  forwardableEnd,
  MAX_TOOL_CALL_MARKUP_CHARS,
  processStreamingResponseWithToolCalls,
  promptResponseShape,
  RESPONSE_SHAPE_METADATA_KEY,
  unfinishedToolCall,
  explainUnparsedToolCall,
  unparsedToolCall,
} from "./streaming-tool-call-processor";
import { takeToolCallWireEvidence } from "./tool-call-delta-buffer";
import {
  convertToolMessagesToUserMessages,
  generateToolSystemPrompt,
  type OpenAITool,
  parseToolCalls,
} from "./tool-calling-prompt-engineering";

const logger = createEndpointLogger(false, defaultLocale);

interface ParsedChunk {
  choices?: Array<{
    delta?: {
      content?: string;
      tool_calls?: Array<{ function: { name: string; arguments: string } }>;
    };
    finish_reason?: string;
  }>;
}

it("cancels the upstream SSE read and skips the empty-stream retry when the consumer stops", async () => {
  const cancel = mock(() => undefined);
  const resend = mock(async () => new Response(null));
  const upstream = new Response(new ReadableStream<Uint8Array>({ cancel }));
  const stream = await processStreamingResponseWithToolCalls(
    upstream,
    logger,
    "UncensoredAI",
    true,
    undefined,
    true,
    undefined,
    undefined,
    { resend },
  );
  await stream.body?.cancel("consumer stopped");

  expect(cancel).toHaveBeenCalledWith("consumer stopped");
  expect(resend).not.toHaveBeenCalled();
});

it("completes at DONE even when the supplier leaves its response body open", async () => {
  const cancel = mock(() => undefined);
  const chunks = [
    {
      choices: [
        { index: 0, delta: { content: "Answer" }, finish_reason: "stop" },
      ],
    },
    {
      choices: [],
      usage: { prompt_tokens: 4, completion_tokens: 1, total_tokens: 5 },
    },
  ];
  const events = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`);
  const response = new Response(
    new ReadableStream<Uint8Array>({
      start(controller): void {
        controller.enqueue(
          new TextEncoder().encode(`${events.join("")}data: [DONE]\n\n`),
        );
      },
      cancel,
    }),
  );
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "UncensoredAI",
    true,
  );
  const result = await processed.text();

  expect(result).toContain('"content":"Answer"');
  expect(result).toContain('"prompt_tokens":4');
  expect(cancel).toHaveBeenCalledTimes(1);
});

it("ends at DONE after a supplier error and preserves the reported usage", async () => {
  const cancel = mock(() => undefined);
  const response = new Response(
    new ReadableStream<Uint8Array>({
      start(controller): void {
        controller.enqueue(
          new TextEncoder().encode(
            [
              'data: {"error":\rdata: {"message":"Provider unavailable","code":"server_error"}}',
              'data: {"choices":[],"usage":{"prompt_tokens":4,"completion_tokens":1,"total_tokens":5}}',
              "data: [DONE]",
              "",
            ].join("\r\r"),
          ),
        );
      },
      cancel,
    }),
  );
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "UncensoredAI",
    true,
  );
  const output = await processed.text();

  expect(output).toContain("Provider unavailable");
  expect(output).toContain('"prompt_tokens":4');
  expect(output).not.toContain("upstream_incomplete_stream");
  expect(cancel).toHaveBeenCalledTimes(1);
});

it("keeps an empty attempt unrecovered when its replacement sends partial text and closes", async () => {
  const streamLogger = createEndpointLogger(false, defaultLocale);
  const error = mock(() => undefined);
  streamLogger.error = error;
  const response = await processStreamingResponseWithToolCalls(
    new Response(""),
    streamLogger,
    "UncensoredAI",
    true,
    undefined,
    true,
    undefined,
    undefined,
    {
      resend: async () =>
        new Response(
          'data: {"id":"fixture-partial-replacement","choices":[{"index":0,"delta":{"content":"Partial"}}]}\n\n',
          {
            headers: {
              "content-type": "text/event-stream",
              "x-request-id": "fixture-partial-proxy",
            },
          },
        ),
    },
  );

  expect(await response.text()).toContain("upstream_incomplete_stream");
  expect(error).toHaveBeenCalledWith(
    "[UncensoredAI] Upstream stream ended before the completion event",
    expect.objectContaining({
      retrying: true,
      recovered: false,
      replacementReceipt: expect.objectContaining({
        responseId: "fixture-partial-replacement",
        proxyRequestId: "fixture-partial-proxy",
        finishReason: null,
      }),
    }),
  );
});

it("records why a cut answer was not replaced: the re-send failed to open, or nothing may replace it", async () => {
  // Prod 2026-12-19 t7VBNRDnrryYMjiu: an UncensoredLM reply stopped after
  // 1,081 chars, unreplaced, and no row said why.
  const cut = (): Response =>
    new Response(
      'data: {"choices":[{"index":0,"delta":{"content":"Partial answer"}}]}\n\n',
      {
        headers: { "content-type": "text/event-stream" },
      },
    );
  const failedLogger = createEndpointLogger(false, defaultLocale);
  const failedError = mock(() => undefined);
  failedLogger.error = failedError;
  const failed = await processStreamingResponseWithToolCalls(
    cut(),
    failedLogger,
    "UncensoredAI",
    true,
    undefined,
    true,
    undefined,
    undefined,
    {
      replaceVisible: true,
      resend: async () => new Response("busy", { status: 503 }),
    },
  );
  expect(await failed.text()).toContain("upstream_incomplete_stream");
  expect(failedError).toHaveBeenCalledWith(
    "[UncensoredAI] Upstream stream ended before the completion event",
    expect.objectContaining({
      retrying: true,
      retryBlockedBy: null,
      retryFailure: expect.objectContaining({ stage: "response", status: 503 }),
    }),
  );

  const blockedLogger = createEndpointLogger(false, defaultLocale);
  const blockedError = mock(() => undefined);
  blockedLogger.error = blockedError;
  const blocked = await processStreamingResponseWithToolCalls(
    cut(),
    blockedLogger,
    "UncensoredAI",
    true,
    undefined,
    true,
    undefined,
    undefined,
    { resend: async () => cut() },
  );
  expect(await blocked.text()).toContain("upstream_incomplete_stream");
  expect(blockedError).toHaveBeenCalledWith(
    "[UncensoredAI] Upstream stream ended before the completion event",
    expect.objectContaining({
      retryBlockedBy: "cannot-replace-forwarded-output",
    }),
  );
});

/** Builds an upstream SSE body from content pieces + a finish reason. */
function upstream(
  pieces: readonly string[],
  finishReason: string,
  pull?: { count: number },
): Response {
  const lines = [
    ...pieces.map(
      (content) =>
        `data: ${JSON.stringify({ id: "x", choices: [{ index: 0, delta: { content } }] })}\n\n`,
    ),
    `data: ${JSON.stringify({ id: "x", choices: [{ index: 0, delta: {}, finish_reason: finishReason }] })}\n\n`,
    `data: ${JSON.stringify({ id: "x", choices: [], usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 } })}\n\n`,
    "data: [DONE]\n\n",
  ];
  const encoder = new TextEncoder();
  let index = 0;
  return new Response(
    new ReadableStream({
      pull(controller): void {
        if (pull) {
          pull.count += 1;
        }
        const line = lines[index];
        index += 1;
        if (line === undefined) {
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(line));
      },
    }),
  );
}

it("retries EOF inside buffered tool markup without emitting the abandoned call", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const error = mock<typeof logger.error>();
  const abandonedCall = {
    choices: [
      {
        index: 0,
        delta: { content: '<tool_calls>[{"name":"abandoned","arguments":' },
      },
    ],
  };
  const resend = mock(async () => {
    const replacement = upstream(["New answer."], "stop");
    replacement.headers.set("content-type", "text/event-stream");
    return replacement;
  });
  const response = await processStreamingResponseWithToolCalls(
    new Response(`data: ${JSON.stringify(abandonedCall)}\n\n`),
    { ...logger, error },
    "UncensoredAI",
    true,
    undefined,
    true,
    undefined,
    undefined,
    { resend },
  );
  const output = await response.text();
  expect(resend).toHaveBeenCalledTimes(1);
  expect(output).toContain("New answer.");
  expect(output).not.toContain("abandoned");
  expect(output).not.toContain("upstream_incomplete_stream");
  expect(error).toHaveBeenCalledWith(
    "[UncensoredAI] Upstream stream ended before the completion event",
    expect.objectContaining({ toolMarkupDetected: true, recovered: true }),
  );
});

it("does not resend an incomplete stream after forwarding native tool deltas", async () => {
  const nativeCall = {
    choices: [
      {
        index: 0,
        delta: {
          reasoning_content: "One step",
          tool_calls: [
            { index: 0, function: { name: "fixture", arguments: "{}" } },
          ],
        },
      },
    ],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const error = mock<typeof logger.error>();
  const resend = mock(async () => upstream(["Unexpected retry."], "stop"));
  const response = await processStreamingResponseWithToolCalls(
    new Response(`data: ${JSON.stringify(nativeCall)}\n\n`),
    { ...logger, error },
    "UncensoredAI",
    true,
    undefined,
    true,
    undefined,
    undefined,
    { resend, replaceVisible: true },
  );
  expect(await response.text()).toContain("upstream_incomplete_stream");
  expect(resend).not.toHaveBeenCalled();
  expect(error).toHaveBeenCalledWith(
    "[UncensoredAI] Upstream stream ended before the completion event",
    expect.objectContaining({ retryBlockedBy: "tool-deltas-forwarded" }),
  );
});

async function run(
  response: Response,
  allowToolCalls = true,
  streamLogger = logger,
  tools?: readonly OpenAITool[],
): Promise<{
  text: string;
  toolCalls: string[];
  finishReason: string | undefined;
}> {
  const out = await processStreamingResponseWithToolCalls(
    response,
    streamLogger,
    "test",
    true,
    undefined,
    allowToolCalls,
    tools,
  );
  const raw = await out.text();
  let text = "";
  const toolCalls: string[] = [];
  let finishReason: string | undefined;
  for (const line of raw.split("\n")) {
    if (!line.startsWith("data: ") || line === "data: [DONE]") {
      continue;
    }
    const chunk = JSON.parse(line.slice(6)) as ParsedChunk;
    const choice = chunk.choices?.[0];
    text += choice?.delta?.content ?? "";
    for (const call of choice?.delta?.tool_calls ?? []) {
      toolCalls.push(call.function.name);
    }
    if (choice?.finish_reason) {
      finishReason = choice.finish_reason;
    }
  }
  return { text, toolCalls, finishReason };
}

const promptFor = (name: string): string =>
  generateToolSystemPrompt([{ type: "function", function: { name } }]);

it("keeps adjacent dispatcher calls together across a named markup chunk boundary", async () => {
  const first = '{"toolName":"web-search","input":{"query":"spring herbs"}}';
  const second = '{"toolName":"rename-thread","input":{"title":"Spring herbs"}}';
  const chunks = [
    { delta: { content: `<function=execute-tool>${first}` } },
    { delta: { content: `] ${second}</func` } },
    { delta: { content: "tion>" }, finish_reason: "stop" },
  ];
  const wire = chunks
    .map((choice) => `data: ${JSON.stringify({ choices: [choice] })}\n\n`)
    .join("");
  const result = await run(
    new Response(`${wire}data: [DONE]\n\n`),
    true,
    logger,
    [{ type: "function", function: { name: "execute-tool" } }],
  );
  expect(result).toEqual({
    text: "",
    toolCalls: ["execute-tool", "execute-tool"],
    finishReason: "tool_calls",
  });
});

it("keeps qualified XML calls intact across streamed chunks", async () => {
  const chunks = [
    { delta: { content: '<tool_calls><example:invoke name="web-search">' } },
    { delta: { content: '<example:parameter name="query">spring herbs' } },
    {
      delta: {
        content: "</example:parameter></example:invoke></example:function_calls>",
      },
      finish_reason: "stop",
    },
  ];
  const wire = chunks
    .map((choice) => `data: ${JSON.stringify({ choices: [choice] })}\n\n`)
    .join("");
  const result = await run(new Response(`${wire}data: [DONE]\n\n`), true, logger, [
    {
      type: "function",
      function: {
        name: "web-search",
        parameters: { properties: { query: { type: "string" } } },
      },
    },
  ]);
  expect(result).toEqual({
    text: "",
    toolCalls: ["web-search"],
    finishReason: "tool_calls",
  });
});

describe("generateToolSystemPrompt", () => {
  it("includes examples only for tools offered to this model", () => {
    const limited = promptFor("execute-tool");
    expect(limited).toContain("execute-tool");
    expect(limited).not.toContain("cortex-write");
    expect(limited).not.toContain("web-search");
    expect(limited).not.toContain("fetch-url-content");
    expect(promptFor("cortex-write")).toContain(
      '{"name":"cortex-write","arguments":{"path":"/memories/note.md","content":"User prefers dark mode."}}',
    );
  });

  it("shows media requests as a dispatcher call when only execute-tool is offered", () => {
    const limited = promptFor("execute-tool");
    expect(limited).toContain(
      '{"name":"execute-tool","arguments":{"toolName":"generate_image","input":{"prompt":',
    );
    expect(limited).toContain("set name to execute-tool");
    expect(limited).not.toContain('"name":"generate_image"');
    expect(promptFor("cortex-write")).not.toContain("generate_image");
  });

  it("shows a new picture as the example and states the one-reference rule", () => {
    const native = promptFor("generate_image");
    const wrapped = promptFor("execute-tool");
    const unrelated = promptFor("cortex-write");

    const guidance = "Leave inputMediaUrl out for a new image.";
    expect(native).toContain(guidance);
    expect(wrapped).toContain(guidance);
    expect(unrelated).not.toContain(guidance);
    expect(native).toContain("Call generate_image directly");
    expect(wrapped).not.toContain("Call generate_image directly");
    // A model copies what the example shows, a made-up link included.
    expect(`${native}${wrapped}`).not.toContain("example.com/photo");
    expect(native).toContain(
      '{"name":"generate_image","arguments":{"prompt":"A goldfinch on a garden fence"}}',
    );
    expect(wrapped).toContain(
      '{"name":"execute-tool","arguments":{"toolName":"generate_image","input":{"prompt":"A goldfinch on a garden fence"}}}',
    );
  });
});

/**
 * Prod 2026-11-30 (Uncensored LM): replies opened with the previous
 * rename-thread result, header and JSON, copied from the prompt.
 */
describe("echoed tool results", () => {
  const RESULT =
    '[Tool Result for call_chatcmpl-0ccc_0]\n{"result":{"updatedTitle":"Street Notes","updatedThreadId":"t-1"}}  \n\n';

  it("drops the echo from a complete reply and keeps the answer", () => {
    const { textContent, toolCalls } = parseToolCalls(
      `${RESULT}Your thread title is already up to date.`,
      logger,
    );
    expect(toolCalls).toBeNull();
    expect(textContent).toBe("Your thread title is already up to date.");
  });

  it("never streams any part of an echo split across chunks", async () => {
    const pieces = [
      "[Tool",
      " Result for call_chatcmpl-0ccc_0]\n",
      '{"result":{"updatedTitle":',
      '"Street Notes"}}\n\nDone. ',
      "See [1] for details.",
    ];
    const { text, toolCalls } = await run(upstream(pieces, "stop"));
    expect(text).toBe("Done. See [1] for details.");
    expect(toolCalls).toEqual([]);
  });

  // Prod BkNCGxl8eoqxY01u 2026-12-18: the whole 49-token reply was the echo,
  // finish "stop", and the user got an empty answer error.
  it("re-sends once when the whole reply was an echoed tool result", async () => {
    const streamLogger = createEndpointLogger(false, defaultLocale);
    const warn = mock(() => undefined);
    streamLogger.warn = warn;
    const resend = mock(async () => {
      const body = await upstream(["The title is set."], "stop").text();
      return new Response(body, {
        headers: {
          "content-type": "text/event-stream",
          "sb-request-id": "fixture-replacement",
        },
      });
    });
    const out = await processStreamingResponseWithToolCalls(
      upstream([RESULT], "stop"),
      streamLogger,
      "UncensoredAI",
      true,
      undefined,
      true,
      undefined,
      undefined,
      { resend },
    );
    const text = await out.text();

    expect(resend).toHaveBeenCalledTimes(1);
    expect(text).toContain('"content":"The title is set."');
    expect(text).not.toContain("Tool Result for");
    expect(text.match(/"finish_reason":"stop"/g)?.length).toBe(1);
    expect(warn).toHaveBeenCalledWith(
      "[UncensoredAI] Reply was only an echoed tool result, re-sent once",
      expect.objectContaining({
        echoedBlocks: 1,
        recovered: true,
        replacementReceipt: expect.objectContaining({
          proxyRequestId: "fixture-replacement",
          finishReason: "stop",
          echoedBlocks: 0,
        }),
      }),
    );
  });

  it("finishes empty once when the re-sent reply is an echo again", async () => {
    const warn = mock<typeof logger.warn>(() => undefined);
    const resend = mock(async () => {
      const body = await upstream([RESULT], "stop").text();
      return new Response(body, {
        headers: { "content-type": "text/event-stream" },
      });
    });
    const out = await processStreamingResponseWithToolCalls(
      upstream([RESULT], "stop"),
      { ...logger, warn },
      "UncensoredAI",
      true,
      undefined,
      true,
      undefined,
      undefined,
      { resend },
    );
    const text = await out.text();

    expect(resend).toHaveBeenCalledTimes(1);
    expect(text).not.toContain("Tool Result for");
    expect(text.match(/"finish_reason":"stop"/g)?.length).toBe(1);
    expect(warn).toHaveBeenCalledWith(
      "[UncensoredAI] Reply was only an echoed tool result, re-sent once",
      expect.objectContaining({
        echoedBlocks: 1,
        recovered: false,
        replacementReceipt: expect.objectContaining({
          finishReason: "stop",
          echoedBlocks: 1,
        }),
      }),
    );
  });

  it("keeps the answer without a re-send when text follows the echo", async () => {
    const resend = mock(async () => new Response(null));
    const out = await processStreamingResponseWithToolCalls(
      upstream([RESULT, "Done."], "stop"),
      logger,
      "UncensoredAI",
      true,
      undefined,
      true,
      undefined,
      undefined,
      { resend },
    );
    expect(await out.text()).toContain('"content":"Done."');
    expect(resend).not.toHaveBeenCalled();
  });

  it("keeps ordinary bracketed text and an unfinished header at the end", () => {
    expect(stripEchoedToolResults("See [Tool docs] and [1].", 0, true)).toEqual(
      {
        content: "See [Tool docs] and [1].",
        holdFrom: null,
        stripped: 0,
      },
    );
    expect(stripEchoedToolResults("Done [Tool Res", 0, false).holdFrom).toBe(5);
    expect(stripEchoedToolResults("Done [Tool Res", 0, true).content).toBe(
      "Done [Tool Res",
    );
  });

  it("removes echoes from assistant history but not from tool results", () => {
    const messages = convertToolMessagesToUserMessages([
      { role: "assistant", content: `${RESULT}Title kept.` },
      { role: "tool", tool_call_id: "call_1", content: '{"ok":true}' },
    ]);
    expect(messages[0]).toEqual({ role: "assistant", content: "Title kept." });
    expect(messages[1]).toEqual({
      role: "user",
      content: '[Tool Result for call_1]\n{"ok":true}',
    });
  });
});

describe("connection closed mid-answer (prod lpitc5DpkV0qd6eI 2026-12-18)", () => {
  it("carries the logged response id on a synthetic incomplete-stream error", async () => {
    const responseId = "fixture-incomplete-sse-response";
    const send = mock(
      async () =>
        new Response(
          `data: ${JSON.stringify({ id: responseId, model: "fixture" })}\n\n`,
          {
            headers: { "content-type": "text/event-stream" },
          },
        ),
    );
    const provider = createUncensoredAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const result = await provider.chat("fixture").doStream({
      prompt: [
        { role: "user", content: [{ type: "text", text: "Offline fixture" }] },
      ],
      includeRawChunks: true,
    });
    let activeResponseId: string | null = null;
    let receiptedError = false;
    for await (const part of result.stream) {
      if (part.type === "raw") {
        activeResponseId ??= readRawStreamResponseId(part);
      } else if (part.type === "error") {
        receiptedError = isProviderRequestFailureLogged(activeResponseId);
      }
    }

    expect(activeResponseId).toBe(responseId);
    expect(receiptedError).toBe(true);
  });

  const cutStream = (): Response => {
    const line = `data: ${JSON.stringify({ id: "x", choices: [{ index: 0, delta: { content: "Hola, mi amigo. " } }] })}\n\n`;
    return new Response(line, {
      headers: { "content-type": "text/event-stream" },
    });
  };
  const replacement = async (): Promise<Response> =>
    new Response(await upstream(["Full answer."], "stop").text(), {
      headers: { "content-type": "text/event-stream" },
    });

  it("re-sends once and marks the cut text for replacement when the consumer allows it", async () => {
    const resend = mock(replacement);
    const out = await processStreamingResponseWithToolCalls(
      cutStream(),
      logger,
      "UncensoredAI",
      true,
      undefined,
      true,
      undefined,
      undefined,
      { resend, replaceVisible: true },
    );
    const text = await out.text();

    expect(resend).toHaveBeenCalledTimes(1);
    const marker = text.indexOf("unbottled_attempt_replaced");
    expect(marker).toBeGreaterThan(text.indexOf("Hola, mi amigo."));
    expect(text.indexOf('"content":"Full answer."')).toBeGreaterThan(marker);
    expect(text).not.toContain("upstream_incomplete_stream");
    expect(text.match(/"finish_reason":"stop"/g)?.length).toBe(1);
  });

  it("keeps the incomplete-stream error without the replace marker consent", async () => {
    const resend = mock(replacement);
    const out = await processStreamingResponseWithToolCalls(
      cutStream(),
      logger,
      "UncensoredAI",
      true,
      undefined,
      true,
      undefined,
      undefined,
      { resend },
    );
    const text = await out.text();

    expect(resend).not.toHaveBeenCalled();
    expect(text).toContain("upstream_incomplete_stream");
    expect(text).not.toContain("unbottled_attempt_replaced");
  });
});

describe("forwardableEnd", () => {
  it("holds back a partial tag that may still grow", () => {
    expect(forwardableEnd("Hello <to", 0)).toEqual({
      end: 6,
      confirmed: false,
      markupKind: "partial-opener",
    });
  });

  it("forwards a < that can no longer become the tag", () => {
    expect(forwardableEnd("a < b", 0)).toEqual({ end: 5, confirmed: false });
  });

  it("confirms a full tag", () => {
    expect(forwardableEnd('Hi <tool_calls>[{"name"', 0)).toEqual({
      end: 3,
      confirmed: true,
    });
  });

  it("forwards a streaming JSON answer that already shows it is data", () => {
    // Prod 2026-12-19 4P9fw0YC: a JSON answer starting with a generic key
    // stayed hidden until its closing brace.
    const tools = indexPromptTools([{ function: { name: "lookup" } }]);
    for (const answer of [
      '{"id": 1, "title": "Notes", "items": [',
      '{"id": "a1", "title": "Notes", "items": [',
      '{"type": "recipe", "steps": [',
      '```json\n{"type": "recipe", "steps": [',
      '```json\n{"action": "travel", "steps": [',
    ]) {
      expect(forwardableEnd(answer, 0, tools)).toEqual({
        end: answer.length,
        confirmed: false,
      });
    }
  });

  it("still holds an OpenAI-shaped call while it streams", () => {
    const tools = indexPromptTools([{ function: { name: "lookup" } }]);
    for (const call of [
      '{"id": "call_1", "type": "function", "function": {"name": "lookup", "arguments": "{',
      '{"type": "function", "function": {"name": "lookup", "arguments": "{',
      '```json\n{"action": "lookup", "input": {',
    ]) {
      expect(forwardableEnd(call, 0, tools).end).toBe(0);
    }
  });

  it("reports the blocking format without returning any streamed text", () => {
    const tools = indexPromptTools([{ function: { name: "lookup" } }]);
    const prefix = "A visible answer\n";
    const cases: ReadonlyArray<readonly [string, ToolCallHoldKind]> = [
      ['```json\n{"name":"lookup","arguments":{"value":"secret', "fence"],
      ['{"name":"lookup","arguments":{"value":"secret', "object"],
      ['[{"name":"lookup","arguments":{"value":"secret', "bracketed"],
      ["<function_call>undecided", "tag"],
      ['Tool Call:\n{"name":"lookup","arguments":{"value":"secret', "header"],
    ];
    for (const [markup, markupKind] of cases) {
      expect(forwardableEnd(prefix + markup, 0, tools)).toEqual({
        end: prefix.length,
        confirmed: false,
        markupKind,
      });
    }
  });
});

describe("processStreamingResponseWithToolCalls", () => {
  it("preserves dictionary key constraints in the Arya tool prompt", async () => {
    const send = mock((_input: RequestInfo | URL, _init?: RequestInit) =>
      Promise.resolve(upstream(["Fixture answer"], "stop")),
    );
    const provider = createGabAI(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat("arya"),
      prompt: "Offline fixture",
      tools: {
        lookup: tool({
          inputSchema: z.object({
            values: z.record(z.string().regex(/^item-/), z.string()),
          }),
        }),
      },
    });

    expect(await result.text).toBe("Fixture answer");
    const sentBody = String(send.mock.lastCall?.[1]?.body);
    expect(sentBody).toContain("propertyNames");
    expect(sentBody).toContain("^item-");
    expect(sentBody).not.toContain('"tools":');
    expect(await result.warnings).toEqual([]);
  });

  it("preserves a provider refusal with no choice index or finish reason", async () => {
    const refusal = "I cannot help with that request.";
    const send = mock(() =>
      Promise.resolve(
        new Response(
          `data: ${JSON.stringify({ choices: [{ delta: { content: refusal } }] })}\n\ndata: [DONE]\n\n`,
          { headers: { "Content-Type": "text/event-stream" } },
        ),
      ),
    );
    const error = mock(() => undefined);
    const info = mock(() => undefined);
    const provider = createPromptEngineeredProvider(
      { ...logger, error, info },
      Object.assign(send, { preconnect: fetch.preconnect }),
      {
        label: "FreedomGPT",
        provider: "freedomgpt",
        apiKey: "fixture",
        logTag: "fixture",
        url: () => "https://provider.invalid/chat/completions",
        waitForUsage: false,
      },
    );
    const result = streamText({
      model: provider.chat("liberty"),
      prompt: "offline fixture",
      maxOutputTokens: 1234,
    });

    expect(await result.text).toBe(refusal);
    expect(await result.finishReason).toBe("stop");
    expect(send).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[FreedomGPT] Upstream stream ended before the completion event",
      expect.objectContaining({
        upstreamFailureKind: "missing-finish",
        model: "liberty",
        recovered: true,
      }),
    );
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.AI_TEXT_REPLY_ENDED_BY_DONE,
      expect.objectContaining({
        providerName: "FreedomGPT",
        streamFailureEvidence: expect.objectContaining({
          missingChoiceIndexEvents: 1,
          providerModelReported: false,
          requestedModel: "liberty",
          recoveredTextOnly: true,
          requestMaxTokens: 1234,
          requestMaxCompletionTokens: null,
        }),
      }),
    );
  });

  it("does not turn an unmarked disconnect into a normal finish", async () => {
    const error = mock(() => undefined);
    const result = await run(
      new Response('data: {"choices":[{"delta":{"content":"Partial"}}]}\n\n'),
      true,
      { ...logger, error },
    );
    expect(result.text).toBe("Partial");
    expect(result.finishReason).toBeUndefined();
    expect(error).toHaveBeenCalledWith(
      "[test] Upstream stream ended before the completion event",
      expect.objectContaining({
        upstreamFailureKind: "missing-finish",
        recovered: false,
        sawDoneMarker: false,
      }),
    );
  });

  it("keeps the upstream access refusal and receipt on an unfinished stream", async () => {
    const error = mock(() => undefined);
    const result = await run(
      new Response(
        'data: {"error":{"message":"The selected model provider denied access.","code":"access_denied"}}\n\n',
        { headers: { "sb-request-id": "fixture-proxy-receipt" } },
      ),
      true,
      { ...logger, error },
    );
    expect(result.finishReason).toBeUndefined();
    expect(error).toHaveBeenCalledWith(
      "[test] Upstream stream ended before the completion event",
      expect.objectContaining({
        upstreamFailureKind: "wire-error",
        upstreamReason: "errors.modelUnavailable",
        upstreamErrorCode: "access_denied",
        upstreamErrorMessage: "The selected model provider denied access.",
        recovered: false,
        streamFailureEvidence: expect.objectContaining({
          proxyRequestId: "fixture-proxy-receipt",
        }),
      }),
    );
  });

  it("keeps the vendor's words for a bare 403 inside the stream (prod RmThp-y4ecL-Q5oU)", async () => {
    const error = mock(() => undefined);
    await run(
      new Response(
        `data: {"error":{"message":"Provider returned error ${"x".repeat(400)}","code":403}}\n\n`,
      ),
      true,
      { ...logger, error },
    );
    expect(error).toHaveBeenCalledWith(
      "[test] Upstream stream ended before the completion event",
      expect.objectContaining({
        upstreamErrorCode: 403,
        upstreamErrorMessage: `Provider returned error ${"x".repeat(276)}`,
      }),
    );
  });

  it("reads a content refusal from the error type beside a bare 403", async () => {
    const error = mock(() => undefined);
    await run(
      new Response(
        'data: {"error":{"message":"Provider returned error","code":403,"type":"content_policy_violation"}}\n\n',
      ),
      true,
      { ...logger, error },
    );
    expect(error).toHaveBeenCalledWith(
      "[test] Upstream stream ended before the completion event",
      expect.objectContaining({ upstreamReason: "errors.contentFiltered" }),
    );
  });

  it("records the Gab error receipt before forwarding a frame on a still-open body", async () => {
    const id = "fixture-gab-budget-ended";
    const error = mock(() => undefined);
    const cancel = mock(() => undefined);
    const upstream = new Response(
      new ReadableStream<Uint8Array>({
        start(controller): void {
          const frames = [
            { id, choices: [{ index: 0, delta: { content: "Partial" } }] },
            {
              error: {
                code: "response_budget_exhausted",
                message: "Output budget exhausted",
              },
            },
          ];
          controller.enqueue(
            new TextEncoder().encode(
              frames
                .map((frame) => `data: ${JSON.stringify(frame)}\n\n`)
                .join(""),
            ),
          );
        },
        cancel,
      }),
    );
    const processed = await processStreamingResponseWithToolCalls(
      upstream,
      { ...logger, error },
      "GabAI",
      false,
    );
    const reader = processed.body?.getReader();
    try {
      expect(new TextDecoder().decode((await reader?.read())?.value)).toContain(
        "Partial",
      );
      expect(new TextDecoder().decode((await reader?.read())?.value)).toContain(
        "response_budget_exhausted",
      );
      expect(isProviderRequestFailureLogged(id)).toBe(true);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "[GabAI] Upstream stream ended before the completion event",
        expect.objectContaining({
          upstreamFailureKind: "wire-error",
          upstreamReason: "errors.reasoningBudgetExhausted",
          streamFailureEvidence: expect.objectContaining({ responseId: id }),
        }),
      );
    } finally {
      await reader?.cancel();
    }
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it.each([true, false])(
    "passes an app receipt for ID-less provider errors with emitted text=%s",
    async (emittedText) => {
    const error = mock(() => undefined);
    const send = mock(async () =>
      new Response(
        (emittedText
          ? 'data: {"choices":[{"index":0,"delta":{"content":"Partial"}}]}\n\n'
          : "") +
          'data: {"error":{"message":"Upstream failure","code":"stream_inactivity_timeout"}}\n\n',
        { headers: { "content-type": "text/event-stream" } },
      ),
    );
    const provider = createPromptEngineeredProvider(
      { ...logger, error },
      Object.assign(send, { preconnect: fetch.preconnect }),
      {
        label: "Venice.ai",
        provider: "venice-ai",
        apiKey: "fixture",
        logTag: "fixture",
        url: () => "https://provider.invalid/chat/completions",
        waitForUsage: false,
      },
    );
    const result = await provider.chat("fixture").doStream({
      prompt: [{ role: "user", content: [{ type: "text", text: "Offline fixture" }] }],
      includeRawChunks: true,
    }).catch((failure: Error) => failure);
    if (!emittedText) {
      expect(result instanceof Error && isProviderFailureLogged(result)).toBe(true);
      expect(error).toHaveBeenCalledTimes(1);
      return;
    }
    expect(result instanceof Error).toBe(false);
    if (result instanceof Error) {
      return;
    }
    let receiptSeen = false;
    let errorCorrelated = false;
    for await (const part of result.stream) {
      if (part.type === "raw" && takeStreamFailureReceipt(part.rawValue)) {
        receiptSeen = true;
        expect(readRawStreamResponseId(part)).toBeNull();
        expect(takeStreamFailureReceipt(part.rawValue)).toBe(false);
      } else if (part.type === "error") {
        errorCorrelated = receiptSeen;
      }
    }
    expect(errorCorrelated).toBe(true);
    expect(error).toHaveBeenCalledTimes(1);
    },
  );

  it("reports Gab's terminal credit authorization refusal after partial output", async () => {
    const error = mock(() => undefined);
    const response = new Response(
      'data: {"choices":[{"index":0,"delta":{"content":"Partial"}}]}\n\n' +
        'data: {"error":{"code":"insufficient_credit_authorization","message":"Account authorization refused."}}\n\n',
    );
    const processed = await processStreamingResponseWithToolCalls(
      response,
      { ...logger, error },
      "GabAI",
      false,
    );
    const wire = await processed.text();
    expect(wire).toContain('"content":"Partial"');
    expect(wire).toContain('"code":"insufficient_credit_authorization"');
    expect(wire).not.toContain("upstream_incomplete_stream");
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[GabAI] Upstream refused the stream credit authorization",
      expect.objectContaining({
        upstreamErrorCode: "insufficient_credit_authorization",
      }),
    );
  });

  it("does not execute held tool markup when DONE omits the finish reason", async () => {
    const content =
      '<tool_calls>[{"name":"lookup","arguments":{}}]</tool_calls>';
    const result = await run(
      new Response(
        `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\ndata: [DONE]\n\n`,
      ),
    );
    expect(result.text).toBe("");
    expect(result.toolCalls).toEqual([]);
    expect(result.finishReason).toBeUndefined();
  });

  it("keeps the finish reason when the final event lacks a line break", async () => {
    const result = await run(
      new Response(
        'data: {"id":"x","choices":[{"index":0,"delta":{"content":"Answer"}}]}\r\n\r\n' +
          'data:{"id":"x","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}',
      ),
    );
    expect(result.text).toBe("Answer");
    expect(result.finishReason).toBe("stop");
  });

  it("reports invalid events without copying the response into the log", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const result = await run(
      new Response(
        'data: {"choices":"private fixture text"}\n\n' +
          'data: {"token":"private fixture text"\n\n' +
          'data: {"choices":[{"index":0,"delta":{"content":"Answer"},"finish_reason":null}],"usage":null}\n\n' +
          'data: {"choices":[{"index":0,"delta":null,"finish_reason":"stop"}]}\n\n' +
          "data: [DONE]\n\n",
      ),
      true,
      { ...logger, error },
    );

    expect(result.text).toBe("Answer");
    expect(result.finishReason).toBe("stop");
    expect(error).toHaveBeenCalledTimes(2);
    for (const failureKind of ["invalid-shape", "invalid-json"]) {
      expect(error).toHaveBeenCalledWith(
        "[test] Failed to parse SSE chunk",
        expect.objectContaining({ failureKind, lineChars: expect.any(Number) }),
      );
    }
    expect(JSON.stringify(error.mock.calls)).not.toContain(
      "private fixture text",
    );
  });

  it("reports a partial SSE data line at EOF and preserves the earlier answer", async () => {
    const error = mock<typeof logger.error>(() => undefined);
    const truncated = 'data: {"choices":[{"index":0';
    const result = await run(
      new Response(
        'data: {"id":"fixture-upstream-id","choices":[{"index":0,"delta":{"content":"Answer"}}]}\n\n' +
          truncated,
      ),
      true,
      { ...logger, error },
    );

    expect(result.text).toBe("Answer");
    expect(result.finishReason).toBeUndefined();
    expect(error).toHaveBeenCalledWith(
      "[test] Failed to parse SSE chunk",
      expect.objectContaining({
        failureKind: "invalid-json",
        endedWithoutLineBreak: true,
        lineChars: truncated.length,
        responseId: "fixture-upstream-id",
        sawDoneMarker: false,
        occurrenceEvidence: expect.objectContaining({
          failureKind: "invalid-json",
          endedWithoutLineBreak: true,
          responseId: "fixture-upstream-id",
        }),
      }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toContain(truncated);
  });

  it("releases text after a < split across chunks", async () => {
    const result = await run(upstream(["x <", " 5 and done."], "stop"));
    expect(result.text).toBe("x < 5 and done.");
    expect(result.finishReason).toBe("stop");
  });

  it("releases a trailing partial tag at the end", async () => {
    const result = await run(upstream(["Answer <"], "stop"));
    expect(result.text).toBe("Answer <");
  });

  it("parses a tool call and hides its markup", async () => {
    const result = await run(
      upstream(
        [
          "On it. <tool",
          '_calls>[{"name": "generate_image", "arguments": {"prompt": "cactus"}}]',
          "</tool_calls>",
        ],
        "stop",
      ),
    );
    expect(result.text).toBe("On it. ");
    expect(result.toolCalls).toEqual(["generate_image"]);
    expect(result.finishReason).toBe("tool_calls");
  });

  it("records the provider receipt for a malformed block beside a valid call", async () => {
    const error = mock(() => undefined);
    const result = await run(
      upstream(
        [
          '<tool_calls>[{"arguments":{"q":"fixture"},"dangling"}]</tool_calls>',
          '<tool_calls>[{"name":"lookup","arguments":{"q":"valid"}}]</tool_calls>',
        ],
        "stop",
      ),
      true,
      { ...logger, error },
    );
    expect(result.toolCalls).toEqual([
      "lookup",
      providerToolErrorName.malformedMarkup,
    ]);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Failed to parse tool calls JSON",
      expect.objectContaining({ parserStage: "structural-repair" }),
      expect.objectContaining({
        provider: "test",
        providerRequestId: "x",
        parsedToolCalls: 1,
      }),
    );
  });

  it("tells the model about a nameless call beside a valid one", async () => {
    const result = await run(
      upstream(
        [
          '<tool_calls>[{"name":"lookup","arguments":{"q":"valid"}},{"path":"/a.md","content":"x"}]</tool_calls>',
        ],
        "stop",
      ),
    );
    expect(result.toolCalls).toEqual([
      "lookup",
      providerToolErrorName.missingName,
    ]);
  });

  it("joins adjacent tool-call arrays in the same block", async () => {
    const first = [{ name: "lookup", arguments: { text: 'Keep "] [" here' } }];
    const second = [{ name: "summarize", arguments: { text: "second call" } }];
    const markup = `<tool_calls>${JSON.stringify(first)}\n${JSON.stringify(second)}</tool_calls>`;
    const result = await run(upstream([markup], "stop"));

    expect(result.text).toBe("");
    expect(result.toolCalls).toEqual(["lookup", "summarize"]);
    expect(result.finishReason).toBe("tool_calls");
    expect(parseToolCalls(markup, logger).toolCalls).toEqual([
      ...first,
      ...second,
    ]);
  });

  it("rejects adjacent arrays when a call has malformed arguments", () => {
    const error = mock(() => undefined);
    const markup =
      '<tool_calls>[{"name":"lookup","arguments":{}}]\n[{"name":"summarize","arguments":"missing object"}]</tool_calls>';

    expect(parseToolCalls(markup, { ...logger, error }).toolCalls).toBeNull();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Failed to parse tool calls JSON",
      expect.objectContaining({
        parserRepairEvidence: expect.objectContaining({
          openContainers: 0,
          unmatchedClosingDelimiters: 0,
          unclosedString: false,
          danglingEscape: false,
          adjacentArraySeparator: true,
          expectedDelimiter: null,
          unrecognizedToken: false,
        }),
      }),
    );
  });

  it("reports the shape of rejected markup without its arguments", async () => {
    const warn = mock(() => undefined);
    const response = await processStreamingResponseWithToolCalls(
      upstream(
        ['<tool_calls>{"arguments":{"value":"private fixture"}}</tool_calls>'],
        "stop",
      ),
      { ...logger, warn },
      "test",
      true,
    );
    await response.text();
    // A bare call object now parses; one without a tool name still cannot run.
    expect(warn).toHaveBeenCalledWith(
      "[test] Tool-call markup did not parse",
      expect.objectContaining({
        markupBoundary: {
          endsWithArray: false,
          endsWithObject: true,
          endsWithCodeFence: false,
        },
        markupBodyKind: "object",
        hasJsonNameField: false,
        hasJsonArgumentsField: true,
        notReturnedBecause: "no-name",
        markupBodyShape: '{"a":{"a":"a a"}}',
      }),
    );
    expect(JSON.stringify(warn.mock.calls)).not.toContain("private fixture");
  });

  it("preserves a completed answer with an explicitly empty tool list", async () => {
    const warn = mock(() => undefined);
    const error = mock(() => undefined);
    const output = await run(
      upstream(
        ["Answer.\n", "<tool_calls>\n", "[ ]", "\n</tool_calls>"],
        "stop",
      ),
      true,
      { ...logger, warn, error },
      [{ type: "function", function: { name: "execute-tool" } }],
    );

    expect(output.text).toBe("Answer.\n");
    expect(output.toolCalls).toEqual([]);
    expect(output.finishReason).toBe("stop");
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it("reports an empty tool list for a tool-calls finish", async () => {
    const warn = mock(() => undefined);
    const output = await run(
      upstream(["Answer.\n<tool_calls>[]</tool_calls>"], "tool_calls"),
      true,
      { ...logger, warn },
    );

    expect(output.toolCalls).toEqual([]);
    expect(warn).toHaveBeenCalledWith(
      "[test] Tool-call markup did not parse",
      expect.objectContaining({
        finishReason: "tool_calls",
        markupBodyShape: "[]",
      }),
    );
  });

  it("keeps the receipt for an isolated opening tag without reporting a tool attempt", async () => {
    const warn = mock(() => undefined);
    const upstreamResponse = upstream(
      ["I can help.\n", "<tool_calls>private fixture without a named call"],
      "stop",
    );
    upstreamResponse.headers.set("x-request-id", "fixture-markup-receipt");
    upstreamResponse.headers.set("cf-ray", "fixture-markup-edge");
    const output = await run(upstreamResponse, true, { ...logger, warn }, [
      { type: "function", function: { name: "execute-tool" } },
    ]);

    expect(output.text).toBe("I can help.\n");
    expect(output.toolCalls).toEqual([]);
    expect(warn).toHaveBeenCalledWith(
      "[test] Tool-call markup did not parse",
      expect.objectContaining({
        parseStage: "incomplete-block",
        providerRequestId: "fixture-markup-receipt",
        providerEdgeRequestId: "fixture-markup-edge",
        providerResponseId: "x",
      }),
    );
    expect(JSON.stringify(warn.mock.calls)).not.toContain("private fixture");
  });

  it("reports an unfinished tool payload without a recoverable call", async () => {
    const output = await run(
      upstream(['<tool_calls>[{"arguments":{"q":"fixture'], "stop"),
    );

    expect(output.toolCalls).toEqual([providerToolErrorName.malformedMarkup]);
    expect(output.finishReason).toBe("tool_calls");
  });

  it("logs a block that failed to parse and could not go back once, with the parser evidence", async () => {
    const warn = mock(() => undefined);
    const error = mock(() => undefined);
    const response = await processStreamingResponseWithToolCalls(
      upstream(
        [
          '<tool_calls>[{"arguments": {"q": "fixture"}, "dangling" }]</tool_calls>',
        ],
        "stop",
      ),
      { ...logger, warn, error },
      "test",
      true,
    );
    await response.text();
    expect(error).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "[test] Tool-call markup did not parse",
      expect.objectContaining({
        notReturnedBecause: "no-name",
        parserEvidence: expect.objectContaining({
          parserStage: "structural-repair",
        }),
      }),
    );
  });

  it("returns malformed markup naming an unoffered tool through execute-tool", async () => {
    // Prod 2026-12-15 (KrP-SsRX / cL_qO-L8): Uncensored LM named
    // generate_image with arguments that did not parse; the block was dropped
    // and the user got an empty-answer error. Now the model reads the
    // invalid-input error and resends the call.
    const warn = mock(() => undefined);
    const info = mock(() => undefined);
    const result = await run(
      upstream(
        [
          "I'll describe the next step. ",
          '<tool_calls>[{"name":"generate_image","arguments":{"prompt":"fixture"}]]</tool_calls>',
        ],
        "stop",
      ),
      true,
      { ...logger, warn, info },
      [{ type: "function", function: { name: "execute-tool" } }],
    );
    expect(result.toolCalls).toEqual(["execute-tool"]);
    expect(result.finishReason).toBe("tool_calls");
    expect(result.text).toBe("I'll describe the next step. ");
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[test] Returned an unparsed tool call to the model",
      expect.objectContaining({
        unofferedToolName: "generate_image",
        markupBodyShape: '[{"a":"a_a","a":{"a":"a"}]]',
        markupBodyTailShape: '[{"a":"a_a","a":{"a":"a"}]]',
        parserEvidence: expect.objectContaining({
          parserStage: "structural-repair",
        }),
      }),
    );
    expect(JSON.stringify(info.mock.calls)).not.toContain("fixture");
  });

  it("keeps the warning for malformed markup naming an unoffered tool without execute-tool", async () => {
    const warn = mock(() => undefined);
    const result = await run(
      upstream(
        [
          '<tool_calls>[{"name":"generate_image","arguments":{"prompt":"fixture"}]]</tool_calls>',
        ],
        "stop",
      ),
      true,
      { ...logger, warn },
      [{ type: "function", function: { name: "lookup" } }],
    );
    expect(result.toolCalls).toEqual([providerToolErrorName.malformedMarkup]);
    expect(warn).toHaveBeenCalledWith(
      "[test] Tool-call markup did not parse",
      expect.objectContaining({
        notReturnedBecause: "tool-not-offered",
        unofferedToolName: "generate_image",
        executeToolOffered: false,
        markupBodyTailShape: '[{"a":"a_a","a":{"a":"a"}]]',
      }),
    );
  });

  it("masks the end of a long markup body", () => {
    const body = `[{"name": "x", "arguments": {"prompt": "${"word ".repeat(200)}", "n": 12}]]`;
    expect(maskedMarkupTailShape(body).endsWith('a ", "a": 9}]]')).toBe(true);
    expect(maskedMarkupTailShape(body).length).toBeLessThanOrEqual(120);
  });

  it("masks every word and number of a markup body shape", () => {
    // Prod 2026-12-11 (IgLNNzBK): a body that was neither JSON nor a tag.
    expect(maskedMarkupShape('web_search(query="Zürich 2026 news")\n')).toBe(
      'a_a(a="a 9 a") ',
    );
  });

  it("returns a call the model stopped writing as invalid tool input", async () => {
    // Prod 2026-12-07 (WbATvn): Uncensored LM ended with finish "stop" inside
    // the arguments. The call now reaches the SDK, which rejects it and the
    // model reads why instead of the turn ending without the tool.
    const info = mock(() => undefined);
    const warn = mock(() => undefined);
    const partial =
      '{"prompt": "A lighthouse at dusk, wide shot, the beam crossing';
    const out = await processStreamingResponseWithToolCalls(
      upstream(
        [
          "Here is the plan.\n",
          `<tool_calls>[{"name": "generate_image", "arguments": ${partial}`,
        ],
        "stop",
      ),
      { ...logger, info, warn },
      "test",
      true,
    );
    const calls = (await out.text())
      .split("\n")
      .filter((line) => line.startsWith("data: {"))
      .flatMap(
        (line) =>
          (JSON.parse(line.slice(6)) as ParsedChunk).choices?.flatMap(
            (choice) => choice.delta?.tool_calls ?? [],
          ) ?? [],
      );
    expect(calls.map((call) => call.function)).toEqual([
      { name: "generate_image", arguments: partial },
    ]);
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[test] Returned an unfinished tool call to the model",
      expect.objectContaining({ parseStage: "incomplete-block" }),
    );
    expect(JSON.stringify(info.mock.calls)).not.toContain("lighthouse");
  });

  it("closes the brackets a model left out, but not after a cut at the output limit", async () => {
    // Prod 2026-12-30 (35b4mJKB): Uncensored LM wrote the whole wrapped call
    // and stopped one closing bracket early; the call was lost.
    const short =
      '{"toolName": "generate_image", "input": {"prompt": "A {red} kite"}';
    const args = async (finishReason: string): Promise<string[]> => {
      const out = await processStreamingResponseWithToolCalls(
        upstream(
          [`<tool_calls>[{"name": "execute-tool", "arguments": ${short}`],
          finishReason,
        ),
        logger,
        "test",
        true,
      );
      return (await out.text())
        .split("\n")
        .filter((line) => line.startsWith("data: {"))
        .flatMap(
          (line) =>
            (JSON.parse(line.slice(6)) as ParsedChunk).choices?.flatMap(
              (choice) =>
                choice.delta?.tool_calls?.map(
                  (call) => call.function.arguments,
                ) ?? [],
            ) ?? [],
        );
    };
    expect(await args("stop")).toEqual([`${short}}`]);
    expect(await args("length")).not.toContain(`${short}}`);
  });

  it("returns a closed block that did not parse as invalid tool input", async () => {
    // Prod 2026-12-08 (9asM3d/Tx3XQ4): Uncensored LM closed the block but the
    // JSON had an unexpected token. The call was dropped and the parser logged
    // an error; now the model gets the invalid-input error and resends it.
    const info = mock(() => undefined);
    const warn = mock(() => undefined);
    const error = mock(() => undefined);
    const broken = '{"prompt": "fixture" "size": 2}}';
    const out = await processStreamingResponseWithToolCalls(
      upstream(
        [
          "Making it now.\n",
          `<tool_calls>[{"name": "generate_image", "arguments": ${broken}]</tool_calls>`,
        ],
        "stop",
      ),
      { ...logger, info, warn, error },
      "test",
      true,
    );
    const calls = (await out.text())
      .split("\n")
      .filter((line) => line.startsWith("data: {"))
      .flatMap(
        (line) =>
          (JSON.parse(line.slice(6)) as ParsedChunk).choices?.flatMap(
            (choice) => choice.delta?.tool_calls ?? [],
          ) ?? [],
      );
    expect(calls.map((call) => call.function)).toEqual([
      { name: "generate_image", arguments: `${broken}]` },
    ]);
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[test] Returned an unparsed tool call to the model",
      expect.objectContaining({
        parserEvidence: expect.objectContaining({
          parserStage: "structural-repair",
        }),
      }),
    );
    expect(JSON.stringify(info.mock.calls)).not.toContain("fixture");
  });

  it("names only offered tools when returning an unparsed block", () => {
    const tools = indexPromptTools([{ function: { name: "lookup" } }]);
    expect(
      unparsedToolCall('[{"name": "lookup", "arguments": {"q": 1 2}]', tools),
    ).toEqual({
      name: "lookup",
      arguments: {},
      rawArguments: '{"q": 1 2}]',
    });
    expect(
      unparsedToolCall('[{"name": "other", "arguments": {"q": 1 2}]', tools),
    ).toBeNull();
    expect(unparsedToolCall('[{"arguments": {"q": 1}]', tools)).toBeNull();
  });

  it("sends a complete block naming an unoffered tool through execute-tool", () => {
    // Prod KrP-SsRX (12-06..12-09): Uncensored LM named a tool its prompt did
    // not list; the block was dropped and the turn ended empty.
    const tools = indexPromptTools([
      { function: { name: "execute-tool" } },
      { function: { name: "lookup" } },
    ]);
    expect(
      unparsedToolCall(
        '[{"name": "web-search", "arguments": {"query": "fixture"}}]',
        tools,
      ),
    ).toEqual({
      name: "execute-tool",
      arguments: { toolName: "web-search", input: { query: "fixture" } },
    });
    expect(
      unparsedToolCall(
        '{"name": "web-search", "arguments": "{\\"query\\": \\"fixture\\"}"}',
        tools,
      ),
    ).toEqual({
      name: "execute-tool",
      arguments: { toolName: "web-search", input: { query: "fixture" } },
    });
    // Unparsable or non-object arguments go back as invalid execute-tool
    // input, so the model reads why and resends the call.
    expect(
      unparsedToolCall(
        '[{"name": "web-search", "arguments": {"q": 1 2}]',
        tools,
      ),
    ).toEqual({
      name: "execute-tool",
      arguments: {},
      rawArguments: '{"toolName": "web-search", "input": {"q": 1 2}]}',
    });
    expect(
      unparsedToolCall('[{"name": "web-search", "arguments": 5}]', tools),
    ).toEqual({
      name: "execute-tool",
      arguments: {},
      rawArguments: '{"toolName": "web-search", "input": 5}]}',
    });
    // Without execute-tool an unoffered tool stays out of the call list.
    expect(
      unparsedToolCall(
        '[{"name": "web-search", "arguments": {"q": 1 2}]',
        indexPromptTools([{ function: { name: "lookup" } }]),
      ),
    ).toBeNull();
  });

  it("names the structural reason a closed block was not returned", () => {
    const tools = indexPromptTools([{ function: { name: "lookup" } }]);
    const reason = (body: string): string | null =>
      explainUnparsedToolCall(body, tools).reason;
    expect(reason('[{"name": "lookup", "arguments": {"q": 1 2}]')).toBeNull();
    expect(reason('[{"arguments": {"q": 1}]')).toBe("no-name");
    expect(reason('[{"name": "lookup"}]')).toBe("no-arguments");
    expect(reason('[{"arguments": {}, "name": "lookup"}]')).toBe(
      "arguments-before-name",
    );
    expect(reason('[{"name": "other", "arguments": {"q": 1 2}]')).toBe(
      "tool-not-offered",
    );
    expect(reason('[{"name": "lookup", "arguments":   ')).toBe(
      "empty-arguments",
    );
  });

  it("runs a whole call whose block has stray closing brackets (prod 12-19 WbATvnQOaMecl-Su)", () => {
    expect(
      unfinishedToolCall('<tool_calls>[{"name": "lookup", "arguments": {}}'),
    ).toEqual({
      name: "lookup",
      arguments: {},
    });
    expect(
      unfinishedToolCall(
        '<tool_calls>[{"name": "execute-tool", "arguments": {"toolName": "web_search", "input": {"query": "a b"}}}]}',
      ),
    ).toEqual({
      name: "execute-tool",
      arguments: { toolName: "web_search", input: { query: "a b" } },
    });
    // More than brackets after the arguments: back to the model as invalid input.
    expect(
      unfinishedToolCall(
        '<tool_calls>[{"name": "lookup", "arguments": {"q": 1}, "x": {}}',
      ),
    ).toMatchObject({
      name: "lookup",
      arguments: {},
      rawArguments: '{"q": 1}, "x": {}}',
    });
  });

  it("keeps nameless unfinished markup out of the call list", () => {
    expect(
      unfinishedToolCall('<tool_calls>[{"arguments": {"q": "fixture'),
    ).toBeNull();
    expect(unfinishedToolCall('<tool_calls>[{"name": "lookup"')).toBeNull();
  });

  it("cuts a runaway tool-call block and stops reading upstream", async () => {
    const filler = "a".repeat(10_000);
    const pieces = [
      '<tool_calls>[{"name": "generate_image", "arguments": {"prompt": "',
      ...Array.from(
        { length: Math.ceil(MAX_TOOL_CALL_MARKUP_CHARS / 10_000) + 20 },
        () => filler,
      ),
    ];
    const pull = { count: 0 };
    const result = await run(upstream(pieces, "length", pull));
    expect(result.text).toBe("");
    expect(result.toolCalls).toEqual([providerToolErrorName.malformedMarkup]);
    expect(result.finishReason).toBe("length");
    // Stopped shortly after the cap, not after all pieces + finish + usage.
    expect(pull.count).toBeLessThan(pieces.length);
  });
});

describe("parseToolCalls entry validation", () => {
  // Prod 2026-11-27: Uncensored LM sent rename-thread arguments without a
  // name; the nameless call made the AI SDK throw "Expected 'function.name'
  // to be a string." and the turn ended in an error bubble.
  it("drops an entry without a tool name and keeps the valid ones", () => {
    const { toolCalls, textContent } = parseToolCalls(
      'Answer.<tool_calls>[{"arguments": {"title": "Chapter one"}}, {"name": "web-search", "arguments": {"query": "x"}}]</tool_calls>',
      logger,
    );
    expect(textContent).toBe("Answer.");
    expect(toolCalls).toEqual([
      { name: "web-search", arguments: { query: "x" } },
    ]);
  });

  it("accepts OpenAI-style entries with string arguments", () => {
    const { toolCalls } = parseToolCalls(
      '<tool_calls>[{"function": {"name": "rename-thread", "arguments": "{\\"title\\": \\"Trip\\"}"}}, {"name": "fetch-url", "parameters": {"url": "https://a.b"}}]</tool_calls>',
      logger,
    );
    expect(toolCalls).toEqual([
      { name: "rename-thread", arguments: { title: "Trip" } },
      { name: "fetch-url", arguments: { url: "https://a.b" } },
    ]);
  });

  it("treats a block of only nameless entries as no tool call", () => {
    const { toolCalls } = parseToolCalls(
      '<tool_calls>[{"title": "Chapter one"}]</tool_calls>',
      logger,
    );
    expect(toolCalls).toBeNull();
  });

  it("parses an array missing its closing bracket and a bare call object", () => {
    const unclosed = parseToolCalls(
      'Ok.<tool_calls>[{"name": "web-search", "arguments": {"query": "x"}}</tool_calls>',
      logger,
    );
    expect(unclosed.toolCalls).toEqual([
      { name: "web-search", arguments: { query: "x" } },
    ]);
    const bare = parseToolCalls(
      '<tool_calls>{"name": "rename-thread", "arguments": {"title": "Trip"}}</tool_calls>',
      logger,
    );
    expect(bare.toolCalls).toEqual([
      { name: "rename-thread", arguments: { title: "Trip" } },
    ]);
  });

  it("drops tool-call markup and emits stop when allowToolCalls is false (toolChoice=none)", async () => {
    const result = await run(
      upstream(
        [
          "Here is the answer.",
          '<tool_calls>[{"name": "contact-form", "arguments": {"email": "a@b.c"}}]</tool_calls>',
        ],
        "stop",
      ),
      false,
    );
    expect(result.text).toBe("Here is the answer.");
    expect(result.toolCalls).toEqual([]);
    expect(result.finishReason).toBe("stop");
  });

  it("preserves safe proxy and edge trace headers on the wrapped SSE response", async () => {
    const raw = new Response(
      'data: {"id":"chatcmpl-1","choices":[{"index":0,"delta":{"content":"Hi"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
      {
        status: 200,
        headers: {
          "content-type": "text/event-stream",
          "sb-request-id": "fixture-proxy-req-1",
          "cf-ray": "1234567890abcdef-AMS",
          "x-unrelated-secret": "do-not-copy",
        },
      },
    );
    const wrapped = await processStreamingResponseWithToolCalls(
      raw,
      logger,
      "UncensoredAI",
      true,
    );
    expect(wrapped.headers.get("sb-request-id")).toBe("fixture-proxy-req-1");
    expect(wrapped.headers.get("cf-ray")).toBe("1234567890abcdef-AMS");
    expect(wrapped.headers.get("x-unrelated-secret")).toBeNull();
    await wrapped.text();
  });
});

describe("response shape of a reasoning-only step (prod 2026-12-14 H4g9I5BKynq7WET3)", () => {
  it("names where the output went without carrying its text", () => {
    expect(
      promptResponseShape({
        content: "<think>private fixture",
        reasoningChars: 0,
        visibleChars: 0,
        toolMarkupDetected: false,
        toolCallCount: 0,
        echoedToolResults: 0,
        finishReason: "stop",
      }),
    ).toEqual({
      reasoningFieldChars: 0,
      contentChars: 22,
      visibleChars: 0,
      whitespaceOnlyContent: false,
      inlineThinkOpenTags: 1,
      inlineThinkCloseTags: 0,
      toolMarkupDetected: false,
      toolCallCount: 0,
      echoedToolResults: 0,
      finishReason: "stop",
    });
  });

  it.each([
    { finishReason: "stop", upstreamToolCallChunks: 0 },
    { finishReason: "tool_calls", upstreamToolCallChunks: 0 },
    { finishReason: "tool_calls", upstreamToolCallChunks: 1 },
  ])(
    "records the output shape for a Venice $finishReason finish with $upstreamToolCallChunks native tool chunks",
    async ({ finishReason, upstreamToolCallChunks }) => {
      const lines = [
        {
          id: "x",
          choices: [
            { index: 0, delta: { reasoning_content: "fixture reasoning" } },
          ],
        },
        { id: "x", choices: [{ index: 0, delta: { content: "\n\n" } }] },
        // A field we do not read is named in the shape, never its value.
        { id: "x", choices: [{ index: 0, delta: { refusal_note: "x" } }] },
        ...(upstreamToolCallChunks > 0
          ? [{ id: "x", choices: [{ index: 0, delta: { tool_calls: [{}] } }] }]
          : []),
        {
          id: "x",
          choices: [{ index: 0, delta: {}, finish_reason: finishReason }],
        },
        {
          id: "x",
          choices: [],
          usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
          cost: { usd: 0.0001 },
        },
      ];
      const send = mock(() =>
        Promise.resolve(
          new Response(
            `${lines.map((line) => `data: ${JSON.stringify(line)}\n\n`).join("")}data: [DONE]\n\n`,
            {
              headers: {
                "Content-Type": "text/event-stream",
                "x-request-id": "fixture-venice-receipt",
                "cf-ray": "fixture-venice-edge",
                date: "Wed, 01 Jan 2025 12:00:00 GMT",
              },
            },
          ),
        ),
      );
      const provider = createPromptEngineeredProvider(
        logger,
        Object.assign(send, { preconnect: fetch.preconnect }),
        {
          label: "Venice.ai",
          provider: "venice-ai",
          apiKey: "fixture",
          logTag: "fixture",
          url: () => "https://provider.invalid/chat/completions",
          waitForUsage: true,
          upstreamCostProvider: ApiProvider.VENICE_AI,
        },
      );
      const result = streamText({
        model: provider.compatibleChat("fixture-model"),
        prompt: "offline fixture",
      });
      expect((await result.text).trim()).toBe("");
      const metadata = await result.providerMetadata;
      expect(metadata?.[RESPONSE_SHAPE_METADATA_KEY]).toEqual({
        reasoningFieldChars: 17,
        contentChars: 2,
        visibleChars: 2,
        whitespaceOnlyContent: true,
        inlineThinkOpenTags: 0,
        inlineThinkCloseTags: 0,
        toolMarkupDetected: false,
        toolCallCount: 0,
        echoedToolResults: 0,
        finishReason,
        requestToolResultCount: 0,
        requestUserMessageCount: 1,
        requestLastRole: "user",
        wireLastRole: "user",
        wireLastConversationRole: "user",
        wireTrailingSystemMessageCount: 0,
        requestToolsEnabled: false,
        providerRequestId: "fixture-venice-receipt",
        providerEdgeRequestId: "fixture-venice-edge",
        providerResponseDate: "2025-01-01T12:00:00.000Z",
        upstreamToolCallChunks,
        unreadDeltaFields: "refusal_note",
      });
    },
  );
});

it("runs a tool call the gateway parsed into native tool_calls", async () => {
  // Prod 2026-12-19 k1NrodlxFm9We_qS: Venice turned the model's prompt-format
  // call into native tool_calls with finish_reason tool_calls; we dropped
  // them and the turn ended with no answer and no call.
  const chunks = [
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              {
                id: "chatcmpl-tool-1",
                type: "function",
                index: 0,
                function: { name: "get_weather", arguments: "" },
              },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              { index: 0, function: { arguments: '{"city": "Paris"}' } },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
      ],
      usage: { prompt_tokens: 40, completion_tokens: 12, total_tokens: 52 },
    },
  ];
  const events = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`);
  const response = new Response(`${events.join("")}data: [DONE]\n\n`);
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "get_weather",
        description: "Weather",
        parameters: {
          type: "object",
          properties: { city: { type: "string" } },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "Venice",
    true,
    undefined,
    true,
    tools,
  );
  const result = await processed.text();

  expect(result).toContain('"name":"get_weather"');
  expect(result).toContain('"arguments":"{\\"city\\":\\"Paris\\"}"');
  expect(result).toContain('"finish_reason":"tool_calls"');
});

it.each([
  {
    source: "gateway-native",
    raw: {
      tool_calls: [
        { index: 0, function: { name: "execute-tool", arguments: "" } },
      ],
    },
    gatewayArgumentChars: 0,
    deltaCount: 1,
  },
  {
    source: "markup",
    raw: { content: '<tool_calls>[{"name":"execute-tool"}]</tool_calls>' },
    gatewayArgumentChars: undefined,
    deltaCount: 0,
  },
])(
  "keeps the upstream receipt for empty $source tool arguments",
  async ({ source, raw, gatewayArgumentChars, deltaCount }) => {
    const responseId = `chatcmpl-empty-${source}`;
    const events = [
      {
        id: responseId,
        choices: [{ index: 0, delta: { content: "Answer. " } }],
      },
      {
        id: responseId,
        choices: [{ index: 0, delta: raw, finish_reason: "tool_calls" }],
      },
    ].map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`);
    const response = new Response(`${events.join("")}data: [DONE]\n\n`, {
      headers: { "x-request-id": "request-empty-tool" },
    });
    const processed = await processStreamingResponseWithToolCalls(
      response,
      logger,
      "Venice.ai",
      true,
      undefined,
      true,
      [
        {
          type: "function",
          function: {
            name: "execute-tool",
            description: "Execute tool",
            parameters: {
              type: "object",
              properties: { toolName: { type: "string" } },
            },
          },
        },
      ],
    );
    expect(await processed.text()).toContain('"arguments":"{}"');
    expect(takeToolCallWireEvidence(`call_${responseId}_0`)).toMatchObject({
      providerRequestId: "request-empty-tool",
      promptSource: source,
      gatewayArgumentChars,
      markupChars: source === "markup" ? raw.content?.length : undefined,
      deltaCount,
      finalChars: 2,
    });
  },
);

it("recovers embedded <tool_calls> markup leaked into a gateway-parsed native tool name", async () => {
  // Prod 2026-12-22 de6d8c8e (T-203): Venice parsed stray reasoning plus a
  // complete <tool_calls> block into delta.tool_calls[0].function.name.
  const leakedName =
    'execute-tool no stray tokens.</think><tool_calls>\n[\n  {\n    "id": "call_1",\n    "name": "execute-tool",\n    "arguments": {\n      "toolName": "cortex-edit",\n      "input": {"path": "/documents/tools/builder.py", "find": "a", "replace": "b"}\n    }\n  }\n]\n</tool_calls>';
  const chunks = [
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              {
                id: "chatcmpl-tool-1",
                type: "function",
                index: 0,
                function: { name: leakedName, arguments: "" },
              },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
      ],
      usage: { prompt_tokens: 40, completion_tokens: 12, total_tokens: 52 },
    },
  ];
  const events = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`);
  const response = new Response(`${events.join("")}data: [DONE]\n\n`);
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "Venice",
    true,
    undefined,
    true,
    tools,
  );
  const result = await processed.text();

  expect(result).toContain('"name":"execute-tool"');
  expect(result).toContain('\\"toolName\\":\\"cortex-edit\\"');
  expect(result).not.toContain("no stray tokens");
  expect(result).toContain('"finish_reason":"tool_calls"');
});

it("recovers same-line JSON after </think> leaked into a gateway native tool name", async () => {
  // Prod 2026-12-22 DZWEvd3gIKMqjcpw: no newline in leaked function.name,
  // so bare JSON immediately after </think> missed line-start matching.
  const leakedName =
    'execute-tool thinking aloud without newlines.</think>{"toolName":"cortex-read","input":{"path":"/documents/notes.md"}}';
  const chunks = [
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              {
                id: "chatcmpl-tool-1",
                type: "function",
                index: 0,
                function: { name: leakedName, arguments: "" },
              },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
      ],
    },
  ];
  const events = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`);
  const response = new Response(`${events.join("")}data: [DONE]\n\n`);
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "Venice",
    true,
    undefined,
    true,
    tools,
  );
  const result = await processed.text();

  expect(result).toContain('"name":"execute-tool"');
  expect(result).toContain('\\"toolName\\":\\"cortex-read\\"');
  expect(result).not.toContain("thinking aloud");
  expect(result).toContain('"finish_reason":"tool_calls"');
});

it("recovers unwrapped GLM <arg_key> markup leaked into a gateway native tool name", async () => {
  const leakedName =
    'execute-tool<arg_key>toolName</arg_key><arg_value>cortex-list</arg_value><arg_key>input</arg_key><arg_value>{"path":"/documents"}</arg_value>';
  const chunks = [
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              {
                id: "chatcmpl-tool-1",
                type: "function",
                index: 0,
                function: { name: leakedName, arguments: "" },
              },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
      ],
    },
  ];
  const events = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`);
  const response = new Response(`${events.join("")}data: [DONE]\n\n`);
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "Venice",
    true,
    undefined,
    true,
    tools,
  );
  const result = await processed.text();

  expect(result).toContain('"name":"execute-tool"');
  expect(result).toContain('\\"toolName\\":\\"cortex-list\\"');
  expect(result).not.toContain("<arg_key>");
  expect(result).toContain('"finish_reason":"tool_calls"');
});

it("recovers a known tool name glued to stray reasoning when gateway arguments are valid JSON", async () => {
  const leakedName = "execute-tool stray reasoning about the request.</think>";
  const chunks = [
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              {
                id: "chatcmpl-tool-1",
                type: "function",
                index: 0,
                function: {
                  name: leakedName,
                  arguments: '{"toolName":"cortex-list","input":{"path":"/"}}',
                },
              },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
      ],
    },
  ];
  const events = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`);
  const response = new Response(`${events.join("")}data: [DONE]\n\n`);
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "Venice",
    true,
    undefined,
    true,
    tools,
  );
  const result = await processed.text();

  expect(result).toContain('"name":"execute-tool"');
  expect(result).toContain('\\"toolName\\":\\"cortex-list\\"');
  expect(result).not.toContain("stray reasoning");
  expect(result).toContain('"finish_reason":"tool_calls"');
});

it("reports confirmed prompt-format tool-call tail chunks as tool-input wire events (prod Qrep9CwCN3rTtskA)", async () => {
  const timing = new TurnTiming(performance.now() - 65_000);
  timing.startStep(0);
  const chunks = [
    {
      choices: [
        { index: 0, delta: { content: "Checking now. " }, finish_reason: null },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "<tool_" }, finish_reason: null },
      ],
    },
    {
      choices: [
        {
          index: 0,
          delta: { content: 'call>\n{"name":"execute-tool",' },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        {
          index: 0,
          delta: {
            content:
              '"arguments":{"toolName":"cortex-list","input":{"path":"/"}}}',
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "\n</tool_call>" }, finish_reason: null },
      ],
    },
    { choices: [{ index: 0, delta: { content: "" }, finish_reason: "stop" }] },
  ];
  const sse = `${chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("")}data: [DONE]\n\n`;
  const fetcher: typeof fetch = Object.assign(
    async (): Promise<Response> =>
      new Response(sse, {
        headers: { "content-type": "text/event-stream" },
      }),
    { preconnect: () => undefined },
  );
  const upstream = await waitForProviderStream(fetcher, timing)(
    "https://uncensored.example.invalid/v1/chat/completions",
    { method: "POST", body: '{"stream":true}' },
  );
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    upstream,
    logger,
    "UncensoredAI",
    true,
    undefined,
    true,
    tools,
  );
  const text = await processed.text();
  expect(text).toContain('"finish_reason":"tool_calls"');

  timing.sdkStepEnded(0, 65_000, 65_000, {});
  timing.finishStep()();
  const warn = mock<typeof logger.warn>(() => undefined);
  const info = mock<typeof logger.info>(() => undefined);
  timing.log(
    { ...logger, warn, info },
    ChatModelId.UNCENSORED_LM_V1_2,
    "uncensored-ai",
    undefined,
  );

  expect(warn).toHaveBeenCalledWith(
    expect.any(String),
    expect.objectContaining({
      slowTurnTiming: expect.objectContaining({
        providerAttempts: [
          expect.objectContaining({
            wireOutput: expect.objectContaining({
              first: expect.objectContaining({ kind: "text" }),
              lastKind: "tool-input",
              toolInputEvents: 2,
              toolInputTailAtMs: expect.any(Number),
            }),
          }),
        ],
      }),
    }),
  );
});

it("recovers a 1024-char gateway-truncated <tool_calls> block leaked into function.name (prod DZWEvd3gIKMqjcpw)", async () => {
  const prefix = `${"Reasoning about /documents/note.md.\n".repeat(24)}<tool_calls>\n[{"name":"execute-tool","arguments":{"toolName":"cortex-write","input":{"path":"/documents/note.md","content":"`;
  const leakedName =
    `${prefix}${"x".repeat(Math.max(0, 1024 - prefix.length))}`.slice(0, 1024);
  expect(leakedName).toHaveLength(1024);

  const chunks = [
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              {
                id: "chatcmpl-tool-1",
                type: "function",
                index: 0,
                function: { name: leakedName, arguments: "" },
              },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
      ],
    },
  ];
  const response = new Response(
    `${chunks.map((c) => `data: ${JSON.stringify(c)}\n\n`).join("")}data: [DONE]\n\n`,
  );
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "Venice",
    true,
    undefined,
    true,
    tools,
  );
  const result = await processed.text();

  expect(result).toContain('"name":"execute-tool"');
  expect(result).not.toContain("Reasoning about /documents/note.md");
  expect(result).toContain('"finish_reason":"tool_calls"');
});

it("recovers a closed <tool_call> naming an unoffered tool leaked into gateway function.name via execute-tool", async () => {
  const leakedName =
    'Let me generate that image now.\n<tool_call>\n{"name":"generate_image","arguments":{"prompt":"sunset over mountains"}}\n</tool_call>';
  const chunks = [
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              {
                id: "chatcmpl-tool-1",
                type: "function",
                index: 0,
                function: { name: leakedName, arguments: "" },
              },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
      ],
    },
  ];
  const response = new Response(
    `${chunks.map((c) => `data: ${JSON.stringify(c)}\n\n`).join("")}data: [DONE]\n\n`,
  );
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "Venice",
    true,
    undefined,
    true,
    tools,
  );
  const result = await processed.text();

  expect(result).toContain('"name":"execute-tool"');
  expect(result).toContain('\\"toolName\\":\\"generate_image\\"');
  expect(result).toContain('\\"prompt\\":\\"sunset over mountains\\"');
  expect(result).not.toContain("Let me generate that image now");
});

it("preserves gateway function.arguments when <tool_call> in function.name carries only the tool name", async () => {
  const leakedName = "Thinking aloud.\n<tool_call>\nexecute-tool";
  const chunks = [
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              {
                id: "chatcmpl-tool-1",
                type: "function",
                index: 0,
                function: {
                  name: leakedName,
                  arguments: '{"toolName":"cortex-list","input":{"path":"/"}}',
                },
              },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
      ],
    },
  ];
  const response = new Response(
    `${chunks.map((c) => `data: ${JSON.stringify(c)}\n\n`).join("")}data: [DONE]\n\n`,
  );
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "Venice",
    true,
    undefined,
    true,
    tools,
  );
  const result = await processed.text();

  expect(result).toContain('"name":"execute-tool"');
  expect(result).toContain('\\"toolName\\":\\"cortex-list\\"');
  expect(result).not.toContain("Thinking aloud");
});

it("recovers a closing-tag-only gateway function.name when the opening <tool_call> was stripped", async () => {
  const leakedName =
    'Checking the folder first.\n{"name":"generate_image","arguments":{"prompt":"red fox"}}\n</tool_call>';
  const chunks = [
    {
      choices: [
        {
          index: 0,
          delta: {
            content: "",
            tool_calls: [
              {
                id: "chatcmpl-tool-1",
                type: "function",
                index: 0,
                function: { name: leakedName, arguments: "" },
              },
            ],
          },
          finish_reason: null,
        },
      ],
    },
    {
      choices: [
        { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
      ],
    },
  ];
  const response = new Response(
    `${chunks.map((c) => `data: ${JSON.stringify(c)}\n\n`).join("")}data: [DONE]\n\n`,
  );
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const processed = await processStreamingResponseWithToolCalls(
    response,
    logger,
    "Venice",
    true,
    undefined,
    true,
    tools,
  );
  const result = await processed.text();

  expect(result).toContain('"name":"execute-tool"');
  expect(result).toContain('\\"toolName\\":\\"generate_image\\"');
  expect(result).toContain('\\"prompt\\":\\"red fox\\"');
  expect(result).not.toContain("Checking the folder first");
});

it("recovers tagless name>{json} and single-line prose+<tag>+{json} leaked into gateway function.name (prod DZWEvd3gIKMqjcpw)", async () => {
  const tools: OpenAITool[] = [
    {
      type: "function",
      function: {
        name: "execute-tool",
        description: "Execute tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
          },
        },
      },
    },
  ];
  const cases = [
    {
      label: "offered name>{json} without <",
      leakedName:
        'execute-tool>{"toolName":"web-search","input":{"query":"weather vienna"}}',
      expectedNeedle: '\\"query\\":\\"weather vienna\\"',
    },
    {
      label: "unoffered name>{json} without <",
      leakedName: 'generate_image>{"prompt":"red fox in snow"}',
      expectedNeedle: '\\"prompt\\":\\"red fox in snow\\"',
    },
    {
      label:
        "single-line prose + non-tool angle tag + execute-tool shorthand JSON",
      leakedName:
        'Searching now <result> {"toolName":"web-search","input":{"query":"alpine trail"}}</result>',
      expectedNeedle: '\\"query\\":\\"alpine trail\\"',
    },
    {
      label: "single-line prose + angle tag + name/arguments JSON",
      leakedName:
        'Running tool <call> {"name":"generate_image","arguments":{"prompt":"blue jay"}}',
      expectedNeedle: '\\"prompt\\":\\"blue jay\\"',
    },
  ];

  for (const testCase of cases) {
    const chunks = [
      {
        choices: [
          {
            index: 0,
            delta: {
              content: "",
              tool_calls: [
                {
                  id: "chatcmpl-tool-1",
                  type: "function",
                  index: 0,
                  function: { name: testCase.leakedName, arguments: "" },
                },
              ],
            },
            finish_reason: null,
          },
        ],
      },
      {
        choices: [
          { index: 0, delta: { content: "" }, finish_reason: "tool_calls" },
        ],
      },
    ];
    const response = new Response(
      `${chunks.map((c) => `data: ${JSON.stringify(c)}\n\n`).join("")}data: [DONE]\n\n`,
    );
    const processed = await processStreamingResponseWithToolCalls(
      response,
      logger,
      "Venice",
      true,
      undefined,
      true,
      tools,
    );
    const result = await processed.text();
    expect(result, testCase.label).toContain('"name":"execute-tool"');
    expect(result, testCase.label).toContain(testCase.expectedNeedle);
    expect(result, testCase.label).toContain('"finish_reason":"tool_calls"');
  }
});

describe("reasoning repeated as the answer (T-237)", () => {
  const plan =
    "Flow wants the open tickets listed. Let me search the ticket list now.";

  async function runVenice(
    contentParts: string[],
  ): Promise<{ text: string; shapeVisibleChars: number | undefined }> {
    const lines = [
      { id: "x", choices: [{ index: 0, delta: { reasoning_content: plan } }] },
      ...contentParts.map((content) => ({
        id: "x",
        choices: [{ index: 0, delta: { content } }],
      })),
      { id: "x", choices: [{ index: 0, delta: {}, finish_reason: "stop" }] },
      {
        id: "x",
        choices: [],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
        cost: { usd: 0.0001 },
      },
    ];
    const send = mock(() =>
      Promise.resolve(
        new Response(
          `${lines.map((line) => `data: ${JSON.stringify(line)}\n\n`).join("")}data: [DONE]\n\n`,
          { headers: { "Content-Type": "text/event-stream" } },
        ),
      ),
    );
    const provider = createPromptEngineeredProvider(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
      {
        label: "Venice.ai",
        provider: "venice-ai",
        apiKey: "fixture",
        logTag: "fixture",
        url: () => "https://provider.invalid/chat/completions",
        waitForUsage: true,
        upstreamCostProvider: ApiProvider.VENICE_AI,
      },
    );
    const result = streamText({
      model: provider.compatibleChat("fixture-model"),
      prompt: "offline fixture",
    });
    const text = await result.text;
    const metadata = await result.providerMetadata;
    const shape = metadata?.[RESPONSE_SHAPE_METADATA_KEY];
    return {
      text,
      shapeVisibleChars:
        shape && typeof shape === "object" && "visibleChars" in shape
          ? Number(shape["visibleChars"])
          : undefined,
    };
  }

  it("delivers an answer identical to the reasoning as the provider sent it", async () => {
    const { text, shapeVisibleChars } = await runVenice([
      plan.slice(0, 20),
      plan.slice(20),
    ]);
    expect(text).toBe(plan);
    expect(shapeVisibleChars).toBe(plan.length);
  });

  it("still delivers an answer that only starts like the reasoning", async () => {
    const { text } = await runVenice([
      "Flow wants the open tickets listed. ",
      "Here they are.",
    ]);
    expect(text).toBe("Flow wants the open tickets listed. Here they are.");
  });
});
