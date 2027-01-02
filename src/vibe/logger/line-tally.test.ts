import { beforeEach, expect, it } from "bun:test";

import { readLineHeader } from "./line-names";
import { countLineLoss, lineReport, resetLineTallyForTest } from "./line-tally";

beforeEach(resetLineTallyForTest);

it("carries losses once, and again when the request was not answered", () => {
  countLineLoss("write-lost", "resume");
  countLineLoss("write-lost", "resume");
  countLineLoss("connect-late", "first");

  const lost = lineReport("read");
  const beside = lineReport("write");
  expect(readLineHeader(beside.header)?.losses).toEqual([]);
  lost.settle(false);

  const answered = lineReport("read");
  expect(readLineHeader(answered.header)?.losses).toEqual([
    { key: "write-lost.resume", count: 2 },
    { key: "connect-late.first", count: 1 },
  ]);
  // Lost while the report was on its way: belongs to the next one.
  countLineLoss("write-lost", "resume");
  answered.settle(true);
  answered.settle(true);

  expect(readLineHeader(lineReport("read").header)?.losses).toEqual([
    { key: "write-lost.resume", count: 1 },
  ]);
});

it("accepts only known names and two digits", () => {
  for (const bad of [null, "", "read", "delete.first", "read.x", "a".repeat(2_000)]) {
    expect(readLineHeader(bad)).toBeNull();
  }
  expect(
    readLineHeader(
      "write.steady;read-lost.first=100,x.y=3,read-lost.steady=-1,write-lost.first=7",
    ),
  ).toEqual({
    send: "write",
    moment: "steady",
    losses: [{ key: "write-lost.first", count: 7 }],
  });
});
