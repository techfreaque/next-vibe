import { expect, it } from "bun:test";

import { TurnSpend } from "./turn-spend";

it("counts parallel helpers live and keeps what ended ones settled", () => {
  const turn = new TurnSpend(100, true);
  let parent = 10;
  let first = 0;
  const parentSeat = turn.join(() => parent);
  const firstSeat = turn.join(() => first);
  const secondSeat = turn.join(() => 25);

  first = 40;
  // Every run sees the whole turn: itself plus the others.
  expect(parent + parentSeat.others()).toBe(75);
  expect(first + firstSeat.others()).toBe(75);
  expect(25 + secondSeat.others()).toBe(75);

  firstSeat.leave(42);
  first = 0;
  parent = 12;
  turn.add(5);
  expect(parent + parentSeat.others()).toBe(84);
});

it("starts over for a queued message", () => {
  const turn = new TurnSpend(100, true);
  const parentSeat = turn.join(() => 0);
  turn.join(() => 30);
  parentSeat.restart();
  expect(parentSeat.others()).toBe(0);
});
