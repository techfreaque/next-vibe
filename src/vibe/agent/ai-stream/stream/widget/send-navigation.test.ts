import { expect, it } from "bun:test";

import { ownsSendNavigation } from "./send-navigation";

it("restores the failed send only while it owns the active composer", () => {
  const original = { activeThreadId: null, currentRootFolderId: "private", currentSubFolderId: null };
  const adopted = { ...original, activeThreadId: "optimistic-thread" };
  expect(ownsSendNavigation(adopted, original, "optimistic-thread")).toBe(true);
  expect(ownsSendNavigation(original, original, null)).toBe(true);
  expect(ownsSendNavigation({ ...adopted, activeThreadId: "later-thread" }, original, "optimistic-thread")).toBe(false);
  expect(ownsSendNavigation({ ...original, currentSubFolderId: "other-folder" }, original, null)).toBe(false);
});
