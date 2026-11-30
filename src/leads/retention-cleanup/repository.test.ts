import { randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { Environment } from "next-vibe/env/env-util";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { LEAD_RETENTION_CLEANUP_TASK_ID } from "./constants";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const originalEnvironment = coreEnv.NODE_ENV;
const originalPreviewMode = coreEnv.IS_PREVIEW_MODE;

const OLD = "2024-01-01T12:00:00Z";
const RECENT = new Date().toISOString();
const user = randomUUID();

// Deleted
const oldGuest = randomUUID();
const pairA = randomUUID();
const pairB = randomUUID();
const ipNeighbor = randomUUID();
// Kept
const recentVisit = randomUUID();
const recentMessage = randomUUID();
const linked = randomUUID();
const viaConverted = randomUUID();
const convertedLead = randomUUID();
const newsletter = randomUUID();
const paid = randomUUID();
const crm = randomUUID();
const published = randomUUID();
const withEmail = randomUUID();
const freshGuest = randomUUID();

const deletable = [oldGuest, pairA, pairB, ipNeighbor];
const keptCandidates = [
  recentVisit,
  recentMessage,
  linked,
  viaConverted,
  newsletter,
  paid,
  crm,
  published,
];

const oldThread = randomUUID();
const recentThread = randomUUID();
const publicThread = randomUUID();
const oldWallet = randomUUID();
const paidWallet = randomUUID();

mock.module("next-vibe/database", () => ({ db: fixtureDb }));

let cleanup: typeof import("./repository").LeadRetentionCleanupRepository.cleanup;

async function count(table: string): Promise<number> {
  const result = await pg.query<{ n: number }>(
    `SELECT count(*)::int AS n FROM ${table}`,
  );
  return result.rows[0]?.n ?? -1;
}

beforeAll(async () => {
  coreEnv.NODE_ENV = Environment.PRODUCTION;
  coreEnv.IS_PREVIEW_MODE = false;
  ({ cleanup } = (await import("./repository")).LeadRetentionCleanupRepository);
  await pg.exec(`
    CREATE TABLE leads (
      id uuid PRIMARY KEY, email text, notes text,
      source text NOT NULL DEFAULT 'enums.leadSource.website',
      status text NOT NULL DEFAULT 'enums.leadStatus.websiteUser',
      converted_user_id uuid, converted_at timestamp, signed_up_at timestamp,
      last_engagement_at timestamp, last_email_sent_at timestamp, uncensored_consent_at timestamp,
      metadata jsonb NOT NULL DEFAULT '{}',
      created_at timestamp NOT NULL DEFAULT '${OLD}', updated_at timestamp NOT NULL DEFAULT '${OLD}'
    );
    CREATE TABLE user_lead_links (lead_id uuid REFERENCES leads ON DELETE CASCADE, user_id uuid, link_reason text);
    CREATE TABLE lead_lead_links (
      lead_id_1 uuid REFERENCES leads ON DELETE CASCADE, lead_id_2 uuid REFERENCES leads ON DELETE CASCADE,
      link_reason text, created_at timestamp NOT NULL DEFAULT '${OLD}', linked_at timestamp NOT NULL DEFAULT '${OLD}'
    );
    CREATE TABLE lead_referrals (lead_id uuid REFERENCES leads ON DELETE CASCADE);
    CREATE TABLE signup_events (lead_id uuid REFERENCES leads ON DELETE CASCADE, type text, occurred_at timestamp NOT NULL DEFAULT '${OLD}');
    CREATE TABLE growth_journeys (
      lead_id uuid REFERENCES leads ON DELETE CASCADE, user_id uuid, signed_up_at timestamp,
      last_touch_at timestamp NOT NULL DEFAULT '${OLD}', updated_at timestamp NOT NULL DEFAULT '${OLD}'
    );
    CREATE TABLE growth_visits (lead_id uuid REFERENCES leads ON DELETE CASCADE, visited_at timestamp NOT NULL);
    CREATE TABLE newsletter_subscriptions (lead_id uuid REFERENCES leads ON DELETE SET NULL, user_id uuid);
    CREATE TABLE credit_wallets (
      id uuid PRIMARY KEY, lead_id uuid REFERENCES leads ON DELETE CASCADE, user_id uuid,
      balance numeric NOT NULL DEFAULT 0, updated_at timestamp NOT NULL DEFAULT '${OLD}'
    );
    CREATE TABLE credit_packs (wallet_id uuid REFERENCES credit_wallets ON DELETE CASCADE);
    CREATE TABLE credit_transactions (
      wallet_id uuid REFERENCES credit_wallets ON DELETE CASCADE, type text NOT NULL,
      journal_entry_id uuid, created_at timestamp NOT NULL DEFAULT '${OLD}'
    );
    CREATE TABLE lifecycle_enrollments (lead_id uuid REFERENCES leads ON DELETE SET NULL, user_id uuid);
    CREATE TABLE emails (lead_id uuid, user_id uuid);
    CREATE TABLE remote_connections (lead_id text);
    CREATE TABLE company_leads (lead_id uuid REFERENCES leads ON DELETE CASCADE);
    CREATE TABLE email_campaigns (lead_id uuid REFERENCES leads ON DELETE CASCADE);
    CREATE TABLE email_send_log (lead_id uuid REFERENCES leads ON DELETE SET NULL);
    CREATE TABLE lead_engagements (lead_id uuid REFERENCES leads ON DELETE CASCADE, timestamp timestamp NOT NULL DEFAULT '${OLD}');
    CREATE TABLE chat_threads (
      id uuid PRIMARY KEY, lead_id uuid REFERENCES leads ON DELETE CASCADE, user_id uuid,
      root_folder_id text NOT NULL DEFAULT 'private', updated_at timestamp NOT NULL DEFAULT '${OLD}'
    );
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), thread_id uuid REFERENCES chat_threads ON DELETE CASCADE,
      updated_at timestamp NOT NULL DEFAULT '${OLD}'
    );
    CREATE TABLE chat_folders (
      lead_id uuid REFERENCES leads ON DELETE CASCADE, user_id uuid,
      root_folder_id text NOT NULL DEFAULT 'private', updated_at timestamp NOT NULL DEFAULT '${OLD}'
    );
    CREATE TABLE thread_share_links (thread_id uuid REFERENCES chat_threads ON DELETE CASCADE);
    CREATE TABLE thread_reports (reporter_lead_id uuid, created_at timestamp NOT NULL DEFAULT '${OLD}');
    CREATE TABLE studio_generations (lead_id uuid REFERENCES leads ON DELETE CASCADE, created_at timestamp NOT NULL DEFAULT '${OLD}');
    CREATE TABLE pending_signups (lead_id uuid REFERENCES leads ON DELETE CASCADE, sent_at timestamp NOT NULL DEFAULT '${OLD}');
    CREATE TABLE frame_exchange_tokens (
      lead_id uuid REFERENCES leads ON DELETE CASCADE,
      created_at timestamp NOT NULL DEFAULT '${OLD}', used_at timestamp
    );
    CREATE TABLE storage_purge_jobs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reason text NOT NULL,
      status text NOT NULL DEFAULT 'pending', user_id uuid,
      lead_ids jsonb NOT NULL DEFAULT '[]', thread_ids jsonb NOT NULL DEFAULT '[]',
      attempts integer NOT NULL DEFAULT 0, files_deleted integer NOT NULL DEFAULT 0,
      bytes_deleted bigint NOT NULL DEFAULT 0, last_error text,
      created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now(),
      completed_at timestamp
    );
  `);
  await pg.query("INSERT INTO leads (id) SELECT unnest($1::uuid[])", [
    [...deletable, ...keptCandidates, convertedLead, withEmail],
  ]);
  await pg.query("INSERT INTO leads (id, created_at, updated_at) VALUES ($1, now(), now())", [
    freshGuest,
  ]);
  await pg.query("UPDATE leads SET email = 'x@example.com' WHERE id = $1", [withEmail]);
  await pg.query("UPDATE leads SET converted_user_id = $2 WHERE id = $1", [convertedLead, user]);

  // oldGuest: a full old footprint that must cascade away.
  await pg.query("INSERT INTO credit_wallets (id, lead_id) VALUES ($1, $2)", [oldWallet, oldGuest]);
  await pg.query(
    "INSERT INTO credit_transactions (wallet_id, type) VALUES ($1, 'enums.transactionType.freeGrant'), ($1, 'enums.transactionType.usage')",
    [oldWallet],
  );
  await pg.query("INSERT INTO chat_threads (id, lead_id) VALUES ($1, $2)", [oldThread, oldGuest]);
  await pg.query("INSERT INTO chat_messages (thread_id) VALUES ($1), ($1)", [oldThread]);
  await pg.query("INSERT INTO growth_visits VALUES ($1, $2)", [oldGuest, OLD]);
  await pg.query("INSERT INTO pending_signups (lead_id) VALUES ($1)", [oldGuest]);
  await pg.query("INSERT INTO frame_exchange_tokens (lead_id) VALUES ($1)", [oldGuest]);
  await pg.query("INSERT INTO studio_generations (lead_id) VALUES ($1)", [oldGuest]);

  // Strong pair of old guests, and an IP neighbour of a fresh guest.
  await pg.query(
    "INSERT INTO lead_lead_links (lead_id_1, lead_id_2, link_reason) VALUES ($1, $2, 'track_page'), ($3, $4, 'ip_match'), ($5, $6, 'referral')",
    [pairA, pairB, ipNeighbor, freshGuest, viaConverted, convertedLead],
  );

  // Kept for activity.
  await pg.query("INSERT INTO growth_visits VALUES ($1, $2)", [recentVisit, RECENT]);
  await pg.query("INSERT INTO chat_threads (id, lead_id) VALUES ($1, $2)", [recentThread, recentMessage]);
  await pg.query("INSERT INTO chat_messages (thread_id, updated_at) VALUES ($1, $2)", [
    recentThread,
    RECENT,
  ]);
  // Kept for other reasons.
  await pg.query("INSERT INTO user_lead_links VALUES ($1, $2, 'login')", [linked, user]);
  await pg.query("INSERT INTO newsletter_subscriptions (lead_id) VALUES ($1)", [newsletter]);
  await pg.query("INSERT INTO credit_wallets (id, lead_id) VALUES ($1, $2)", [paidWallet, paid]);
  await pg.query("INSERT INTO credit_packs VALUES ($1)", [paidWallet]);
  await pg.query("INSERT INTO company_leads VALUES ($1)", [crm]);
  await pg.query("INSERT INTO chat_threads (id, lead_id, root_folder_id) VALUES ($1, $2, 'public')", [
    publicThread,
    published,
  ]);
});

afterAll(async () => {
  coreEnv.NODE_ENV = originalEnvironment;
  coreEnv.IS_PREVIEW_MODE = originalPreviewMode;
  await pg.close();
});

test("dry run counts eligible leads without writing", async () => {
  const result = await cleanup(
    { batchSize: 1, dryRun: true },
    Platform.CLI,
    undefined,
    undefined,
    logger,
    defaultLocale,
  );
  expect(result.success && result.data).toMatchObject({
    eligibleLeads: 4,
    leadsDeleted: 0,
    skippedAccountLinked: 3,
    skippedRecentActivity: 2,
    skippedNewsletter: 1,
    skippedPaidCredits: 1,
    skippedCrm: 1,
    skippedPublished: 1,
    deferred: 0,
    scanComplete: true,
  });
  expect(await count("leads")).toBe(15);
  expect(await count("storage_purge_jobs")).toBe(0);
});

test("only the production lead retention task can delete", async () => {
  const data = { batchSize: 10, dryRun: false };
  const manual = await cleanup(data, Platform.CLI, undefined, undefined, logger, defaultLocale);
  expect(manual.success).toBe(false);
  const otherTask = await cleanup(data, Platform.CRON, "another-task", undefined, logger, defaultLocale);
  expect(otherTask.success).toBe(false);
  coreEnv.IS_PREVIEW_MODE = true;
  try {
    const preview = await cleanup(
      data,
      Platform.CRON,
      LEAD_RETENTION_CLEANUP_TASK_ID,
      undefined,
      logger,
      defaultLocale,
    );
    expect(preview.success).toBe(false);
  } finally {
    coreEnv.IS_PREVIEW_MODE = false;
  }
  expect(await count("leads")).toBe(15);
});

test("deletes old unlinked components with their rows, in capped runs", async () => {
  const run = async (batchSize: number): ReturnType<typeof cleanup> =>
    cleanup(
      { batchSize, dryRun: false },
      Platform.CRON,
      LEAD_RETENTION_CLEANUP_TASK_ID,
      undefined,
      logger,
      defaultLocale,
    );
  const first = await run(1);
  expect(first.success).toBe(true);
  const firstData = first.success ? first.data : undefined;
  expect(firstData?.scanComplete).toBe(false);
  expect(firstData?.leadsDeleted).toBeGreaterThanOrEqual(1);
  expect((firstData?.leadsDeleted ?? 0) + (firstData?.deferred ?? 0)).toBeLessThanOrEqual(4);

  const rest = await run(100);
  expect(rest.success && rest.data).toMatchObject({ scanComplete: true, failed: 0 });
  const total = (firstData?.leadsDeleted ?? 0) + (rest.success ? rest.data.leadsDeleted : 0);
  expect(total).toBe(4);

  const remaining = await pg.query<{ id: string }>("SELECT id FROM leads");
  expect(new Set(remaining.rows.map((row) => row.id))).toEqual(
    new Set([...keptCandidates, convertedLead, withEmail, freshGuest]),
  );
  // Cascades took the old guest's wallet, ledger, thread, messages, visits,
  // pending signup, frame token, studio row and the IP link.
  expect(await count("credit_wallets")).toBe(1);
  expect(await count("credit_transactions")).toBe(0);
  expect(await count("chat_threads")).toBe(2);
  expect(await count("chat_messages")).toBe(1);
  expect(await count("growth_visits")).toBe(1);
  expect(await count("pending_signups")).toBe(0);
  expect(await count("frame_exchange_tokens")).toBe(0);
  expect(await count("studio_generations")).toBe(0);
  expect(await count("lead_lead_links")).toBe(1);

  const jobs = await pg.query<{ reason: string; lead_ids: string[]; user_id: string | null }>(
    "SELECT reason, lead_ids, user_id FROM storage_purge_jobs",
  );
  expect(jobs.rows.every((job) => job.reason === "leadRetention" && job.user_id === null)).toBe(true);
  expect(new Set(jobs.rows.flatMap((job) => job.lead_ids))).toEqual(new Set(deletable));

  const again = await run(100);
  expect(again.success && again.data).toMatchObject({ eligibleLeads: 0, leadsDeleted: 0 });
});
