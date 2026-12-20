/**
 * The project declares its Bun runtime in package.json `packageManager`; the
 * production image uses it. A workstation left on an older Bun keeps bugs
 * the project already moved past: Atlas dev died twice on 2026-12-19/20 with
 * a segfault in uWS HttpContext::onClose on Bun 1.3.14, the same native HTTP
 * close crash prod left behind on 2026-12-01 (8828b2802d) by moving to 1.4.4.
 */

/** `bun@1.4.4` from a package.json text, or undefined. */
export function declaredBunVersion(packageJson: string): string | undefined {
  return /"packageManager"\s*:\s*"bun@(\d+\.\d+\.\d+)"/.exec(packageJson)?.[1];
}

function parts(version: string): number[] {
  return (version.split("-")[0] ?? version)
    .split(".")
    .map((part) => Number.parseInt(part, 10) || 0);
}

/** True when `running` is an older release than `declared`. */
export function isBunOlderThan(running: string, declared: string): boolean {
  const a = parts(running);
  const b = parts(declared);
  for (let index = 0; index < 3; index++) {
    const left = a[index] ?? 0;
    const right = b[index] ?? 0;
    if (left !== right) {
      return left < right;
    }
  }
  return false;
}
