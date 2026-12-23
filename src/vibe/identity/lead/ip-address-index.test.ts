import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it } from "bun:test";

import { LeadStatus } from "./enum";

const pg = new PGlite();

afterAll(() => pg.close());

it("serves IP-match window ordering and point IP lookups via idx_leads_ip_address_created_at_id", async () => {
  await pg.exec(`
    CREATE TABLE leads (
      id uuid PRIMARY KEY,
      email text,
      ip_address text,
      status text NOT NULL,
      is_bot boolean NOT NULL DEFAULT false,
      converted_user_id uuid,
      metadata jsonb NOT NULL DEFAULT '{}',
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_leads_ip_address_created_at_id"
      ON "leads" USING btree ("ip_address", "created_at", "id")
      WHERE "leads"."ip_address" IS NOT NULL;
    CREATE TABLE user_lead_links (
      lead_id uuid NOT NULL
    );
    CREATE INDEX idx_user_lead_links_lead_id ON user_lead_links (lead_id);
    CREATE TABLE lead_lead_links (
      lead_id_1 uuid NOT NULL,
      lead_id_2 uuid NOT NULL,
      link_reason text NOT NULL,
      UNIQUE (lead_id_1, lead_id_2)
    );
    CREATE INDEX idx_lead_lead_links_lead2_lead1
      ON lead_lead_links (lead_id_2, lead_id_1);
  `);

  await pg.query(
    `INSERT INTO leads (id, ip_address, status, created_at)
     SELECT
       gen_random_uuid(),
       '198.51.100.' || (g % 250)::text || '.' || ((g / 250) % 10)::text,
       $1,
       now() - ((g % 1000)::text || ' seconds')::interval
     FROM generate_series(1, 2500) AS g`,
    [LeadStatus.WEBSITE_USER],
  );
  await pg.exec("ANALYZE leads; ANALYZE user_lead_links; ANALYZE lead_lead_links");

  // Point lookup (used by CreditRepository.getOrCreateLeadByIp and tracking)
  // picks the index even at 2,500 rows with default planner settings.
  const pointPlan = await pg.query<{ "QUERY PLAN": string }>(
    `EXPLAIN SELECT id FROM leads WHERE ip_address = '198.51.100.1.0' LIMIT 1`,
  );
  const pointPlanText = pointPlan.rows.map((r) => r["QUERY PLAN"]).join("\n");
  expect(pointPlanText).toContain("idx_leads_ip_address_created_at_id");

  // With seqscan disabled (simulating prod's ~760k-row leads table), the
  // window query streams directly from idx_leads_ip_address_created_at_id in
  // (ip_address, created_at, id) order with no Sort node.
  await pg.exec("SET enable_seqscan = off");
  try {
    const windowPlan = await pg.query<{ "QUERY PLAN": string }>(
      `EXPLAIN
       WITH ordered AS (
         SELECT
           l.id,
           l.ip_address,
           LAG(l.id) OVER (
             PARTITION BY l.ip_address
             ORDER BY l.created_at, l.id
           ) AS prev_id
         FROM leads l
         WHERE l.ip_address IS NOT NULL
           AND l.status = $1
           AND l.is_bot = false
           AND l.email IS NULL
           AND l.converted_user_id IS NULL
           AND l.created_at > now() - interval '30 days'
           AND COALESCE(l.metadata->>'ipLinkExempt', 'false') <> 'true'
           AND NOT EXISTS (
             SELECT 1 FROM user_lead_links ull
             WHERE ull.lead_id = l.id
           )
       )
       SELECT
         LEAST(o.prev_id, o.id) AS lead_id1,
         GREATEST(o.prev_id, o.id) AS lead_id2,
         o.ip_address
       FROM ordered o
       WHERE o.prev_id IS NOT NULL
         AND NOT EXISTS (
           SELECT 1 FROM lead_lead_links lll
           WHERE lll.lead_id_1 = o.prev_id AND lll.lead_id_2 = o.id
         )
         AND NOT EXISTS (
           SELECT 1 FROM lead_lead_links lll
           WHERE lll.lead_id_1 = o.id AND lll.lead_id_2 = o.prev_id
         )
       LIMIT 1000`,
      [LeadStatus.WEBSITE_USER],
    );
    const windowPlanText = windowPlan.rows
      .map((r) => r["QUERY PLAN"])
      .join("\n");
    expect(windowPlanText).toContain("idx_leads_ip_address_created_at_id");
    expect(windowPlanText).not.toContain("Sort Key:");
  } finally {
    await pg.exec("RESET enable_seqscan");
  }
});
