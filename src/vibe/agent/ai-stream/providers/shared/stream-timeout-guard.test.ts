import { describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AbortReason,
  isStreamAbort,
  type StreamAbortError,
} from "../../repository/core/constants";
import { createOpenUncensored } from "../openuncensored";
import { GARBLED_REPLACE_HEADER } from "../openrouter/garbled-guard";
import {
  createStreamTimeoutFetch,
  isMeaningfulSseEvent,
} from "./stream-timeout-guard";
import { withBufferedToolCalls } from "./tool-call-delta-buffer";

const logger = createEndpointLogger(false, defaultLocale);
const encoder = new TextEncoder();

function sseEvent(payload: Record<string, string | number | boolean | null | object>): string {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

function textChunk(content: string): string {
  return sseEvent({
    id: "gen-1",
    choices: [{ index: 0, delta: { content }, finish_reason: null }],
  });
}

function finishChunk(): string {
  return `${sseEvent({
    id: "gen-1",
    choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
    usage: { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 },
  })}data: [DONE]\n\n`;
}

function sseResponse(events: readonly string[]): Response {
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

function asFetch(
  fn: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
): typeof globalThis.fetch {
  return Object.assign(fn, { preconnect: fetch.preconnect });
}

async function readAllText(response: Response): Promise<string> {
  if (!response.body) {
    return "";
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let out = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      break;
    }
    out += decoder.decode(value, { stream: true });
  }
  return out + decoder.decode();
}

describe("isMeaningfulSseEvent", () => {
  it("ignores keepalive comments and empty role-only frames", () => {
    expect(isMeaningfulSseEvent(": OPENROUTER PROCESSING\n\n")).toBe(false);
    expect(isMeaningfulSseEvent(": ping\n\n")).toBe(false);
    expect(
      isMeaningfulSseEvent(
        sseEvent({
          id: "gen-1",
          choices: [{ index: 0, delta: { role: "assistant", content: "" } }],
        }),
      ),
    ).toBe(false);
    expect(
      isMeaningfulSseEvent(sseEvent({ id: "gen-1", choices: [] })),
    ).toBe(false);
  });

  it("recognizes content, reasoning, tool_calls, usage, finish, error, and [DONE]", () => {
    expect(isMeaningfulSseEvent(textChunk("hi"))).toBe(true);
    expect(
      isMeaningfulSseEvent(
        sseEvent({
          choices: [{ delta: { reasoning_content: "thinking" } }],
        }),
      ),
    ).toBe(true);
    expect(
      isMeaningfulSseEvent(
        sseEvent({
          choices: [
            { delta: { tool_calls: [{ index: 0, function: { name: "x" } }] } },
          ],
        }),
      ),
    ).toBe(true);
    expect(
      isMeaningfulSseEvent(
        sseEvent({ choices: [], usage: { prompt_tokens: 1 } }),
      ),
    ).toBe(true);
    expect(
      isMeaningfulSseEvent(sseEvent({ error: { message: "overloaded" } })),
    ).toBe(true);
    expect(isMeaningfulSseEvent("data: [DONE]\n\n")).toBe(true);
  });
});

describe("createStreamTimeoutFetch", () => {
  it("retries once when attempt 1 hangs before headers and succeeds on attempt 2", async () => {
    let attempts = 0;
    const rawFetch = asFetch(async (_input, init) => {
      attempts += 1;
      if (attempts === 1) {
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(init.signal?.reason),
          );
        });
      }
      return sseResponse([textChunk("recovered"), finishChunk()]);
    });

    const onTimeout = mock((_err: StreamAbortError) => undefined);
    const guardedFetch = createStreamTimeoutFetch(rawFetch, {
      provider: "openuncensored",
      model: "glm-5.3-uncensored",
      timeouts: { firstTokenMs: 35, stallMs: 60, retryFirstToken: true },
      logger,
      onTimeout,
    });

    const response = await guardedFetch("https://api.example/v1/chat", {
      method: "POST",
      body: JSON.stringify({ stream: true }),
    });
    const text = await readAllText(response);

    expect(attempts).toBe(2);
    expect(text).toContain("recovered");
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it("retries once when attempt 1 sends only keepalive comments and empty role frames", async () => {
    let attempts = 0;
    const rawFetch = asFetch(async (_input, init) => {
      attempts += 1;
      if (attempts === 1) {
        let timer: ReturnType<typeof setInterval> | null = null;
        return new Response(
          new ReadableStream<Uint8Array>({
            start(controller): void {
              controller.enqueue(
                encoder.encode(
                  sseEvent({
                    id: "gen-1",
                    choices: [{ index: 0, delta: { role: "assistant", content: "" } }],
                  }),
                ),
              );
              timer = setInterval(() => {
                controller.enqueue(encoder.encode(": OPENROUTER PROCESSING\n\n"));
              }, 10);
              init?.signal?.addEventListener("abort", () => {
                if (timer) {
                  clearInterval(timer);
                }
                controller.error(init.signal?.reason);
              });
            },
            cancel(): void {
              if (timer) {
                clearInterval(timer);
              }
            },
          }),
          { status: 200, headers: { "content-type": "text/event-stream" } },
        );
      }
      return sseResponse([textChunk("second-host-ok"), finishChunk()]);
    });

    const onTimeout = mock((_err: StreamAbortError) => undefined);
    const guardedFetch = createStreamTimeoutFetch(rawFetch, {
      provider: "openrouter",
      model: "x-ai/grok-4.7",
      timeouts: { firstTokenMs: 45, stallMs: 60, retryFirstToken: true },
      logger,
      onTimeout,
    });

    const response = await guardedFetch("https://api.example/v1/chat", {
      method: "POST",
      body: JSON.stringify({ stream: true }),
    });
    const text = await readAllText(response);

    expect(attempts).toBe(2);
    expect(text).toContain("second-host-ok");
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it("emits PROVIDER_FIRST_TOKEN_TIMEOUT after both attempts time out", async () => {
    let attempts = 0;
    const rawFetch = asFetch(async (_input, init) => {
      attempts += 1;
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () =>
          reject(init.signal?.reason),
        );
      });
    });

    const timedOut: StreamAbortError[] = [];
    const guardedFetch = createStreamTimeoutFetch(rawFetch, {
      provider: "openuncensored",
      model: "glm-5.3-uncensored",
      timeouts: { firstTokenMs: 30, stallMs: 60, retryFirstToken: true },
      logger,
      onTimeout: (err) => {
        timedOut.push(err);
      },
    });

    let caught: Error | null = null;
    try {
      await guardedFetch("https://api.example/v1/chat", {
        method: "POST",
        body: JSON.stringify({ stream: true }),
      });
    } catch (err) {
      caught = err instanceof Error ? err : null;
    }

    expect(attempts).toBe(2);
    expect(caught).not.toBeNull();
    expect(caught && isStreamAbort(caught)).toBe(true);
    expect(timedOut).toHaveLength(1);
    expect(timedOut[0]?.reason).toBe(AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT);
    expect(timedOut[0]?.detail?.retryAttempted).toBe(true);
  });

  it("emits PROVIDER_STALL_TIMEOUT when stream stalls mid-response without retrying", async () => {
    let attempts = 0;
    const rawFetch = asFetch(async (_input, init) => {
      attempts += 1;
      return new Response(
        new ReadableStream<Uint8Array>({
          start(controller): void {
            controller.enqueue(encoder.encode(textChunk("partial answer ")));
            init?.signal?.addEventListener("abort", () => {
              controller.error(init.signal?.reason);
            });
          },
        }),
        { status: 200, headers: { "content-type": "text/event-stream" } },
      );
    });

    const timedOut: StreamAbortError[] = [];
    const guardedFetch = createStreamTimeoutFetch(rawFetch, {
      provider: "nano-gpt",
      model: "glm-5.3-uncensored",
      timeouts: { firstTokenMs: 80, stallMs: 40, retryFirstToken: true },
      logger,
      onTimeout: (err) => {
        timedOut.push(err);
      },
    });

    const response = await guardedFetch("https://api.example/v1/chat", {
      method: "POST",
      body: JSON.stringify({ stream: true }),
    });

    let caught: Error | null = null;
    const seen: string[] = [];
    try {
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      while (reader) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }
        seen.push(decoder.decode(value));
      }
    } catch (err) {
      caught = err instanceof Error ? err : null;
    }

    expect(attempts).toBe(1);
    expect(seen.join("")).toContain("partial answer ");
    expect(caught && isStreamAbort(caught)).toBe(true);
    expect(timedOut).toHaveLength(1);
    expect(timedOut[0]?.reason).toBe(AbortReason.PROVIDER_STALL_TIMEOUT);
    expect(timedOut[0]?.detail?.kind).toBe("stall");
  });

  it("resets stall timer on steady chunks including buffered tool-call deltas", async () => {
    const rawFetch = asFetch(async () => {
      let count = 0;
      let timer: ReturnType<typeof setInterval> | null = null;
      return new Response(
        new ReadableStream<Uint8Array>({
          start(controller): void {
            timer = setInterval(() => {
              count += 1;
              if (count === 1) {
                controller.enqueue(
                  encoder.encode(
                    sseEvent({
                      id: "gen-1",
                      choices: [
                        {
                          index: 0,
                          delta: {
                            tool_calls: [
                              {
                                index: 0,
                                id: "call_1",
                                type: "function",
                                function: { name: "write", arguments: '{"a":' },
                              },
                            ],
                          },
                        },
                      ],
                    }),
                  ),
                );
              } else if (count < 5) {
                controller.enqueue(
                  encoder.encode(
                    sseEvent({
                      id: "gen-1",
                      choices: [
                        {
                          index: 0,
                          delta: {
                            tool_calls: [
                              { index: 0, function: { arguments: " " } },
                            ],
                          },
                        },
                      ],
                    }),
                  ),
                );
              } else {
                controller.enqueue(
                  encoder.encode(
                    sseEvent({
                      id: "gen-1",
                      choices: [
                        {
                          index: 0,
                          delta: {
                            tool_calls: [
                              { index: 0, function: { arguments: "1}" } },
                            ],
                          },
                          finish_reason: "tool_calls",
                        },
                      ],
                    }),
                  ),
                );
                controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                if (timer) {
                  clearInterval(timer);
                }
                controller.close();
              }
            }, 15);
          },
          cancel(): void {
            if (timer) {
              clearInterval(timer);
            }
          },
        }),
        { status: 200, headers: { "content-type": "text/event-stream" } },
      );
    });

    const onTimeout = mock((_err: StreamAbortError) => undefined);
    const guardedFetch = createStreamTimeoutFetch(rawFetch, {
      provider: "openuncensored",
      model: "glm-5.3-uncensored",
      timeouts: { firstTokenMs: 60, stallMs: 45, retryFirstToken: true },
      logger,
      onTimeout,
    });

    const rawResponse = await guardedFetch("https://api.example/v1/chat", {
      method: "POST",
      body: JSON.stringify({ stream: true }),
    });
    // Downstream tool-call buffer holds all deltas until finish_reason,
    // while the raw SSE timeout guard sees each delta every 15ms (< 45ms stallMs).
    const buffered = withBufferedToolCalls(rawResponse, {
      provider: "OpenUncensored",
      logger,
    });
    const text = await readAllText(buffered);

    expect(text).toContain('"name":"write"');
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it("never retries when the caller aborts the request", async () => {
    let attempts = 0;
    const rawFetch = asFetch(async (_input, init) => {
      attempts += 1;
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () =>
          reject(init.signal?.reason),
        );
      });
    });

    const callerController = new AbortController();
    const guardedFetch = createStreamTimeoutFetch(rawFetch, {
      provider: "openrouter",
      timeouts: { firstTokenMs: 100, stallMs: 100, retryFirstToken: true },
      logger,
    });

    setTimeout(() => callerController.abort(new Error("user_stop")), 15);

    let caught: Error | null = null;
    try {
      await guardedFetch("https://api.example/v1/chat", {
        method: "POST",
        signal: callerController.signal,
        body: JSON.stringify({ stream: true }),
      });
    } catch (err) {
      caught = err instanceof Error ? err : null;
    }

    expect(attempts).toBe(1);
    expect(caught?.message).toBe("user_stop");
  });

  it("passes non-POST GET requests through without stream timeout handling", async () => {
    let sawSignal = false;
    const rawFetch = asFetch(async (_input, init) => {
      sawSignal = init?.signal !== undefined;
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });

    const guardedFetch = createStreamTimeoutFetch(rawFetch, {
      provider: "openuncensored",
      timeouts: { firstTokenMs: 10, stallMs: 10, retryFirstToken: true },
      logger,
    });

    const res = await guardedFetch("https://api.openuncensored.com/v1/models");
    expect(res.ok).toBe(true);
    expect(sawSignal).toBe(false);
  });

  it("never retries when retryFirstToken is off (hidden reasoning, media)", async () => {
    let attempts = 0;
    const rawFetch = asFetch(async (_input, init) => {
      attempts += 1;
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () =>
          reject(init.signal?.reason),
        );
      });
    });

    const timedOut: StreamAbortError[] = [];
    const guardedFetch = createStreamTimeoutFetch(rawFetch, {
      provider: "openrouter",
      model: "x-ai/grok",
      timeouts: { firstTokenMs: 30, stallMs: 60, retryFirstToken: false },
      logger,
      onTimeout: (err) => {
        timedOut.push(err);
      },
    });

    let caught: Error | null = null;
    try {
      await guardedFetch("https://api.example/v1/chat", {
        method: "POST",
        body: JSON.stringify({ stream: true }),
      });
    } catch (err) {
      caught = err instanceof Error ? err : null;
    }

    expect(attempts).toBe(1);
    expect(caught && isStreamAbort(caught)).toBe(true);
    expect(timedOut).toHaveLength(1);
    expect(timedOut[0]?.reason).toBe(AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT);
    expect(timedOut[0]?.detail?.retryAttempted).toBe(false);
  });

  it("does not time a non-streaming completion", async () => {
    let attempts = 0;
    const rawFetch = asFetch(async () => {
      attempts += 1;
      await new Promise((resolve) => {
        setTimeout(resolve, 60);
      });
      return new Response(JSON.stringify({ choices: [] }), { status: 200 });
    });

    const onTimeout = mock((_err: StreamAbortError) => undefined);
    const guardedFetch = createStreamTimeoutFetch(rawFetch, {
      provider: "openuncensored",
      timeouts: { firstTokenMs: 10, stallMs: 10, retryFirstToken: true },
      logger,
      onTimeout,
    });

    const res = await guardedFetch("https://api.example/v1/chat", {
      method: "POST",
      body: JSON.stringify({ stream: false }),
    });
    expect(res.ok).toBe(true);
    expect(attempts).toBe(1);
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it("retries OpenUncensored once on mid-stream ReadTimeout busy error", async () => {
    let attempts = 0;
    let sawReplaceHeaderUpstream = false;
    const rawFetch = asFetch(async (_input, init) => {
      const headers = new Headers(init?.headers);
      if (headers.has(GARBLED_REPLACE_HEADER)) {
        sawReplaceHeaderUpstream = true;
      }
      attempts += 1;
      if (attempts === 1) {
        return sseResponse([
          sseEvent({ error: { message: "stream stalled (ReadTimeout)" } }),
        ]);
      }
      return sseResponse([textChunk("openuncensored-retry-ok"), finishChunk()]);
    });

    const provider = createOpenUncensored(logger, rawFetch);
    const model = provider.chat("glm-5.3-uncensored");
    const stream = await model.doStream({
      prompt: [{ role: "user", content: [{ type: "text", text: "hi" }] }],
      headers: { [GARBLED_REPLACE_HEADER]: "1" },
    });

    const reader = stream.stream.getReader();
    const deltas: string[] = [];
    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }
      if (value.type === "text-delta") {
        deltas.push(value.delta);
      }
    }

    expect(attempts).toBe(2);
    expect(sawReplaceHeaderUpstream).toBe(false);
    expect(deltas.join("")).toBe("openuncensored-retry-ok");
  });
});
