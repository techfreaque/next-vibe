import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, afterEach, expect, it } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  removeTestDirs,
  testDir,
} from "../../ai-stream/providers/native-agent/tests/test-paths.fixture";
import { CodingAgentProvider } from "../enum";
import { scopedTranslation } from "../i18n";
import { openInteractiveAgent } from "../interactive";

const terminal = process.env.TERMINAL;
const { t } = scopedTranslation.scopedT(defaultLocale);

afterEach(() => {
  if (terminal === undefined) {
    delete process.env.TERMINAL;
  } else {
    process.env.TERMINAL = terminal;
  }
});
afterAll(removeTestDirs);

const open = (
  cwd: string,
  cronTaskId?: string,
): ReturnType<typeof openInteractiveAgent> =>
  openInteractiveAgent({
    data: { cwd, interactiveMode: true, model: "gpt-6.2-sol" },
    provider: CodingAgentProvider.CODEX,
    prompt: "Fix the owner's login",
    userId: crypto.randomUUID(),
    logger: createEndpointLogger(false, defaultLocale),
    t,
    cronTaskId,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  });

it.skipIf(process.platform !== "linux")(
  "opens the CLI in the owner's terminal and names the task it reports to",
  async () => {
    const dir = testDir("coding-agent-terminal-");
    const seen = join(dir, "seen.txt");
    const fake = join(dir, "terminal");
    writeFileSync(
      fake,
      `#!/bin/sh\nprintf '%s\\n' "$@" > "${seen}.part" && mv "${seen}.part" "${seen}"\n`,
    );
    chmodSync(fake, 0o755);
    process.env.TERMINAL = fake;

    expect(await open(dir, "task-1")).toMatchObject({
      success: true,
      data: { taskId: "task-1", terminalPending: true },
    });
    while (!existsSync(seen)) {
      await Bun.sleep(20);
    }
    expect(readFileSync(seen, "utf8")).toBe(
      `-e\ncd '${dir}' && codex 'Fix the owner'\\''s login' '-m' 'gpt-6.2-sol'\n`,
    );
  },
);

it("refuses a folder that does not exist", async () => {
  expect(
    await open(join(testDir("coding-agent-terminal-"), "missing")),
  ).toMatchObject({ success: false });
});
