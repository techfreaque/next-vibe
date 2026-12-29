/**
 * Project customer = user: a project that picks a platform account (listed
 * from the users table by the customer picker) stores the one contact record
 * linked to that account, created on first use. A contact partner is stored
 * as is; another company's partner and, outside the platform seller, a user
 * account are refused.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";

import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const seller = crypto.randomUUID();
const shop = crypto.randomUUID();
const buyer = crypto.randomUUID();
const partner = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (
      id uuid PRIMARY KEY, email text NOT NULL, private_name text NOT NULL, public_name text NOT NULL
    );
    CREATE TABLE payment_accounting_offers (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, active boolean
    );
    ${CONTACT_PARTNERS_TEST_DDL}
    ALTER TABLE contact_partners
      ADD CONSTRAINT uq_contact_partners_company_user UNIQUE (company_id, user_id);
    INSERT INTO payment_accounting_offers (company_id, active) VALUES ('${seller}', true);
    INSERT INTO users VALUES ('${buyer}', 'buyer@example.com', '', 'bea');
    INSERT INTO contact_partners (id, company_id, name, is_customer)
      VALUES ('${partner}', '${seller}', 'Acme Ltd', true);
  `);
});

afterAll(async () => {
  await pg.close();
});

describe("project customer", () => {
  it("stores a contact partner of the company as is", async () => {
    const { db } = await import("next-vibe/database");
    const { prepareProjectValues } = await import("../project/shared/write");
    const prepared = await prepareProjectValues(
      db,
      seller,
      null,
      { name: "Website", partnerId: partner },
      defaultLocale,
    );
    expect(prepared.success).toBe(true);
    expect(prepared.success && prepared.data.partnerId).toBe(partner);
  });

  it("resolves a picked user account to its one linked contact record", async () => {
    const { db } = await import("next-vibe/database");
    const { prepareProjectValues } = await import("../project/shared/write");
    const first = await prepareProjectValues(
      db,
      seller,
      null,
      { name: "Retainer", partnerId: buyer },
      defaultLocale,
    );
    const update = await prepareProjectValues(
      db,
      seller,
      { id: crypto.randomUUID(), startDate: null, endDate: null },
      { partnerId: buyer },
      defaultLocale,
    );
    expect(first.success).toBe(true);
    expect(update.success).toBe(true);
    const firstId = first.success ? first.data.partnerId : null;
    expect(firstId).toBeTruthy();
    expect(firstId).not.toBe(buyer);
    expect(update.success && update.data.partnerId).toBe(firstId);
    const rows = await pg.query<{ id: string; name: string; email: string }>(
      "SELECT id, name, email FROM contact_partners WHERE user_id = $1",
      [buyer],
    );
    expect(rows.rows).toEqual([
      { id: firstId ?? "", name: "bea", email: "buyer@example.com" },
    ]);
  });

  it("refuses another company's partner and user accounts outside the platform seller", async () => {
    const { db } = await import("next-vibe/database");
    const { prepareProjectValues } = await import("../project/shared/write");
    for (const partnerId of [partner, buyer]) {
      const prepared = await prepareProjectValues(
        db,
        shop,
        null,
        { name: "Other", partnerId },
        defaultLocale,
      );
      expect(prepared).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const rows = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM contact_partners WHERE company_id = $1",
      [shop],
    );
    expect(rows.rows[0]?.count).toBe(0);
  });

  it("keeps a cleared customer cleared", async () => {
    const { db } = await import("next-vibe/database");
    const { prepareProjectValues } = await import("../project/shared/write");
    const prepared = await prepareProjectValues(
      db,
      seller,
      { id: crypto.randomUUID(), startDate: null, endDate: null },
      { partnerId: null },
      defaultLocale,
    );
    expect(prepared.success && prepared.data.partnerId).toBeNull();
  });
});
