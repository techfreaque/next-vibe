import type { ChildProcess } from "node:child_process";
import { isAbsolute, relative, resolve, sep } from "node:path";

export const NATIVE_TEST_LIFETIME_ARG = "--test-lifetime-stdin";
export const NATIVE_TEST_LIFETIME_FD = 3;

interface TestLifetime {
  stdin: "pipe" | typeof NATIVE_TEST_LIFETIME_FD;
  track: (child: ChildProcess) => void;
}

const lifetimes = new Map<string, TestLifetime>();

export function registerNativeTestLifetime(
  root: string,
  lifetime: TestLifetime,
): void {
  lifetimes.set(resolve(root), lifetime);
}

export function nativeTestLifetime(root: string): TestLifetime | undefined {
  for (const [scope, lifetime] of lifetimes) {
    const path = relative(scope, root);
    if (path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path)) {
      return lifetime;
    }
  }
  return undefined;
}
