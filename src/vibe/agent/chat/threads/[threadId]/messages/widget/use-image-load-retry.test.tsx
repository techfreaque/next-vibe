/// <reference path="../../../../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";
import { createRoot } from "react-dom/client";

import { type ImageLoadRetry, useImageLoadRetry } from "./use-image-load-retry";

let latest: ImageLoadRetry | null = null;

function Probe({ url }: { url: string | null }): JSX.Element {
  latest = useImageLoadRetry(url);
  return <span>{latest.key}</span>;
}

it("reads a failed chat image once more before it counts as unavailable (prod W02o2NYy06N3aZDj)", async () => {
  const dom = new JSDOM("<!doctype html><body></body>");
  Object.defineProperty(dom.window.document, "visibilityState", {
    configurable: true,
    value: "visible",
  });
  const globals = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"];
  const previous = globals.map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  let root: ReturnType<typeof createRoot> | undefined;
  const wait = (ms: number): Promise<void> =>
    new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  try {
    Object.assign(globalThis, {
      window: dom.window,
      document: dom.window.document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    const url = "/api/en-GLOBAL/vibe/agent/chat/threads/files/t/a.png";
    await act(async () => {
      root = createRoot(container);
      root.render(<Probe url={url} />);
    });
    const firstKey = latest?.key;

    // First failure (tab just resumed): a retry, not the fallback.
    await act(async () => latest?.onError());
    expect(latest?.failed).toBe(false);
    await act(async () => wait(600));
    expect(latest?.key).not.toBe(firstKey);
    expect(latest?.failed).toBe(false);

    // The retry fails too: now it is unavailable.
    await act(async () => latest?.onError());
    expect(latest?.failed).toBe(true);

    // A local blob URL is never retried.
    await act(async () => root?.render(<Probe url="blob:test/x" />));
    expect(latest?.failed).toBe(false);
    await act(async () => latest?.onError());
    expect(latest?.failed).toBe(true);
  } finally {
    await act(async () => root?.unmount());
    for (const [key, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
    dom.window.close();
  }
});
