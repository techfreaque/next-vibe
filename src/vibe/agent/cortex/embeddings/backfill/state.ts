import "server-only";

/**
 * The one run of the backfill, kept in platform_kv: a restart or a deploy ends
 * the work but not the count, the money spent or the place it was at.
 */
import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { platformKv } from "../../db";

const KEY = "cortex_backfill";
/** A run writes at least this often; silent for longer, it was cut off. */
const SILENT_MS = 120_000;

const runSchema = z.object({
  id: z.string(),
  fill: z.boolean(),
  state: z.enum(["running", "done", "stopped", "costLimit"]),
  /** Drop every vector first. Switched off once that is done. */
  force: z.boolean(),
  limitUsd: z.number(),
  /** The last account that was finished. */
  cursor: z.string().nullable(),
  /** Written at, in ms. */
  beat: z.number(),
  accounts: z.number(),
  accountsTotal: z.number(),
  chats: z.number(),
  uploads: z.number(),
  searches: z.number(),
  gens: z.number(),
  skills: z.number(),
  tasks: z.number(),
  vectors: z.number(),
  copiedText: z.number(),
  failed: z.number(),
  /** Counted: estimate. Filled: what the provider charged. */
  costUsd: z.number(),
});
export type BackfillRun = z.output<typeof runSchema>;

export async function readRun(): Promise<BackfillRun | null> {
  const [row] = await db
    .select({ value: platformKv.value })
    .from(platformKv)
    .where(eq(platformKv.key, KEY))
    .limit(1);
  const run = row ? runSchema.parse(JSON.parse(row.value)) : null;
  return run?.state === "running" && Date.now() - run.beat > SILENT_MS
    ? { ...run, state: "stopped" }
    : run;
}

export const EMPTY_RUN: BackfillRun = {
  id: "",
  fill: false,
  state: "running",
  force: false,
  limitUsd: 0,
  cursor: null,
  beat: 0,
  accounts: 0,
  accountsTotal: 0,
  chats: 0,
  uploads: 0,
  searches: 0,
  gens: 0,
  skills: 0,
  tasks: 0,
  vectors: 0,
  copiedText: 0,
  failed: 0,
  costUsd: 0,
};

/**
 * Start, or go on where an unfinished fill ended; its limit covers what it
 * spent before. A count always starts over: half an account would count twice.
 * Null while a run is at work, on whichever server.
 */
export async function claimRun(request: {
  fill: boolean;
  force: boolean;
  limitUsd: number;
}): Promise<BackfillRun | null> {
  const last = await readRun();
  const goOn =
    last !== null &&
    last.fill &&
    request.fill &&
    (last.state === "stopped" || last.state === "costLimit");
  const run: BackfillRun = {
    ...(goOn ? last : EMPTY_RUN),
    ...request,
    force: goOn ? last.force : request.fill && request.force,
    id: crypto.randomUUID(),
    state: "running",
    beat: Date.now(),
  };
  const value = JSON.stringify(run);
  const claimed = await db
    .insert(platformKv)
    .values({ key: KEY, value })
    .onConflictDoUpdate({
      target: platformKv.key,
      set: { value, updatedAt: new Date() },
      setWhere: sql`${platformKv.value}::jsonb->>'state' <> 'running' OR (${platformKv.value}::jsonb->>'beat')::bigint < ${Date.now() - SILENT_MS}`,
    })
    .returning({ key: platformKv.key });
  return claimed.length > 0 ? run : null;
}

/** Save the run. False when it was stopped or taken over meanwhile. */
export async function saveRun(run: BackfillRun): Promise<boolean> {
  const saved = await db
    .update(platformKv)
    .set({
      value: JSON.stringify({ ...run, beat: Date.now() }),
      updatedAt: new Date(),
    })
    .where(
      sql`${platformKv.key} = ${KEY} AND ${platformKv.value}::jsonb->>'id' = ${run.id} AND ${platformKv.value}::jsonb->>'state' = 'running'`,
    )
    .returning({ key: platformKv.key });
  return saved.length > 0;
}

export async function stopRun(): Promise<void> {
  await db
    .update(platformKv)
    .set({
      value: sql`jsonb_set(${platformKv.value}::jsonb, '{state}', '"stopped"')::text`,
      updatedAt: new Date(),
    })
    .where(
      sql`${platformKv.key} = ${KEY} AND ${platformKv.value}::jsonb->>'state' = 'running'`,
    );
}
