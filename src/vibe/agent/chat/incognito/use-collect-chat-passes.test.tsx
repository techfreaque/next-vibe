// oxlint-disable-next-line typescript/triple-slash-reference -- include the shared ambient jsdom declarations
/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

/** A chat started on an open page gets its pass without being opened again. */

import { afterEach, beforeAll, expect, it, jest, mock } from "bun:test";
import { JSDOM } from "jsdom";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { JSX } from "react";

const collect = mock((leadId: string | undefined) => Promise.resolve(leadId));

void mock.module("./storage", () => ({ collectChatPasses: collect }));
void mock.module("../threads/files/signed-urls/definition", () => ({
  default: { POST: {} },
}));
void mock.module("next-vibe/core/i18n/core/client", () => ({
  useTranslation: () => ({ locale: defaultLocale }),
}));
void mock.module("next-vibe/unified-ui/hooks/store", () => ({ apiClient: {} }));

const logger = createEndpointLogger(false, defaultLocale);
const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/en-US/threads/incognito/new",
  pretendToBeVisual: true,
});

beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
});
afterEach(() => {
  jest.useRealTimers();
});

/** Let `ms` pass, and what it started finish. */
async function pass(ms: number): Promise<void> {
  jest.advanceTimersByTime(ms);
  for (let turn = 0; turn < 50; turn++) {
    await Promise.resolve();
  }
}

it("collects again after the page got the address of a new chat", async () => {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { silentReplaceState } = await import("next-vibe/ui/lib/location");
  const { useCollectChatPasses } = await import("./use-collect-chat-passes");
  // Loaded before the clock stands still.
  await import("./storage");
  await import("../threads/files/signed-urls/definition");
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  function Page(): JSX.Element {
    useCollectChatPasses(user, logger);
    return <></>;
  }
  jest.useFakeTimers();
  const root = createRoot(dom.window.document.createElement("div"));
  await act(async () => {
    root.render(<Page />);
  });
  await pass(10_000);
  expect(collect).toHaveBeenCalledTimes(1);

  silentReplaceState(`/en-US/threads/incognito/${crypto.randomUUID()}`);
  await pass(9_000);
  // Another address in between: one run, after the page has settled.
  silentReplaceState(`/en-US/threads/incognito/${crypto.randomUUID()}`);
  await pass(9_000);
  expect(collect).toHaveBeenCalledTimes(1);
  await pass(1_000);
  expect(collect).toHaveBeenCalledTimes(2);

  // The person leaves before the run and comes back to the same page.
  const show = (state: "hidden" | "visible"): void => {
    Object.defineProperty(dom.window.document, "visibilityState", {
      configurable: true,
      value: state,
    });
    dom.window.document.dispatchEvent(
      new dom.window.Event("visibilitychange"),
    );
  };
  silentReplaceState(`/en-US/threads/incognito/${crypto.randomUUID()}`);
  show("hidden");
  await pass(20_000);
  expect(collect).toHaveBeenCalledTimes(2);
  show("visible");
  await pass(10_000);
  expect(collect).toHaveBeenCalledTimes(3);

  await act(async () => {
    root.unmount();
  });
  silentReplaceState("/en-US/threads/incognito/new");
  show("visible");
  await pass(20_000);
  expect(collect).toHaveBeenCalledTimes(3);
});
