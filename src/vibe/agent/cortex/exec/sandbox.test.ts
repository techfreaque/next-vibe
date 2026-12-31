/**
 * What a command may do when its turn works in a project folder. The project is
 * a throwaway one under `.tmp/`: beside it lies what must stay as it is.
 */

import "server-only";

import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join, relative } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { withProjectFolder } from "next-vibe/core/project-scope";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { ensureLocalMachine } from "@/ssh/connections/local-machine";
import { sshConnections } from "@/ssh/db";

import { hasBubblewrap } from "../../ai-stream/providers/native-agent/bubblewrap";
import type { NativeSandboxMode } from "../../ai-stream/providers/native-agent/options/schema";
import execEndpoint, { type CortexExecResponseOutput } from "./definition";
import { drainSessionPool } from "./pool";

const root = join(process.cwd(), ".tmp", "sandbox-test");
mkdirSync(join(root, "project", ".git", "hooks"), { recursive: true });
const base = realpathSync(root);
const project = join(base, "project");
const outside = join(base, "outside.txt");
const link = join(project, "link.txt");
writeFileSync(outside, "untouched");
writeFileSync(join(project, "inside.txt"), "old");
if (!existsSync(link)) {
  symlinkSync(outside, link);
}

let admin: JwtPrivatePayloadType;
const thread = crypto.randomUUID();

function context(sandbox: NativeSandboxMode | null): ToolExecutionContext {
  return {
    ...makeHeadlessContext(undefined, thread, "UTC"),
    ...(sandbox && { projectFolder: { path: project, sandbox } }),
  };
}

function run(
  sandbox: NativeSandboxMode | null,
  command: string,
  more: { path?: string; terminalId?: string } = {},
): Promise<ResponseType<CortexExecResponseOutput>> {
  return sendTestRequest({
    toolExecutionContext: context(sandbox),
    endpoint: execEndpoint.POST,
    data: { path: "/ssh/local-machine", command, timeoutMs: 20_000, ...more },
    user: admin,
  });
}

async function output(
  sandbox: NativeSandboxMode | null,
  command: string,
): Promise<CortexExecResponseOutput> {
  const result = await run(sandbox, command);
  if (!result.success) {
    expect.unreachable(result.message);
  }
  return result.data;
}

