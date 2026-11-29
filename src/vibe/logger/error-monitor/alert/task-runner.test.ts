import { expect, it } from "bun:test";

import { isErrorLogAlertEnabled } from "./task-runner";

it("enables only for the production app outside preview and dev", () => {
  const prodUrl = "https://unbottled.ai";
  expect(isErrorLogAlertEnabled("production", false, false, prodUrl)).toBe(
    true,
  );
  expect(isErrorLogAlertEnabled("development", false, false, prodUrl)).toBe(
    false,
  );
  expect(isErrorLogAlertEnabled("production", true, false, prodUrl)).toBe(
    false,
  );
  expect(isErrorLogAlertEnabled("production", false, true, prodUrl)).toBe(
    false,
  );
  expect(
    isErrorLogAlertEnabled("production", false, false, "http://localhost:3001"),
  ).toBe(false);
});
