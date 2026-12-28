/// <reference path="../unified-ui/hooks/jsdom.d.ts" />
import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import { installGlobalErrorListeners } from "./global-error-listeners";
import { OperationalOutcome } from "./operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "./types";

/** jsdom marks every dispatched event as made by a script. */
const browserEvents = new WeakSet<Event>();

/** The page's own report of a failed load. */
function fireBrowserError(page: JSDOM, target: HTMLElement): void {
  const event = new page.window.Event("error");
  browserEvents.add(event);
  target.dispatchEvent(event);
}

function withBrowserEvents(page: JSDOM): void {
  const listen = page.window.addEventListener.bind(page.window);
  page.window.addEventListener = (
    type: string,
    handler: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void =>
    listen(
      type,
      (event: Event) => {
        const seen = browserEvents.has(event)
          ? new Proxy(event, {
              get: (of, key) =>
                key === "isTrusted" ? true : Reflect.get(of, key, of),
            })
          : event;
        if (typeof handler === "function") {
          handler(seen);
        } else {
          handler.handleEvent(seen);
        }
      },
      options,
    );
}

/** Runs `run` in a page with our listeners; returns the rows they logged. */
function rowsOfPage(
  run: (page: JSDOM) => void,
): { message: string; context: LoggerMetadata }[] {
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
    withBrowserEvents(page);
    installGlobalErrorListeners(logger);
    run(page);
    return rows;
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
}

// One page for both: the listeners are installed once per process.
it("reports a load the browser failed with its lifecycle reason, and script-made error events once as what they are", () => {
  const rows = rowsOfPage((page) => {
    const badge = (src: string): HTMLImageElement => {
      const image = page.window.document.createElement("img");
      image.src = src;
      page.window.document.body.append(image);
      return image;
    };
    for (const src of ["data:image/svg+xml,<svg/>", "/images/badges/a.svg"]) {
      badge(src).dispatchEvent(new page.window.Event("error"));
    }
    fireBrowserError(page, badge("/images/badges/devhub.svg"));
    page.window.dispatchEvent(
      Object.assign(new page.window.Event("pagehide"), { persisted: false }),
    );
  });
  expect(rows).toEqual([
    {
      message: OperationalOutcome.SCRIPT_MADE_LOAD_ERROR,
      context: expect.objectContaining({ tag: "img" }),
    },
    {
      message: "Resource failed to load: <img>",
      context: expect.objectContaining({
        resource: "/images/badges/devhub.svg",
        resourceLoadContext: expect.objectContaining({
          lifecycle: expect.objectContaining({
            reason: "teardown",
            pagehideAfterFailureMs: expect.any(Number),
          }),
        }),
      }),
    },
  ]);
});
