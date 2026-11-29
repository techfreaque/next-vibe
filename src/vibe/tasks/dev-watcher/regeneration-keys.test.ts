import { describe, expect, it, mock } from "bun:test";
import { PassThrough } from "node:stream";

import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import { waitForRegenerationKeys } from "./regeneration-keys";

function startWatching(input: PassThrough): {
  controller: AbortController;
  error: ReturnType<typeof mock<EndpointLogger["error"]>>;
  onRegenerate: ReturnType<typeof mock<() => void>>;
  onInterrupt: ReturnType<typeof mock<() => void>>;
  stopped: Promise<void>;
} {
  const controller = new AbortController();
  const error = mock<EndpointLogger["error"]>();
  const onRegenerate = mock<() => void>();
  const onInterrupt = mock<() => void>();
  const stopped = waitForRegenerationKeys(
    input,
    controller.signal,
    { ...createEndpointLogger(false, defaultLocale), error },
    onRegenerate,
    onInterrupt,
  );
  return { controller, error, onRegenerate, onInterrupt, stopped };
}

describe("one-shot dev watcher input", () => {
  it("restores raw mode and finishes when Ctrl+C is read", async () => {
    const setRawMode = mock<(enabled: boolean) => void>();
    const input = Object.assign(new PassThrough(), { isTTY: true, setRawMode });
    const { controller, onRegenerate, onInterrupt, stopped } = startWatching(input);
    input.write("R");
    input.write("\u0003");
    await stopped;
    controller.abort();
    expect(setRawMode.mock.calls).toEqual([[true], [false]]);
    expect(onRegenerate).toHaveBeenCalledTimes(1);
    expect(onInterrupt).toHaveBeenCalledTimes(1);
    expect(input.listenerCount("data")).toBe(0);
  });

  it("reports a detached terminal's restore failure and still completes shutdown", async () => {
    const terminalError = new Error("setRawMode failed with errno: 5");
    const setRawMode = mock<(enabled: boolean) => void>((enabled) => {
      if (!enabled) {
        // eslint-disable-next-line restricted/restricted-syntax -- emulate the synchronous TTY API failure
        throw terminalError;
      }
    });
    const input = Object.assign(new PassThrough(), { isTTY: true, setRawMode });
    const { controller, error, stopped } = startWatching(input);
    controller.abort();
    await stopped;
    expect(error).toHaveBeenCalledWith(
      "Dev watcher could not change terminal raw mode",
      terminalError,
      { enabled: false, shuttingDown: true },
    );
    expect(input.listenerCount("data")).toBe(0);
  });

  it("reports terminal read errors and leaves another raw-mode owner alone", async () => {
    const setRawMode = mock<(enabled: boolean) => void>();
    const input = Object.assign(new PassThrough(), {
      isTTY: true,
      isRaw: true,
      setRawMode,
    });
    const { error, stopped } = startWatching(input);
    const terminalError = new Error("read EIO");
    input.destroy(terminalError);
    await stopped;
    expect(error).toHaveBeenCalledWith(
      "Dev watcher terminal input failed",
      terminalError,
      { shuttingDown: false },
    );
    expect(setRawMode).not.toHaveBeenCalled();
  });
});
