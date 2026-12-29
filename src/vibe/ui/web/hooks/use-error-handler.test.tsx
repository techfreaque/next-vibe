/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import type { EndpointLogger } from "next-vibe/logger/types";
import { act, type JSX } from "react";
import { createRoot } from "react-dom/client";

import { defaultLocale } from "../../../core/i18n/core/config";

const chunkCalls: Array<{ source: string; error: Error }> = [];

void mock.module("../../../logger/chunk-reload", () => ({
  ROUTE_DATA_SOURCE: "route-error:fetch",
  isChunkLoadError: (error: { name?: string; message?: string }): boolean =>
    error.name === "ChunkLoadError",
  handleChunkLoadFailure: (
    _logger: EndpointLogger,
    params: { source: string; error: Error },
  ): boolean => {
    chunkCalls.push({ source: params.source, error: params.error });
    return true;
  },
}));

const errorLogs: string[] = [];
function makeLogger(): EndpointLogger {
  const noop = (): void => undefined;
  return {
    debug: noop,
    info: noop,
    warn: noop,
    error: (msg: string): void => {
      errorLogs.push(msg);
    },
    vibe: noop,
    isDebugEnabled: false,
  };
}

let activeLogger: EndpointLogger = makeLogger();
void mock.module("./use-logger", () => ({
  useLogger: (): EndpointLogger => activeLogger,
}));

const dom = new JSDOM("<!doctype html><html><body></body></html>");

const previousGlobals: Record<string, PropertyDescriptor | undefined> = {};
const globalKeys = [
  "window",
  "document",
  "navigator",
  "HTMLElement",
  "IS_REACT_ACT_ENVIRONMENT",
] as const;

beforeAll(() => {
  for (const key of globalKeys) {
    previousGlobals[key] = Object.getOwnPropertyDescriptor(globalThis, key);
  }
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
});

afterAll(() => {
  for (const key of globalKeys) {
    const desc = previousGlobals[key];
    if (desc) {
      Object.defineProperty(globalThis, key, desc);
    } else {
      Reflect.deleteProperty(globalThis, key);
    }
  }
});

describe("useErrorHandler", () => {
  it("reports each Error instance once even when logger or onError changes identity across renders", async () => {
    const { default: useErrorHandler } = await import("./use-error-handler");
    const container = dom.window.document.createElement("div");
    dom.window.document.body.append(container);
    const root = createRoot(container);

    const chunkError = new Error(
      "Loading chunk 940511 failed.\n(timeout: https://example.test/_next/static/chunks/940511-abc.js)",
    );
    chunkError.name = "ChunkLoadError";
    const appError = new Error("Unexpected render failure");
    const flightError = new Error(
      "Minified React error #412; visit https://react.dev/errors/412 for the full message or use the non-minified dev environment for full errors and additional helpful warnings.",
    );
    const observed: Error[] = [];

    function Harness({
      error,
      onError,
    }: {
      error: Error;
      onError: (err: Error) => void;
    }): JSX.Element | null {
      useErrorHandler(error, defaultLocale, { onError });
      return null;
    }

    try {
      chunkCalls.length = 0;
      errorLogs.length = 0;

      // Initial render claims the ChunkLoadError and hands it to chunk-reload once.
      await act(async () => {
        root.render(
          <Harness error={chunkError} onError={(err) => observed.push(err)} />,
        );
      });
      expect(chunkCalls).toHaveLength(1);
      expect(chunkCalls[0]).toEqual({
        source: "route-error",
        error: chunkError,
      });

      // Re-rendering while a reload is pending with a new logger and inline
      // callback must NOT invoke handleChunkLoadFailure a second time.
      activeLogger = makeLogger();
      await act(async () => {
        root.render(
          <Harness error={chunkError} onError={(err) => observed.push(err)} />,
        );
      });
      expect(chunkCalls).toHaveLength(1);
      expect(observed).toHaveLength(1);

      // A distinct Error instance is still reported once.
      await act(async () => {
        root.render(
          <Harness error={appError} onError={(err) => observed.push(err)} />,
        );
      });
      expect(errorLogs).toEqual(["Application error: Unexpected render failure"]);

      activeLogger = makeLogger();
      await act(async () => {
        root.render(
          <Harness error={appError} onError={(err) => observed.push(err)} />,
        );
      });
      expect(errorLogs).toEqual(["Application error: Unexpected render failure"]);
      expect(observed).toHaveLength(2);

      await act(async () => {
        root.render(
          <Harness error={flightError} onError={(err) => observed.push(err)} />,
        );
      });
      expect(chunkCalls).toHaveLength(2);
      expect(chunkCalls[1]).toEqual({
        source: "route-error:flight-connection-closed",
        error: flightError,
      });
      expect(errorLogs[1]).toBe(`Application error: ${flightError.message}`);
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });
});
