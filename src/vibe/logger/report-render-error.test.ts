import { expect, it, mock } from "bun:test";

import { reportRenderError } from "./report-render-error";
import type { EndpointLogger } from "./types";

const noop = (): void => undefined;

it("keeps a proxied render crash reportable and adds script attribution", () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const previousDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
  );
  const location = new URL(
    "https://unbottled.ai/en-GLOBAL/threads/incognito/new",
  );
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location },
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {},
  });

  try {
    const error = new Error("Cannot read property 'data' of undefined");
    error.stack = `${error.name}: ${error.message}\n    at access (https://proxy.example/rh-svc/hammerhead?session=test-only:1:42)`;
    const logError = mock<EndpointLogger["error"]>(noop);
    const logger: EndpointLogger = {
      info: noop,
      warn: noop,
      error: logError,
      debug: noop,
      vibe: noop,
      isDebugEnabled: false,
    };

    reportRenderError({ logger, boundary: "ErrorBoundary", error });
    reportRenderError({ logger, boundary: "ErrorBoundary", error });

    expect(logError).toHaveBeenCalledTimes(1);
    expect(logError).toHaveBeenCalledWith(
      `React render error (ErrorBoundary): ${error.message}`,
      error,
      expect.objectContaining({
        errorSource: "third-party-script",
        scriptProxy: "hammerhead",
        documentEdgeRequestId: null,
        browserTransportDetail: {
          renderFrameScript: {
            kind: "cross-origin",
            origin: "https://proxy.example",
            applicationAsset: null,
          },
          renderExecutingScript: null,
        },
      }),
    );
    expect(JSON.stringify(logError.mock.calls[0]?.[2])).not.toContain(
      "test-only",
    );
  } finally {
    Object.defineProperty(
      globalThis,
      "window",
      previousWindow ?? { configurable: true, value: undefined },
    );
    Object.defineProperty(
      globalThis,
      "document",
      previousDocument ?? { configurable: true, value: undefined },
    );
  }
});
