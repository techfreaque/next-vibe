import { describe, expect, it, mock } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createElement, type JSX } from "react";

import {
  type LazyIconLoadResult,
  startLazyIconLoad,
} from "./icon-load-retry";
import type { IconComponent } from "./icons";

const DummyIcon: IconComponent = (): JSX.Element => createElement("span");
const MissingFallback: IconComponent = (): JSX.Element => createElement("span");
const ErrorFallback: IconComponent = (): JSX.Element => createElement("span");

function chunkLoadError(): Error {
  const error = new Error(
    "Loading chunk 138111 failed.\n(error: https://unbottled.ai/_next/static/chunks/138111.5e98d65430e10657.js)",
  );
  error.name = "ChunkLoadError";
  return error;
}

const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

describe("startLazyIconLoad", () => {
  it("retries once on foreground return when a chunk fails while hidden (prod 2RatLLMgQ2ooUL3v)", async () => {
    const logger = createEndpointLogger(false, "en-US");
    let visibility: DocumentVisibilityState = "hidden";
    const visListeners = new Set<() => void>();
    const onlineListeners = new Set<() => void>();
    let attempts = 0;
    const resolved: LazyIconLoadResult[] = [];
    const onChunkFailure = mock(() => false);

    startLazyIconLoad({
      registryValue: "UncensoredAILogo",
      logger,
      missingFallback: MissingFallback,
      errorFallback: ErrorFallback,
      getVisibility: () => visibility,
      checkOnline: () => true,
      onVisibilityChange: (cb) => {
        visListeners.add(cb);
        return () => visListeners.delete(cb);
      },
      onOnline: (cb) => {
        onlineListeners.add(cb);
        return () => onlineListeners.delete(cb);
      },
      onChunkFailure,
      load: async () => {
        attempts += 1;
        if (attempts === 1) {
          throw chunkLoadError();
        }
        return { UncensoredAILogo: DummyIcon };
      },
      onResolved: (result) => resolved.push(result),
    });

    await flush();
    expect(attempts).toBe(1);
    expect(resolved).toHaveLength(0);
    expect(onChunkFailure).not.toHaveBeenCalled();
    expect(visListeners.size).toBe(1);

    visibility = "visible";
    for (const cb of [...visListeners]) {
      cb();
    }
    await flush();

    expect(attempts).toBe(2);
    expect(visListeners.size).toBe(0);
    expect(onlineListeners.size).toBe(0);
    expect(onChunkFailure).not.toHaveBeenCalled();
    expect(resolved).toEqual([{ component: DummyIcon, cacheable: true }]);
  });

  it("reports ChunkLoadError if the visible retry after hidden deferral still fails", async () => {
    const logger = createEndpointLogger(false, "en-US");
    let visibility: DocumentVisibilityState = "hidden";
    const visListeners = new Set<() => void>();
    let attempts = 0;
    const resolved: LazyIconLoadResult[] = [];
    const onChunkFailure = mock(() => false);

    startLazyIconLoad({
      registryValue: "UncensoredAILogo",
      logger,
      missingFallback: MissingFallback,
      errorFallback: ErrorFallback,
      getVisibility: () => visibility,
      checkOnline: () => true,
      onVisibilityChange: (cb) => {
        visListeners.add(cb);
        return () => visListeners.delete(cb);
      },
      onOnline: () => () => undefined,
      onChunkFailure,
      load: async () => {
        attempts += 1;
        throw chunkLoadError();
      },
      onResolved: (result) => resolved.push(result),
    });

    await flush();
    expect(onChunkFailure).not.toHaveBeenCalled();

    visibility = "visible";
    for (const cb of [...visListeners]) {
      cb();
    }
    await flush();

    expect(attempts).toBe(2);
    expect(onChunkFailure).toHaveBeenCalledTimes(1);
    expect(resolved).toEqual([{ component: ErrorFallback, cacheable: false }]);
  });

  it("reports visible online ChunkLoadError immediately without waiting", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const resolved: LazyIconLoadResult[] = [];
    const onChunkFailure = mock(() => false);
    const onVisibilityChange = mock(() => () => undefined);

    startLazyIconLoad({
      registryValue: "UncensoredAILogo",
      logger,
      missingFallback: MissingFallback,
      errorFallback: ErrorFallback,
      getVisibility: () => "visible",
      checkOnline: () => true,
      onVisibilityChange,
      onOnline: () => () => undefined,
      onChunkFailure,
      load: async () => {
        throw chunkLoadError();
      },
      onResolved: (result) => resolved.push(result),
    });

    await flush();
    expect(onVisibilityChange).not.toHaveBeenCalled();
    expect(onChunkFailure).toHaveBeenCalledTimes(1);
    expect(resolved).toEqual([{ component: ErrorFallback, cacheable: false }]);
  });

  it("cancels pending hidden retry cleanly on unmount without reporting", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const visListeners = new Set<() => void>();
    const onlineListeners = new Set<() => void>();
    const resolved: LazyIconLoadResult[] = [];
    const onChunkFailure = mock(() => false);

    const cancel = startLazyIconLoad({
      registryValue: "UncensoredAILogo",
      logger,
      missingFallback: MissingFallback,
      errorFallback: ErrorFallback,
      getVisibility: () => "hidden",
      checkOnline: () => true,
      onVisibilityChange: (cb) => {
        visListeners.add(cb);
        return () => visListeners.delete(cb);
      },
      onOnline: (cb) => {
        onlineListeners.add(cb);
        return () => onlineListeners.delete(cb);
      },
      onChunkFailure,
      load: async () => {
        throw chunkLoadError();
      },
      onResolved: (result) => resolved.push(result),
    });

    await flush();
    expect(visListeners.size).toBe(1);
    cancel();
    expect(visListeners.size).toBe(0);
    expect(onlineListeners.size).toBe(0);
    expect(onChunkFailure).not.toHaveBeenCalled();
    expect(resolved).toHaveLength(0);
  });

  it("waits until both visible and online when offline chunk load fails", async () => {
    const logger = createEndpointLogger(false, "en-US");
    let visibility: DocumentVisibilityState = "hidden";
    let online = false;
    const visListeners = new Set<() => void>();
    const onlineListeners = new Set<() => void>();
    let attempts = 0;
    const resolved: LazyIconLoadResult[] = [];
    const onChunkFailure = mock(() => false);

    startLazyIconLoad({
      registryValue: "UncensoredAILogo",
      logger,
      missingFallback: MissingFallback,
      errorFallback: ErrorFallback,
      getVisibility: () => visibility,
      checkOnline: () => online,
      onVisibilityChange: (cb) => {
        visListeners.add(cb);
        return () => visListeners.delete(cb);
      },
      onOnline: (cb) => {
        onlineListeners.add(cb);
        return () => onlineListeners.delete(cb);
      },
      onChunkFailure,
      load: async () => {
        attempts += 1;
        if (attempts === 1) {
          throw chunkLoadError();
        }
        return { UncensoredAILogo: DummyIcon };
      },
      onResolved: (result) => resolved.push(result),
    });

    await flush();
    // Becoming visible while still offline does not retry yet.
    visibility = "visible";
    for (const cb of [...visListeners]) {
      cb();
    }
    await flush();
    expect(attempts).toBe(1);

    // Returning online triggers the single retry.
    online = true;
    for (const cb of [...onlineListeners]) {
      cb();
    }
    await flush();
    expect(attempts).toBe(2);
    expect(onChunkFailure).not.toHaveBeenCalled();
    expect(resolved).toEqual([{ component: DummyIcon, cacheable: true }]);
  });
});
