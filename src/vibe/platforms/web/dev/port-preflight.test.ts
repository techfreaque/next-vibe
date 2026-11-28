import { dirname } from "node:path";

import { describe, expect, it } from "bun:test";

import { isVibeDevProcess, preflightDevPorts } from "./port-preflight";

describe("development port owner detection", () => {
  it("recognizes the process title and the Linux runtime command", () => {
    expect(isVibeDevProcess("", "vibe-dev")).toBe(true);
    expect(isVibeDevProcess("vibe-dev")).toBe(true);
    expect(
      isVibeDevProcess(
        [
          "bun",
          "/other checkout/src/vibe-runtime.ts",
          "dev",
          "--port=3000",
        ].join("\0"),
      ),
    ).toBe(true);
  });

  it("recognizes launch flags, aliases and Windows paths", () => {
    expect(
      isVibeDevProcess("bun /other/vibe-runtime.ts --hermes --locale en-US d"),
    ).toBe(true);
    expect(
      isVibeDevProcess(
        '"C:\\Program Files\\bun.exe" "C:\\Other checkout\\vibe-runtime.ts" dev',
      ),
    ).toBe(true);
  });

  it("rejects unrelated processes and non-dev Vibe commands", () => {
    expect(isVibeDevProcess("next-server (v16.0.0)", "next-server")).toBe(
      false,
    );
    expect(isVibeDevProcess("bun /repo/vibe-runtime.ts start")).toBe(false);
    expect(isVibeDevProcess("bun /repo/vibe-runtime.ts check dev")).toBe(false);
    expect(isVibeDevProcess("bun server.ts /repo/vibe-runtime.ts dev")).toBe(
      false,
    );
    expect(isVibeDevProcess("python /repo/vibe-runtime.ts dev")).toBe(false);
    expect(isVibeDevProcess("bun /repo/vibe-runtime.ts.bak dev")).toBe(false);
    expect(isVibeDevProcess("vibe-dev-helper")).toBe(false);
  });

  it("reports the PID of an occupied port and leaves its listener up", async () => {
    const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      reusePort: false,
      fetch: () => new Response("ready"),
    });
    try {
      const port = server.port ?? 0;
      const messages: string[] = [];
      expect(
        await preflightDevPorts([port], (message) => {
          messages.push(message);
        }),
      ).toMatch(
        new RegExp(
          `Port ${port} is in use by PID ${process.pid} \\(.*\\)\\. Choose another port with --port=N\\.`,
        ),
      );
      expect(messages).toEqual([]);
      expect(
        await Bun.connect({
          hostname: "127.0.0.1",
          port,
          socket: {
            data: () => undefined,
            open: (socket) => {
              socket.end();
            },
          },
        }),
      ).toBeDefined();
    } finally {
      await server.stop(true);
    }
  });

  it.skipIf(process.platform !== "linux")(
    "stops one cross-checkout owner of two ports gracefully",
    async () => {
      const cwd = dirname(process.cwd());
      const child = Bun.spawn({
        cmd: [
          process.execPath,
          "--eval",
          `import { writeFileSync } from "node:fs";
        writeFileSync("/proc/self/comm", "vibe-dev");
        const servers = Array.from({ length: 2 }, () => Bun.serve({
          hostname: "127.0.0.1",
          port: 0,
          reusePort: false,
          fetch: () => new Response("ready"),
        }));
        process.on("SIGTERM", () => process.exit(0));
        console.log(servers.map((server) => server.port).join(" "));`,
        ],
        cwd,
        stdout: "pipe",
      });
      const reader = child.stdout.getReader();
      try {
        const { value } = await reader.read();
        const ports = new TextDecoder()
          .decode(value)
          .trim()
          .split(" ")
          .map(Number);
        const messages: string[] = [];
        expect(
          await preflightDevPorts(ports, (message) => {
            messages.push(message);
          }),
        ).toBeUndefined();
        expect(await child.exited).toBe(0);
        expect(messages).toEqual([
          `Stopping other vibe dev on :${ports[0]} (pid ${child.pid}, ${cwd})`,
        ]);
      } finally {
        if (child.exitCode === null) {
          child.kill("SIGKILL");
        }
        reader.releaseLock();
        await child.exited;
      }
    },
  );
});
