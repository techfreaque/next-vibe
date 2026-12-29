/** Where a message sent during a native run ends up in the chat. */

import { afterAll, beforeAll, expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { asc, eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatMessages, chatThreads } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import { NativeRunJournal } from "../../../providers/native-agent/supervision/journal";
import {
  createPrivateDirectory,
  nativeSupervisionPaths,
} from "../../../providers/native-agent/supervision/paths";
import { LocalStreamRuns } from "../../../repository/run-state/local-stream-runs";
import { nativeClaimFields, nativeClaimGuard } from "./claim";
import { flushLocalNativeChatSteers, flushNativeChatSteers } from "./steer";

const workspaceRoot = mkdtempSync(join(tmpdir(), "native-steer-"));
const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};

beforeAll(async () => {
  await db.insert(users).values({
    id: user.id,
    email: `${user.id}@example.com`,
    password: "x",
    privateName: "Test",
    publicName: "Test",
    locale: defaultLocale,
  });
});

afterAll(async () => {
  await db.delete(users).where(eq(users.id, user.id));
  rmSync(workspaceRoot, { recursive: true, force: true });
});

async function startRun(): Promise<{
  fence: { threadId: string; runId: string; ownerKey: string };
  question: string;
  write: (role: string, parentId: string) => Promise<string>;
  send: (text: string) => string;
  chain: () => Promise<string[]>;
}> {
  const fence = {
    threadId: crypto.randomUUID(),
    runId: crypto.randomUUID(),
    ownerKey: user.id,
  };
  const question = crypto.randomUUID();
  const sequenceId = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id: fence.threadId,
    userId: user.id,
    title: "Steering",
    rootFolderId: DefaultFolderId.PRIVATE,
    streamingState: ThreadStreamingState.STREAMING,
    streamingRunId: fence.runId,
  });
  await db.insert(chatMessages).values({
    id: question,
    threadId: fence.threadId,
    role: ChatMessageRole.USER,
    content: "question",
  });
  const key = { ...fence, attempt: 0 as const };
  const paths = nativeSupervisionPaths(workspaceRoot, key);
  if (!paths) {
    expect.unreachable("no supervision paths");
  }
  createPrivateDirectory(join(workspaceRoot, "supervision"));
  createPrivateDirectory(paths.dir);
  NativeRunJournal.create(paths).close();
  LocalStreamRuns.register({
    ...fence,
    rootFolderId: DefaultFolderId.PRIVATE,
    controller: new AbortController(),
  });
  LocalStreamRuns.bindNative(fence.threadId, fence.runId, workspaceRoot, 0);
  return {
    fence,
    question,
    write: async (role, parentId): Promise<string> => {
      const id = crypto.randomUUID();
      await db.insert(chatMessages).values({
        id,
        threadId: fence.threadId,
        role:
          role === "tool" ? ChatMessageRole.TOOL : ChatMessageRole.ASSISTANT,
        content: role,
        parentId,
        sequenceId,
      });
      return id;
    },
    send: (text): string => {
      const requestId = crypto.randomUUID();
      const journal = NativeRunJournal.open(paths);
      journal?.saveSteerIntent({
        requestId,
        text,
        parentId: question,
        authorName: null,
      });
      const command = { type: "steer" as const, requestId, text };
      journal?.admitControl(command);
      journal?.finishControl(command, "accepted");
      journal?.close();
      return requestId;
    },
    chain: async (): Promise<string[]> => {
      const rows = await db
        .select()
        .from(chatMessages)
        .where(eq(chatMessages.threadId, fence.threadId))
        .orderBy(asc(chatMessages.createdAt));
      const path: string[] = [];
      let at: string | null = null;
      for (;;) {
        const next = rows.filter((row) => row.parentId === at);
        expect(next.length).toBeLessThan(2);
        const [row] = next;
        if (!row) {
          expect(path).toHaveLength(rows.length);
          return path;
        }
        path.push(row.content ?? "");
        at = row.id;
      }
    },
  };
}

it("puts a message where the run reads it, whoever stored it first", async () => {
  const run = await startRun();
  const placed = new Set<string>();
  const place = (messageId: string): Promise<string | null> =>
    flushLocalNativeChatSteers(run.fence, user, logger, { messageId, placed });

  // Sent before the first answer row, stored by the sender.
  const early = run.send("early");
  await flushLocalNativeChatSteers(run.fence, user, logger);
  expect(await run.chain()).toEqual(["question", "early"]);
  expect(await place(run.question)).toBe(early);
  const first = await run.write("answer", early);
  const tool = await run.write("tool", first);

  // Sent while a tool runs: the sender shows it at the end, the run keeps it there.
  const late = run.send("late");
  await flushLocalNativeChatSteers(run.fence, user, logger);
  expect(await place(tool)).toBe(late);
  await run.write("answer", late);

  expect(await place(late)).toBeNull();
  expect(await run.chain()).toEqual([
    "question",
    "early",
    "answer",
    "tool",
    "late",
    "answer",
  ]);
  const [row] = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.id, late));
  expect(row?.sequenceId).toBeNull();
});

it("moves a message the sender stored beside the answer into the chain", async () => {
  const run = await startRun();
  const sent = run.send("sent");
  await flushLocalNativeChatSteers(run.fence, user, logger);
  const answer = await run.write("answer", run.question);
  const placed = new Set<string>();
  await flushLocalNativeChatSteers(run.fence, user, logger, {
    messageId: answer,
    placed,
  });
  await run.write("answer", sent);
  expect(await run.chain()).toEqual(["question", "answer", "sent", "answer"]);
});

it("puts messages above the one answer recovery writes", async () => {
  const run = await startRun();
  const answer = await run.write("answer", run.question);
  run.send("one");
  run.send("two");
  const [thread] = await db
    .select(nativeClaimFields)
    .from(chatThreads)
    .where(nativeClaimGuard(run.fence));
  if (!thread) {
    expect.unreachable("no claim");
  }
  for (let again = 0; again < 2; again++) {
    await flushNativeChatSteers({ thread, user, logger, answerId: answer });
    expect(await run.chain()).toEqual(["question", "one", "two", "answer"]);
  }
});
