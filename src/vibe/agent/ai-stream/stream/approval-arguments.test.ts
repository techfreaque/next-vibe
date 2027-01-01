import { expect, it } from "bun:test";

import type { WidgetData } from "../../../core/utils/json";
import definitions from "./definition";

const parse = (updatedArgs: Record<string, WidgetData>) =>
  definitions.POST.requestSchema.safeParse({
    ...definitions.POST.examples.requests.default,
    toolConfirmations: [
      { messageId: crypto.randomUUID(), confirmed: true, updatedArgs },
    ],
  });

it("keeps the type of every argument the user approves", () => {
  const request = {
    path: "/documents/plan.md",
    pinned: true,
    recursive: false,
    limit: 3,
    note: null,
    size: "12",
    paths: ["/a", "/b"],
    none: [],
    range: { from: "2027-01-01", unit: { days: 2 } },
  };
  const parsed = parse({ request });
  expect(
    parsed.success && parsed.data.toolConfirmations?.[0]?.updatedArgs,
  ).toEqual({ request });
});

it("reads the single values a page from before the whole request sends", () => {
  const values = { path: "/documents/plan.md", limit: 3, note: null };
  const parsed = parse(values);
  expect(
    parsed.success && parsed.data.toolConfirmations?.[0]?.updatedArgs,
  ).toEqual(values);
});

it("refuses a mix of both forms and a list outside the request", () => {
  expect(parse({ request: {}, path: "/documents/plan.md" }).success).toBe(
    false,
  );
  expect(parse({ paths: ["/a"] }).success).toBe(false);
});
