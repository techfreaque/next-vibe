import { expect, it } from "vitest";

import { reminderDueRange } from "./window";

it("covers accounts between one and two days old, whatever the minute of the run", () => {
  const { from, to } = reminderDueRange(new Date("2026-11-16T13:41:07Z"));
  expect(from.toISOString()).toBe("2026-11-14T13:41:07.000Z");
  expect(to.toISOString()).toBe("2026-11-15T13:41:07.000Z");
});
