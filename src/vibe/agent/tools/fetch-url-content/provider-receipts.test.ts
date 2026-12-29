import { afterEach, beforeEach, expect, it, mock } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { VibeMode } from "next-vibe/env/env-util";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import { agentEnv } from "../../env";
import {
  findFetchProviderReceipt,
  SCRAPINGBEE_API_URL,
  SCRAPPEY_API_URL,
  withFetchProviderReceipts,
} from "./provider-receipts";
import { FetchUrlContentRepository } from "./repository";

const originalMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
const originalKey = agentEnv.SCRAPPEY_API_KEY;
const values = new Map<string, string>();
const set = mock(async (key: string, value: string, expiry: "PXAT", seconds: number, uniqueness: "NX") => {
  if (expiry === "PXAT" && seconds > 0 && uniqueness === "NX" && !values.has(key)) {
    values.set(key, value);
  }
});
const get = mock(async (key: string) => values.get(key) ?? null);
let available = true;
mock.module("next-vibe/realtime/server/request-receipts", () => ({
  requestReceiptRedisConnection: () => (available ? Promise.resolve({ set, get }) : undefined),
}));

const logger = createEndpointLogger(false, "en-US");
const user = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false as const,
  roles: [],
};

beforeEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
  agentEnv.SCRAPPEY_API_KEY = "scrappey-receipt-fixture";
  values.clear();
  set.mockClear();
  available = true;
});

afterEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = originalMode;
  agentEnv.SCRAPPEY_API_KEY = originalKey;
});

it("stores only a request-id mapping with a timestamp and an exact 30-day expiry", async () => {
  const fetchImpl = Object.assign(
    mock(
      async () =>
        new Response(null, {
          status: 403,
          headers: {
            "x-request-id": "primary-fixture-id",
            "cf-ray": "0123456789abcdef-IAD",
          },
        }),
    ),
    { preconnect: globalThis.fetch.preconnect },
  );
  const fetchWithReceipts = withFetchProviderReceipts(fetchImpl, user, logger, false);
  await fetchWithReceipts(`${SCRAPPEY_API_URL}?key=secret`, {
    method: "POST",
    body: JSON.stringify({ url: "https://example.test/do-not-store" }),
  });
  const expected = { ownerType: "user" as const, ownerId: user.id, requestedAt: expect.any(Number) };
  expect(await findFetchProviderReceipt("scrappey", "primary-fixture-id")).toEqual(expected);
  expect(await findFetchProviderReceipt("scrappey", "0123456789abcdef-IAD")).toBeNull();
  const stored = await findFetchProviderReceipt("scrappey", "primary-fixture-id");
  expect(stored?.requestedAt).toBeGreaterThan(0);
  expect(set.mock.calls).toEqual([
    [
      "fetch-provider-receipt:scrappey:primary-fixture-id",
      expect.any(String),
      "PXAT",
      (stored?.requestedAt ?? 0) + 2_592_000_000,
      "NX",
    ],
  ]);
  expect(JSON.stringify([...values])).not.toContain("example.test");
  expect(JSON.stringify([...values])).not.toContain("secret");
});

it("uses the temporary Scrappey session when the response has no request ID header", async () => {
  const session = crypto.randomUUID();
  const url = "https://example.test/article";
  const fetchImpl = Object.assign(
    mock(async () => Response.json({
      session,
      data: "success",
      solution: { currentUrl: url, statusCode: 200, verified: true, response: "Fixture page" },
    })),
    { preconnect: globalThis.fetch.preconnect },
  );
  const service = FetchUrlContentRepository.getFetchUrlService();
  expect(await service.fetchRawHtml(url, withFetchProviderReceipts(fetchImpl, user, logger, false))).toMatchObject({
    ok: true,
    data: { html: "Fixture page" },
  });
  expect(await findFetchProviderReceipt("scrappey", session)).toMatchObject({
    ownerType: "user",
    ownerId: user.id,
  });
});

it("stores a receipt for a Scrappey session that is not a UUID", async () => {
  const session = `fixture-session-${crypto.randomUUID().slice(0, 8)}`;
  const url = "https://example.test/non-uuid-session";
  const fetchImpl = Object.assign(
    mock(async () => Response.json({
      session,
      data: "success",
      solution: { currentUrl: url, statusCode: 200, verified: true, response: "Fixture page" },
    })),
    { preconnect: globalThis.fetch.preconnect },
  );
  const service = FetchUrlContentRepository.getFetchUrlService();
  expect(await service.fetchRawHtml(url, withFetchProviderReceipts(fetchImpl, user, logger, false))).toMatchObject({
    ok: true,
  });
  expect(await findFetchProviderReceipt("scrappey", session)).toMatchObject({
    ownerType: "user",
    ownerId: user.id,
  });
});

