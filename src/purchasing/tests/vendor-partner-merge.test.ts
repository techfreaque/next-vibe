/**
 * Vendors merged into contact partners (migration
 * 20261211150718_vendors_are_contact_partners), replayed on an in-memory
 * PGlite: every vendor ends up as one supplier partner under its own id,
 * references keep pointing at it, purchasing settings move along and the
 * vendor table is gone.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const MERGE_TAG = "20261211150718_vendors_are_contact_partners";

const pg = new PGlite();

const ids = {
  user: "51000000-0000-4000-8000-000000000001",
  company: "51000000-0000-4000-8000-0000000000c1",
  linkedVendor: "51000000-0000-4000-8000-000000000101",
  linkedPartner: "51000000-0000-4000-8000-000000000201",
  sharedVendor: "51000000-0000-4000-8000-000000000102",
  unlinkedVendor: "51000000-0000-4000-8000-000000000103",
  vatVendor: "51000000-0000-4000-8000-000000000104",
  vatPartner: "51000000-0000-4000-8000-000000000204",
  codeVendor: "51000000-0000-4000-8000-000000000105",
  codePartner: "51000000-0000-4000-8000-000000000205",
  childPartner: "51000000-0000-4000-8000-000000000209",
  bill: "51000000-0000-4000-8000-000000000301",
  order: "51000000-0000-4000-8000-000000000401",
  estimate: "51000000-0000-4000-8000-000000000501",
};

function migrationSql(tag: string): string {
  return readFileSync(join(process.cwd(), "drizzle", `${tag}.sql`), "utf8")
    .replaceAll(/CREATE EXTENSION IF NOT EXISTS vector[^;]*;/gi, "")
    .replaceAll(/vector\(\d+\)/gi, "text");
}

interface PartnerRow {
  id: string;
  name: string;
  code: string | null;
  is_vendor: boolean;
  is_customer: boolean;
  parent_id: string | null;
  bank_counterparty_names: string[];
  reverse_charge_services: boolean;
  vendor_payment_terms_days: number | null;
}

let partners: PartnerRow[] = [];

beforeAll(async () => {
  const journal: { entries: Array<{ tag: string }> } = JSON.parse(
    readFileSync(
      join(process.cwd(), "drizzle", "meta", "_journal.json"),
      "utf8",
    ),
  );
  const mergeAt = journal.entries.findIndex((e) => e.tag === MERGE_TAG);
  expect(mergeAt).toBeGreaterThan(0);
  for (const { tag } of journal.entries.slice(0, mergeAt)) {
    await pg.exec(migrationSql(tag));
  }

  await pg.exec(`
    INSERT INTO users (id, email, password, private_name, public_name, locale)
      VALUES ('${ids.user}', 'merge.test@example.com', 'x', 'Test', 'Test', 'en-GLOBAL');
    INSERT INTO companies (id, name, currency, country, type, owner_user_id)
      VALUES ('${ids.company}', 'Merge Co', 'EUR', 'DE', 'enums.companyType.business', '${ids.user}');
    INSERT INTO contact_partners (id, company_id, name, is_vendor, created_at)
      VALUES ('${ids.linkedPartner}', '${ids.company}', 'Linked GmbH', true, now() - interval '2 days');
    INSERT INTO contact_partners (id, company_id, name, is_customer, vat_number)
      VALUES ('${ids.vatPartner}', '${ids.company}', 'Customer with VAT', true, 'DE111222333');
    INSERT INTO contact_partners (id, company_id, name, code, is_customer)
      VALUES ('${ids.codePartner}', '${ids.company}', 'Code owner', 'ACME', true);
    INSERT INTO contact_partners (id, company_id, name, parent_id, kind)
      VALUES ('${ids.childPartner}', '${ids.company}', 'Jane at Linked', '${ids.linkedPartner}', 'enums.partnerKind.person');
    INSERT INTO purchasing_vendors
      (id, company_id, name, partner_id, bank_counterparty_names, reverse_charge_services, default_payment_terms_days, created_at)
      VALUES ('${ids.linkedVendor}', '${ids.company}', 'Linked GmbH', '${ids.linkedPartner}', '["linked gmbh"]', true, 21, now() - interval '2 days');
    INSERT INTO purchasing_vendors (id, company_id, name, partner_id, created_at)
      VALUES ('${ids.sharedVendor}', '${ids.company}', 'Linked again', '${ids.linkedPartner}', now());
    INSERT INTO purchasing_vendors (id, company_id, name, code, email)
      VALUES ('${ids.unlinkedVendor}', '${ids.company}', 'Unlinked Ltd', 'UNL', 'billing@example.com');
    INSERT INTO purchasing_vendors (id, company_id, name, vat_number)
      VALUES ('${ids.vatVendor}', '${ids.company}', 'Vat vendor', 'DE111222333');
    INSERT INTO purchasing_vendors (id, company_id, name, code)
      VALUES ('${ids.codeVendor}', '${ids.company}', 'Code clash', 'ACME');
    INSERT INTO payment_bills (id, company_id, supplier_name, vendor_id, bill_date, metadata)
      VALUES ('${ids.bill}', '${ids.company}', 'Linked GmbH', '${ids.linkedVendor}', now(), '{"vendorId":"${ids.linkedVendor}"}');
    INSERT INTO purchase_orders (id, company_id, vendor_id, po_number, currency, created_by_user_id)
      VALUES ('${ids.order}', '${ids.company}', '${ids.unlinkedVendor}', 'PO-1', 'EUR', '${ids.user}');
    INSERT INTO payment_estimates (id, company_id, estimate_number, partner_id)
      VALUES ('${ids.estimate}', '${ids.company}', 'E-1', '${ids.linkedPartner}');
  `);

  await pg.exec(migrationSql(MERGE_TAG));
  partners = (
    await pg.query<PartnerRow>(
      `SELECT id, name, code, is_vendor, is_customer, parent_id, bank_counterparty_names,
              reverse_charge_services, vendor_payment_terms_days
         FROM contact_partners WHERE company_id = $1`,
      [ids.company],
    )
  ).rows;
});

afterAll(async () => {
  await pg.close();
});

function partner(id: string): PartnerRow | undefined {
  return partners.find((row) => row.id === id);
}

describe("vendors merged into contact partners", () => {
  it("drops the vendor table", async () => {
    const tables = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM information_schema.tables WHERE table_name = 'purchasing_vendors'",
    );
    expect(tables.rows[0]?.count).toBe(0);
  });

  it("re-keys a linked partner to the vendor id and moves the purchasing settings", () => {
    expect(partner(ids.linkedPartner)).toBeUndefined();
    expect(partner(ids.linkedVendor)).toMatchObject({
      name: "Linked GmbH",
      is_vendor: true,
      bank_counterparty_names: ["linked gmbh"],
      reverse_charge_services: true,
      vendor_payment_terms_days: 21,
    });
    // People under the company follow it.
    expect(partner(ids.childPartner)?.parent_id).toBe(ids.linkedVendor);
  });

  it("gives each vendor exactly one partner", () => {
    // Second vendor on a shared partner gets its own record.
    expect(partner(ids.sharedVendor)).toMatchObject({
      name: "Linked again",
      is_vendor: true,
    });
    // Unlinked vendor becomes a supplier partner under its own id.
    expect(partner(ids.unlinkedVendor)).toMatchObject({
      name: "Unlinked Ltd",
      code: "UNL",
      is_vendor: true,
      is_customer: false,
    });
    // Same VAT ID as a customer: that customer is now also the supplier.
    expect(partner(ids.vatPartner)).toBeUndefined();
    expect(partner(ids.vatVendor)).toMatchObject({
      name: "Customer with VAT",
      is_vendor: true,
      is_customer: true,
    });
    // A code another contact already uses is not copied.
    expect(partner(ids.codeVendor)).toMatchObject({
      name: "Code clash",
      code: null,
    });
    expect(partners.filter((row) => row.is_vendor)).toHaveLength(5);
  });

  it("keeps every reference valid", async () => {
    const bill = await pg.query<{ vendor_id: string; meta: string }>(
      "SELECT vendor_id, metadata->>'vendorId' AS meta FROM payment_bills WHERE id = $1",
      [ids.bill],
    );
    expect(bill.rows[0]).toEqual({
      vendor_id: ids.linkedVendor,
      meta: ids.linkedVendor,
    });
    const order = await pg.query<{ name: string }>(
      `SELECT p.name FROM purchase_orders o
         JOIN contact_partners p ON p.id = o.vendor_id WHERE o.id = $1`,
      [ids.order],
    );
    expect(order.rows[0]?.name).toBe("Unlinked Ltd");
    const estimate = await pg.query<{ partner_id: string }>(
      "SELECT partner_id FROM payment_estimates WHERE id = $1",
      [ids.estimate],
    );
    expect(estimate.rows[0]?.partner_id).toBe(ids.linkedVendor);
  });

  it("enforces purchase order vendors on the partner master", async () => {
    await expect(
      pg.query(
        `INSERT INTO purchase_orders (company_id, vendor_id, po_number, currency, created_by_user_id)
         VALUES ($1, gen_random_uuid(), 'PO-2', 'EUR', $2)`,
        [ids.company, ids.user],
      ),
    ).rejects.toThrow();
  });
});
