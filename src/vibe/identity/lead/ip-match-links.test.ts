import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import * as database from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { LeadStatus } from "./enum";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({ ...database, db }));
void mock.module("../../database", () => ({ ...database, db }));

afterAll(() => pg.close());

it("chains same-IP guest leads linearly, skips bots/accounts/existing links, and caps at 1000", async () => {
  const { LeadsRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  await pg.exec(`
    CREATE TABLE leads (
      id uuid PRIMARY KEY,
      ip_address text NOT NULL,
      status text NOT NULL,
      is_bot boolean NOT NULL DEFAULT false,
      email text,
      converted_user_id uuid,
      metadata jsonb NOT NULL DEFAULT '{}',
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE user_lead_links (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL,
      lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE
    );
    CREATE TABLE lead_lead_links (
      lead_id_1 uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      lead_id_2 uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      link_reason text NOT NULL,
      UNIQUE (lead_id_1, lead_id_2)
    );
  `);
  await pg.query(
    `INSERT INTO leads (id, ip_address, status, created_at)
     SELECT gen_random_uuid(), '192.0.2.1', $1, now() - ((50 - g) * interval '1 second')
     FROM generate_series(1, 50) AS g`,
    [LeadStatus.WEBSITE_USER],
  );
  // Ineligible leads on the same IP: bot, email, converted, user-linked
  await pg.query(
    `INSERT INTO leads (id, ip_address, status, is_bot, email, converted_user_id)
     VALUES
       (gen_random_uuid(), '192.0.2.1', $1, true, NULL, NULL),
       (gen_random_uuid(), '192.0.2.1', $1, false, 'user@example.com', NULL),
       (gen_random_uuid(), '192.0.2.1', $1, false, NULL, gen_random_uuid())`,
    [LeadStatus.WEBSITE_USER],
  );
  const linkedToUser = await pg.query<{ id: string }>(
    `INSERT INTO leads (id, ip_address, status)
     VALUES (gen_random_uuid(), '192.0.2.1', $1)
     RETURNING id`,
    [LeadStatus.WEBSITE_USER],
  );
  await pg.query(
    "INSERT INTO user_lead_links (user_id, lead_id) VALUES (gen_random_uuid(), $1)",
    [linkedToUser.rows[0]?.id],
  );

  const existing = await pg.query<{ id: string }>(
    `SELECT id FROM leads
     WHERE is_bot = false AND email IS NULL AND converted_user_id IS NULL
       AND id <> $1
     ORDER BY created_at, id
     LIMIT 2`,
    [linkedToUser.rows[0]?.id],
  );
  const [first, second] = existing.rows.map(({ id }) => id);
  expect(first).toBeDefined();
  expect(second).toBeDefined();
  // Live provisioning may have stored either orientation.
  await pg.query("INSERT INTO lead_lead_links VALUES ($1, $2, 'ip_match')", [
    second,
    first,
  ]);

  const candidates = await LeadsRepository.findLeadPairsByIp(30, logger, t);
  expect(candidates.success).toBe(true);
  if (!candidates.success) {
    return;
  }
  // 50 eligible leads form a 49-edge chain; 1 edge is already linked -> 48 pairs.
  expect(candidates.data).toHaveLength(48);
  const [canonical1, canonical2] =
    (first ?? "") < (second ?? "") ? [first, second] : [second, first];
  expect(candidates.data).not.toContainEqual({
    leadId1: canonical1,
    leadId2: canonical2,
  });

  const removed = candidates.data[0]?.leadId1;
  await pg.query("DELETE FROM leads WHERE id = $1", [removed]);
  const remaining = candidates.data.filter(
    ({ leadId1, leadId2 }) => leadId1 !== removed && leadId2 !== removed,
  );
  expect(remaining.length).toBeLessThan(48);
  const linked = await LeadsRepository.insertIpMatchLinks(
    candidates.data,
    logger,
    t,
  );
  expect(linked.success && linked.data).toBe(remaining.length);
  const repeated = await LeadsRepository.insertIpMatchLinks(
    candidates.data,
    logger,
    t,
  );
  expect(repeated.success && repeated.data).toBe(0);

  // Batch size cap: 1,200 leads on one shared IP return at most 1,000 chain pairs.
  await pg.query(
    `INSERT INTO leads (id, ip_address, status, created_at)
     SELECT gen_random_uuid(), '198.51.100.9', $1, now() - ((1200 - g) * interval '1 second')
     FROM generate_series(1, 1200) AS g`,
    [LeadStatus.WEBSITE_USER],
  );
  const capped = await LeadsRepository.findLeadPairsByIp(30, logger, t);
  expect(capped.success).toBe(true);
  if (!capped.success) {
    return;
  }
  expect(capped.data).toHaveLength(1_000);
});