it("says which identifiers a Scrappey answer lacked when none can be stored", async () => {
  const warn = mock<EndpointLogger["warn"]>();
  const watched: EndpointLogger = { ...logger, warn };
  const fetchImpl = Object.assign(
    mock(async () => new Response("not json", { status: 502 })),
    { preconnect: globalThis.fetch.preconnect },
  );
  const service = FetchUrlContentRepository.getFetchUrlService();
  await service.fetchRawHtml(
    "https://example.test/article",
    withFetchProviderReceipts(fetchImpl, user, watched, false),
  );
  expect(warn).toHaveBeenCalledWith(
    "Fetch provider returned no request identifier",
    {
      provider: "scrappey",
      upstreamStatus: 502,
      requestIdHeader: "absent",
      scrappeySession: "absent",
      scrappeyBody: {
        bodyRead: "complete",
        bodyChars: 8,
        decode: "skipped",
        envelope: "none",
        bodyStatus: null,
        hasStatusObject: false,
        hasPage: false,
      },
      edgeRayHeader: false,
    },
  );
  expect(set).not.toHaveBeenCalled();
});

it("keeps the edge receipt when a failed Scrappey response has an invalid session", async () => {
  const ray = "0123456789abcdef-FRA";
  const fetchImpl = Object.assign(
    mock(async () =>
      Response.json(
        { data: "error", session: "invalid session", error: "CODE-0004" },
        { status: 500, headers: { "cf-ray": ray } },
      ),
    ),
    { preconnect: globalThis.fetch.preconnect },
  );
  const service = FetchUrlContentRepository.getFetchUrlService();
  await service.fetchRawHtml(
    "https://example.test/article",
    withFetchProviderReceipts(fetchImpl, user, logger, false),
  );
  expect(await findFetchProviderReceipt("scrappey", ray)).toMatchObject({
    ownerType: "user",
    ownerId: user.id,
  });
});

it("says how far the read got for a 200 Scrappey answer without a session (prod Hzv3qRDTYX3_bPWC)", async () => {
  const warn = mock<EndpointLogger["warn"]>();
  const watched: EndpointLogger = { ...logger, warn };
  const fetchImpl = Object.assign(
    mock(async () =>
      Response.json({
        data: "success",
        solution: { currentUrl: "https://example.test/a", statusCode: 200, verified: true, response: "Fixture page" },
      }),
    ),
    { preconnect: globalThis.fetch.preconnect },
  );
  const service = FetchUrlContentRepository.getFetchUrlService();
  await service.fetchRawHtml(
    "https://example.test/a",
    withFetchProviderReceipts(fetchImpl, user, watched, false),
  );
  expect(warn).toHaveBeenCalledWith(
    "Fetch provider returned no request identifier",
    expect.objectContaining({
      upstreamStatus: 200,
      scrappeySession: "absent",
      scrappeyBody: expect.objectContaining({
        bodyRead: "complete",
        decode: "inline",
        envelope: "decoded",
        bodyStatus: "success",
        hasStatusObject: true,
        hasPage: true,
      }),
    }),
  );
});

it("records a secondary provider error against the incognito lead", async () => {
  const fetchImpl = Object.assign(
    mock(
      async () =>
        new Response(null, {
          status: 500,
          headers: { "spb-request-id": "secondary-fixture-id", "x-request-id": "unrelated" },
        }),
    ),
    { preconnect: globalThis.fetch.preconnect },
  );
  const fetchWithReceipts = withFetchProviderReceipts(fetchImpl, user, logger, true);
  await fetchWithReceipts(new URL(SCRAPINGBEE_API_URL), {
    headers: { Authorization: "Bearer fixture-key" },
  });
  expect(await findFetchProviderReceipt("scrapingbee", "secondary-fixture-id")).toEqual({
    ownerType: "lead",
    ownerId: user.leadId,
    requestedAt: expect.any(Number),
  });
  expect(await findFetchProviderReceipt("scrappey", "secondary-fixture-id")).toBeNull();
  expect(await findFetchProviderReceipt("scrapingbee", "unrelated")).toBeNull();
});

it("skips hosted provider dispatch when the shared receipt backend is unconfigured", async () => {
  available = false;
  const fetchImpl = Object.assign(
    mock(async () => new Response(null)),
    {
      preconnect: globalThis.fetch.preconnect,
    },
  );
  const fetchWithReceipts = withFetchProviderReceipts(fetchImpl, user, logger, false);
  expect((await fetchWithReceipts(SCRAPPEY_API_URL, { method: "POST" })).status).toBe(503);
  expect(fetchImpl).not.toHaveBeenCalled();
});
