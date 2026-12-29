/**
 * A command may start an AI run that outlives its own answer: a message that
 * waited behind `ai-run` starts in the same process when that run ends
 * (2026-12-29: accepted, then the process exited and the chat never answered).
 */

import { expect, it } from "bun:test";

const command = (run: string): string[] => [
  "bun",
  "--preload",
  "./src/vibe/agent/ai-stream/testing/setup-tests.ts",
  "-e",
  `
const { cliResourceManager } = await import("next-vibe/platforms/cli/runtime/debug");
const { createEndpointLogger } = await import("next-vibe/logger/server");
const { defaultLocale } = await import("next-vibe/core/i18n/core/config");
const { trackActiveRun } = await import(
  "next-vibe/agent/ai-stream/repository/run-state/active-loops"
);
// The CLI installs one too: without it Ctrl+C would end any process.
process.on("SIGINT", () => undefined);
void trackActiveRun({ id: "follow-up", kind: "interactive" }, async () => {
  ${run}
});
process.stdout.write("RESULT PRINTED\\n");
await cliResourceManager.cleanupAndExit(
  createEndpointLogger(false, defaultLocale),
  false,
  { success: true },
);
`,
];

it("a command ends only after the AI runs it started", async () => {
  const child = Bun.spawn(
    command(`
      await new Promise((resolve) => setTimeout(resolve, 1500));
      process.stdout.write("FOLLOW-UP ANSWERED\\n");
    `),
    { stdout: "pipe", stderr: "pipe" },
  );
  const [output, errors, exitCode] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  expect(errors).not.toContain("error: ");
  expect(output).toContain("FOLLOW-UP ANSWERED");
  expect(exitCode).toBe(0);
}, 60_000);

it("Ctrl+C ends the wait for a run that goes on", async () => {
  const child = Bun.spawn(
    command("await new Promise((resolve) => setTimeout(resolve, 50_000));"),
    { stdout: "pipe", stderr: "pipe" },
  );
  const output = new Response(child.stdout).text();
  await Bun.sleep(3000);
  expect(child.exitCode).toBeNull();
  const interruptedAt = Date.now();
  child.kill("SIGINT");
  await child.exited;
  expect(await output).toContain("RESULT PRINTED");
  // Aborted runs get ten seconds to save what they wrote.
  expect(Date.now() - interruptedAt).toBeLessThan(20_000);
}, 60_000);
