/// <reference path="../unified-ui/hooks/jsdom.d.ts" />
import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import { CHUNK_RELOAD_KEY } from "./chunk-reload-policy";
import { installGlobalErrorListeners } from "./global-error-listeners";
import { recordNavigationStart } from "./navigation-data";
import type { EndpointLogger, LoggerMetadata } from "./types";

it("reloads once when a navigation broke off with no boundary to catch it (prod n9wnnihth2X_ls6R)", () => {
  const page = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://example.com/en-US/user/signup",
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
    "sessionStorage",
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
    sessionStorage: page.window.sessionStorage,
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
    // jsdom reports an exception of a listener as a trusted error event, as a
    // browser does for React's reportError.
    const broken = new TypeError("network error");
    broken.stack = `TypeError: network error\n    at x (https://example.com/_next/static/chunks/139278-c12a7fbd705fd1ca.js:106:62145)`;
    page.virtualConsole.removeAllListeners();
    const button = page.window.document.createElement("button");
    button.addEventListener("click", () => {
      throw broken;
    });
    recordNavigationStart("/en-US/user/signup", "push");
    button.click();
    const stored = page.window.sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? "";
    expect(stored).toContain("window.onerror:route-fetch");
    // The row stays, and says what the router was doing.
    expect(rows).toContainEqual(
      expect.objectContaining({
        message: "Uncaught error: network error",
        context: expect.objectContaining({
          browserTransportDetail: expect.objectContaining({
            navigationData: {
              navigations: [
                {
                  id: 1,
                  path: "/en-US/user/signup",
                  type: "push",
                  startedMsAgo: expect.any(Number),
                },
              ],
              leaveRequestedMsAgo: null,
              reads: [],
            },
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
