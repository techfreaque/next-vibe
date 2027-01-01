/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act } from "react";
import { createRoot } from "react-dom/client";

import { SourceImagePreview } from "./source-image-preview";

const SRC = "/api/en-GLOBAL/vibe/agent/chat/threads/files/token/picture.webp";

it("shows a lost picture once the page has loaded it again", async () => {
  const { window } = new JSDOM('<div id="root"></div>', {
    url: "https://example.com/",
  });
  for (const [name, value] of Object.entries({
    window,
    document: window.document,
    HTMLElement: window.HTMLElement,
    HTMLImageElement: window.HTMLImageElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  })) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }
  const container = window.document.querySelector("#root");
  if (!container) {
    return expect(container).not.toBeNull();
  }
  const root = createRoot(container);
  const render = (src: string | undefined): void =>
    act(() =>
      root.render(
        <SourceImagePreview
          src={src}
          alt="Picture to edit"
          failedText="Could not be shown"
          fallbackId="reason"
          className="max-h-56"
        />,
      ),
    );
  const reason = (): string | undefined =>
    window.document.querySelector("#reason")?.textContent ?? undefined;

  render(SRC);
  const image = window.document.querySelector("img");
  expect(reason()).toBeUndefined();
  act(() => {
    image?.dispatchEvent(new window.Event("error"));
  });
  expect(reason()).toBe("Could not be shown");
  // The page's own recovery needs this very element in the page.
  expect(image?.isConnected).toBe(true);
  expect(image?.parentElement?.className).toBe("hidden");
  await act(async () => {
    image?.dispatchEvent(new window.Event("load"));
    await Promise.resolve();
  });
  expect(reason()).toBeUndefined();
  expect(image?.parentElement?.className).not.toBe("hidden");

  render(undefined);
  expect(reason()).toBe("Could not be shown");
  expect(window.document.querySelector("img")).toBeNull();
  act(() => root.unmount());
});
