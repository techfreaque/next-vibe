import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test } from "bun:test";

/** As in a watch callback: nobody above it catches an error. */
test("a failing step is logged with its reason and the process goes on", async () => {
  const dir = mkdtempSync(join(tmpdir(), "vibe-keep-watching-"));
  const script = join(dir, "server.ts");
  writeFileSync(
    script,
    `import { keepWatching } from ${JSON.stringify(import.meta.resolve("./keep-watching.ts"))};
const logger = { error: (message, error) => console.log(message, error.message) };
const onChange = (step) => void keepWatching(logger, "reading a change", step);
setTimeout(() => onChange(() => { relativ("x"); }), 1);
setTimeout(() => onChange(async () => { throw new Error("second reason"); }), 20);
setTimeout(() => onChange(() => { console.log("third works"); }), 40);
`,
  );
  try {
    const run = Bun.spawn([process.execPath, script], {
      stdout: "pipe",
      stderr: "pipe",
    });
    const output = await new Response(run.stdout).text();
    expect(await run.exited).toBe(0);
    expect(output).toContain("relativ is not defined");
    expect(output).toContain("second reason");
    expect(output).toContain("third works");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
