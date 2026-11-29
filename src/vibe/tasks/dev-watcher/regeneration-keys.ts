import type { Readable } from "node:stream";

import { parseError } from "../../core/utils/parse-error";
import type { EndpointLogger } from "../../logger/types";

interface WatcherInput extends Readable {
  isTTY?: boolean;
  isRaw?: boolean;
  setRawMode?: (enabled: boolean) => void;
}

export async function waitForRegenerationKeys(
  input: WatcherInput,
  signal: AbortSignal,
  logger: EndpointLogger,
  onRegenerate: () => void,
  onInterrupt: () => void,
): Promise<void> {
  if (signal.aborted || input.destroyed || input.readableEnded) {
    return;
  }

  const setRawMode = (enabled: boolean): boolean => {
    if (!input.setRawMode) {
      return false;
    }
    try {
      input.setRawMode(enabled);
      return true;
    } catch (error) {
      logger.error(
        "Dev watcher could not change terminal raw mode",
        parseError(error),
        { enabled, shuttingDown: signal.aborted },
      );
      return false;
    }
  };
  // The profile key listener can already own raw mode. Restore only if this
  // watcher enabled it, and handle a detached TTY even when isTTY is still true.
  const ownsRawMode = input.isTTY && !input.isRaw && setRawMode(true);

  await new Promise<void>((resolve) => {
    const finish = (): void => {
      signal.removeEventListener("abort", finish);
      input.off("data", onData);
      input.off("end", finish);
      input.off("close", finish);
      input.off("error", onError);
      if (ownsRawMode) {
        setRawMode(false);
      }
      if (input.listenerCount("data") === 0) {
        input.pause();
      }
      resolve();
    };
    const onData = (chunk: Buffer | string): void => {
      if (signal.aborted) {
        return;
      }
      const key = chunk.toString();
      if (key === "\u0003") {
        finish();
        onInterrupt();
      } else if (key === "r" || key === "R") {
        onRegenerate();
      }
    };
    const onError = (error: Error): void => {
      logger.error("Dev watcher terminal input failed", error, {
        shuttingDown: signal.aborted,
      });
      finish();
    };

    signal.addEventListener("abort", finish, { once: true });
    input.once("end", finish);
    input.once("close", finish);
    input.once("error", onError);
    input.on("data", onData);
    input.resume();
  });
}
