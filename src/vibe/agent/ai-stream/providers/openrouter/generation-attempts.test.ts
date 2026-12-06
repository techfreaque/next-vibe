/**
 * OpenRouter generation attempts at the fetch layer, replayed from recorded
 * OpenRouter responses (no live calls): the id is captured from the response
 * headers before any chunk, the streamed usage.cost is read, every resend is
 * its own attempt, and only attempts whose usage was billed are handed to the
 * step.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { streamText } from "ai";
import { describe, expect, it } from "bun:test";
import { z } from "zod";

import {
  type GenerationAttemptRecord,
  type GenerationAttemptRecorder,
  OpenRouterGenerationAttempts,
} from "./generation-attempts";

const FIXTURES = join(
  import.meta.dir,
  "../../../../../generated/ai-fixtures/http-cache/compacting-first-tool",
);
const URL_CHAT = "https://openrouter.ai/api/v1/chat/completions";

const recordedSchema = z.object({
  status: z.number(),
  headers: z.record(z.string(), z.string()),
  events: z.array(z.string()),
});

/** A recorded OpenRouter SSE response (tool-call step with usage.cost). */
function recorded(name: string): z.infer<typeof recordedSchema> {
  return recordedSchema.parse(
    JSON.parse(readFileSync(join(FIXTURES, name), "utf8")),
  );
}
const FIRST = recorded("0001-atlas-deepseek-deepseek-v4-1-flash-1017-res.json");
const SECOND = recorded(
  "0003-atlas-deepseek-deepseek-v4-1-flash-1017-res.json",
);
const FIRST_ID = "gen-1794848461-UF154O8ZjiTM2jscVkdb";
const SECOND_ID = "gen-1794848464-A0ngoE5CLdIU2aIMVrxl";

function toResponse(
  fixture: z.infer<typeof recordedSchema>,
  options: { holdBody?: boolean } = {},
): Response {
  const encoder = new TextEncoder();
  let index = 0;
  const body = new ReadableStream<Uint8Array>({
    pull: async (controller): Promise<void> => {
      if (options.holdBody) {
        // Upstream still processing: no chunk ever arrives.
        await new Promise<void>(() => undefined);
      }
      const event = fixture.events[index];
      index += 1;
      if (event === undefined) {
        controller.close();
        return;
      }
      controller.enqueue(encoder.encode(`${event}\n\n`));
    },
  });
  return new Response(body, {
    status: fixture.status,
    headers: fixture.headers,
  });
}

function replay(
  responses: Array<() => Response>,
): typeof globalThis.fetch & { calls: number } {
  let calls = 0;
  const impl = (): Promise<Response> => {
    const next = responses[Math.min(calls, responses.length - 1)];
    calls += 1;
    return Promise.resolve(next ? next() : new Response(null, { status: 500 }));
  };
  return Object.assign(impl, {
    get calls(): number {
      return calls;
    },
    preconnect: fetch.preconnect,
  });
}

/** Recorder that keeps every write in arrays (start and end). */
function recorder(): {
  recorder: GenerationAttemptRecorder;
  started: GenerationAttemptRecord[];
  ended: GenerationAttemptRecord[];
} {
  const started: GenerationAttemptRecord[] = [];
  const ended: GenerationAttemptRecord[] = [];
  return {
    started,
    ended,
    recorder: {
      started: (record): Promise<void> => {
        started.push({ ...record });
        return Promise.resolve();
      },
      ended: (record): Promise<void> => {
        ended.push({ ...record });
        return Promise.resolve();
      },
    },
  };
}

const chatInit = (body: object): RequestInit => ({
  method: "POST",
  body: JSON.stringify(body),
});