describe.skipIf(!hasBubblewrap())("a command in a project folder", () => {
  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    await ensureLocalMachine(admin.id);
  });
  afterAll(drainSessionPool);

  it("starts there, changes files and runs programs", async () => {
    const result = await output(
      "workspace-write",
      "pwd; echo new > inside.txt; cat inside.txt; bun --version; echo x > /tmp/scratch && echo temp-ok",
    );
    expect(result).toMatchObject({ exitCode: 0, cwd: project });
    expect(result.output).toContain("temp-ok");
    expect(readFileSync(join(project, "inside.txt"), "utf8")).toBe("new\n");
  });

  it("writes nothing outside: not by .., a link, a move or a child", async () => {
    for (const command of [
      "echo bad > ../outside.txt",
      `echo bad > ${outside}`,
      "echo bad > link.txt",
      "mv inside.txt ../moved.txt",
      "mv ../outside.txt ./taken.txt",
      "bash -c 'cd .. && echo bad > outside.txt'",
      `touch ${homedir()}/vibe-sandbox-test`,
      // A hook would run outside at the next commit.
      "echo bad > .git/hooks/pre-commit",
      "mv .git .git-old",
    ]) {
      expect([command, (await output("workspace-write", command)).exitCode]).not
        .toEqual([command, 0]);
    }
    expect(readFileSync(outside, "utf8")).toBe("untouched");
    expect(existsSync(join(base, "moved.txt"))).toBe(false);
    expect(existsSync(join(homedir(), "vibe-sandbox-test"))).toBe(false);
    expect(existsSync(join(project, ".git", "hooks", "pre-commit"))).toBe(false);
  });

  it("keeps a command there that a tool of the run starts without the folder", async () => {
    const result = await withProjectFolder(
      { path: project, sandbox: "read-only" },
      () => run(null, "pwd; echo bad > more.txt; echo code=$?"),
    );
    expect(result).toMatchObject({ success: true, data: { cwd: project } });
    expect(result.success && result.data.output).toContain("code=1");
  });

  it("writes nothing at all in a read-only run", async () => {
    writeFileSync(join(project, "inside.txt"), "kept");
    const result = await output(
      "read-only",
      "cat inside.txt; echo bad > inside.txt; echo code=$?; touch more.txt; echo code=$?",
    );
    expect(result.output).toContain("kept");
    expect(result.output.match(/code=1/g)).toHaveLength(2);
    expect(readFileSync(join(project, "inside.txt"), "utf8")).toBe("kept");
  });

  it("has no network and sees no keys, sockets or other processes", async () => {
    const result = await output(
      "workspace-write",
      [
        "timeout 5 bash -c 'echo > /dev/tcp/127.0.0.1/22' 2>/dev/null; echo local=$?",
        "echo interfaces=$(ls /sys/class/net 2>/dev/null | wc -l) $(tail -n +3 /proc/net/dev | cut -d: -f1 | tr -d ' ')",
        `echo keys=$(ls -A ${homedir()}/.ssh ${homedir()}/.claude 2>/dev/null | grep -v : | wc -w)`,
        `echo env=$(cat ${process.cwd()}/.env 2>/dev/null | wc -c)`,
        "echo run=$(ls -A /run | wc -l)",
        `echo server=$(ps -eo pid 2>/dev/null | grep -cw ${process.pid})`,
      ].join("; "),
    );
    expect(result.output).not.toContain("local=0");
    expect(result.output).toMatch(/interfaces=\d+ lo\b/);
    for (const nothing of ["keys=0", "env=0", "run=0", "server=0"]) {
      expect(result.output).toContain(nothing);
    }
  });

  it("sees the project, the system and the tools, nothing else", async () => {
    const stored = join(process.cwd(), "chat-data", ".secrets-sandbox-test");
    mkdirSync(join(process.cwd(), "chat-data"), { recursive: true });
    writeFileSync(stored, "a stored key");
    writeFileSync(join(base, ".env"), "KEY=decoy");
    try {
      const result = await output(
        "workspace-write",
        [
          `echo home=$(ls -A ${homedir()} | tr '\\n' ' ')`,
          `echo beside=$(ls -A ${base} | tr '\\n' ' ')`,
          `echo stored=$(cat ${stored} ${base}/.env ${process.cwd()}/package.json 2>/dev/null | wc -c)`,
          `echo scratch=$(cat ${homedir()}/.vibe/* 2>/dev/null | wc -c) $(ls -A ${homedir()}/.cache | wc -l)`,
          "echo shadow=$(ls /etc/shadow /etc/ssh 2>/dev/null | wc -l)",
          "echo top=$(ls -A / | tr '\\n' ' ')",
          "git --version; bun --version; node --version; whoami",
        ].join("; "),
      );
      const line = (name: string): string[] =>
        new RegExp(`^${name}=(.*)$`, "m")
          .exec(result.output.replaceAll("\r", ""))?.[1]
          ?.trim()
          .split(" ") ?? [];
      const top = relative(homedir(), project).split("/")[0] ?? "";
      const scratch = [".cache", ".vibe"];
      const tools = [".bun", ".cargo", ".deno", ".local", ".nvm", ".pyenv"];
      expect(
        line("home").filter(
          (name) =>
            ![top, ...tools, ...scratch, ".rustup", ".volta"].includes(name),
        ),
      ).toEqual([]);
      expect(line("beside")).toEqual(["project"]);
      expect(line("stored")).toEqual(["0"]);
      expect(line("scratch")).toEqual(["0", "0"]);
      expect(line("shadow")).toEqual(["0"]);
      expect(line("top")).not.toContain("root");
      expect(result).toMatchObject({ exitCode: 0 });
      expect(result.output).toContain("git version");
    } finally {
      unlinkSync(stored);
    }
  });

  it("does not borrow the terminal of a run with more rights", async () => {
    const free = await output(null, "pwd");
    const writer = await output("workspace-write", "pwd");
    for (const [sandbox, terminalId] of [
      ["workspace-write", free.terminalId],
      ["read-only", writer.terminalId],
    ] as const) {
      expect(await run(sandbox, "pwd", { terminalId })).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    expect(
      await run("workspace-write", "pwd", { terminalId: writer.terminalId }),
    ).toMatchObject({ success: true });
    expect(free.terminalId).not.toBe(writer.terminalId);
  });

  it("does not reach another machine", async () => {
    const label = `sandbox-test-${thread.slice(0, 8)}`;
    const created = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: (await import("@/ssh/connections/create/definition")).default.POST,
      data: {
        label,
        host: "203.0.113.7",
        port: 22,
        username: "nobody",
        authType: (await import("@/ssh/enum")).SshAuthType.PASSWORD,
        secret: "x",
      },
      user: admin,
    });
    expect(created).toMatchObject({ success: true });
    try {
      expect(
        await run("workspace-write", "id", { path: `/ssh/${label}` }),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    } finally {
      await db.delete(sshConnections).where(eq(sshConnections.label, label));
    }
  });

  it("goes where it wants with full access, starting in the folder", async () => {
    const result = await output(
      "danger-full-access",
      `pwd; ls ${base}/outside.txt`,
    );
    expect(result).toMatchObject({ exitCode: 0, cwd: project });
  });

  it("ends with its children when the turn is stopped", async () => {
    const stop = new AbortController();
    const mark = `4${Date.now() % 100_000}`;
    setTimeout(() => stop.abort(), 700);
    const result = await sendTestRequest({
      toolExecutionContext: {
        ...context("workspace-write"),
        abortSignal: stop.signal,
      },
      endpoint: execEndpoint.POST,
      data: {
        path: "/ssh/local-machine",
        command: `bash -c 'trap "" INT; sleep ${mark}; sleep ${mark}'`,
        timeoutMs: 20_000,
      },
      user: admin,
    });
    expect(result).toMatchObject({ data: { exitCode: 130 } });
    await Bun.sleep(1500);
    expect((await output(null, `pgrep -fx "sleep ${mark}"`)).output).toBe("");
  }, 20_000);
});
