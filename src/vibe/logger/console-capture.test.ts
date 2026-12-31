import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test } from "bun:test";

function count(text: string, part: string): number {
  return text.split(part).length - 1;
}

test("the page process logs what libraries print, with the reason, and each logger line once", async () => {
  const dir = mkdtempSync(join(tmpdir(), "vibe-console-capture-"));
  const script = join(dir, "page.ts");
  writeFileSync(
    script,
    `import { captureWorkerConsole } from ${JSON.stringify(import.meta.resolve("./console-capture.ts"))};
import { createLogger } from ${JSON.stringify(import.meta.resolve("./create-logger.ts"))};
import { serverFileLog } from ${JSON.stringify(import.meta.resolve("./file.ts"))};
captureWorkerConsole();
console.error(new Error("page cannot be loaded", { cause: new Error("module is missing") }));
createLogger(false, "en-GLOBAL", undefined, serverFileLog).error("from the logger", new Error("logged reason"));
createLogger(false, "en-GLOBAL").warn("logger without a file");
`,
  );
  try {
    const run = Bun.spawn([process.execPath, script], {
      stdout: "pipe",
      stderr: "pipe",
      env: {
        ...process.env,
        VIBE_LOG_TARGET: "file",
        VIBE_LOG_PATH: dir,
        VIBE_LOG_FILE: "server.log",
      },
    });
    const [terminal, errors] = await Promise.all([
      new Response(run.stdout).text(),
      new Response(run.stderr).text(),
    ]);
    expect([await run.exited, errors]).toEqual([0, ""]);
    const log = readFileSync(join(dir, "server.log"), "utf8");
    for (const text of [
      "page cannot be loaded",
      "module is missing",
      "from the logger",
      "logger without a file",
    ]) {
      expect([text, terminal.includes(text), log.includes(text)]).toEqual([
        text,
        true,
        true,
      ]);
    }
    expect(count(log, "from the logger")).toBe(1);
    expect(count(log, "logger without a file")).toBe(1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
