/**
 * What the file tools change when their turn works in a project folder. The
 * project is a throwaway one under `.tmp/`: beside it lies what must stay.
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
import { dirname, join } from "node:path";

import { beforeAll, beforeEach, describe, expect, it } from "bun:test";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { ExecuteToolGuards } from "next-vibe/execute-tool/repository/guards";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as aiTranslation } from "next-vibe/platforms/ai/i18n";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { ensureLocalMachine } from "@/ssh/connections/local-machine";

import type { NativeSandboxMode } from "../../ai-stream/providers/native-agent/options/schema";
import deleteEndpoint from "../delete/definition";
import editEndpoint from "../edit/definition";
import listEndpoint from "../list/definition";
import moveEndpoint from "../move/definition";
import readEndpoint from "../read/definition";
import treeEndpoint from "../tree/definition";
import writeEndpoint from "../write/definition";

const root = join(process.cwd(), ".tmp", "project-files");
mkdirSync(join(root, "project", ".git"), { recursive: true });
mkdirSync(join(root, "elsewhere"), { recursive: true });
const base = realpathSync(root);
const project = join(base, "project");
const outside = join(base, "elsewhere", "outside.txt");
const machine = "/ssh/local-machine";
for (const [target, link] of [
  [outside, "link.txt"],
  [join(base, "elsewhere"), "linked-folder"],
  [join(project, "inside.txt"), "own-link.txt"],
] as const) {
  if (!existsSync(join(project, link))) {
    symlinkSync(target, join(project, link));
  }
}

let admin: JwtPrivatePayloadType;

const context = (sandbox: NativeSandboxMode): ToolExecutionContext => ({
  ...makeHeadlessContext(undefined, undefined, "UTC"),
  projectFolder: { path: project, sandbox },
});

const write = (path: string, sandbox: NativeSandboxMode = "workspace-write") =>
  sendTestRequest({
    toolExecutionContext: context(sandbox),
    endpoint: writeEndpoint.POST,
    data: { path: `${machine}${path}`, content: "written", createParents: false },
    user: admin,
  });

const edit = (path: string, sandbox: NativeSandboxMode = "workspace-write") =>
  sendTestRequest({
    toolExecutionContext: context(sandbox),
    endpoint: editEndpoint.PATCH,
    data: { path: `${machine}${path}`, find: "text", replace: "edited" },
    user: admin,
  });

const move = (
  from: string,
  to: string,
  sandbox: NativeSandboxMode = "workspace-write",
) =>
  sendTestRequest({
    toolExecutionContext: context(sandbox),
    endpoint: moveEndpoint.POST,
    data: { from: `${machine}${from}`, to: `${machine}${to}` },
    user: admin,
  });

const remove = (path: string, sandbox: NativeSandboxMode = "workspace-write") =>
  sendTestRequest({
    toolExecutionContext: context(sandbox),
    endpoint: deleteEndpoint.DELETE,
    data: { path: `${machine}${path}`, recursive: false },
    user: admin,
  });

const read = (path: string) =>
  sendTestRequest({
    toolExecutionContext: context("workspace-write"),
    endpoint: readEndpoint.GET,
    data: { path: `${machine}${path}` },
    user: admin,
  });

const refused = {
  success: false,
  errorType: ErrorResponseTypes.FORBIDDEN,
};

describe("file tools in a project folder", () => {
  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    await ensureLocalMachine(admin.id);
  });
  beforeEach(() => {
    writeFileSync(outside, "text outside");
    writeFileSync(join(project, "inside.txt"), "text inside");
    writeFileSync(join(project, ".git", "config"), "text git");
  });

  it("write, edit, move, delete and read inside", async () => {
    const made = join(project, "new", "deep", "made.txt");
    expect(await write(made)).toMatchObject({ success: true });
    expect(readFileSync(made, "utf8")).toBe("written");
    expect(await edit(join(project, "own-link.txt"))).toMatchObject({
      success: true,
    });
    expect(readFileSync(join(project, "inside.txt"), "utf8")).toBe(
      "edited inside",
    );
    const moved = join(project, "moved.txt");
    expect(await move(made, moved)).toMatchObject({ success: true });
    expect(await read(moved)).toMatchObject({ success: true });
    expect(await remove(moved)).toMatchObject({ success: true });
    expect(existsSync(moved)).toBe(false);
  });

  it("change nothing outside: not by .., a link, a move or in .git", async () => {
    const inside = join(project, "inside.txt");
    for (const path of [
      outside,
      `${project}/../elsewhere/outside.txt`,
      join(project, "link.txt"),
      join(project, "linked-folder", "outside.txt"),
      join(project, ".git", "config"),
    ]) {
      expect([path, await write(path)]).toMatchObject([path, refused]);
      // It has to read first, and outside there is nothing to read.
      expect([path, await edit(path)]).toMatchObject([path, { success: false }]);
      if (path === join(project, "link.txt")) {
        // Moved or deleted, only the link itself changes.
        continue;
      }
      expect(await move(inside, path)).toMatchObject(refused);
      expect(await move(path, join(project, "taken.txt"))).toMatchObject(
        refused,
      );
      expect(await remove(path)).toMatchObject(refused);
    }
    expect(await write(join(project, "linked-folder", "new.txt"))).toMatchObject(
      refused,
    );
    expect(readFileSync(outside, "utf8")).toBe("text outside");
    expect(readFileSync(join(project, ".git", "config"), "utf8")).toBe(
      "text git",
    );
    expect(existsSync(join(project, "taken.txt"))).toBe(false);
  });

  it("change nothing in a read-only run", async () => {
    const inside = join(project, "inside.txt");
    for (const result of [
      await write(inside, "read-only"),
      await edit(inside, "read-only"),
      await move(inside, join(project, "other.txt"), "read-only"),
      await remove(inside, "read-only"),
    ]) {
      expect(result).toMatchObject(refused);
    }
    expect(readFileSync(inside, "utf8")).toBe("text inside");
  });

  it("read no keys and nothing of the running server", async () => {
    for (const path of [join(process.cwd(), ".env"), "/proc/self/environ"]) {
      // What a path without a file has always shown.
      expect(await read(path)).toMatchObject({
        data: { nodeType: "dir", content: expect.stringContaining("(empty)") },
      });
    }
  });

  it("see the project, the system and the tools, nothing else", async () => {
    const stored = join(process.cwd(), "chat-data", "project-files-test.txt");
    mkdirSync(dirname(stored), { recursive: true });
    writeFileSync(stored, "a stored chat");
    const foreignKeys = join(base, "elsewhere", ".env");
    writeFileSync(foreignKeys, "KEY=decoy");
    try {
      for (const path of [
        outside,
        stored,
        foreignKeys,
        join(project, "link.txt"),
        join(process.cwd(), "package.json"),
      ]) {
        for (const named of [path, path.replaceAll("e", "%65")]) {
          const shown = JSON.stringify(await read(named));
          expect([named, shown]).toEqual([
            named,
            expect.not.stringMatching(/"nodeType":"file"|text outside|decoy/),
          ]);
        }
      }
    } finally {
      unlinkSync(stored);
    }
    for (const path of [join(project, "inside.txt"), "/etc/passwd"]) {
      expect([path, await read(path)]).toMatchObject([
        path,
        { data: { nodeType: "file" } },
      ]);
    }
  });

  it("list only what they may read", async () => {
    const list = async (path: string, sandbox: NativeSandboxMode) => {
      const [listed, tree] = await Promise.all([
        sendTestRequest({
          toolExecutionContext: context(sandbox),
          endpoint: listEndpoint.GET,
          data: { path: `${machine}${path}` },
          user: admin,
        }),
        sendTestRequest({
          toolExecutionContext: context(sandbox),
          endpoint: treeEndpoint.GET,
          data: { path: `${machine}${path}`, depth: 2 },
          user: admin,
        }),
      ]);
      return JSON.stringify([listed, tree]);
    };
    const inside = await list(project, "read-only");
    expect(inside).toContain("inside.txt");
    // Links that lead out of the project.
    expect(inside).not.toContain('"link.txt"');
    expect(inside).not.toContain("outside.txt");
    const beside = join(base, "elsewhere");
    expect(await list(beside, "workspace-write")).not.toContain("outside.txt");
    expect(await list(beside, "danger-full-access")).toContain("outside.txt");
  });

  it("change what they want with full access", async () => {
    expect(await write(outside, "danger-full-access")).toMatchObject({
      success: true,
    });
    expect(readFileSync(outside, "utf8")).toBe("written");
  });

  it("reach no machine of another instance", async () => {
    const check = (path: string, sandbox: NativeSandboxMode) =>
      ExecuteToolGuards.checkFolderRestrictions({
        data: {
          toolName: "cortex-exec",
          input: { path, command: "id" },
          callbackMode: "wait",
        },
        toolName: "cortex-exec",
        instanceId: "other",
        toolExecutionContext: context(sandbox),
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        t: aiTranslation.scopedT(defaultLocale).t,
      });
    for (const path of ["/ssh/box", "ssh/box", "/%73sh/box", "/documents/a.md"]) {
      expect(await check(path, "workspace-write")).toMatchObject(refused);
      expect(await check(path, "read-only")).toMatchObject(refused);
    }
    expect(await check("/ssh/box", "danger-full-access")).toBeNull();
  });
});
