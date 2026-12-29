/** Let a Node or Bun timer run without keeping the process alive. */
export function allowProcessExit(
  handle: number | { unref?: () => void },
): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}
