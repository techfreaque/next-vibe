import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { AccountSubtype } from "../enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const logger = createEndpointLogger(false, defaultLocale);
const advanceNode = crypto.randomUUID();
const bankNode = crypto.randomUUID();
const companyA = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE coa_template_nodes (id uuid PRIMARY KEY, template_id uuid, code text, subtype text);
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, template_node_id uuid,
      code text, subtype text, updated_at timestamp DEFAULT now()
    );
    INSERT INTO coa_template_nodes VALUES
      ('${advanceNode}', gen_random_uuid(), '314', '${AccountSubtype.CURRENT_ASSET}'),
      ('${bankNode}', gen_random_uuid(), '221', '${AccountSubtype.BANK}');
    INSERT INTO account_nodes (company_id, template_node_id, code, subtype) VALUES
      ('${companyA}', '${advanceNode}', '314', '${AccountSubtype.CURRENT_ASSET}'),
      (gen_random_uuid(), '${advanceNode}', '314', '${AccountSubtype.PREPAID}'),
      ('${companyA}', '${bankNode}', '221', '${AccountSubtype.BANK}');
  `);
});

afterAll(async () => {
  await pg.close();
});

test("an existing install picks up subtypes a template gave to existing codes", async () => {
  const { db } = await import("next-vibe/database");
  const { promoteTemplateSubtypes } = await import("../templates/store");
  const template = {
    country: "SK",
    nodes: [
      { code: "314", subtype: AccountSubtype.SUPPLIER_ADVANCE },
      { code: "221", subtype: AccountSubtype.CASH },
    ],
  };
  const stored = [
    { id: advanceNode, code: "314", subtype: AccountSubtype.CURRENT_ASSET },
    { id: bankNode, code: "221", subtype: AccountSubtype.BANK },
  ];
  await promoteTemplateSubtypes(db, logger, template, stored);
  const nodes = await pg.query<{ code: string; subtype: string }>(
    "SELECT code, subtype FROM coa_template_nodes ORDER BY code",
  );
  // Only a generic subtype is narrowed; BANK is never touched.
  expect(nodes.rows).toEqual([
    { code: "221", subtype: AccountSubtype.BANK },
    { code: "314", subtype: AccountSubtype.SUPPLIER_ADVANCE },
  ]);
  const accounts = await pg.query<{ subtype: string }>(
    "SELECT subtype FROM account_nodes WHERE code = '314' ORDER BY subtype",
  );
  // The company that kept the generic subtype follows; a company that
  // retyped the account itself keeps its choice.
  expect(accounts.rows.map((row) => row.subtype).toSorted()).toEqual(
    [AccountSubtype.PREPAID, AccountSubtype.SUPPLIER_ADVANCE].toSorted(),
  );
});
