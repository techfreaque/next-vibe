import { afterAll, describe, expect, it, mock, spyOn } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq, inArray } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db, rawPool } from "next-vibe/database";
import { replayKeptWrites } from "next-vibe/database/kept-writes";
import { Environment } from "next-vibe/env/env-util";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../models/models";
import { providerGenerationAttempts } from "./db";
import {
  lookupNanoGptReceipt,
  type NanoGptRequestEnd,
  nextNanoGptLookup,
  observeNanoGptBodyEnd,
  recordNanoGptRequest,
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
  return Object.assign(
    mock(async () => response),
    { preconnect: fetch.preconnect },
  );
}

describe("NanoGPT receipt lookup", () => {
  it("uses the provider's recorded USD charge and accounting time", async () => {
    expect(
      await lookupNanoGptReceipt(requestId, {
        apiKey: "test-key",
        fetchImpl: fakeFetch(Response.json(receipt)),
      }),
    ).toEqual({
      kind: "receipt",
      usd: 0.235344,
      accountedAt: new Date(createdAt),
    });
  });

  it.each([403, 404])("leaves a %i unpriced and honors Retry-After within the receipt window", async (status) => {
    const now = new Date();
    const result = await lookupNanoGptReceipt(requestId, {
      apiKey: "test-key",
      fetchImpl: fakeFetch(
        new Response(null, {
          status,
          headers: {
            "Retry-After": "7200",
            "X-Request-Id": "fixture-lookup-receipt",
            "CF-Ray": "fixture-edge",
            Date: "Wed, 16 Dec 2026 22:55:27 GMT",
          },
        }),
      ),
    });
    expect(result.kind).toBe("retry");
    if (result.kind !== "retry") {
      return;
    }
    expect(result.lookupReceipt?.lookupStartedAt).toMatch(
      /^\d{4}-\d{2}-\d{2}T/,
    );
    expect(result.lookupReceipt).toMatchObject({
      elapsedMs: expect.any(Number),
      retryAfterAt: new Date(result.retryAt).toISOString(),
      status,
      requestId: "fixture-lookup-receipt",
      edgeRequestId: "fixture-edge",
      providerResponseDate: "2026-12-16T22:55:27.000Z",
    });
    expect(
      nextNanoGptLookup(now, now, result.retryAt, 1, () => 0)?.getTime(),
    ).toBe(result.retryAt);
    const old = new Date(now.getTime() - 23 * 60 * 60_000);
    expect(nextNanoGptLookup(old, now, result.retryAt, 1, () => 0)).toBeNull();
  });

  it("keeps the HTTP lookup receipt when discarding the error body fails", async () => {
    const body = new ReadableStream({
      cancel: (): Promise<void> =>
        Promise.reject(new Error("Fixture transport reset")),
    });
    const result = await lookupNanoGptReceipt(requestId, {
      apiKey: "test-key",
      fetchImpl: fakeFetch(
        new Response(body, {
          status: 404,
          headers: { "X-Request-Id": "fixture-interrupted-lookup" },
        }),
      ),
    });
    expect(result).toMatchObject({
      kind: "retry",
      reason: "HTTP 404",
      lookupReceipt: { status: 404, requestId: "fixture-interrupted-lookup" },
    });
  });

  it("distinguishes a receipt transport failure before headers from an unreadable receipt", async () => {
    const reset = Object.assign(new Error("fixture private diagnostic"), {
      code: "ECONNRESET",
    });
    const rejected = await lookupNanoGptReceipt(requestId, {
      apiKey: "test-key",
      fetchImpl: Object.assign(
        mock(() => Promise.reject(reset)),
        {
          preconnect: fetch.preconnect,
        },
      ),
    });
    expect(rejected).toMatchObject({
      kind: "retry",
      reason: "receipt-transport-error",
      lookupReceipt: {
        elapsedMs: expect.any(Number),
        failureStage: "response-headers",
        nativeErrorCode: "ECONNRESET",
      },
    });
    expect(JSON.stringify(rejected)).not.toContain(
      "fixture private diagnostic",
    );
    const unreadable = await lookupNanoGptReceipt(requestId, {
      apiKey: "test-key",
      fetchImpl: fakeFetch(
        new Response("fixture invalid JSON", {
          headers: { "X-Request-Id": "fixture-unreadable-receipt" },
        }),
      ),
    });
    expect(unreadable).toMatchObject({
      kind: "retry",
      reason: "receipt-transport-error",
      lookupReceipt: {
        status: 200,
        requestId: "fixture-unreadable-receipt",
        failureStage: "receipt-body",
        errorName: "SyntaxError",
      },
    });
    expect(JSON.stringify(unreadable)).not.toContain("fixture invalid JSON");
  });

  it.each([
    { ...receipt, request_id: "another-receipt" },
    { ...receipt, currency: "XNO" },
  ])("rejects a receipt outside the requested USD charge", async (reported) => {
    expect(
      await lookupNanoGptReceipt(requestId, {
        apiKey: "test-key",
        fetchImpl: fakeFetch(Response.json(reported)),
      }),
    ).toMatchObject({ kind: "failed" });
  });
});

