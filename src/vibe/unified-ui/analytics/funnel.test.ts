import { expect, test } from "bun:test";

import { funnelShares } from "./funnel";

test("a step larger than the one before is no part of it", () => {
  const shares = funnelShares(
    [100, 309, 40, 0].map((value) => ({ value })),
  );
  expect(shares.map(({ ofPrevious }) => ofPrevious)).toEqual([
    null,
    null,
    40 / 309,
    0,
  ]);
  expect(shares.map(({ ofFirst }) => ofFirst)).toEqual([1, null, 0.4, 0]);
  expect(shares[1]?.bar).toBe(1);
});

test("an empty funnel has no shares", () => {
  expect(funnelShares([{ value: 0 }, { value: 0 }])).toEqual([
    { ofFirst: null, ofPrevious: null, bar: 0 },
    { ofFirst: null, ofPrevious: null, bar: 0 },
  ]);
});
