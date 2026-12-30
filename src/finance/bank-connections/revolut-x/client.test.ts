import { describe, expect, it } from "bun:test";
import { generateKeyPairSync, verify } from "node:crypto";

import { createRevolutXClient } from "./client";
import examples from "./transaction-examples.json";

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const signingKey = privateKey.export({ type: "pkcs8", format: "der" }).toString("base64");
const apiKey = "a".repeat(64);
const start = 1_700_000_000_000;
const end = start + 86_400_000;
const list = examples.TransactionsPaginatedResponseExample;
const send = examples.TransactionDetailsExternalSendExample;
const buy = examples.TransactionDetailsExample;

describe("Revolut X read-only transactions", () => {
  it("signs each encoded GET and deduplicates settled transactions across pages", async () => {
    const requests: URL[] = [];
    const client = createRevolutXClient(apiKey, signingKey, async (url, init) => {
      requests.push(url);
      const headers = new Headers(init.headers);
      expect(headers.get("X-Revx-API-Key")).toBe(apiKey);
      expect(init.method).toBe("GET");
      expect(init.redirect).toBe("error");
      expect(url.pathname).toBe("/api/1.0/transactions");
      const signature = Buffer.from(headers.get("X-Revx-Signature") ?? "", "base64");
      const payload = headers.get("X-Revx-Timestamp") + "GET" + url.pathname + url.search.slice(1);
      expect(verify(null, Buffer.from(payload), publicKey, signature)).toBe(true);
      return Response.json(requests.length === 1 ? list : {
        data: list.data,
        metadata: { timestamp: list.metadata.timestamp },
      });
    });
    const result = await client?.readTransactions(start, end);
    expect(result?.success && result.data.map(({ type }) => type)).toEqual(["buy", "reward"]);
    expect(requests).toHaveLength(2);
    expect(requests[0]?.searchParams.get("statuses")).toBe("completed");
    expect(requests[1]?.search).toContain("%3D%3D");
  });

  it("preserves detail legs, fees and chain evidence at provider precision", async () => {
    const client = createRevolutXClient(apiKey, signingKey, async (url) =>
      Response.json(url.pathname.endsWith(send.id) ? send : buy),
    );
    expect(await client?.readTransaction(send.id)).toMatchObject({ success: true, data: send });
    const trade = await client?.readTransaction(buy.id);
    expect(trade?.success && trade.data.source).toMatchObject(buy.source);
    expect(await client?.readTransaction("../balances")).toEqual({
      success: false,
      reason: "invalidResponse",
    });
  });

  it("ends the list at an empty cursor", async () => {
    const client = createRevolutXClient(apiKey, signingKey, async () =>
      Response.json({
        ...list,
        metadata: { ...list.metadata, next_cursor: "" },
      }),
    );
    const result = await client?.readTransactions(start, end);
    expect(result?.success && result.data).toHaveLength(2);
  });

  it("waits as long as the provider asks and then goes on", async () => {
    let calls = 0;
    const client = createRevolutXClient(apiKey, signingKey, async () => {
      calls++;
      return calls === 1
        ? new Response(null, { status: 429, headers: { "Retry-After": "20" } })
        : Response.json(send);
    });
    const started = Date.now();
    expect((await client?.readTransaction(send.id))?.success).toBe(true);
    expect(calls).toBe(2);
    expect(Date.now() - started).toBeGreaterThanOrEqual(15);
  });

  it("accepts the external account name the live API uses", async () => {
    const live = {
      ...send,
      destination: { ...send.destination, account: { type: "external_crypto" } },
    };
    const client = createRevolutXClient(apiKey, signingKey, async () =>
      Response.json(live),
    );
    expect(await client?.readTransaction(send.id)).toMatchObject({
      success: true,
      data: live,
    });
  });

  it("keeps all coin decimals and rejects a response for a different transaction", async () => {
    const precise = {
      ...send,
      destination: { ...send.destination, amount: "0.123456789012345678" },
    };
    const client = createRevolutXClient(apiKey, signingKey, async () =>
      Response.json(precise),
    );
    expect(await client?.readTransaction(send.id)).toMatchObject({ success: true, data: precise });
    expect(await client?.readTransaction(buy.id)).toEqual({ success: false, reason: "invalidResponse" });
  });

  it("rejects oversized windows and never returns a partial list after a cursor loop", async () => {
    let calls = 0;
    const client = createRevolutXClient(apiKey, signingKey, async () => {
      calls++;
      return Response.json(list);
    });
    expect(await client?.readTransactions(start, start + 31 * 86_400_000)).toEqual({
      success: false,
      reason: "windowTooLarge",
    });
    expect(calls).toBe(0);
    expect(await client?.readTransactions(start, end)).toEqual({
      success: false,
      reason: "invalidResponse",
      evidence: { check: "cursor-repeat", page: 1 },
    });
  });

  it("reads a UTC daily close without forwarding account credentials", async () => {
    const client = createRevolutXClient(apiKey, signingKey, async (url, init) => {
      expect(url.pathname).toBe("/api/1.0/public/candles/BTC-EUR");
      expect(url.searchParams.get("interval")).toBe("1440");
      expect(init.headers).toBeUndefined();
      return Response.json({
        data: [{ start: Date.parse("2023-11-14"), close: "35290.560" }],
      });
    });
    expect(await client?.readDailyEurClose("BTC", "2023-11-14")).toEqual({
      success: true,
      data: "35290.560",
    });
    expect(await client?.readDailyEurClose("BTC", "2023-11-15")).toEqual({
      success: false,
      reason: "unavailable",
    });
  });

  it("reports credential and rate failures without returning provider bodies", async () => {
    const denied = createRevolutXClient(apiKey, signingKey, async () =>
      new Response("sensitive provider body", { status: 403 }),
    );
    const limited = createRevolutXClient(apiKey, signingKey, async () =>
      new Response("sensitive provider body", { status: 429 }),
    );
    expect(await denied?.readTransactions(start, end)).toEqual({ success: false, reason: "consent" });
    expect(await limited?.readTransactions(start, end)).toEqual({ success: false, reason: "rateLimit" });
    expect(createRevolutXClient(apiKey, "invalid")).toBeNull();
  });
});
