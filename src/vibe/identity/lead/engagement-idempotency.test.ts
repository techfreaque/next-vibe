/**
 * A tracked engagement resent with the same client request id (the first
 * delivery lost its response in transit) leaves one row and moves nothing twice.
 */

import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import * as database from "next-vibe/database";
import { EngagementTypes } from "next-vibe/identity/lead/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

const pg = new PGlite();
void mock.module("next-vibe/database", () => ({ ...database, db: drizzle(pg) }));
void mock.module("../../database", () => ({ ...database, db: drizzle(pg) }));

const leadId = "00000000-0000-4000-9000-000000000001";
const otherLeadId = "00000000-0000-4000-9000-000000000002";

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE leads (
      id uuid PRIMARY KEY,
      last_engagement_at timestamp,
      updated_at timestamp,
      emails_opened integer NOT NULL DEFAULT 0,
      emails_clicked integer NOT NULL DEFAULT 0
    );
    CREATE TABLE lead_engagements (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lead_id uuid NOT NULL REFERENCES leads(id),
      campaign_id uuid,
      engagement_type text NOT NULL,
      ip_address text,
      user_agent text,
      metadata jsonb NOT NULL DEFAULT '{}',
      client_request_id text,
      timestamp timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX uq_lead_engagements_client_request
      ON lead_engagements (lead_id, client_request_id) WHERE client_request_id IS NOT NULL;
    INSERT INTO leads (id) VALUES ('${leadId}'), ('${otherLeadId}');
  `);
});

async function record(
  lead: string,
  clientRequestId: string | undefined,
  type: typeof EngagementTypes.FORM_SUBMIT | typeof EngagementTypes.EMAIL_OPEN = EngagementTypes.FORM_SUBMIT,
): Promise<{ id: string } | null> {
  const { LeadsRepository } = await import("./repository");
  const { scopedTranslation } = await import("./i18n");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const result = await LeadsRepository.recordEngagementInternal(
    { leadId: lead, engagementType: type, clientRequestId, metadata: { formId: "shown" } },
    createEndpointLogger(false, defaultLocale),
    t,
  );
  return result.success ? { id: result.data.id } : null;
}

async function rows(lead: string): Promise<number> {
  const { rows: found } = await pg.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM lead_engagements WHERE lead_id = $1",
    [lead],
  );
  return found[0]?.n ?? 0;
}

describe("engagement delivery with a client request id", () => {
  test("a duplicate delivery leaves one row and answers with the stored one", async () => {
    const first = await record(leadId, "req-onboarding-0001");
    const again = await record(leadId, "req-onboarding-0001");
    expect(first).not.toBeNull();
    expect(again?.id).toBe(first?.id);
    expect(await rows(leadId)).toBe(1);
  });

  test("another event, another lead, or no id each stores its own row", async () => {
    await record(leadId, "req-onboarding-0002");
    await record(otherLeadId, "req-onboarding-0001");
    await record(leadId, undefined);
    await record(leadId, undefined);
    expect(await rows(leadId)).toBe(4);
    expect(await rows(otherLeadId)).toBe(1);
  });

  test("a resent email open counts once", async () => {
    await record(otherLeadId, "req-open-0001", EngagementTypes.EMAIL_OPEN);
    await record(otherLeadId, "req-open-0001", EngagementTypes.EMAIL_OPEN);
    const { rows: lead } = await pg.query<{ n: number }>(
      "SELECT emails_opened AS n FROM leads WHERE id = $1",
      [otherLeadId],
    );
    expect(lead[0]?.n).toBe(1);
  });
});
