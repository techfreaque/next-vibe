import { mock, spyOn } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterEach, expect, it } from "vitest";

import { ProductIds } from "../../../products/repository-client";
import {
  CRYPTO_FALLBACK_MIN_USD,
  cryptoAcceptsAmount,
  cryptoAmountUsd,
  cryptoMinimumUsd,
  NOWPAYMENTS_FLOOR_COIN_CODES,
} from "../../checkout/crypto-coins";
import {
  checkCryptoAmount,
  getLowestCryptoMinimumUsd,
  resetCryptoMinimumCache,
} from "./min-amounts";

void mock.module("../../env", () => ({
  paymentEnv: {
    NOWPAYMENTS_API_KEY: "test-key",
    NOWPAYMENTS_API_URL: "https://example.test",
    NOWPAYMENTS_FIAT_ENABLED: "false",
  },
}));

const logger = createEndpointLogger(false, "en-GLOBAL");

// Lowest live NOWPayments minimum 2026-11-27 (LTC, USD, fee paid by buyer).
const LOWEST_LIVE_MIN_USD = 6.29;

afterEach(() => {
  resetCryptoMinimumCache();
});

it("prices crypto checks at the US list price", () => {
  expect(cryptoAmountUsd(ProductIds.SUBSCRIPTION, "month")).toBe(8);
  expect(cryptoAmountUsd(ProductIds.SUBSCRIPTION, "year")).toBe(88);
  expect(cryptoAmountUsd(ProductIds.CREDIT_PACK, "one_time", 3)).toBe(15);
});

it("blocks crypto only below the lowest coin minimum (plus headroom)", () => {
  const floor = cryptoMinimumUsd(LOWEST_LIVE_MIN_USD);
  // Starter monthly ($8) takes crypto.
  expect(cryptoAcceptsAmount(floor, 8)).toBe(true);
  // One $5 pack is below every coin; two packs ($10) pass.
  expect(cryptoAcceptsAmount(floor, 5)).toBe(false);
  expect(cryptoAcceptsAmount(floor, 10)).toBe(true);
  expect(Math.ceil(floor / 5)).toBe(2);
  // Unknown minimums fall back to a fixed floor.
  expect(cryptoMinimumUsd(undefined)).toBe(CRYPTO_FALLBACK_MIN_USD);
  expect(cryptoMinimumUsd(null)).toBe(CRYPTO_FALLBACK_MIN_USD);
});

it("lets Starter monthly through to the NOWPayments page", async () => {
  resetCryptoMinimumCache(LOWEST_LIVE_MIN_USD);
  const starter = await checkCryptoAmount(
    { productId: ProductIds.SUBSCRIPTION, interval: "month", quantity: 1 },
    "en-GLOBAL",
    logger,
  );
  expect(starter.success).toBe(true);

  const twoPacks = await checkCryptoAmount(
    { productId: ProductIds.CREDIT_PACK, interval: "one_time", quantity: 2 },
    "en-GLOBAL",
    logger,
  );
  expect(twoPacks.success).toBe(true);
});

it("refuses an amount below every coin minimum", async () => {
  resetCryptoMinimumCache(LOWEST_LIVE_MIN_USD);
  const onePack = await checkCryptoAmount(
    { productId: ProductIds.CREDIT_PACK, interval: "one_time", quantity: 1 },
    "en-GLOBAL",
    logger,
  );
  expect(onePack.success).toBe(false);
  expect(onePack.message).toContain("below the crypto minimum");

  // Unknown minimums: the fallback floor still refuses one pack.
  resetCryptoMinimumCache(null);
  const unknown = await checkCryptoAmount(
    { productId: ProductIds.CREDIT_PACK, interval: "one_time", quantity: 1 },
    "en-GLOBAL",
    logger,
  );
  expect(unknown.success).toBe(false);
});

