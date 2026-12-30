import { afterEach, expect, it, jest, spyOn } from "bun:test";
import { db } from "next-vibe/database";
import { recordCheckoutTimeoutEvidence } from "next-vibe/database/checkout-evidence";
import { createEndpointLogger } from "next-vibe/logger/server";

import { BotFamily } from "../analytics/enum";
import {
  flushCrawlerVisits,
  recordVerifiedCrawlerVisit,
  resetCrawlerVisitBuffer,
} from "./crawler-visits";

afterEach(resetCrawlerVisitBuffer);

it("replays both unsent counters on the flush timer without another visit", async () => {
  jest.useFakeTimers();
  const logger = createEndpointLogger(false, "en-US");
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const failure = new Error("timeout exceeded when trying to connect");
  recordCheckoutTimeoutEvidence(failure, { poolTotal: 8 });
  const refuse = (): never => {
    // oxlint-disable-next-line restricted-syntax -- a failing driver
    throw failure;
  };
  const insert = spyOn(db, "insert").mockImplementation(refuse);
  const prune = spyOn(db, "delete").mockImplementation(refuse);
  try {
    recordVerifiedCrawlerVisit(
      BotFamily.GOOGLE,
      logger,
      new Date("2026-12-24T00:00:10Z"),
      "/sk-SK/models/a",
    );
    await flushCrawlerVisits(logger);
    expect(insert).toHaveBeenCalledTimes(2);

    jest.advanceTimersByTime(5_000);
    await Promise.resolve();
    await Promise.resolve();
    expect(insert).toHaveBeenCalledTimes(4);
    expect(insert.mock.calls[2]).toEqual(insert.mock.calls[0]);
    expect(insert.mock.calls[3]).toEqual(insert.mock.calls[1]);
  } finally {
    resetCrawlerVisitBuffer();
    jest.useRealTimers();
    insert.mockRestore();
    prune.mockRestore();
    warn.mockRestore();
  }
});

it.each([true, false])(
  "keeps counts only when no connection came free (%s)",
  async (checkoutTimedOut) => {
    const logger = createEndpointLogger(false, "en-US");
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const failure = new Error("timeout exceeded when trying to connect");
    if (checkoutTimedOut) {
      recordCheckoutTimeoutEvidence(failure, { poolTotal: 8 });
    }
    const refuse = (): never => {
      // oxlint-disable-next-line restricted-syntax -- a failing driver
      throw failure;
    };
    const insert = spyOn(db, "insert").mockImplementation(refuse);
    const prune = spyOn(db, "delete").mockImplementation(refuse);
    const at = new Date("2026-12-24T00:00:10Z");
    try {
      recordVerifiedCrawlerVisit(BotFamily.GOOGLE, logger, at, "/sk-SK/models/a");
      await flushCrawlerVisits(logger);
      const attempts = insert.mock.calls.length;
      expect(attempts).toBeGreaterThan(0);
      await flushCrawlerVisits(logger);
      expect(insert.mock.calls.length > attempts).toBe(checkoutTimedOut);
      expect(warn).toHaveBeenCalledWith(
        "Failed to flush verified crawler page visits",
        expect.objectContaining({ kept: checkoutTimedOut }),
      );
    } finally {
      insert.mockRestore();
      prune.mockRestore();
      warn.mockRestore();
    }
  },
);
