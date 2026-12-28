import { describe, expect, it } from "bun:test";

import { ApiProvider } from "../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../ai-stream/models";
import { fitPiece, type PieceBudget, pieceCredits } from "./piece";

const model = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.KIMI_K3 &&
    option.apiProvider === ApiProvider.OPENROUTER,
);
if (!model) {
  expect.unreachable("Kimi K3 is in the catalog");
}

const budget = (over: Partial<PieceBudget> = {}): PieceBudget => ({
  model,
  modelCost: 1,
  credits: 100,
  fixedTokens: 8_000,
  ...over,
});

describe("a piece of a memory run", () => {
  it("takes the oldest items as long as the whole request fits", () => {
    const items = Array.from({ length: 200 }, () => 2_000);
    const count = fitPiece(budget(), items);
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(items.length);
    expect(pieceCredits(budget(), count * 2_000)).toBeLessThanOrEqual(100);
    expect(pieceCredits(budget(), (count + 1) * 2_000)).toBeGreaterThan(100);
  });

  it("never jumps over an item that does not fit", () => {
    expect(fitPiece(budget(), [2_000, 900_000, 10])).toBe(1);
  });

  it("reads no more at once than it is told to, but always one item", () => {
    expect(fitPiece(budget(), [2_000, 2_000, 2_000], 4_000)).toBe(2);
    expect(fitPiece(budget(), [9_000, 10], 4_000)).toBe(1);
  });

  it("starts nothing when even the answer cannot be paid", () => {
    expect(fitPiece(budget({ credits: 1 }), [10])).toBe(0);
  });

  it("stays inside the context window when the model is free", () => {
    const free = budget({ modelCost: 0, credits: 0 });
    const half = Math.floor(model.contextWindow / 2);
    expect(fitPiece(free, [half, half])).toBe(1);
  });
});
