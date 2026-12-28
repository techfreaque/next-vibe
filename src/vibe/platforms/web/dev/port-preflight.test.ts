import { describe, expect, it } from "bun:test";

import { preflightDevPorts } from "./port-preflight";
import { devProcessRole } from "./process-identity";

describe("development port preflight", () => {
  it("recognizes roles in runtime commands on Linux and Windows", () => {
    expect(
      devProcessRole(
        ["vibe-dev", "/other checkout/src/vibe-runtime.ts", "dev", "--port=3000"].join("\0"),
      ),
    ).toBe("atlas");
    expect(
      devProcessRole("bun /other/vibe-runtime.ts --hermes --locale en-US d"),
    ).toBe("hermes");
    expect(
      devProcessRole('"C:\\Program Files\\bun.exe" "C:\\Other checkout\\vibe-runtime.ts" dev'),
    ).toBe("atlas");
  });

  it("rejects unrelated processes and non-dev Vibe commands", () => {
    for (const command of [
      "vibe-dev",
      "next-server (v16.0.0)",
      "bun /repo/vibe-runtime.ts start",
      "bun /repo/vibe-runtime.ts check dev",
      "bun server.ts /repo/vibe-runtime.ts dev",
      "python /repo/vibe-runtime.ts dev",
      "bun /repo/vibe-runtime.ts.bak dev",
    ]) {
      expect(devProcessRole(command)).toBeUndefined();
    }
  });

  it("keeps an explicit Hermes dev port through preview URL detection", () => {
    const child = Bun.spawnSync({
      cmd: [
        process.execPath,
        "--eval",
        `process.argv.splice(1, process.argv.length, "vibe-runtime.ts", "--hermes", "dev", "--port=3160");
        const env = await import(${JSON.stringify(import.meta.resolve("../../../env/detect.ts"))});
        console.log(env.argvPreviewMode(process.argv), env.localPreviewPort());`,
      ],
      stdout: "pipe",
    });
    expect(child.exitCode).toBe(0);
    expect(child.stdout.toString().trim()).toBe("true 3160");
  });

  it("reports an occupied port and leaves its listener up", async () => {
    const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      reusePort: false,
      fetch: () => new Response("ready"),
    });
    try {
      const port = server.port ?? 0;
      expect(await preflightDevPorts([port])).toMatch(
        new RegExp(
          `Port ${port} is in use by PID ${process.pid} \\(.*\\)\\. Choose another port with --port=N\\.`,
        ),
      );
      // oxlint-disable-next-line restricted/no-raw-fetch -- disposable test listener
      expect(await (await fetch(`http://127.0.0.1:${port}`)).text()).toBe("ready");
    } finally {
      await server.stop(true);
    }
  });
});
