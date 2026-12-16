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

it("bulk-links a full batch, skips removed leads and reports actual inserts", async () => {
  const { LeadsRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  await pg.exec(`
    CREATE TABLE leads (
      id uuid PRIMARY KEY,
      ip_address text NOT NULL,
      status text NOT NULL,
      metadata jsonb NOT NULL DEFAULT '{}',
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE lead_lead_links (
      lead_id_1 uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      lead_id_2 uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      link_reason text NOT NULL,
      UNIQUE (lead_id_1, lead_id_2)
    );
  `);
  await pg.query(
    `INSERT INTO leads (id, ip_address, status)
     SELECT gen_random_uuid(), '192.0.2.1', $1
     FROM generate_series(1, 50)`,
    [LeadStatus.WEBSITE_USER],
  );

  const existing = await pg.query<{ id: string }>(
    "SELECT id FROM leads ORDER BY id LIMIT 2",
  );
  const [first, second] = existing.rows.map(({ id }) => id);
  expect(first).toBeDefined();
  expect(second).toBeDefined();
  await pg.query("INSERT INTO lead_lead_links VALUES ($1, $2, 'ip_match')", [
    second,
    first,
  ]);

  const candidates = await LeadsRepository.findLeadPairsByIp(30, logger, t);
  expect(candidates.success).toBe(true);
  if (!candidates.success) {
    return;
  }
  expect(candidates.data).toHaveLength(1_000);
  expect(candidates.data).not.toContainEqual({
    leadId1: first,
    leadId2: second,
  });

  const removed = candidates.data[0]?.leadId1;
  await pg.query("DELETE FROM leads WHERE id = $1", [removed]);
  const remaining = candidates.data.filter(
    ({ leadId1, leadId2 }) => leadId1 !== removed && leadId2 !== removed,
  );
  expect(remaining.length).toBeLessThan(1_000);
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
});