describe("OpenRouterGenerationAttempts", () => {
  it("records the header id before any chunk and the streamed cost at the end", async () => {
    const rec = recorder();
    const attempts = new OpenRouterGenerationAttempts({
      recorder: rec.recorder,
      modelId: "deepseek-v4.1-flash",
      context: () => ({
        threadId: "04f27bf2-fb3d-4061-9fce-d8904f9b8466",
        messageId: "not-a-uuid",
      }),
    });
    const fetchImpl = attempts.scope(replay([() => toResponse(FIRST)]));

    const response = await fetchImpl(
      URL_CHAT,
      chatInit({ model: "deepseek/deepseek-v4.1-flash-1017", stream: true }),
    );
    // Headers arrived, body untouched: the attempt is already persisted.
    expect(rec.started).toHaveLength(1);
    expect(rec.started[0]?.generationId).toBe(FIRST_ID);
    expect(rec.started[0]?.endedBy).toBeNull();
    expect(rec.started[0]?.threadId).toBe(
      "04f27bf2-fb3d-4061-9fce-d8904f9b8466",
    );
    expect(rec.started[0]?.messageId).toBeNull();
    expect(attempts.latestGenerationIdSince(0)).toBe(FIRST_ID);

    const text = await response.text();
    expect(text).toContain("data: [DONE]");
    await attempts.flush();
    expect(rec.ended).toHaveLength(1);
    expect(rec.ended[0]).toMatchObject({
      generationId: FIRST_ID,
      providerModel: "deepseek/deepseek-v4.1-flash-1017",
      upstreamProvider: "Relace",
      attempt: 1,
      httpStatus: 200,
      endedBy: "body",
      finishReason: "tool_calls",
      reportedCostUsd: 0.00101168,
    });
    expect(attempts.takeBilledGenerationIds()).toEqual([FIRST_ID]);
    expect(attempts.takeBilledGenerationIds()).toEqual([]);
    // Billed by its step: no longer the request in flight.
    expect(attempts.latestGenerationIdSince(0)).toBeNull();
  });

  it("keeps the id of a request cancelled before its first chunk", async () => {
    const rec = recorder();
    const attempts = new OpenRouterGenerationAttempts({
      recorder: rec.recorder,
      modelId: null,
    });
    const fetchImpl = attempts.scope(
      replay([() => toResponse(FIRST, { holdBody: true })]),
    );
    const stepStart = Date.now();
    const response = await fetchImpl(URL_CHAT, chatInit({ stream: true }));
    const reader = response.body?.getReader();
    const pending = reader?.read();
    await reader?.cancel("user stop");
    void pending?.catch(() => undefined);
    await attempts.flush();

    expect(attempts.latestGenerationIdSince(stepStart)).toBe(FIRST_ID);
    expect(rec.ended[0]).toMatchObject({
      generationId: FIRST_ID,
      endedBy: "cancelled",
      reportedCostUsd: null,
    });
    // Nothing billed by the step: the deferred lookup prices it.
    expect(attempts.takeBilledGenerationIds()).toEqual([]);
    // A later step does not see the earlier step's attempt.
    expect(attempts.latestGenerationIdSince(Date.now() + 1)).toBeNull();
  });

  it("numbers a resend in the same request and bills only the resend", async () => {
    const rec = recorder();
    const attempts = new OpenRouterGenerationAttempts({
      recorder: rec.recorder,
      modelId: null,
    });
    const source = replay([
      () => toResponse(FIRST, { holdBody: true }),
      () => toResponse(SECOND),
    ]);
    const fetchImpl = attempts.scope(source);

    // Guard-style: abort the first attempt, then re-send.
    const abort = new AbortController();
    const first = await fetchImpl(URL_CHAT, {
      ...chatInit({ stream: true }),
      signal: abort.signal,
    });
    abort.abort();
    await first.body?.cancel();
    const second = await fetchImpl(URL_CHAT, chatInit({ stream: true }));
    await second.text();
    await attempts.flush();

    expect(rec.ended.map((r) => [r.attempt, r.generationId, r.endedBy])).toEqual(
      [
        [1, FIRST_ID, "cancelled"],
        [2, SECOND_ID, "body"],
      ],
    );
    expect(attempts.takeBilledGenerationIds()).toEqual([SECOND_ID]);

    // A new SDK request starts its own numbering.
    const next = attempts.scope(replay([() => toResponse(FIRST)]));
    await (await next(URL_CHAT, chatInit({ stream: true }))).text();
    await attempts.flush();
    expect(rec.ended.at(-1)?.attempt).toBe(1);
  });

  it("records HTTP errors and passes non-chat requests straight through", async () => {
    const rec = recorder();
    const attempts = new OpenRouterGenerationAttempts({
      recorder: rec.recorder,
      modelId: null,
    });
    const errorFetch = attempts.scope(
      replay([
        () =>
          Response.json(
            { error: { message: "Provider returned error", code: 502 } },
            { status: 502, headers: { "x-generation-id": "gen-1-ErrOr" } },
          ),
      ]),
    );
    const failed = await errorFetch(URL_CHAT, chatInit({ stream: true }));
    expect(failed.status).toBe(502);
    await attempts.flush();
    expect(rec.ended[0]).toMatchObject({
      generationId: "gen-1-ErrOr",
      endedBy: "http-error",
      httpStatus: 502,
    });

    const passthrough = attempts.scope(replay([() => new Response("{}")]));
    await passthrough("https://openrouter.ai/api/v1/models", { method: "GET" });
    await attempts.flush();
    expect(rec.started).toHaveLength(1);
  });

  it("hands the AI SDK an unchanged stream and the billed id per step", async () => {
    const rec = recorder();
    const attempts = new OpenRouterGenerationAttempts({
      recorder: rec.recorder,
      modelId: null,
    });
    const provider = createOpenRouter({
      apiKey: "fixture",
      fetch: attempts.scope(replay([() => toResponse(FIRST)])),
    });
    const result = streamText({
      model: provider.chat("deepseek/deepseek-v4.1-flash-1017"),
      prompt: "fixture",
    });
    await result.consumeStream();
    const [response, finishReason, usage] = await Promise.all([
      result.response,
      result.finishReason,
      result.usage,
    ]);
    expect(finishReason).toBe("tool-calls");
    expect(usage.inputTokens).toBe(7764);
    expect(response.headers?.["x-generation-id"]).toBe(FIRST_ID);
    await attempts.flush();
    expect(attempts.takeBilledGenerationIds()).toEqual([FIRST_ID]);
    expect(rec.ended[0]?.reportedCostUsd).toBe(0.00101168);
  });
});

