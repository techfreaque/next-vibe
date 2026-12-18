// oxlint-disable-next-line typescript/triple-slash-reference -- include the shared ambient jsdom declarations
/// <reference path="../../../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";

const readVote = mock((threadId: string): string => threadId);

void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
  useWidgetContext: () => ({}),
  useWidgetNavigation: () => ({ push: () => undefined }),
}));
void mock.module("../../../../models/uncensored-consent/hooks", () => ({
  refreshPublicFolderConsent: () => undefined,
}));
void mock.module("next-vibe/unified-ui/hooks/use-endpoint", () => ({
  useEndpoint: (
    _endpoint: { GET: { method: string } },
    options: {
      read: {
        urlPathParams: { threadId: string };
        queryOptions: { enabled?: boolean };
      };
    },
  ) => {
    if (options.read.queryOptions.enabled !== false) {
      readVote(options.read.urlPathParams.threadId);
    }
    return { read: { data: undefined } };
  },
}));

it("starts the vote read after a provisional thread is confirmed", async () => {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "http://localhost",
  });
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { useChatStore } = await import("../../../hooks/store");
  const { ThreadHeaderVote } = await import("./widget");
  const root = createRoot(dom.window.document.createElement("div"));
  const threadId = crypto.randomUUID();
  useChatStore.getState().markThreadPendingCreate(threadId);

  try {
    await act(async () => {
      root.render(<ThreadHeaderVote threadId={threadId} />);
    });
    expect(readVote).not.toHaveBeenCalled();
    await act(async () => {
      useChatStore.getState().clearThreadPendingCreate(threadId);
    });
    expect(readVote.mock.calls).toEqual([[threadId]]);
  } finally {
    await act(async () => {
      root.unmount();
    });
    useChatStore.getState().clearThreadPendingCreate(threadId);
    dom.window.close();
  }
});

it("never reads votes of a thread this tab knows was deleted", async () => {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "http://localhost",
  });
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { useChatStore } = await import("../../../hooks/store");
  const { ThreadHeaderVote } = await import("./widget");
  const root = createRoot(dom.window.document.createElement("div"));
  const threadId = crypto.randomUUID();
  readVote.mockClear();
  useChatStore.getState().markThreadDeleted(threadId);

  try {
    await act(async () => {
      root.render(<ThreadHeaderVote threadId={threadId} />);
    });
    expect(readVote).not.toHaveBeenCalled();
  } finally {
    await act(async () => {
      root.unmount();
    });
    dom.window.close();
  }
});
