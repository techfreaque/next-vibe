/**
 * Cancel of a thread whose stream process died.
 *
 * Regression for prod (thread 8c6f5547, 2026-11-11): a deploy restarted the
 * server mid-turn, the thread row stayed `streaming`, and the stop button
 * delivered a cancel to a stream that no longer existed. Nothing emitted
 * stream-finished, so the client sat in "aborting" until its 15s safety
 * timeout. Stop leaves the claim to the shared heartbeat reaper.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { chatThreads } from "../../chat/db";
import { ThreadStreamingState } from "../../chat/enum";
import { CHAT_RUN_HEARTBEAT_MS, CHAT_RUN_LEASE_MS } from "../stale-runs/constants";
import { type SeenLeases, StaleRunReaperRepository } from "../stale-runs/repository";
import cancelEndpoints from "./definition";

const endpoint = cancelEndpoints.POST;
const logger = createEndpointLogger(false, defaultLocale);

async function readState(
  threadId: string,
): Promise<{ state: string | null; runId: string | null }> {
  const [row] = await db
    .select({
      state: chatThreads.streamingState,
      runId: chatThreads.streamingRunId,
    })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  return { state: row?.state ?? null, runId: row?.runId ?? null };
}

/** Test files share a database: another one's sweep may win the claim and still be ending the turn. */
async function settledState(threadId: string): ReturnType<typeof readState> {
  const deadline = Date.now() + 10_000;
  let current = await readState(threadId);
  while (
    current.state !== ThreadStreamingState.IDLE &&
    Date.now() < deadline
  ) {
    await Bun.sleep(50);
    current = await readState(threadId);
  }
  return current;
}

/** Two looks a beat apart, as the worker takes them. */
async function sweepTwice(): Promise<void> {
  const seen: SeenLeases = new Map();
  await StaleRunReaperRepository.reapExpiredLeases(defaultLocale, logger, seen);
  await Bun.sleep(CHAT_RUN_HEARTBEAT_MS);
  await StaleRunReaperRepository.reapExpiredLeases(defaultLocale, logger, seen);
}

describe("POST /agent/ai-stream/cancel - orphaned stream", () => {
  let admin: JwtPrivatePayloadType;
  const threadId = crypto.randomUUID();

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: admin.id,
      leadId: admin.leadId,
      title: "orphan-reap test",
      rootFolderId: DefaultFolderId.PRIVATE,
      // The DB says a stream is live, but no process owns it.
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: `orphan-${threadId}`,
      streamingHeartbeatRunId: `orphan-${threadId}`,
      streamingHeartbeatAt: new Date(Date.now() - CHAT_RUN_LEASE_MS - 1000),
    });
  });

  afterAll(async () => {
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });

  it("clears the streaming state when no live stream finalizes the cancel", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint,
      user: admin,
      data: { threadId },
    });
    expect(res.success, JSON.stringify(res)).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.cancelled).toBe(true);
    expect((await readState(threadId)).state).toBe(
      ThreadStreamingState.ABORTING,
    );

    await sweepTwice();
    const current = await settledState(threadId);
    expect(current.state).toBe(ThreadStreamingState.IDLE);
    expect(current.runId).toBeNull();
  }, 20_000);
});

/**
 * A repeat cancel while the first one is still being finalized (double click,
 * or the client re-sending after an in-flight stream POST) must re-signal the
 * run and keep ABORTING. It used to reset the thread to IDLE and emit
 * stream-finished under a run that was still saving its partial answer.
 */
describe("POST /agent/ai-stream/cancel - repeat cancel while aborting", () => {
  let admin: JwtPrivatePayloadType;
  const threadId = crypto.randomUUID();

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: admin.id,
      leadId: admin.leadId,
      title: "repeat-cancel test",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.ABORTING,
      streamingRunId: `aborting-${threadId}`,
      streamingHeartbeatRunId: `aborting-${threadId}`,
      streamingHeartbeatAt: new Date(),
    });
  });

  afterAll(async () => {
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });

  it("keeps the thread aborting and still reaps it when no run finalizes", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint,
      user: admin,
      data: { threadId },
    });
    expect(res.success, JSON.stringify(res)).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.cancelled).toBe(true);
    const afterCancel = await readState(threadId);
    expect(afterCancel.state).toBe(ThreadStreamingState.ABORTING);
    expect(afterCancel.runId).toBe(`aborting-${threadId}`);

    await sweepTwice();
    expect(await readState(threadId)).toEqual(afterCancel);
    await db.update(chatThreads)
      .set({ streamingHeartbeatAt: new Date(Date.now() - CHAT_RUN_LEASE_MS - 1000) })
      .where(eq(chatThreads.id, threadId));
    await sweepTwice();
    const current = await settledState(threadId);
    expect(current.state).toBe(ThreadStreamingState.IDLE);
    expect(current.runId).toBeNull();
  }, 40_000);
});
