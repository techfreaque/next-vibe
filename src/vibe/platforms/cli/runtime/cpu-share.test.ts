import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

import { describe, expect, it } from "bun:test";

import { canShareCpu } from "../../../core/utils/cpu-share";
import { cpuShareOf } from "./cpu-share";

const shareOf = (...args: string[]): string | undefined =>
  cpuShareOf(["bun", "/project/vibe-runtime.ts", ...args]);

describe("the processor share of a command", () => {
  it("puts the dev server above and heavy work below everything else", () => {
    expect(shareOf("dev", "--port=3000")).toBe("server");
    expect(shareOf("--hermes", "dev")).toBe("server");
    expect(shareOf("check", "src/a.ts")).toBe("work");
    expect(shareOf("gen", "--commit")).toBe("work");
    expect(shareOf("image-push")).toBe("work");
  });

  it("leaves every other command where its caller is", () => {
    expect(shareOf("sql", "SELECT 1")).toBeUndefined();
    expect(shareOf("start")).toBeUndefined();
    expect(cpuShareOf(["bun", "/project/some.test.ts", "check"])).toBe(
      undefined,
    );
  });

  it.skipIf(!canShareCpu())("holds for children, whoever starts it", () => {
    const module = resolve(import.meta.dir, "../../../core/utils/cpu-share.ts");
    const script = `
      const { takeCpuShare } = await import(${JSON.stringify(module)});
      console.log(await takeCpuShare("work"));
      const child = Bun.spawnSync(["sh", "-c", 'cat "/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup)/cpu.weight"']);
      console.log(child.stdout.toString().trim());
    `;
    const env = { ...process.env };
    delete env["XDG_RUNTIME_DIR"];
    const run = spawnSync(process.execPath, ["-e", script], {
      encoding: "utf8",
      env,
    });
    expect(run.stdout.trim().split("\n")).toEqual(["true", "20"]);
  });
});
