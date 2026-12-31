/**
 * Marks console output that the logger also writes to the server log itself, so
 * `console-capture.ts` does not write it a second time. On `globalThis`: the
 * dev server and its page process load this module more than once.
 */

declare global {
  var __vibeLoggerLine: boolean | undefined;
}

export function printLoggerLine(print: () => void): void {
  globalThis.__vibeLoggerLine = true;
  try {
    print();
  } finally {
    globalThis.__vibeLoggerLine = false;
  }
}

export function isLoggerLine(): boolean {
  return globalThis.__vibeLoggerLine === true;
}
