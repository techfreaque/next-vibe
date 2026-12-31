/** What an installation has before anybody chose modules, and after a setup without a choice. */
import "next-vibe/tooling/testing/env";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import * as actualDatabase from "next-vibe/database";

import { UserRole } from "../../identity/roles/enum";
import { setupModuleIds } from "./catalog";
import {
  initializeSetupModules,
  isCreditSalesOn,
  readInstallationModulePolicy,
  readSetupModules,
  saveModuleSelection,
  siteModuleIds,
} from "./store.server";

const pg = new PGlite();
const actual = { ...actualDatabase };
void mock.module("next-vibe/database", () => ({ ...actual, db: drizzle(pg) }));

async function addUser(email: string, role: string): Promise<void> {
  const id = crypto.randomUUID();
  await pg.query("INSERT INTO users (id, email) VALUES ($1, $2)", [id, email]);
  await pg.query("INSERT INTO user_roles (user_id, role) VALUES ($1, $2)", [
    id,
    role,
  ]);
}

const savedRows = async (): Promise<number> =>
  (await pg.query("SELECT 1 FROM installation_module_settings")).rows.length;

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE installation_module_settings (
      singleton boolean PRIMARY KEY DEFAULT true,
      disabled text[] NOT NULL,
      revision uuid NOT NULL DEFAULT gen_random_uuid()
    );
    CREATE TABLE users (id uuid PRIMARY KEY, email text NOT NULL);
    CREATE TABLE user_roles (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, role text
    );
    CREATE TABLE payment_transactions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid()
    );
  `);
  // The embedded database starts slowly on a busy machine.
}, 60_000);

beforeEach(async () => {
  await pg.exec(
    "TRUNCATE installation_module_settings, users, user_roles, payment_transactions",
  );
  await addUser("owner@company.test", UserRole.ADMIN);
});

afterAll(() => pg.close());

test("a new installation does not sell credits, also with the seeded accounts", async () => {
  await addUser("demo@example.com", UserRole.CUSTOMER);
  await addUser("info@bakery.example", UserRole.CUSTOMER);
  await initializeSetupModules();
  expect(await isCreditSalesOn()).toBe(false);
  expect(await readSetupModules(await readInstallationModulePolicy())).toEqual(
    siteModuleIds().filter((id) => setupModuleIds.includes(id)),
  );
});

const inUse: [name: string, prepare: () => Promise<void>][] = [
  ["users", () => addUser("customer@company.test", UserRole.CUSTOMER)],
  [
    "sales",
    async () => {
      await pg.exec("INSERT INTO payment_transactions DEFAULT VALUES");
    },
  ],
];
for (const [name, prepare] of inUse) {
  test(`an installation with ${name} and no stored choice keeps selling credits`, async () => {
    await prepare();
    // Nobody does anything: an update alone changes and stores nothing.
    expect(await isCreditSalesOn()).toBe(true);
    expect(await savedRows()).toBe(0);
    // Somebody finishes an old setup without choosing.
    await initializeSetupModules();
    expect(await savedRows()).toBe(1);
    expect(await isCreditSalesOn()).toBe(true);
    const { disabled } = await readInstallationModulePolicy();
    expect(siteModuleIds().filter((id) => disabled.has(id))).toEqual([]);
  });
}

test("a stored choice stays as it is, on and off", async () => {
  await saveModuleSelection(null, ["ai", "creditSales"]);
  await initializeSetupModules();
  expect(await isCreditSalesOn()).toBe(true);
  const { revision } = await readInstallationModulePolicy();
  await saveModuleSelection(revision, ["ai"]);
  await addUser("customer@company.test", UserRole.CUSTOMER);
  await initializeSetupModules();
  const policy = await readInstallationModulePolicy();
  expect(await isCreditSalesOn()).toBe(false);
  expect(await readSetupModules(policy)).toEqual(["ai"]);
});
