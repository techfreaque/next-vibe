/**
 * Admission with several Claude accounts, against the real database: the turn
 * gets the account that must be used fastest, unless its own conversation is
 * still warm on another one.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";

import { DefaultFolderId } from "../../../../../core/execution-context";
import { chatThreads } from "../../../../chat/db";
import { claudeAccountDir } from "../../../../coding-agent/providers/claude-code/accounts";
import { recordClaudeQuota } from "../../../../coding-agent/usage/claude-meter";
import { checkNativeAdmissionDecision } from "../../../repository/core/native-quota";
import { resolveClaudeTranscriptPath } from "../claude-session";
import { nativeAgentSessions } from "../db";
import { createNativeTestAdmin } from "./replay-user";

const VARS = [
  "CLAUDE_CONFIG_DIR",
  "PCV_CLAUDE_ACCOUNTS_DIR",
  "PCV_SUBAGENTS_HOME",
] as const;
const saved = VARS.map((name) => [name, process.env[name]] as const);
const cleanups: Array<() => Promise<void>> = [];
let dir = "";
let admin: JwtPrivatePayloadType;

function signIn(path: string, account: string): void {
  mkdirSync(path, { recursive: true });
  writeFileSync(
    join(path, ".claude.json"),
    JSON.stringify({ oauthAccount: { accountUuid: account } }),
  );
}

function measure(account: string, used: number, hoursLeft: number): void {
  recordClaudeQuota(
    account,
    JSON.stringify({
      type: "rate_limit_event",
      rate_limit_info: {
        rateLimitType: "seven_day",
        utilization: used,
        resetsAt: Math.round(Date.now() / 1000 + hoursLeft * 3600),
        status: "allowed",
      },
    }),
  );
}

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "claude-admission-"));
  process.env.CLAUDE_CONFIG_DIR = join(dir, "main");
  process.env.PCV_CLAUDE_ACCOUNTS_DIR = join(dir, "accounts");
  process.env.PCV_SUBAGENTS_HOME = join(dir, "state");
  signIn(join(dir, "main"), "a");
  signIn(join(dir, "accounts", "2"), "b");
  signIn(join(dir, "accounts", "3"), "c");
  // The main account is over pace, 2 must be used faster than 3.
  measure("main", 0.95, 160);
  measure("2", 0.3, 24);
  measure("3", 0.01, 160);
  admin = await createNativeTestAdmin(cleanups);
}, 60_000);

afterAll(async () => {
  for (const cleanup of cleanups.splice(0).toReversed()) {
    await cleanup();
  }
  for (const [name, value] of saved) {
    if (value === undefined) {
      delete process.env[name];
    } else {
      process.env[name] = value;
    }
  }
  rmSync(dir, { recursive: true, force: true });
});

async function admit(threadId: string): Promise<string | undefined> {
  const result = await checkNativeAdmissionDecision({
    providerModel: "claude:claude-haiku-5-5",
    user: admin,
    rootFolderId: DefaultFolderId.PRIVATE,
    isAdmin: true,
    ownerInteractive: true,
    run: { runId: crypto.randomUUID(), threadId },
  });
  expect(result.success && result.data.block).toBeNull();
  return result.success ? result.data.claudeAccount : undefined;
}

it("gives a turn the account to use up first and keeps a warm conversation where it is", async () => {
  const threadId = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id: threadId,
    userId: admin.id,
    title: "Claude accounts",
    rootFolderId: DefaultFolderId.PRIVATE,
  });
  cleanups.push(async () => {
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });
  expect(await admit(threadId)).toBe("2");

  const sessionId = crypto.randomUUID();
  await db.insert(nativeAgentSessions).values({
    threadId,
    instanceId: "test",
    cli: "claude",
    model: "claude-haiku-5-5",
    workspace: dir,
    sessionId,
    status: "idle",
  });
  const transcript = resolveClaudeTranscriptPath(
    dir,
    sessionId,
    claudeAccountDir("3"),
  );
  expect(transcript).toStartWith(join(dir, "accounts", "3"));
  mkdirSync(dirname(transcript ?? ""), { recursive: true });
  writeFileSync(transcript ?? "", "");
  expect(await admit(threadId)).toBe("3");
}, 60_000);

it("looks for the main account's history outside the added accounts", () => {
  const before = process.env.CLAUDE_CONFIG_DIR;
  process.env.CLAUDE_CONFIG_DIR = join(dir, "accounts", "2");
  expect(resolveClaudeTranscriptPath(dir, crypto.randomUUID())).not.toContain(
    join(dir, "accounts"),
  );
  process.env.CLAUDE_CONFIG_DIR = before;
});
