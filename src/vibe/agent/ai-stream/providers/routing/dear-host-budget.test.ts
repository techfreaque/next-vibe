import { afterAll, afterEach, expect, it, spyOn } from "bun:test";

import { ProviderCostsRepository } from "../../provider-costs/repository";
import { dearHostLossLeft, forgetDearHostLoss } from "./dear-host-budget";

const lossUsd = spyOn(ProviderCostsRepository, "shownPriceLossUsd");

afterEach(() => {
  forgetDearHostLoss();
  lossUsd.mockReset();
});
afterAll(() => {
  lossUsd.mockRestore();
});

const noon = Date.UTC(2027, 0, 2, 12);

it("is off at 0 and reads nothing", async () => {
  expect(await dearHostLossLeft(0, noon)).toBe(false);
  expect(lossUsd).not.toHaveBeenCalled();
});

it("leaves room until the day's loss reaches the limit, one read for all requests", async () => {
  lossUsd.mockResolvedValue(4.99);
  const answers = await Promise.all(
    Array.from({ length: 20 }, () => dearHostLossLeft(5, noon)),
  );
  expect(new Set(answers)).toEqual(new Set([true]));
  expect(lossUsd).toHaveBeenCalledTimes(1);

  lossUsd.mockResolvedValue(5);
  expect(await dearHostLossLeft(5, noon + 14_000)).toBe(true);
  expect(await dearHostLossLeft(5, noon + 15_000)).toBe(false);
});

it("starts again at midnight UTC", async () => {
  lossUsd.mockResolvedValue(5);
  const midnight = Date.UTC(2027, 0, 3);
  expect(await dearHostLossLeft(5, midnight - 1)).toBe(false);
  lossUsd.mockResolvedValue(0);
  expect(await dearHostLossLeft(5, midnight)).toBe(true);
});

it("asks no dear host when the sum cannot be read", async () => {
  lossUsd.mockRejectedValue(new Error("no database"));
  expect(await dearHostLossLeft(5, noon)).toBe(false);
});