it("records each unusable supplier response when there is no coin minimum", async () => {
  const request = spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ selectedCurrencies: ["ltc", "btc", "eth"] }))
    .mockResolvedValueOnce(new Response(null, { status: 429 }))
    .mockResolvedValueOnce(new Response("unavailable", {
      headers: { "x-request-id": "fixture-unreadable-minimum" },
    }))
    .mockResolvedValueOnce(Response.json({ fiat_equivalent: 0 }));
  const warn = mock();
  try {
    expect(await getLowestCryptoMinimumUsd({ ...logger, warn }, { wait: true })).toBeNull();
    expect(warn).toHaveBeenCalledWith("NOWPayments returned no coin minimums", {
      merchantCoinsRead: true,
      merchantFailure: null,
      merchantFailureStage: null,
      probedCoins: 3,
      minimumReadFailures: { "http-429": 1, "invalid-json": 1, "invalid-response": 1 },
      occurrenceEvidence: expect.objectContaining({
        minimumFailedAtHeaders: 1,
        minimumFailedAtBody: 1,
        minimumFailedAtSchema: 1,
        minimumRequestId: "fixture-unreadable-minimum",
      }),
    });
  } finally {
    request.mockRestore();
  }
});

it("keeps the last known minimum while NOWPayments does not answer", async () => {
  resetCryptoMinimumCache(LOWEST_LIVE_MIN_USD, 0);
  const request = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      () => Promise.reject(new DOMException("Fixture deadline", "TimeoutError")),
      { preconnect: fetch.preconnect },
    ),
  );
  const warn = mock();
  const read = (): Promise<number | null> =>
    getLowestCryptoMinimumUsd({ ...logger, warn }, { wait: true });
  try {
    expect(await read()).toBe(LOWEST_LIVE_MIN_USD);
    while (warn.mock.calls.length === 0) {
      await Bun.sleep(1);
    }
    await Bun.sleep(1);
    expect(await read()).toBe(LOWEST_LIVE_MIN_USD);
    // The failed read is not repeated at once.
    expect(request).toHaveBeenCalledTimes(1 + NOWPAYMENTS_FLOOR_COIN_CODES.length);
  } finally {
    request.mockRestore();
  }
});

it("reads coin minimums when the supplier returns an unreadable merchant response", async () => {
  const request = spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response("unavailable"));
  for (const _coin of NOWPAYMENTS_FLOOR_COIN_CODES) {
    request.mockResolvedValueOnce(Response.json({
      fiat_equivalent: LOWEST_LIVE_MIN_USD,
    }));
  }
  try {
    expect(await getLowestCryptoMinimumUsd(logger, { wait: true })).toBe(LOWEST_LIVE_MIN_USD);
    expect(request).toHaveBeenCalledTimes(1 + NOWPAYMENTS_FLOOR_COIN_CODES.length);
  } finally {
    request.mockRestore();
  }
});

it("preserves supplier receipts when all floor reads fail at the gateway", async () => {
  const request = spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response("Gateway error", {
      status: 502,
      headers: { "cf-ray": "fixture-merchant-edge" },
    }));
  for (const _coin of NOWPAYMENTS_FLOOR_COIN_CODES) {
    request.mockResolvedValueOnce(new Response("Gateway error", {
      status: 502,
      headers: { "x-request-id": "fixture-coin-request" },
    }));
  }
  const warn = mock();
  try {
    expect(await getLowestCryptoMinimumUsd({ ...logger, warn }, { wait: true })).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      "NOWPayments returned no coin minimums",
      expect.objectContaining({
        merchantFailure: "http-502",
        minimumReadFailures: { "http-502": NOWPAYMENTS_FLOOR_COIN_CODES.length },
        occurrenceEvidence: expect.objectContaining({
          merchantEdgeRequestId: "fixture-merchant-edge",
          minimumRequestId: "fixture-coin-request",
        }),
      }),
    );
  } finally {
    request.mockRestore();
  }
});
