/**
 * Puts everything a dev server prints with `console` into its log file. Without
 * it an error that a library prints, such as a page that cannot be loaded, is
 * only in the terminal the server was started from.
 */

import { format } from "node:util";

import { appendRawToServerLog } from "./file";
import { isLoggerLine } from "./logger-line";

const LEVELS = ["debug", "error", "info", "log", "warn"] as const;
type ConsoleLevel = (typeof LEVELS)[number];
type ConsoleArgs = Parameters<typeof console.log>;

/** `print` shows the text to the person at the terminal. */
export function captureConsole(
  print: (level: ConsoleLevel, args: ConsoleArgs) => void,
): void {
  for (const level of LEVELS) {
    // eslint-disable-next-line no-console
    console[level] = (...args: ConsoleArgs): void => {
      print(level, args);
      if (!isLoggerLine()) {
        appendRawToServerLog(format(...args));
      }
    };
  }
}

/**
 * For the page process of the dev server. The parent logs what arrives on
 * stderr, so console output goes to stdout and stderr is left to Bun itself.
 */
export function captureWorkerConsole(): void {
  // eslint-disable-next-line no-console
  const toStdout = console.log.bind(console);
  captureConsole((level, args) => {
    toStdout(...args);
  });
}
