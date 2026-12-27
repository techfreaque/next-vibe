import { beforeEach, expect, it, mock } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import * as locationModule from "next-vibe/ui/lib/location";

import { createChatNavigationStore } from "./use-chat-navigation-store";

const initialUrl = "https://example.com/en-US/threads/incognito/new";
let currentUrl = initialUrl;
const push = mock((url: string): void => {
  currentUrl = url;
});
const replace = mock((url: string): void => {
  currentUrl = url;
});
const location = { ...locationModule };
void mock.module("next-vibe/ui/lib/location", () => ({
  ...location,
  getCurrentUrl: (): string => currentUrl,
  silentPushState: push,
  silentReplaceState: replace,
}));

beforeEach(() => {
  currentUrl = initialUrl;
  push.mockClear();
  replace.mockClear();
});

it("keeps repeated first-send rollbacks out of browser history", () => {
  const store = createChatNavigationStore({
    activeThreadId: "new",
    currentRootFolderId: DefaultFolderId.INCOGNITO,
    currentSubFolderId: null,
    leafMessageId: null,
    isEmbedded: false,
  });
  const { setNavigation, setLeafMessageId } = store.getState();

  for (let attempt = 0; attempt < 120; attempt += 1) {
    setNavigation({ activeThreadId: crypto.randomUUID() });
    setLeafMessageId(null);
    setNavigation({ activeThreadId: "new" });
  }

  expect(store.getState().activeThreadId).toBe("new");
  expect(store.getState().leafMessageId).toBeNull();
  expect(push).not.toHaveBeenCalled();
  expect(replace).not.toHaveBeenCalled();
  expect(currentUrl).toBe(initialUrl);
});

it("preserves the linked branch in history when leaving and restoring a chat", () => {
  currentUrl = `${initialUrl}?source=fixture#composer`;
  const store = createChatNavigationStore();
  const { initNavigation, setLeafMessageId, setNavigation } = store.getState();
  const leaf = crypto.randomUUID();
  const first = crypto.randomUUID();

  initNavigation(first, DefaultFolderId.INCOGNITO, null, null);
  setLeafMessageId(leaf);
  setLeafMessageId(leaf);
  expect(push).toHaveBeenCalledTimes(1);
  expect(new URL(currentUrl).searchParams.get("message")).toBe(leaf);
  setNavigation({ activeThreadId: crypto.randomUUID() });
  expect(replace).not.toHaveBeenCalled();
  expect(new URL(currentUrl).searchParams.get("message")).toBe(leaf);
  expect(store.getState().leafMessageId).toBeNull();
  initNavigation(first, DefaultFolderId.INCOGNITO, null, leaf);
  expect(store.getState().activeThreadId).toBe(first);
  expect(store.getState().leafMessageId).toBe(leaf);
  expect(push).toHaveBeenCalledTimes(1);
});
