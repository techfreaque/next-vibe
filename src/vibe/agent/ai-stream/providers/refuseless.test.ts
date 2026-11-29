/**
 * Refuseless chat provider: requests go to https://api.refuseless.com/v1
 * via OpenAI-compatible chat completions with native tool calling, reasoning
 * deltas, streamed usage, and clean Cloudflare edge error summarization.
 */

import { describe, expect, it, mock } from "bun:test";
import { generateText, streamText, tool } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { REFUSELESS_BASE_URL } from "../../models/model-prices/providers/refuseless";
import { createRefuseless } from "./refuseless";

const logger = createEndpointLogger(false, defaultLocale);

interface SeenRequest {
  url: string;
  headers: Headers;
  body: BodyInit | null | undefined;
}

function fakeFetch(
  seen: SeenRequest[],
  respond: (request: SeenRequest) => Response,
): typeof globalThis.fetch {
  const handler = (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const request = {
      url: String(input),
      headers: new Headers(init?.headers),
      body: init?.body,
    };
    seen.push(request);
    return Promise.resolve(respond(request));
  };
  return Object.assign(handler, { preconnect: fetch.preconnect });
}

const USAGE = {
  prompt_tokens: 18,
  completion_tokens: 5,
  total_tokens: 23,
  prompt_tokens_details: { cached_tokens: 4 },
};

describe("Refuseless chat model", () => {
  it("non-streaming: posts to api.refuseless.com/v1/chat/completions with usage", async () => {
    const seen: SeenRequest[] = [];
    const provider = createRefuseless(
      logger,
      fakeFetch(seen, () =>
        Response.json({
          id: "chatcmpl-rf-1",
          object: "chat.completion",
          created: 1,
          model: "glm-5.3-abliterated",
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: "Ready." },
              finish_reason: "stop",
            },
          ],
          usage: USAGE,
        }),
      ),
    );
    const result = await generateText({
      model: provider.chat("glm-5.3-abliterated"),
      prompt: "Say ready",
    });
    expect(result.text).toBe("Ready.");
    expect(seen[0]?.url).toBe(`${REFUSELESS_BASE_URL}/chat/completions`);
    expect(seen[0]?.headers.get("authorization")).toStartWith("Bearer ");
    expect(result.usage.inputTokens).toBe(18);
    expect(result.usage.outputTokens).toBe(5);
  });

  it("streams text, reasoning, tool calls and usage with include_usage", async () => {
    const seen: SeenRequest[] = [];
    const chunks = [
      {
        id: "c1",
        object: "chat.completion.chunk",
        created: 1,
        model: "deepseek-v4.1-flash-abliterated",
        choices: [{ index: 0, delta: { reasoning_content: "checking" } }],
      },
      {
        id: "c1",
        object: "chat.completion.chunk",
        created: 1,
        model: "deepseek-v4.1-flash-abliterated",
        choices: [{ index: 0, delta: { content: "Done." } }],
      },
      {
        id: "c1",
        object: "chat.completion.chunk",
        created: 1,
        model: "deepseek-v4.1-flash-abliterated",
        choices: [
          {
            index: 0,
            delta: {
              tool_calls: [
                {
                  index: 0,
                  id: "call_1",
                  type: "function",
                  function: { name: "lookup", arguments: "{}" },
                },
              ],
            },
            finish_reason: "tool_calls",
          },
        ],
      },
      {
        choices: [],
        usage: USAGE,
      },
    ];
    const body = `${chunks
      .map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`)
      .join("")}data: [DONE]\n\n`;
    const provider = createRefuseless(
      logger,
      fakeFetch(
        seen,
        () =>
          new Response(body, {
            headers: { "content-type": "text/event-stream" },
          }),
      ),
    );
    const result = streamText({
      model: provider.chat("deepseek-v4.1-flash-abliterated"),
      prompt: "Check",
      tools: { lookup: tool({ inputSchema: z.object({}) }) },
    });
    expect(await result.text).toBe("Done.");
    expect(await result.reasoningText).toBe("checking");
    expect(await result.toolCalls).toMatchObject([{ toolName: "lookup" }]);
    expect((await result.usage).inputTokens).toBe(18);
    expect((await result.usage).outputTokens).toBe(5);
    const requestBody = seen[0]?.body;
    expect(
      typeof requestBody === "string" ? JSON.parse(requestBody) : null,
    ).toMatchObject({
      model: "deepseek-v4.1-flash-abliterated",
      stream: true,
      stream_options: { include_usage: true },
    });
  });

  it("summarizes a Cloudflare 403 HTML block without leaking raw HTML", async () => {
    const errorLog = mock<typeof logger.error>();
    const provider = createRefuseless(
      { ...logger, error: errorLog },
      fakeFetch(
        [],
        () =>
          new Response(
            "<!DOCTYPE html><html><head><title>Attention Required! | Cloudflare</title></head><body>blocked</body></html>",
            {
              status: 403,
              statusText: "Forbidden",
              headers: {
                "content-type": "text/html",
                "cf-ray": "a6234a60295bbb44",
                "x-request-id": "req_cf_1",
              },
            },
          ),
      ),
    );
    let thrownMessage = "";
    try {
      await generateText({
        model: provider.chat("glm-5.3-flash-abliterated"),
        prompt: "Hi",
      });
    } catch (err) {
      thrownMessage = err instanceof Error ? err.message : String(err);
    }
    expect(thrownMessage).toContain("Cloudflare");
    expect(thrownMessage).toContain("a6234a60295bbb44");
    expect(thrownMessage).not.toContain("<!DOCTYPE html>");
    expect(errorLog).toHaveBeenCalledTimes(1);
    expect(errorLog.mock.calls[0]?.[0]).toBe("[Refuseless] API Error");
    expect(errorLog.mock.calls[0]?.[1]).toMatchObject({
      status: 403,
      upstreamResponseKind: "edge-html",
      cfRay: "a6234a60295bbb44",
      requestId: "req_cf_1",
    });
  });
});
