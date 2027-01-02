import { describe, expect, it } from "bun:test";

import { chatModelOptionsPool } from "../../../ai-stream/models";
import { getModelPrice } from "../../models";
import { priceFigures } from "./price-figures";

describe("figures in the price box", () => {
  const paid = chatModelOptionsPool.filter(
    (option) => option.adminOnly !== true && getModelPrice(option) > 0,
  );

  it("gives every paid chat model real numbers", () => {
    expect(paid.length).toBeGreaterThan(50);
    for (const option of paid) {
      const figures = priceFigures(option, null);
      if (!figures) {
        expect.unreachable(option.id);
      }
      for (const { credits } of [...figures.examples, ...figures.rates]) {
        expect(Number.isFinite(credits) && credits >= 0).toBe(true);
      }
    }
  });

  it("has no token lines where nobody pays by the token", () => {
    const [anyModel] = paid;
    const picture = priceFigures({ ...anyModel, creditCostPerImage: 3 }, null);
    expect(picture?.unit).toBe("picture");
    expect(picture?.rates).toEqual([]);
    const [one, ten] = picture?.examples ?? [];
    expect(ten?.credits).toBeCloseTo(10 * (one?.credits ?? 0));
  });

  it("names the size where the price depends on it", () => {
    const [anyModel] = paid;
    const figures = priceFigures({
      ...anyModel,
      creditCostPerSecond: 3,
      defaultDurationSeconds: 5,
      pricingByResolution: { "1080p": 14, "480p": 2, "720p": 3 },
    }, null);
    expect(figures?.examples.map(({ size }) => size)).toEqual([
      "480p",
      "720p",
      "1080p",
    ]);
    const [small, , large] = figures?.examples ?? [];
    expect((large?.credits ?? 0) / (small?.credits ?? 1)).toBeCloseTo(7, 1);
  });

  it("only promises a saving the rates show", () => {
    for (const option of paid) {
      const figures = priceFigures(option, null);
      const rate = (key: string): number | undefined =>
        figures?.rates.find((entry) => entry.key === key)?.credits;
      const read = rate("reads");
      const again = rate("cached");
      if (figures?.cachedSaving) {
        expect(again).toBeCloseTo((read ?? 0) * (1 - figures.cachedSaving), 5);
      } else {
        expect(again).toBeUndefined();
      }
    }
  });
});
