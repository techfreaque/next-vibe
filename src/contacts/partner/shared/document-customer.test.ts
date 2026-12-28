/**
 * Customer = user: a sales document, order or deal that picks a platform
 * account (listed from the users table) stores the one contact record linked
 * to that account, created on first use. Only the company that sells the
 * platform reaches user accounts.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { CONTACT_PARTNERS_TEST_DDL } from "../contact-partners-ddl";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

async function load(): Promise<{
  db: typeof import("next-vibe/database").db;
  customerPartnerIdFor: typeof import("./document-customer").customerPartnerIdFor;
  resolveDocumentCustomer: typeof import("./document-customer").resolveDocumentCustomer;
}> {
  const { db } = await import("next-vibe/database");
  const partners = await import("./document-customer");
  return {
    db,
    customerPartnerIdFor: partners.customerPartnerIdFor,
    resolveDocumentCustomer: partners.resolveDocumentCustomer,
  };
}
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
    INSERT INTO users VALUES ('${buyer}', 'buyer@example.com', 'Bea Buyer', 'bea');
    INSERT INTO contact_partners (id, company_id, name, is_customer)
      VALUES ('${partner}', '${seller}', 'Acme Ltd', true);
  `);
});

afterAll(async () => {
  await pg.close();
});

describe("customer partner for a picked id", () => {
  it("returns a partner of the company as is", async () => {
    const { db, customerPartnerIdFor } = await load();
    expect(await customerPartnerIdFor(db, seller, partner)).toBe(partner);
    expect(await customerPartnerIdFor(db, shop, partner)).toBeNull();
  });

  it("links a platform account to one contact record of the seller", async () => {
    const { db, customerPartnerIdFor } = await load();
    const first = await customerPartnerIdFor(db, seller, buyer);
    const second = await customerPartnerIdFor(db, seller, buyer);
    expect(first).toBeTruthy();
    expect(second).toBe(first);
    const rows = await pg.query<{
      id: string;
      name: string;
      email: string;
      is_customer: boolean;
    }>(
      "SELECT id, name, email, is_customer FROM contact_partners WHERE user_id = $1",
      [buyer],
    );
    expect(rows.rows).toEqual([
      {
        id: first ?? "",
        name: "Bea Buyer",
        email: "buyer@example.com",
        is_customer: true,
      },
    ]);
  });

  it("never reaches user accounts from a company that does not sell the platform", async () => {
    const { db, customerPartnerIdFor } = await load();
    expect(await customerPartnerIdFor(db, shop, buyer)).toBeNull();
    const rows = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM contact_partners WHERE company_id = $1",
      [shop],
    );
    expect(rows.rows[0]?.count).toBe(0);
  });

  it("prefills a quote or invoice from the user's contact record", async () => {
    const { db, resolveDocumentCustomer } = await load();
    const customer = await resolveDocumentCustomer(db, buyer, seller);
    expect(customer).toMatchObject({
      name: "Bea Buyer",
      email: "buyer@example.com",
    });
    expect(await resolveDocumentCustomer(db, crypto.randomUUID(), seller)).toBeNull();
  });
});