function chunked(
  parts: string[],
  failAfter?: Error,
): ReadableStream<Uint8Array> {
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
      chunked([
        'data: {"choices":[{"delta":{"content":"Hi"}}]}\n\n',
        "data: more",
      ]),
      undefined,
      (end) => ends.push(end),
    );
    const reader = body.getReader();
    await reader.read();
    await reader.cancel("stop");
    expect(ends).toEqual([{ endedBy: "cancelled", finishReason: null }]);
  });

  it("reports a body closed after its finish event as finished, not cancelled", async () => {
    const ends: NanoGptRequestEnd[] = [];
    const body = observeNanoGptBodyEnd(
      chunked([
        'data: {"choices":[{"delta":{"content":"Hi"},"finish_reason":null}]}\n\n',
        'data: {"choices":[{"delta":{},"finish_reason":"tool_calls"}]}\n\n',
        "data: [DONE]\n\n",
      ]),
      undefined,
      (end) => ends.push(end),
    );
    const reader = body.getReader();
    await reader.read();
    await reader.read();
    // The AI SDK stops reading after the finish event (prod 12-19).
    await reader.cancel();
    expect(ends).toEqual([{ endedBy: "body", finishReason: "tool_calls" }]);
  });

  it("preserves the finish of a non-streaming response", async () => {
    const ends: NanoGptRequestEnd[] = [];
    const body = observeNanoGptBodyEnd(
      chunked(['{"choices":[\n', '{"finish_reason":"stop"}\n', "]}"]),
      undefined,
      (end) => ends.push(end),
    );
    await new Response(body).text();
    expect(ends).toEqual([{ endedBy: "body", finishReason: "stop" }]);
  });

  it("preserves a terminal duration-limit error when the consumer cancels after the frame", async () => {
    const ends: NanoGptRequestEnd[] = [];
    const body = observeNanoGptBodyEnd(
      chunked([
        'data: {"choices":[{"delta":{"content":"Partial answer"}}]}\n\n',
        'data: {"error":{"message":"The request exceeded the maximum supported duration. Please retry."}}\n\n',
      ]),
      undefined,
      (end) => ends.push(end),
    );
    const reader = body.getReader();
    await reader.read();
    await reader.read();
    await reader.cancel();
    expect(ends).toEqual([{ endedBy: "cancelled", finishReason: "error" }]);
  });

  it("recognizes the vendor refund on a split error frame even when the retry cancels the body", async () => {
    const ends: NanoGptRequestEnd[] = [];
    const frames = [
      'data: {"error":\r',
      '\ndata: {"code":"malformed_',
      'tool_call"},"usage":{"cost":0.007}}\r\n\r\n',
    ];
    const body = observeNanoGptBodyEnd(chunked(frames), undefined, (end) =>
      ends.push(end),
    );
    const reader = body.getReader();
    const decoder = new TextDecoder();
    for (const frame of frames) {
      expect(decoder.decode((await reader.read()).value)).toBe(frame);
    }
    await reader.cancel();
    expect(ends).toEqual([
      { endedBy: "cancelled", finishReason: "error", fullyRefunded: true },
    ]);
  });

  it("reports the charge a billed error frame carries, and none for a finished stream", async () => {
    const pricing = {
      x_nanogpt_pricing: {
        costUsd: 0.00714665,
        currency: "USD",
        requestId: "req_fixture",
      },
    };
    const billedError: NanoGptRequestEnd[] = [];
    await new Response(
      observeNanoGptBodyEnd(
        chunked([
          'data: {"choices":[{"delta":{"content":"Partial"}}]}\n\n',
          `data: ${JSON.stringify({ error: { message: "Upstream busy" }, ...pricing })}\n\n`,
        ]),
        undefined,
        (end) => billedError.push(end),
      ),
    ).text();
    expect(billedError).toEqual([
      { endedBy: "body", finishReason: "error", reportedCostUsd: 0.00714665 },
    ]);

    const unbilledError: NanoGptRequestEnd[] = [];
    await new Response(
      observeNanoGptBodyEnd(
        chunked(['data: {"error":{"message":"Upstream busy"}}\n\n']),
        undefined,
        (end) => unbilledError.push(end),
      ),
    ).text();
    expect(unbilledError).toEqual([{ endedBy: "body", finishReason: "error" }]);

    const finished: NanoGptRequestEnd[] = [];
    await new Response(
      observeNanoGptBodyEnd(
        chunked([
          `data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }], ...pricing })}\n\n`,
          "data: [DONE]\n\n",
        ]),
        undefined,
        (end) => finished.push(end),
      ),
    ).text();
    expect(finished).toEqual([{ endedBy: "body", finishReason: "stop" }]);
  });

  it("keeps a content-filter finish and model text mentioning the code outside the refund rule", async () => {
    const ends: NanoGptRequestEnd[] = [];
    const frame = {
      choices: [
        {
          delta: { content: '{"error":{"code":"malformed_tool_call"}}' },
          finish_reason: "content_filter",
        },
      ],
    };
    const body = observeNanoGptBodyEnd(
      chunked([`data: ${JSON.stringify(frame)}\n\n`]),
      undefined,
      (end) => ends.push(end),
    );
    await new Response(body).text();
    expect(ends).toEqual([{ endedBy: "body", finishReason: "content_filter" }]);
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
    const attempt = {
      id: rowId,
      apiProvider: ApiProvider.NANO_GPT,
      generationId,
      providerModel: "z-ai/glm-fixture",
      httpStatus: 200,
      startedAt,
      nextLookupAt: new Date(Date.now() + 60 * 60_000),
    };
    await db.insert(providerGenerationAttempts).values(attempt);
    const logger = createEndpointLogger(false, defaultLocale);
    const endedAt = new Date(Date.now() - 30_000);
    await recordNanoGptRequestEnd(
      attempt,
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
      attempt,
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

  it("settles an error frame's reported charge without replacing a receipt", async () => {
    const billedRowId = crypto.randomUUID();
    const billedReceipt = `req_billed-${billedRowId}`;
    const receiptRowId = crypto.randomUUID();
    const receiptId = `req_receipt-${receiptRowId}`;
    const startedAt = new Date();
    await db.insert(providerGenerationAttempts).values([
      {
        id: billedRowId,
        apiProvider: ApiProvider.NANO_GPT,
        generationId: billedReceipt,
        startedAt,
        nextLookupAt: new Date(Date.now() + 60 * 60_000),
      },
      {
        id: receiptRowId,
        apiProvider: ApiProvider.NANO_GPT,
        generationId: receiptId,
        startedAt,
        providerCostUsd: 0.004,
        costSource: "generation-lookup",
        lookupState: "settled",
        ledgered: false,
      },
    ]);
    try {
      const logger = createEndpointLogger(false, defaultLocale);
      for (const { id, generationId } of [
        { id: billedRowId, generationId: billedReceipt },
        { id: receiptRowId, generationId: receiptId },
      ]) {
        await recordNanoGptRequestEnd(
          { id, apiProvider: ApiProvider.NANO_GPT, generationId, startedAt },
          { endedBy: "body", finishReason: "error", reportedCostUsd: 0.007 },
          startedAt,
          logger,
        );
      }
      const rows = await db
        .select()
        .from(providerGenerationAttempts)
        .where(
          inArray(providerGenerationAttempts.id, [billedRowId, receiptRowId]),
        );
      expect(rows.find((row) => row.id === billedRowId)).toMatchObject({
        reportedCostUsd: 0.007,
        providerCostUsd: 0.007,
        costSource: "stream-usage",
        lookupState: "pending",
      });
      expect(rows.find((row) => row.id === receiptRowId)).toMatchObject({
        providerCostUsd: 0.004,
        costSource: "generation-lookup",
      });
    } finally {
      await db
        .delete(providerGenerationAttempts)
        .where(
          inArray(providerGenerationAttempts.id, [billedRowId, receiptRowId]),
        );
    }
  });

  it("replaces a settled gross charge with the vendor's zero net cost", async () => {
    const refundRowId = crypto.randomUUID();
    const refundReceipt = `req_refund-${refundRowId}`;
    const endedAt = new Date();
    await db.insert(providerGenerationAttempts).values({
      id: refundRowId,
      apiProvider: ApiProvider.NANO_GPT,
      generationId: refundReceipt,
      startedAt: endedAt,
      providerCostUsd: 0.007,
      costSource: "generation-lookup",
      lookupState: "settled",
      ledgered: false,
    });
    try {
      await recordNanoGptRequestEnd(
        {
          id: refundRowId,
          apiProvider: ApiProvider.NANO_GPT,
          generationId: refundReceipt,
          startedAt: endedAt,
        },
        { endedBy: "cancelled", finishReason: "error", fullyRefunded: true },
        endedAt,
        createEndpointLogger(false, defaultLocale),
      );
      const [row] = await db
        .select()
        .from(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, refundRowId));
      expect(row).toMatchObject({
        endedBy: "cancelled",
        finishReason: "error",
        providerCostUsd: 0,
        costSource: "provider-refund",
        lookupState: "settled",
        ledgered: false,
      });
    } finally {
      await db
        .delete(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, refundRowId));
    }
  });

  it("replays kept terminal records without losing a concurrent receipt or refund", async () => {
    const directory = mkdtempSync(join(tmpdir(), "nano-gpt-kept-"));
    const previousDirectory = process.env["VIBE_ERROR_SPOOL_DIR"];
    process.env["VIBE_ERROR_SPOOL_DIR"] = directory;
    const timestamp = new Date();
    const fixture = (kind: string) => ({
      id: crypto.randomUUID(),
      apiProvider: ApiProvider.NANO_GPT,
      generationId: `req_${kind}-${crypto.randomUUID()}`,
      startedAt: timestamp,
      nextLookupAt: timestamp,
    });
    const missing = fixture("missing");
    const receipt = fixture("receipt");
    const refund = fixture("refund");
    const attempts = [missing, receipt, refund];
    const ids = attempts.map(({ id }) => id);
    const error = mock();
    const logger = { ...createEndpointLogger(false, defaultLocale), error };
    const query = spyOn(rawPool, "query");
    try {
      for (const attempt of attempts) {
        query.mockRejectedValueOnce(
          new Error("timeout exceeded when trying to connect"),
        );
        await recordNanoGptRequestEnd(
          attempt,
          { endedBy: "body", finishReason: "error", reportedCostUsd: 0.007 },
          timestamp,
          logger,
        );
      }
      query.mockRestore();
      expect(error).toHaveBeenCalledWith(
        "[ProviderCosts] Failed to record a NanoGPT request end",
        expect.objectContaining({
          occurrenceEvidence: expect.objectContaining({
            driverFailure: "timeout exceeded when trying to connect",
            kept: true,
          }),
        }),
      );

      await db.insert(providerGenerationAttempts).values([
        {
          ...receipt,
          providerCostUsd: 0.004,
          costSource: "generation-lookup",
          lookupState: "settled",
          lookupAttempts: 1,
          ledgered: true,
          endedAt: timestamp,
          settledAt: timestamp,
        },
        {
          ...refund,
          providerCostUsd: 0,
          costSource: "provider-refund",
          lookupState: "settled",
          ledgered: false,
          endedBy: "cancelled",
          finishReason: "error",
        },
      ]);
      await replayKeptWrites(logger);

      const rows = await db
        .select()
        .from(providerGenerationAttempts)
        .where(inArray(providerGenerationAttempts.id, ids));
      expect(rows.find(({ id }) => id === missing.id)).toMatchObject({
        endedBy: "body",
        finishReason: "error",
        providerCostUsd: 0.007,
        costSource: "stream-usage",
      });
      expect(rows.find(({ id }) => id === receipt.id)).toMatchObject({
        endedBy: "body",
        finishReason: "error",
        providerCostUsd: 0.004,
        costSource: "generation-lookup",
        lookupState: "settled",
        lookupAttempts: 1,
        ledgered: true,
        endedAt: timestamp,
        settledAt: timestamp,
      });
      expect(rows.find(({ id }) => id === refund.id)).toMatchObject({
        endedBy: "cancelled",
        finishReason: "error",
        providerCostUsd: 0,
        costSource: "provider-refund",
        ledgered: false,
      });
    } finally {
      query.mockRestore();
      await db
        .delete(providerGenerationAttempts)
        .where(inArray(providerGenerationAttempts.id, ids));
      if (previousDirectory === undefined) {
        delete process.env["VIBE_ERROR_SPOOL_DIR"];
      } else {
        process.env["VIBE_ERROR_SPOOL_DIR"] = previousDirectory;
      }
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("keeps a zero net cost record when the refund has no receipt header", async () => {
    const providerModel = `fixture/${crypto.randomUUID()}`;
    const startedAt = new Date();
    const logger = createEndpointLogger(false, defaultLocale);
    const environment = coreEnv.NODE_ENV;
    try {
      coreEnv.NODE_ENV = Environment.PRODUCTION;
      const recordEnd = recordNanoGptRequest(
        undefined,
        undefined,
        providerModel,
        200,
        startedAt,
        logger,
      );
      coreEnv.NODE_ENV = environment;
      expect(recordEnd).toBeDefined();
      await recordEnd?.({
        endedBy: "body",
        finishReason: "error",
        fullyRefunded: true,
      });
      const rows = await db
        .select()
        .from(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.providerModel, providerModel));
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
        generationId: null,
        providerCostUsd: 0,
        costSource: "provider-refund",
        lookupState: "settled",
        ledgered: false,
      });
    } finally {
      coreEnv.NODE_ENV = environment;
      await db
        .delete(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.providerModel, providerModel));
    }
  });
});

