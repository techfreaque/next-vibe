import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatThreads } from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { clearStreamingState } from "./stream";

const logger = createEndpointLogger(false, defaultLocale);
let owner: Awaited<ReturnType<typeof createE2ECreditUser>>;

beforeAll(async () => {
  owner = await createE2ECreditUser("stream-release", 0);
});
afterAll(async () => {
  await owner.remove();
});

async function runningThread(runId: string): Promise<string> {
  const [thread] = await db
    .insert(chatThreads)
    .values({
      userId: owner.user.id,
      rootFolderId: DefaultFolderId.PRIVATE,
      title: "Release after a lost connection",
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: runId,
    })
    .returning({ id: chatThreads.id });
  return thread?.id ?? "";
}

const claimOf = async (
  id: string,
): Promise<{ state: string; runId: string | null } | undefined> =>
  (
    await db
      .select({
        state: chatThreads.streamingState,
        runId: chatThreads.streamingRunId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, id))
  )[0];

/** The next thread update finds its connection broken. */
function loseNextUpdate(): ReturnType<typeof spyOn> {
  return spyOn(db, "update").mockImplementationOnce(() => {
    const lost = Object.assign(new Error("Connection terminated"), {
      code: "ECONNRESET",
    });
    // oxlint-disable-next-line restricted/no-throw -- the driver throws here
    throw lost;
  });
}

it("releases the thread although the final write lost its connection", async () => {
  const runId = crypto.randomUUID();
  const id = await runningThread(runId);
  const update = loseNextUpdate();
  try {
    const result = await clearStreamingState(id, logger, owner.user, runId);
    expect(result.superseded).toBeUndefined();
    expect(await claimOf(id)).toEqual({
      state: ThreadStreamingState.IDLE,
      runId: null,
    });
  } finally {
    update.mockRestore();
  }
});

it("leaves a newer run alone when it repeats the release", async () => {
  const id = await runningThread("older-run");
  const update = loseNextUpdate();
  try {
    const ended = clearStreamingState(id, logger, owner.user, "older-run");
    // The next run takes the thread before the release is repeated.
    await db.execute(
      `UPDATE chat_threads SET streaming_run_id = 'newer-run' WHERE id = '${id}'`,
    );
    expect(await ended).toMatchObject({ superseded: true });
    expect(await claimOf(id)).toEqual({
      state: ThreadStreamingState.STREAMING,
      runId: "newer-run",
    });
  } finally {
    update.mockRestore();
  }
});
