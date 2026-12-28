import type { Subprocess } from "bun";
import { describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function checkout(path: string, project: string): void {
  mkdirSync(path);
  mkdirSync(join(path, ".tmp"));
  writeFileSync(join(path, ".env.example"), "");
  writeFileSync(join(path, "package.json"), JSON.stringify({ name: project }));
  writeFileSync(
    join(path, "vibe-runtime.ts"),
    `
      import { writeFileSync } from "node:fs";
      import { claimDevSession } from ${JSON.stringify(import.meta.resolve("./session.ts"))};
      const hermes = process.argv.includes("--hermes");
      const role = hermes ? "hermes" : "atlas";
      const server = Bun.serve({ port: 0, fetch: () => new Response("listening") });
      process.on("SIGTERM", async () => {
        await server.stop(true);
        process.exit(0);
      });
      if (process.argv.includes("--legacy")) {
        writeFileSync(hermes ? ".tmp/.hermes-dev.pid" : ".tmp/.atlas.pid",
          process.pid + "\\nPORT:" + server.port);
      } else if (process.argv.includes("dev")) {
        const error = await claimDevSession({
          role,
          port: server.port,
          checkPorts: async (releasing) => {
            if (releasing.size === 0 && process.argv.includes("--hold")) {
              console.log("locked");
              await new Promise(() => { /* wait for SIGTERM */ });
            }
          },
          onClaim: (marker) => {
            if (process.argv.includes("--print-marker")) console.log(marker);
          },
          log: console.log,
        });
        if (error) {
          console.log(error);
          await server.stop(true);
          process.exit(1);
        }
      }
      console.log("listening:" + server.port);
    `,
  );
}

function launch(cwd: string, args: string[]): {
  child: Subprocess<"ignore", "pipe", "inherit">;
  line: () => Promise<string>;
} {
  const child = Bun.spawn({
    cmd: [process.execPath, "vibe-runtime.ts", ...args],
    cwd,
    env: {
      PATH: process.env["PATH"],
      HOME: process.env["HOME"],
    },
    stdin: "ignore",
    stdout: "pipe",
    stderr: "inherit",
  });
  const reader = child.stdout.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  return {
    child,
    line: async () => {
      while (!buffer.includes("\n")) {
        const next = await reader.read();
        if (next.done) {
          return buffer;
        }
        buffer += decoder.decode(next.value, { stream: true });
      }
      const end = buffer.indexOf("\n");
      const line = buffer.slice(0, end);
      buffer = buffer.slice(end + 1);
      return line;
    },
  };
}

describe.skipIf(process.platform !== "linux")("development sessions", () => {
  it("replaces a server from its own folder only, and leaves other folders, roles and projects alone", async () => {
    const parent = join(process.cwd(), ".tmp", "two-dev-servers-1228");
    mkdirSync(parent, { recursive: true });
    const base = mkdtempSync(join(parent, "session-"));
    const first = join(base, "first");
    const second = join(base, "second");
    const other = join(base, "other");
    const project = `fixture-${crypto.randomUUID()}`;
    checkout(first, project);
    checkout(second, project);
    checkout(other, `${project}-other`);

    const atlas = launch(first, ["dev", "--legacy"]);
    const hermes = launch(second, ["--hermes", "dev"]);
    const unrelated = launch(other, ["dev"]);
    const production = launch(first, ["start"]);
    const children = [atlas.child, hermes.child, unrelated.child, production.child];
    try {
      const [oldPort] = await Promise.all(
        [atlas, hermes, unrelated, production].map((server) => server.line()),
      );
      expect(oldPort).toMatch(/^listening:\d+$/);
      const refused = launch(second, ["dev"]);
      children.push(refused.child);
      const refusal = await refused.line();
      expect(refusal).toContain(`already runs in ${first} on port`);
      expect(refusal).toContain(`PID ${atlas.child.pid}`);
      expect(await refused.child.exited).toBe(1);
      expect(atlas.child.exitCode).toBeNull();

      const replacement = launch(first, ["dev", "--print-marker"]);
      children.push(replacement.child);
      expect(await replacement.line()).toContain(`PID ${atlas.child.pid}`);
      const marker = await replacement.line();
      expect(marker).toMatch(/^[a-f0-9]{64}:atlas$/);
      expect(await replacement.line()).toMatch(/^listening:\d+$/);
      expect(await atlas.child.exited).toBe(0);
      expect(hermes.child.exitCode).toBeNull();
      expect(unrelated.child.exitCode).toBeNull();
      expect(production.child.exitCode).toBeNull();

      // A Next renderer can outlive a killed launcher. Start a fake one with
      // the same inherited role marker and leave it listening after the crash.
      const renderer = Bun.spawn({
        cmd: [
          process.execPath,
          "--eval",
          `import { writeFileSync } from "node:fs";
          writeFileSync("/proc/self/comm", "next-server");
          const server = Bun.serve({ port: 0, fetch: () => new Response("renderer") });
          process.on("SIGTERM", async () => { await server.stop(true); process.exit(0); });
          console.log("ready");`,
        ],
        cwd: first,
        env: { ...process.env, VIBE_DEV_RENDERER_SESSION: marker },
        stdin: "ignore",
        stdout: "pipe",
        stderr: "inherit",
      });
      children.push(renderer);
      const ready = renderer.stdout.getReader();
      expect(new TextDecoder().decode((await ready.read()).value)).toContain("ready");
      ready.releaseLock();
      replacement.child.kill("SIGKILL");
      await replacement.child.exited;
      const beside = launch(second, ["dev"]);
      children.push(beside.child);
      expect(await beside.line()).toContain(`still runs in ${first} (PID ${renderer.pid})`);
      expect(await beside.child.exited).toBe(1);
      expect(renderer.exitCode).toBeNull();
      const holding = launch(first, ["dev", "--hold"]);
      children.push(holding.child);
      expect(await holding.line()).toContain(`renderer (PID ${renderer.pid})`);
      expect(await holding.line()).toBe("locked");
      expect(await renderer.exited).toBe(0);
      const contender = launch(second, ["dev"]);
      children.push(contender.child);
      expect(await contender.line()).toMatch(/Another atlas development launch is in progress/);
      expect(await contender.child.exited).toBe(1);

      holding.child.kill("SIGKILL");
      await holding.child.exited;
      const recovered = launch(second, ["dev"]);
      children.push(recovered.child);
      expect(await recovered.line()).toMatch(/^listening:\d+$/);
    } finally {
      for (const child of children) {
        if (child.exitCode === null && child.signalCode === null) {
          child.kill("SIGTERM");
        }
      }
      await Promise.all(children.map((child) => child.exited));
    }
  });
});