it("keeps checking a missing NanoGPT receipt while the provider can still serve it", () => {
  const started = new Date("2026-12-17T00:00:00Z");
  const fourthLookup = new Date("2026-12-17T11:00:00Z");
  const fifth = nextNanoGptLookup(started, fourthLookup, NaN, 4, () => 0);
  expect(fifth?.toISOString()).toBe("2026-12-17T17:00:00.000Z");
  if (fifth) {
    const sixth = nextNanoGptLookup(started, fifth, NaN, 5, () => 0);
    expect(sixth?.toISOString()).toBe("2026-12-17T23:00:00.000Z");
    if (sixth) {
      const last = nextNanoGptLookup(started, sixth, NaN, 6, () => 0);
      expect(last?.toISOString()).toBe("2026-12-17T23:30:00.000Z");
      if (last) {
        expect(nextNanoGptLookup(started, last, NaN, 7, () => 0)).toBeNull();
      }
    }
  }
  const recoveredLookup = new Date("2026-12-17T21:15:00Z");
  expect(
    nextNanoGptLookup(started, recoveredLookup, NaN, 5, () => 0)?.toISOString(),
  ).toBe("2026-12-17T23:30:00.000Z");
  const retryAfter = Date.parse("2026-12-17T23:42:00Z");
  expect(
    nextNanoGptLookup(
      started,
      recoveredLookup,
      retryAfter,
      5,
      () => 0,
    )?.getTime(),
  ).toBe(retryAfter);
  expect(
    nextNanoGptLookup(
      started,
      fourthLookup,
      Date.parse("2026-12-18T00:00:00Z"),
      4,
      () => 0,
    ),
  ).toBeNull();
});
