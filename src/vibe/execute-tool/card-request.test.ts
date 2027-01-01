import { describe, expect, it } from "bun:test";
import { z } from "zod";

import type { WidgetData } from "../core/utils/json";
import { callThatRuns, cardRequest, describedInput } from "./card-request";

describe("the request a card hands over", () => {
  // Every kind of field: what the call asked for, what its form holds now.
  const edits: [string, WidgetData, WidgetData, WidgetData][] = [
    ["text", "a", "b", "b"],
    ["emptied text", "a", "", ""],
    ["number", 1, 2, 2],
    ["emptied number", 1, Number.NaN, undefined],
    ["yes/no switched off", true, false, false],
    ["another choice", "x", "y", "y"],
    ["emptied choice", "x", undefined, undefined],
    ["value set to null", "x", null, null],
    ["shorter list", ["a", "b"], ["a"], ["a"]],
    ["emptied list", ["a"], [], []],
    ["reordered list", ["a", "b"], ["b", "a"], ["b", "a"]],
    ["list of objects", [{ id: 1, n: "a" }], [{ id: 2, n: "b" }], [{ id: 2, n: "b" }]],
    ["object", { a: 1, b: 2 }, { a: 1, b: 3 }, { a: 1, b: 3 }],
    ["field emptied inside an object", { a: 1, b: 2 }, { a: 1, b: undefined }, { a: 1 }],
    ["date", new Date("2027-01-01"), new Date("2027-01-02"), new Date("2027-01-02")],
  ];
  it.each(edits)("%s", (_name, sent, current, expected) => {
    const initial = { field: sent, other: "kept" };
    const request = cardRequest({
      current: { field: current, other: "kept" },
      initial,
      sent: initial,
      unread: [],
    });
    expect(request).toEqual(
      expected === undefined
        ? { other: "kept" }
        : { field: expected, other: "kept" },
    );
  });

  it("leaves out what a form holds for a field nobody touched", () => {
    const untouched = { note: "", pinned: false, tags: [], range: { to: "" } };
    expect(
      cardRequest({
        current: { ...untouched, query: "a" },
        initial: { ...untouched, query: "a" },
        sent: { query: "a" },
        unread: [],
      }),
    ).toEqual({ query: "a" });
  });

  it("keeps a yes/no that was switched off against its default", () => {
    expect(
      cardRequest({
        current: { recursive: false },
        initial: { recursive: true },
        sent: {},
        unread: [],
      }),
    ).toEqual({ recursive: false });
  });

  it("hands over an unread value as it came until somebody replaces it", () => {
    const card = {
      initial: { title: "a" },
      sent: { title: "a", tags: { wrong: 1 } },
      unread: ["tags"],
    };
    expect(cardRequest({ ...card, current: { title: "b" } })).toEqual({
      title: "b",
      tags: { wrong: 1 },
    });
    expect(
      cardRequest({ ...card, current: { title: "a", tags: ["x"] } }),
    ).toEqual({ title: "a", tags: ["x"] });
  });
});

describe("the call that runs", () => {
  const schema = z.object({
    query: z.string(),
    limit: z.number().default(20),
    pinned: z.boolean().default(false),
    range: z
      .object({ unit: z.string().default("day"), from: z.string().optional() })
      .optional(),
  });

  it("names the values its tool fills in", () => {
    expect(callThatRuns(schema, { query: "a" })).toEqual({
      values: { query: "a", limit: 20 },
      filled: ["limit"],
    });
    expect(
      callThatRuns(schema, { query: "a", limit: 3, range: { from: "b" } }),
    ).toEqual({
      values: { query: "a", limit: 3, range: { from: "b", unit: "day" } },
      filled: ["range"],
    });
  });

  it("fills in nothing for a field its caller may not see", () => {
    expect(
      callThatRuns(schema, { query: "a" }, new Set(["query"])).values,
    ).toEqual({ query: "a" });
  });

  it("is read by the description another instance gave", () => {
    const described = describedInput({
      type: "object",
      properties: {
        query: { type: "string" },
        limit: { type: "integer", default: 5 },
      },
      required: ["query"],
      additionalProperties: false,
    });
    expect(described && callThatRuns(described, { query: "a" })).toEqual({
      values: { query: "a", limit: 5 },
      filled: ["limit"],
    });
    expect(describedInput(undefined)).toBeUndefined();
    expect(describedInput({ type: "no such type" })).toBeUndefined();
  });
});
