/// <reference path="../unified-ui/hooks/jsdom.d.ts" />
import { expect, it, jest } from "bun:test";
import { JSDOM } from "jsdom";

import { installGlobalErrorListeners } from "./global-error-listeners";
import { readLocalImageBytes } from "./local-image-bytes";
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
async function rowsOfPage(
  run: (page: JSDOM) => void | Promise<void>,
): Promise<{ level: string; message: string; context: LoggerMetadata }[]> {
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
  const rows: Awaited<ReturnType<typeof rowsOfPage>> = [];
  const record =
    (level: string) =>
    (message: string, context?: LoggerMetadata): void => {
      rows.push({ level, message, context });
    };
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: record("info"),
    warn: record("warn"),
    error: record("error"),
    vibe: () => undefined,
  };
  try {
    withBrowserEvents(page);
    installGlobalErrorListeners(logger);
    await run(page);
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

// One page for all: the listeners are installed once per process.
it("reports a load the browser failed with its lifecycle reason, and script-made error events once as what they are", async () => {
  jest.useFakeTimers();
  const rows = await rowsOfPage(async (page) => {
    // A lost webpack chunk on a page that stays, without a retry for it.
    const unasked = page.window.document.createElement("script");
    unasked.src = "/_next/static/chunks/440712.d87c24e718a114e5.js";
    unasked.integrity = "";
    unasked.dataset["webpack"] = "_N_E:chunk-440712";
    page.window.document.head.append(unasked);
    fireBrowserError(page, unasked);
    jest.advanceTimersByTime(12_000);
    // Firefox refuses it when a navigation starts, 2.5 s before pagehide.
    const chunk = page.window.document.createElement("script");
    chunk.src = "/_next/static/chunks/145523-44189fcea43832ee.js";
    // jsdom knows no integrity.
    chunk.integrity = "";
    page.window.document.head.append(chunk);
    fireBrowserError(page, chunk);
    jest.advanceTimersByTime(2_500);
    const badge = (src: string): HTMLImageElement => {
      const image = page.window.document.createElement("img");
      image.src = src;
      page.window.document.body.append(image);
      return image;
    };
    // A chat view swaps a failed preview for a new element, and the person
    // goes on to another chat while that one settles.
    for (const outcome of ["load", "error"]) {
      const failed = badge(`/files/preview-${outcome}.png`);
      fireBrowserError(page, failed);
      failed.remove();
      const copy = badge(`/files/preview-${outcome}.png`);
      Object.defineProperty(copy, "complete", { value: false });
      jest.advanceTimersByTime(2_500);
      copy.remove();
      copy.dispatchEvent(new page.window.Event(outcome));
    }
    // The person's own HEIC photo: the chat swaps it for the file row. One
    // whose bytes are gone stays a warning.
    for (const gone of [false, true]) {
      const url = URL.createObjectURL(
        new Blob(["....ftypheic"], { type: "image/heic" }),
      );
      const photo = badge(url);
      if (gone) {
        URL.revokeObjectURL(url);
      }
      fireBrowserError(page, photo);
      photo.remove();
      // The listener started the same read first.
      await readLocalImageBytes(url);
      await readLocalImageBytes(url);
    }
    jest.advanceTimersByTime(2_000);
    for (const src of ["data:image/svg+xml,<svg/>", "/images/badges/a.svg"]) {
      badge(src).dispatchEvent(new page.window.Event("error"));
    }
    fireBrowserError(page, badge("/images/badges/devhub.svg"));
    page.window.dispatchEvent(
      Object.assign(new page.window.Event("pagehide"), { persisted: false }),
    );
  });
  jest.useRealTimers();
  expect(rows).toEqual([
    {
      level: "warn",
      message: "Resource failed to load: <script>",
      context: expect.objectContaining({
        chunkRetry: "not-installed",
        resourceLoadContext: expect.objectContaining({
          navigationData: expect.objectContaining({
            leaveRequestedMsAgo: null,
          }),
        }),
      }),
    },
    ...[
      { outcome: "load", level: "info" },
      { outcome: "error", level: "warn" },
    ].map(({ outcome, level }) => ({
      level,
      message: "Resource failed to load: <img>",
      context: expect.objectContaining({
        resource: `/files/preview-${outcome}.png`,
        replacementImageOutcome: outcome,
      }),
    })),
    {
      level: "info",
      message: OperationalOutcome.LOCAL_MEDIA_FORMAT_UNSUPPORTED,
      context: expect.objectContaining({
        mimeType: "image/heic",
        signature: "....ftypheic",
      }),
    },
    {
      level: "warn",
      message: "Resource failed to load: <img>",
      context: expect.objectContaining({
        localImageBytes: {
          size: 0,
          mimeType: null,
          signature: null,
          decodesAgain: false,
        },
      }),
    },
    {
      level: "info",
      message: OperationalOutcome.SCRIPT_MADE_LOAD_ERROR,
      context: expect.objectContaining({ tag: "img" }),
    },
    {
      level: "info",
      message: "Resource failed to load: <script>",
      context: expect.objectContaining({ recheckInterruptedBy: "pagehide" }),
    },
    {
      level: "info",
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
