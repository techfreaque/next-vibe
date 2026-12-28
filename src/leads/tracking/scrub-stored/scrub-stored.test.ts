/**
 * Rows stored before the log filter knew their secrets: counted, cleaned in
 * batches, and a second pass finds nothing. Runs against the dev DB.
 */

import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import * as pause from "next-vibe/agent/chat/storage/move-inline-attachments/pause";
import {
  createE2EUser,
  deleteE2EUser,
} from "next-vibe/agent/chat/testing/e2e-seed";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { errorLogs } from "next-vibe/logger/error-monitor/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ScrubStoredInput, ScrubStoredOutput } from "./definition";
import { scrubStored } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
// The last ids there are, so that a batch reads these rows and nothing else.
const ids = [1, 2, 3]
  .map(
    (last) =>
      `ffffffff-ffff-4fff-bfff-${crypto.randomUUID().slice(24, 35)}${last}`,
  )
  .toSorted();
const typed = "what the person typed";
const query = `Failed query: insert into "chat_messages" values ($1)\nparams: ${typed}`;

async function scrub(
  input: Partial<ScrubStoredInput>,
): Promise<ScrubStoredOutput> {
  const result = await scrubStored(
    {
      part: "errorRows",
      dryRun: true,
      scanLimit: 100,
      cursor: "error_logs:ffffffff-ffff-4fff-bfff-000000000000",
      ...input,
    },
    defaultLocale,
    logger,
  );
  return result.success ? result.data : expect.unreachable(result.message);
}

beforeAll(async () => {
  // Whether this machine is busy right now is not what this test asks.
  spyOn(pause, "moveHasToWait").mockResolvedValue(null);
  const [first = "", second = "", third = ""] = ids;
  await db.insert(errorLogs).values([
    {
      id: first,
      message: "Run failed",
      metadata: [{ error: `${query} | cause: too long`, attempt: 2 }],
      recentEvidence: [{ cause: query }],
      fingerprint: first,
    },
    {
      id: second,
      message: "Failed at https://example.test/user/verify-email/private",
      metadata: [],
      fingerprint: second,
    },
    { id: third, message: "Nothing to hide", metadata: [], fingerprint: third },
  ]);
});

afterAll(async () => {
  mock.restore();
  await db.delete(errorLogs).where(inArray(errorLogs.id, ids));
});

it("counts each kind, cleans in batches and finds nothing the second time", async () => {
  const read = () =>
    db
      .select({
        message: errorLogs.message,
        metadata: errorLogs.metadata,
        evidence: errorLogs.recentEvidence,
      })
      .from(errorLogs)
      .where(inArray(errorLogs.id, ids))
      .orderBy(errorLogs.id);
  const before = await read();
  expect(await scrub({})).toMatchObject({
    checked: 3,
    typedValues: 1,
    links: 1,
    changed: 0,
    nextCursor: null,
  });
  expect(await read()).toEqual(before);

  const batch = await scrub({ dryRun: false, scanLimit: 1 });
  expect(batch).toMatchObject({
    checked: 1,
    changed: 1,
    nextCursor: `error_logs:${ids[0]}`,
  });
  expect(
    await scrub({ dryRun: false, cursor: batch.nextCursor ?? undefined }),
  ).toMatchObject({ checked: 2, changed: 1, failed: 0, nextCursor: null });

  const after = await read();
  expect(JSON.stringify(after)).not.toContain(typed);
  expect(JSON.stringify(after)).not.toContain("verify-email/private");
  expect(JSON.stringify(after[0])).toContain("cause: too long");
  expect(after[2]).toEqual(before[2]);
  expect(await scrub({})).toMatchObject({ typedValues: 0, links: 0 });
});

it("cleans the link of a lead and goes on with the next table", async () => {
  const account = await createE2EUser(
    `e2e-scrub-${crypto.randomUUID().slice(0, 8)}@example.invalid`,
  );
  try {
    const { leadId } = account.user;
    await db
      .update(leads)
      .set({ metadata: { url: "/user/reset-password/private", created: true } })
      .where(eq(leads.id, leadId));
    const before = (BigInt(`0x${leadId.replaceAll("-", "")}`) - BigInt(1))
      .toString(16)
      .padStart(32, "0")
      .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
    expect(
      await scrub({
        part: "leadLinks",
        dryRun: false,
        cursor: `leads:${before}`,
        scanLimit: 1,
      }),
    ).toMatchObject({ checked: 1, links: 1, changed: 1 });
    const [lead] = await db
      .select({ metadata: leads.metadata })
      .from(leads)
      .where(eq(leads.id, leadId));
    expect(JSON.stringify(lead?.metadata)).not.toContain("private");
    expect(lead?.metadata).toMatchObject({ created: true });
    expect(
      await scrub({
        part: "leadLinks",
        cursor: "growth_journeys:ffffffff-ffff-ffff-ffff-ffffffffffff",
      }),
    ).toMatchObject({ checked: 0, nextCursor: null });
  } finally {
    await deleteE2EUser(account);
  }
});
