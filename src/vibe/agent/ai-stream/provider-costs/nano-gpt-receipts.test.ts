import { afterAll, describe, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../models/models";
import { providerGenerationAttempts } from "./db";
import {
  lookupNanoGptReceipt,
  type NanoGptRequestEnd,
  nextNanoGptLookup,
  observeNanoGptBodyEnd,
  recordNanoGptRequestEnd,
} from "./nano-gpt-receipts";

const requestId = "nano-receipt-fixture";
const createdAt = "2026-12-12T10:00:00Z";
const receipt = {
  object: "request_billing",
  request_id: requestId,
  created_at: createdAt,
  cost: "0.235344",
  currency: "USD",
  cost_scope: "primary_charge",
};

function fakeFetch(response: Response): typeof globalThis.fetch {
  return Object.assign(mock(async () => response), { preconnect: fetch.preconnect });
}

describe("NanoGPT receipt lookup", () => {
  it("uses the provider's recorded USD charge and accounting time", async () => {
    expect(await lookupNanoGptReceipt(requestId, {
      apiKey: "test-key",
      fetchImpl: fakeFetch(Response.json(receipt)),
    })).toEqual({ kind: "receipt", usd: 0.235344, accountedAt: new Date(createdAt) });
  });

  it("leaves a 404 unpriced and honors Retry-After within the receipt window", async () => {
    const now = new Date();
    const result = await lookupNanoGptReceipt(requestId, {
      apiKey: "test-key",
      fetchImpl: fakeFetch(new Response(null, {
        status: 404,
        headers: { "Retry-After": "7200" },
      })),
    });
    expect(result.kind).toBe("retry");
    if (result.kind !== "retry") {
      return;
    }
    expect(nextNanoGptLookup(now, now, result.retryAt, 1, () => 0)?.getTime()).toBe(result.retryAt);
    const old = new Date(now.getTime() - 23 * 60 * 60_000);
    expect(nextNanoGptLookup(old, now, result.retryAt, 1, () => 0)).toBeNull();
  });

  it.each([
    { ...receipt, request_id: "another-receipt" },
    { ...receipt, currency: "XNO" },
  ])("rejects a receipt outside the requested USD charge", async (reported) => {
    expect(await lookupNanoGptReceipt(requestId, {
      apiKey: "test-key",
      fetchImpl: fakeFetch(Response.json(reported)),
    })).toMatchObject({ kind: "failed" });
  });
});

function chunked(parts: string[], failAfter?: Error): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let index = 0;
  return new ReadableStream<Uint8Array>({
    pull: (controller): void => {
      const part = parts[index];
      index += 1;
      if (part !== undefined) {
        controller.enqueue(encoder.encode(part));
      } else if (failAfter) {
        controller.error(failAfter);
      } else {
        controller.close();
      }
    },
  });
}

describe("NanoGPT request end", () => {
  it("reports a body read to its end with the last finish_reason, split across chunks", async () => {
    const ends: NanoGptRequestEnd[] = [];
    const body = observeNanoGptBodyEnd(
      chunked([
        'data: {"choices":[{"delta":{"content":"Hi"},"finish_reason":null}]}\n\n',
        'data: {"choices":[{"delta":{},"finish_',
        'reason":"stop"}]}\n\ndata: [DONE]\n\n',
      ]),
      undefined,
      (end) => ends.push(end),
    );
    const text = await new Response(body).text();
    expect(text).toContain('"finish_reason":"stop"');
    expect(ends).toEqual([{ endedBy: "body", finishReason: "stop" }]);
  });

  it("reports a cancelled body once, without a finish", async () => {
    const ends: NanoGptRequestEnd[] = [];
    const body = observeNanoGptBodyEnd(
      chunked(['data: {"choices":[{"delta":{"content":"Hi"}}]}\n\n', "data: more"]),
      undefined,
      (end) => ends.push(end),
    );
    const reader = body.getReader();
    await reader.read();
    await reader.cancel("stop");
    expect(ends).toEqual([{ endedBy: "cancelled", finishReason: null }]);
  });

  it("reports a failed read as body-error, or as a cancel when the request was aborted", async () => {
    const failed: NanoGptRequestEnd[] = [];
    const broken = observeNanoGptBodyEnd(
      chunked(["data: {}\n\n"], new Error("socket reset")),
      undefined,
      (end) => failed.push(end),
    );
    await expect(new Response(broken).text()).rejects.toThrow("socket reset");
    expect(failed).toEqual([{ endedBy: "body-error", finishReason: null }]);

    const aborted: NanoGptRequestEnd[] = [];
    const controller = new AbortController();
    controller.abort();
    const stopped = observeNanoGptBodyEnd(
      chunked([], new Error("aborted")),
      controller.signal,
      (end) => aborted.push(end),
    );
    await expect(new Response(stopped).text()).rejects.toThrow("aborted");
    expect(aborted).toEqual([{ endedBy: "cancelled", finishReason: null }]);
  });

  const rowId = crypto.randomUUID();
  const generationId = `req_end-${Date.now()}`;
  afterAll(async () => {
    await db
      .delete(providerGenerationAttempts)
      .where(eq(providerGenerationAttempts.id, rowId));
  });

  it("stores the end on the receipt row and keeps an accounting time already set", async () => {
    const startedAt = new Date(Date.now() - 60_000);
    await db.insert(providerGenerationAttempts).values({
      id: rowId,
      apiProvider: ApiProvider.NANO_GPT,
      generationId,
      providerModel: "z-ai/glm-fixture",
      httpStatus: 200,
      startedAt,
      nextLookupAt: new Date(Date.now() + 60 * 60_000),
    });
    const logger = createEndpointLogger(false, defaultLocale);
    const endedAt = new Date(Date.now() - 30_000);
    await recordNanoGptRequestEnd(
      generationId,
      { endedBy: "cancelled", finishReason: null },
      endedAt,
      logger,
    );
    const [first] = await db
      .select()
      .from(providerGenerationAttempts)
      .where(eq(providerGenerationAttempts.id, rowId));
    expect(first?.endedBy).toBe("cancelled");
    expect(first?.finishReason).toBeNull();
    expect(first?.endedAt?.getTime()).toBe(endedAt.getTime());

    await recordNanoGptRequestEnd(
      generationId,
      { endedBy: "body", finishReason: "stop" },
      new Date(),
      logger,
    );
    const [second] = await db
      .select()
      .from(providerGenerationAttempts)
      .where(eq(providerGenerationAttempts.id, rowId));
    expect(second?.endedBy).toBe("body");
    expect(second?.finishReason).toBe("stop");
    expect(second?.endedAt?.getTime()).toBe(endedAt.getTime());
  });
});
