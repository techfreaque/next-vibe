/**
 * What a command gives back from a persistent terminal: the local shell of this
 * computer and a shell behind SSH, which here is a test server in this process
 * that starts a real bash.
 */

import "server-only";

import { type ChildProcess, spawn } from "node:child_process";
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { announceAnswered } from "next-vibe/execute-tool/repository/remote-wake-ups";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  clearLocalBroadcast,
  registerLocalBroadcast,
} from "next-vibe/realtime/core/local-broadcast";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import ssh2 from "ssh2";

import { ConnectionCreateRepository } from "@/ssh/connections/create/repository";
import { sshConnections } from "@/ssh/db";
import { ExecBackend, SshAuthType } from "@/ssh/enum";

import { ensureLocalConnection } from "../mounts/ssh";
import execEndpoint, { type CortexExecResponseOutput } from "./definition";
import { drainSessionPool, sessionPool } from "./pool";

const label = `terminal-test-${crypto.randomUUID().slice(0, 8)}`;
const shells: ChildProcess[] = [];
let admin: JwtPrivatePayloadType;
let server: ssh2.Server;

function startSshServer(): Promise<number> {
  server = new ssh2.Server(
    { hostKeys: [ssh2.utils.generateKeyPairSync("ed25519").private] },
    (client) => {
      client.on("error", () => undefined);
      client.on("authentication", (auth) =>
        auth.method === "password" && auth.password === label
          ? auth.accept()
          : auth.reject(["password"]),
      );
      client.on("session", (accept) => {
        const session = accept();
        session.on("pty", (acceptPty) => acceptPty?.());
        session.on("shell", (acceptShell) => {
          const stream = acceptShell();
          // `-e`: the exit code of the shell, as sshd reports it.
          const shell = spawn(
            "script",
            ["-q", "-e", "-c", "bash --norc", "/dev/null"],
            { stdio: ["pipe", "pipe", "pipe"] },
          );
          shells.push(shell);
          // As sshd does: the end of the channel hangs the terminal up.
          stream.on("close", () => shell.kill("SIGHUP"));
          stream.pipe(shell.stdin);
          shell.stdout.pipe(stream, { end: false });
          shell.on("close", (code) => {
            stream.exit(code ?? 1);
            stream.end();
          });
        });
      });
    },
  );
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve(typeof address === "object" && address ? address.port : 0);
    });
  });
}

