/// <reference path="../unified-ui/hooks/jsdom.d.ts" />
import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import { installGlobalErrorListeners } from "./global-error-listeners";
import { pageBusyReasons } from "./page-busy";
import type { EndpointLogger } from "./types";

it("watches players from client boot, before any server answer (stale-tab reload)", async () => {
  const page = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://example.com/en-US/media-studio/speech",
  });
  const keys = ["window", "document", "HTMLMediaElement"] as const;
  const saved = keys.map((key) =>
    Object.getOwnPropertyDescriptor(globalThis, key),
  );
  const values = {
    window: page.window,
    document: page.window.document,
    HTMLMediaElement: page.window.HTMLMediaElement,
  };
  for (const key of keys) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: values[key],
    });
  }
  page.window.HTMLMediaElement.prototype.play = async (): Promise<void> =>
    undefined;
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    error: () => undefined,
    vibe: () => undefined,
  };
  try {
    installGlobalErrorListeners(logger);
    // The TTS hook's detached new Audio(), started before any API answer.
    const audio = page.window.document.createElement("audio");
    await audio.play();
    Object.defineProperty(audio, "paused", {
      configurable: true,
      value: false,
    });
    expect(pageBusyReasons()).toContain("media-playing");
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
