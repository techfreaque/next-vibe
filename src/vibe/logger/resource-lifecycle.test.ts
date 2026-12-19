/// <reference path="../unified-ui/hooks/jsdom.d.ts" />
import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import { installGlobalErrorListeners } from "./global-error-listeners";
import type { EndpointLogger, LoggerMetadata } from "./types";

it("names the page lifecycle reason on a resource check that pagehide ended", () => {
  const page = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://example.com/en-US/story",
  });
  const keys = [
    "window",
    "document",
    "HTMLElement",
    "HTMLImageElement",
    "HTMLMediaElement",
    "HTMLScriptElement",
    "HTMLIFrameElement",
    "HTMLSourceElement",
    "HTMLLinkElement",
    "ErrorEvent",
  ] as const;
  const saved = keys.map((key) =>
    Object.getOwnPropertyDescriptor(globalThis, key),
  );
  const values = {
    window: page.window,
    document: page.window.document,
    HTMLElement: page.window.HTMLElement,
    HTMLImageElement: page.window.HTMLImageElement,
    HTMLMediaElement: page.window.HTMLMediaElement,
    HTMLScriptElement: page.window.HTMLScriptElement,
    HTMLIFrameElement: page.window.HTMLIFrameElement,
    HTMLSourceElement: page.window.HTMLSourceElement,
    HTMLLinkElement: page.window.HTMLLinkElement,
    ErrorEvent: page.window.ErrorEvent,
  };
  for (const key of keys) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: values[key],
    });
  }
  const rows: { message: string; context: LoggerMetadata }[] = [];
  const record = (message: string, context?: LoggerMetadata): void => {
    rows.push({ message, context });
  };
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: record,
    warn: record,
    error: record,
    vibe: () => undefined,
  };
  try {
    installGlobalErrorListeners(logger);
    const image = page.window.document.createElement("img");
    image.src = "https://example.com/images/badges/devhub.svg";
    page.window.document.body.append(image);
    image.dispatchEvent(new page.window.Event("error"));
    page.window.dispatchEvent(
      Object.assign(new page.window.Event("pagehide"), { persisted: false }),
    );
    expect(rows).toContainEqual(
      expect.objectContaining({
        message: "Resource failed to load: <img>",
        context: expect.objectContaining({
          resourceLoadContext: expect.objectContaining({
            lifecycle: expect.objectContaining({
              reason: "teardown",
              pagehideAfterFailureMs: expect.any(Number),
            }),
          }),
        }),
      }),
    );
  } finally {
    keys.forEach((key, index) => {
      const descriptor = saved[index];
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    });
  }
});