async function run(
  slug: string,
  command: string,
  {
    signal,
    ...options
  }: { workingDir?: string; timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<CortexExecResponseOutput> {
  const result = await sendTestRequest({
    toolExecutionContext: signal && makeHeadlessContext(signal, undefined, "UTC"),
    endpoint: execEndpoint.POST,
    data: { path: `/ssh/${slug}`, command, timeoutMs: 8000, ...options },
    user: admin,
  });
  expect(result.success, JSON.stringify(result)).toBe(true);
  return result.success
    ? result.data
    : {
        output: "",
        exitCode: -1,
        cwd: "",
        backend: ExecBackend.LOCAL,
        truncated: false,
      };
}

/** A command no other test and no other run has. */
function nap(): string {
  return `sleep 5${Math.random().toString().slice(2, 12)}`;
}

function isRunning(command: string): boolean {
  return readdirSync("/proc").some((pid) => {
    try {
      const line = readFileSync(`/proc/${pid}/cmdline`, "utf8");
      return line.replaceAll("\0", " ").trim() === command;
    } catch {
      return false;
    }
  });
}

async function until(isTrue: () => boolean): Promise<void> {
  const deadline = Date.now() + 5000;
  while (!isTrue()) {
    expect(Date.now()).toBeLessThan(deadline);
    await Bun.sleep(30);
  }
}

beforeAll(async () => {
  admin = await resolveTestAdminUser();
  await ensureLocalConnection(
    admin.id,
    admin.roles.includes(UserPermissionRole.ADMIN),
  );
  const port = await startSshServer();
  const encryptedSecret = ConnectionCreateRepository.encryptSecret(label);
  expect(encryptedSecret).toBeString();
  await db.insert(sshConnections).values({
    userId: admin.id,
    label,
    host: "127.0.0.1",
    port,
    username: "test",
    authType: SshAuthType.PASSWORD,
    encryptedSecret: encryptedSecret ?? "",
  });
});

afterAll(async () => {
  drainSessionPool();
  for (const shell of shells) {
    shell.kill();
  }
  server.close();
  await db.delete(sshConnections).where(eq(sshConnections.label, label));
});

describe.each(["local-machine", label])("a terminal on %s", (slug) => {
  it("waits for the command and gives back only its output", async () => {
    const first = await run(slug, "sleep 0.5; echo done; echo oops >&2");
    expect(first).toMatchObject({ exitCode: 0, truncated: false });
    expect(first.output).toBe("done\noops");
    expect(first.cwd).toStartWith("/");
  });

  it("reports the exit code and stays open", async () => {
    const failed = await run(slug, "MINE=kept; (exit 3)");
    expect(failed.exitCode).toBe(3);
    const next = await run(slug, 'echo "$MINE"');
    expect(next.output).toBe("kept");
    expect(next.terminalId).toBe(failed.terminalId);
  });

  it("remembers the folder", async () => {
    expect((await run(slug, "cd /usr/bin")).cwd).toBe("/usr/bin");
    expect((await run(slug, "pwd")).output).toBe("/usr/bin");
    const moved = await run(slug, "pwd", { workingDir: "/tmp" });
    expect(moved).toMatchObject({ output: "/tmp", cwd: "/tmp", exitCode: 0 });
    const missing = await run(slug, "echo no", { workingDir: "/not/there" });
    expect(missing.exitCode).toBe(1);
    expect(missing.output).not.toContain("no\n");
    expect(missing.output).toContain("/not/there");
  });

  it("runs quotes, tabs, long lines and several lines as written", async () => {
    const long = "x".repeat(6000);
    const command = `cat <<'EOF'\nit's\t"$HOME" !! \\n ü\nEOF\n# a note\nprintf %s '${long}' | wc -c`;
    expect((await run(slug, command)).output).toBe(
      `it's\t"$HOME" !! \\n ü\n6000`,
    );
    const broken = await run(slug, "echo 'open");
    expect(broken.exitCode).not.toBe(0);
    expect((await run(slug, "echo fine")).output).toBe("fine");
  });

  it("keeps output that looks like a prompt", async () => {
    const shown = await run(slug, "echo 'user@host:~$ ls'; echo '$ '");
    expect(shown.output).toBe("user@host:~$ ls\n$");
  });

  it("stops a command at its time limit and stays usable", async () => {
    const slow = await run(slug, "echo begun; sleep 30", { timeoutMs: 600 });
    expect(slow).toMatchObject({ exitCode: 124, output: "begun" });
    const next = await run(slug, "echo after");
    expect(next).toMatchObject({ exitCode: 0, output: "after" });
    expect(next.terminalId).toBe(slow.terminalId);
  });

  it("opens a new terminal when a command cannot be stopped", async () => {
    const deaf = await run(slug, "trap '' INT; sleep 30", { timeoutMs: 600 });
    expect(deaf.exitCode).toBe(124);
    const next = await run(slug, "echo after");
    expect(next.output).toBe("after");
    expect(next.terminalId).not.toBe(deaf.terminalId);
  });

  it("stops a command and its children with the turn, and stays usable", async () => {
    const { terminalId } = await run(slug, "echo before");
    const turn = new AbortController();
    const [first, second] = [nap(), nap()];
    const stopped = run(slug, `echo begun; (${second} &); ${first}`, {
      signal: turn.signal,
    });
    await until(() => isRunning(first) && isRunning(second));
    const waiting = run(slug, "echo never", { signal: turn.signal });
    await Bun.sleep(200);
    turn.abort();
    expect(await stopped).toMatchObject({ exitCode: 130, output: "begun" });
    expect(await waiting).toMatchObject({ exitCode: 130, output: "" });
    await until(() => !isRunning(first));
    const next = await run(slug, "echo after");
    expect(next).toMatchObject({ output: "after", terminalId });
  });

  it("stops a child that ignores Ctrl+C", async () => {
    const turn = new AbortController();
    const child = nap();
    const deaf = run(slug, `sh -c "trap '' INT; ${child}; ${child}"`, {
      signal: turn.signal,
    });
    await until(() => isRunning(child));
    turn.abort();
    expect((await deaf).exitCode).toBe(130);
    await until(() => !isRunning(child));
    expect((await run(slug, "echo after")).output).toBe("after");
  });

  it("gives commands sent together their own output", async () => {
    const results = await Promise.all(
      ["a", "b", "c"].map((name) => run(slug, `sleep 0.2; echo ${name}`)),
    );
    expect(results.map(({ output }) => output)).toEqual(["a", "b", "c"]);
  });

  it("reports a command that closes the shell, then opens a new one", async () => {
    const closed = await run(slug, "echo bye; exit 7");
    expect(closed.exitCode).toBe(7);
    // An interactive shell says "exit" when it goes.
    expect(closed.output).toStartWith("bye");
    const next = await run(slug, "echo again");
    expect(next).toMatchObject({ exitCode: 0, output: "again" });
    expect(next.terminalId).not.toBe(closed.terminalId);
  });
});

it("leaves nothing in the background when a local command is stopped", async () => {
  const kept = nap();
  await run("local-machine", `${kept} & echo kept`);
  const turn = new AbortController();
  const [left, deaf] = [nap(), nap()];
  const stopped = run(
    "local-machine",
    `(${left} &); sh -c "trap '' INT HUP TERM; ${deaf}" & sleep 9`,
    { signal: turn.signal },
  );
  await until(() => isRunning(left) && isRunning(deaf));
  turn.abort();
  await stopped;
  await until(() => !isRunning(deaf));
  // What an earlier command left running on purpose goes on.
  expect(isRunning(kept)).toBe(true);
  drainSessionPool();
});

it("shows a local command no key or password of this server", async () => {
  drainSessionPool();
  process.env["TERMINAL_TEST_API_KEY"] = "secret-value";
  try {
    const { output } = await run("local-machine", "env | cut -d= -f1 | sort");
    const names = output.split("\n");
    expect(names).toContain("PATH");
    expect(names).toContain("HOME");
    expect(names.filter((name) => /KEY|SECRET|TOKEN|PASS|DATABASE|NODE_ENV/.test(name))).toEqual([]);
    console.info(`env names of a command: ${names.join(" ")}`);
  } finally {
    delete process.env["TERMINAL_TEST_API_KEY"];
    drainSessionPool();
  }
});

it("goes on after its turn as a task, until the chat is stopped", async () => {
  // Puts the signals on the in-process bus, as in the process with the hub.
  registerLocalBroadcast({
    broadcastToAll: () => undefined,
    broadcastBatch: () => undefined,
    isChannelLive: () => false,
    closeConnectorSocket: () => undefined,
  });
  const turn = new AbortController();
  const taskId = `escalated-${crypto.randomUUID()}`;
  const settled = Promise.withResolvers<boolean>();
  const child = nap();
  const parked = await sendTestRequest({
    toolExecutionContext: {
      ...makeHeadlessContext(turn.signal, undefined, "UTC"),
      escalateToTask: () =>
        Promise.resolve({
          taskId,
          onComplete: (result) => {
            settled.resolve(result.success);
            return Promise.resolve();
          },
        }),
    },
    endpoint: execEndpoint.POST,
    data: { path: "/ssh/local-machine", command: child, timeoutMs: 120_000 },
    user: admin,
  });
  expect(parked.success && parked.data.output).toContain(taskId);
  await until(() => isRunning(child));
  // The turn parks: that is no Stop.
  turn.abort();
  await Bun.sleep(300);
  expect(isRunning(child)).toBe(true);

  announceAnswered(taskId, [], admin, createEndpointLogger(false, defaultLocale));
  expect(await settled.promise).toBe(true);
  clearLocalBroadcast();
  await until(() => !isRunning(child));
});

it("reports the shell status when both halves of its frame drain before close", async () => {
  drainSessionPool();
  const { PATH } = process.env;
  const bin = mkdtempSync(join(tmpdir(), "terminal-test-"));
  try {
    // The test releases each write and the final close after observing its drain.
    writeFileSync(
      join(bin, "script"),
      String.raw`#!/bin/bash
IFS= read -r
IFS= read -r input
[[ $input =~ BEGIN_([0-9a-f]+) ]] || exit 1
id=${"$"}{BASH_REMATCH[1]}
printf '\n__VIBE_BEGIN_%s\n\n__VIBE_END_%s:0:/tmp:__\n' "$id" "$id"
IFS= read -r input
[[ $input =~ BEGIN_([0-9a-f]+) ]] || exit 1
id=${"$"}{BASH_REMATCH[1]}
printf '\n__VIBE_BEGIN_%s\nready\n__VIBE_END_%s:0:/tmp:__\n' "$id" "$id"
IFS= read -r input
[[ $input =~ BEGIN_([0-9a-f]+) ]] || exit 1
printf '\n__VIBE_BEGIN_%s\nbye\n__VIBE_END_SHE' "${"$"}{BASH_REMATCH[1]}"
IFS= read -r
printf 'LL:7:/tmp:__\n'
IFS= read -r
exit 0
`,
      { mode: 0o700 },
    );
    process.env["PATH"] = `${bin}:${PATH}`;
    const first = await run("local-machine", "echo ready");
    const session = first.terminalId && sessionPool.get(first.terminalId);
    if (!session || session.kind !== "local") {
      return expect.unreachable("Expected a local terminal");
    }

    const drain = session.drainOutput;
    let printed = "";
    let writes = 0;
    session.drainOutput = () => {
      const output = drain();
      printed += output;
      if (writes === 0 && printed.endsWith("__VIBE_END_SHE")) {
        writes++;
        session.proc.stdin?.write("\n");
      }
      if (writes === 1 && printed.endsWith("__VIBE_END_SHELL:7:/tmp:__\n")) {
        writes++;
        session.proc.stdin?.write("\n");
      }
      return output;
    };
    const closed = await run("local-machine", "echo bye; exit 7");
    expect(writes).toBe(2);
    expect(closed).toMatchObject({ output: "bye", exitCode: 7 });

    process.env["PATH"] = PATH;
    const next = await run("local-machine", "echo again");
    expect(next).toMatchObject({ output: "again", exitCode: 0 });
    expect(next.terminalId).not.toBe(first.terminalId);
  } finally {
    process.env["PATH"] = PATH;
    drainSessionPool();
    rmSync(bin, { recursive: true });
  }
});

it("works on a slim image, where the shell has no pseudo terminal", async () => {
  drainSessionPool();
  const { PATH, SHELL } = process.env;
  const bin = mkdtempSync(join(tmpdir(), "terminal-test-"));
  for (const tool of ["base64", "sleep"]) {
    symlinkSync(`/usr/bin/${tool}`, join(bin, tool));
  }
  process.env["PATH"] = bin;
  process.env["SHELL"] = "/bin/sh";
  try {
    const first = await run("local-machine", "sleep 0.2; echo slim; (exit 4)");
    expect(first).toMatchObject({ output: "slim", exitCode: 4 });
    const slow = await run("local-machine", "sleep 3", { timeoutMs: 300 });
    expect(slow.exitCode).toBe(124);
    expect((await run("local-machine", "exit 5")).exitCode).toBe(5);
    expect((await run("local-machine", "echo again")).output).toBe("again");
  } finally {
    process.env["PATH"] = PATH;
    process.env["SHELL"] = SHELL;
    drainSessionPool();
    rmSync(bin, { recursive: true });
  }
});
