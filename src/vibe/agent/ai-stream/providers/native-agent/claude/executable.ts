import "server-only";

export function resolveClaudeExecutable(): string | null {
  // Bun's default lookup can retain the startup PATH after a test installs a fixture.
  return Bun.which("claude", { PATH: process.env["PATH"] ?? "" });
}
