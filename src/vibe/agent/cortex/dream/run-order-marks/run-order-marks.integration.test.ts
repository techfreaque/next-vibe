import "server-only";

import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import {
  CreditUsageChannel,
  type CreditUsageChannelValue,
} from "@/credits/usage-channel";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { clearRunOrderMarks } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
// A span of its own: other messages of the database must not count.
const start = Date.UTC(2001, 0, 1);
const span = {
  from: new Date(start).toISOString(),
  to: new Date(start + 60 * 60_000).toISOString(),
};
let account: TestUser;

/** One marked message, the steps after it and the channel each step names. */
async function turn(
  minute: number,
  steps: (typeof CreditUsageChannelValue | undefined)[],
  rootFolderId = DefaultFolderId.PRIVATE,
): Promise<string> {
  const threadId = crypto.randomUUID();
  const id = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id: threadId,
    userId: account.user.id,
    title: "Marks",
    rootFolderId,
  });
  await db.insert(chatMessages).values([
    {
      id,
      threadId,
      role: ChatMessageRole.USER,
      content: "Hello",
      authorId: account.user.id,
      metadata: { isRunOrder: true, memoryDisabled: true },
      createdAt: new Date(start + minute * 60_000),
    },
    ...steps.map((usageChannel, step) => ({
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "Answer",
      parentId: id,
      metadata: usageChannel ? { usageChannel } : {},
      createdAt: new Date(start + minute * 60_000 + (step + 1) * 1000),
    })),
  ]);
  return id;
}

async function metadataOf(
  id: string,
): Promise<typeof chatMessages.$inferSelect.metadata | undefined> {
  const [row] = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(eq(chatMessages.id, id));
  return row?.metadata;
}

beforeAll(async () => {
  const created = await createTestUser(
    `run-order-marks-${crypto.randomUUID()}@example.com`,
  );
  if (!created.success) {
    expect.unreachable(created.message);
  }
  account = created.data;
});

afterAll(async () => {
  if (account) {
    await deleteTestUser(account.user.id);
  }
});

it("clears the mark only where a person typed the message", async () => {
  const web = CreditUsageChannel.WEB;
  // Only the last step of a turn may name the channel.
  const typed = await turn(1, [undefined, web]);
  const kept = [
    await turn(2, [web, CreditUsageChannel.AI_TOOL]),
    await turn(3, [CreditUsageChannel.TASK]),
    await turn(4, [web], DefaultFolderId.BACKGROUND),
    await turn(5, [undefined]),
    await turn(6, [CreditUsageChannel.UNKNOWN]),
    await turn(7, []),
  ];
  const outside = await turn(61, [web]);
  const counts = { marked: 7, typed: 1, people: 1, byRun: 3, unclear: 3 };

  const dry = await clearRunOrderMarks(
    { ...span, dryRun: true },
    defaultLocale,
    logger,
  );
  expect(dry.success && dry.data).toEqual({ ...counts, cleared: 0 });
  expect((await metadataOf(typed))?.isRunOrder).toBe(true);

  const real = await clearRunOrderMarks(
    { ...span, dryRun: false },
    defaultLocale,
    logger,
  );
  expect(real.success && real.data).toEqual({ ...counts, cleared: 1 });
  expect(await metadataOf(typed)).toEqual({ memoryDisabled: true });
  for (const id of [...kept, outside]) {
    expect((await metadataOf(id))?.isRunOrder).toBe(true);
  }
});
