import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import {
  fitOutputToProviderRoom,
  parseProviderContextOverflow,
  shortenChatBodyForOverflow,
  withContextOverflowRetry,
} from "./context-overflow-retry";

const logger = createEndpointLogger(false, defaultLocale);

/** The 400 OpenRouter relayed from DeepInfra (prod 2026-12-15 04:45, JV6UvC). */
const deepInfraOverflow = JSON.stringify({
  error: {
    message: "Provider returned error",
    code: 400,
    metadata: {
      raw: JSON.stringify({
        error: {
          message:
            "The input (280427 tokens) is longer than the model's context length (262144 tokens).",
          type: "invalid_request_error",
        },
      }),
      provider_name: "DeepInfra",
    },
  },
});

const prose = "The quick brown fox jumps over the lazy dog. ";

/** A chat body with `turns` older turns of `turnChars` each, then the current one. */
function chatBody(
  turns: number,
  turnChars: number,
): {
  model: string;
  max_tokens: number;
  messages: Array<{ role: string; content: string }>;
} {
  const older = Array.from({ length: turns }, (_, i) => [
    { role: "user", content: `question ${i} ${prose.repeat(turnChars / 90)}` },
    {
      role: "assistant",
      content: `answer ${i} ${prose.repeat(turnChars / 90)}`,
    },
  ]).flat();
  return {
    model: "qwen/qwen3-235b-a22b-2507",
    max_tokens: 4096,
    messages: [
      { role: "system", content: "You are helpful." },
      ...older,
      { role: "user", content: "the current question" },
    ],
  };
}

function overflowResponse(): Response {
  return new Response(deepInfraOverflow, {
    status: 400,
    headers: { "content-type": "application/json" },
  });
}

function okResponse(): Response {
  return new Response("data: [DONE]\n\n", { status: 200 });
}

describe("parseProviderContextOverflow", () => {
  it("reads DeepInfra's counted input and window through OpenRouter", () => {
    expect(parseProviderContextOverflow(deepInfraOverflow)).toEqual({
      promptTokens: 280_427,
      contextLimit: 262_144,
      outputTokens: null,
    });
  });

  it("reads vLLM's requested output and prompt lower bound (Parasail)", () => {
    expect(
      parseProviderContextOverflow(
        "This model's maximum context length is 65536 tokens. However, you requested 16384 output tokens and your prompt contains at least 49153 input tokens, for a total of at least 65537 tokens.",
      ),
    ).toEqual({
      promptTokens: 49_153,
      promptTokensAreLowerBound: true,
      contextLimit: 65_536,
      outputTokens: 16_384,
    });
  });

  it("reads OpenUncensored's comma-grouped numbers", () => {
    expect(
      parseProviderContextOverflow(
        "The prompt is too long for 'glm-5.3-flash-uncensored': about 1,338,212 tokens against a maximum context length of 1,048,576 tokens.",
      ),
    ).toEqual({
      promptTokens: 1_338_212,
      contextLimit: 1_048_576,
      outputTokens: null,
    });
  });

  it("returns null without the provider's numbers", () => {
    expect(
      parseProviderContextOverflow(
        "Your input exceeds the context window of this model.",
      ),
    ).toBeNull();
  });
});

describe("shortenChatBodyForOverflow", () => {
  it("drops the oldest whole turns until the scaled estimate fits", () => {
    const body = chatBody(10, 9_000);
    const result = shortenChatBodyForOverflow(
      body,
      { promptTokens: 120_000, contextLimit: 100_000, outputTokens: null },
      0,
    );
    expect(result).not.toBeNull();
    if (!result) {
      return;
    }
    const target = Math.floor(
      ((100_000 - 4096) * result.estimateBefore) / 120_000,
    );
    expect(result.targetEstimate).toBe(target);
    expect(result.estimateAfter).toBeLessThanOrEqual(target);
    // Whole turns only: user + assistant leave together, system and the
    // current question stay.
    expect(result.droppedMessages % 2).toBe(0);
    expect(result.body.messages[0]).toEqual(body.messages[0]);
    expect(result.body.messages.at(-1)).toEqual(body.messages.at(-1));
    const firstKept = JSON.stringify(result.body.messages[1]);
    expect(firstKept).toContain('"role":"user"');
    expect(firstKept).not.toBe(JSON.stringify(body.messages[1]));
  });

  it("returns null when only the system prompt and the current turn exist", () => {
    expect(
      shortenChatBodyForOverflow(
        chatBody(0, 0),
        { promptTokens: 280_427, contextLimit: 262_144, outputTokens: null },
        0,
      ),
    ).toBeNull();
  });

  it("returns null when dropping every older turn still does not fit", () => {
    const body = chatBody(1, 900);
    body.messages[body.messages.length - 1] = {
      role: "user",
      content: prose.repeat(20_000),
    };
    expect(
      shortenChatBodyForOverflow(
        body,
        { promptTokens: 280_427, contextLimit: 262_144, outputTokens: null },
        0,
      ),
    ).toBeNull();
  });
});

