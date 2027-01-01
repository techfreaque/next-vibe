import { describe, expect, it } from "bun:test";

import { CancellationReason } from "@/subscription/enum";

import {
  ANSWER_REASONS,
  askedReason,
  mainReason,
  REASON_KEYS,
  reasonFromKey,
  reasonsInOrder,
} from "./reasons";

const ids = Array.from({ length: 200 }, () => crypto.randomUUID());

describe("cancel reasons", () => {
  it("shows every reason once, in the same order on every visit, 'something else' last", () => {
    for (const id of ids) {
      const order = reasonsInOrder(id);
      expect(order).toEqual(reasonsInOrder(id));
      expect(order.at(-1)).toBe(CancellationReason.OTHER);
      expect(new Set(order).size).toBe(order.length);
      expect(order.length).toBeLessThanOrEqual(12);
    }
  });

  it("gives no reason the first place more often than others", () => {
    const first = new Set(ids.map((id) => reasonsInOrder(id)[0]));
    expect(first.size).toBe(reasonsInOrder(ids[0] ?? "").length - 1);
  });

  it("finds the reason of a mail link, and nothing for a foreign word", () => {
    for (const reason of ANSWER_REASONS) {
      expect(reasonFromKey(REASON_KEYS[reason])).toBe(reason);
    }
    expect(reasonFromKey("constructor")).toBeUndefined();
    expect(reasonFromKey(undefined)).toBeUndefined();
  });

  it("keeps old reasons readable", () => {
    for (const reason of Object.values(CancellationReason)) {
      expect(ANSWER_REASONS).toContain(askedReason(reason));
    }
  });

  it("names a real reason before 'something else'", () => {
    expect(
      mainReason([CancellationReason.OTHER, CancellationReason.PRIVACY]),
    ).toBe(CancellationReason.PRIVACY);
    expect(mainReason([CancellationReason.OTHER])).toBe(
      CancellationReason.OTHER,
    );
    expect(mainReason([])).toBeUndefined();
  });
});