/** A provider fetch that answers each call with `respond(callNumber)`. */
function fakeFetch(respond: (call: number) => Response): {
  fetchImpl: (
    input: RequestInfo | URL,
    init?: RequestInit,
  ) => Promise<Response>;
  sent: string[];
} {
  const sent: string[] = [];
  return {
    sent,
    fetchImpl: (input, init) => {
      sent.push(
        `${String(input)} ${typeof init?.body === "string" ? init.body : ""}`,
      );
      return Promise.resolve(respond(sent.length));
    },
  };
}

describe("withContextOverflowRetry", () => {
  const post = (body: object): RequestInit => ({
    method: "POST",
    body: JSON.stringify(body),
  });

  it("re-sends a context-window 400 once with a shorter history", async () => {
    const { fetchImpl, sent } = fakeFetch((call) =>
      call === 1 ? overflowResponse() : okResponse(),
    );
    const wrapped = withContextOverflowRetry(fetchImpl, logger, "OpenRouter");
    const response = await wrapped(
      "https://example.com/v1/chat/completions",
      post(chatBody(20, 9_000)),
    );
    expect(response.status).toBe(200);
    expect(sent).toHaveLength(2);
    expect((sent[1] ?? "").length).toBeLessThan((sent[0] ?? "").length);
  });

  it("returns the re-send's error when the shorter request fails too", async () => {
    const { fetchImpl, sent } = fakeFetch(() => overflowResponse());
    const wrapped = withContextOverflowRetry(fetchImpl, logger, "OpenRouter");
    const response = await wrapped(
      "https://example.com/v1/chat/completions",
      post(chatBody(20, 9_000)),
    );
    expect(sent).toHaveLength(2);
    expect(response.status).toBe(400);
    expect(await response.text()).toContain("280427 tokens");
  });

  it("does not re-send when no older turn can be dropped", async () => {
    const { fetchImpl, sent } = fakeFetch(() => overflowResponse());
    const wrapped = withContextOverflowRetry(fetchImpl, logger, "OpenRouter");
    const response = await wrapped(
      "https://example.com/v1/chat/completions",
      post(chatBody(0, 0)),
    );
    expect(sent).toHaveLength(1);
    expect(response.status).toBe(400);
    expect(await response.text()).toContain("262144 tokens");
  });

  it("passes other 400s through untouched", async () => {
    const { fetchImpl, sent } = fakeFetch(
      () =>
        new Response('{"error":{"code":"content_policy_violation"}}', {
          status: 400,
        }),
    );
    const wrapped = withContextOverflowRetry(fetchImpl, logger, "NanoGPT");
    const response = await wrapped(
      "https://example.com/v1/chat/completions",
      post(chatBody(20, 9_000)),
    );
    expect(sent).toHaveLength(1);
    expect(response.status).toBe(400);
  });

  it("leaves room for a vLLM lower-bound count to rise on the re-send", async () => {
    const parasail = JSON.stringify({
      error: {
        message:
          "This model's maximum context length is 65536 tokens. However, you requested 16382 output tokens and your prompt contains at least 49155 input tokens, for a total of at least 65537 tokens.",
      },
    });
    const sent: string[] = [];
    const requestBody = z.object({
      max_tokens: z.number(),
      messages: z.array(z.object({ role: z.string(), content: z.string() })),
    });
    const fetchImpl = (
      _input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      const body = typeof init?.body === "string" ? init.body : "{}";
      sent.push(body);
      const { max_tokens: outputTokens } = requestBody.parse(JSON.parse(body));
      // The first refusal reports 49,155 as a lower bound. On the second
      // request, counting the same messages uses 49,156 prompt tokens.
      const promptTokens = sent.length === 1 ? 49_155 : 49_156;
      return Promise.resolve(
        promptTokens + outputTokens <= 65_536
          ? okResponse()
          : new Response(parasail, { status: 400 }),
      );
    };
    const wrapped = withContextOverflowRetry(fetchImpl, logger, "UncensoredAI");
    const response = await wrapped(
      "https://example.com/v1/chat/completions",
      post({ ...chatBody(3, 900), max_tokens: 16_382 }),
    );
    expect(response.status).toBe(200);
    expect(sent).toHaveLength(2);
    const resent = requestBody.parse(JSON.parse(sent[1] ?? "{}"));
    expect(resent.max_tokens).toBe(16_380);
    // Nothing of the history is dropped when lowering the output is enough.
    expect(resent.messages).toHaveLength(chatBody(3, 900).messages.length);
  });
});

describe("fitOutputToProviderRoom", () => {
  const body = { ...chatBody(1, 90), max_tokens: 16_384 };

  it("leaves the request alone when the room is below the route minimum", () => {
    expect(
      fitOutputToProviderRoom(body, {
        promptTokens: 63_000,
        contextLimit: 65_536,
        outputTokens: 16_384,
      }),
    ).toBeNull();
  });

  it("leaves the request alone when the prompt alone overflows", () => {
    expect(
      fitOutputToProviderRoom(body, {
        promptTokens: 280_427,
        contextLimit: 262_144,
        outputTokens: null,
      }),
    ).toBeNull();
  });

  it("lowers max_completion_tokens when the request used it", () => {
    const fitted = fitOutputToProviderRoom(
      { messages: body.messages, max_completion_tokens: 16_384 },
      { promptTokens: 49_153, contextLimit: 65_536, outputTokens: null },
    );
    expect(fitted?.body.max_completion_tokens).toBe(16_383);
    expect(fitted?.body.max_tokens).toBeUndefined();
  });
});
