/**
 * Saving and reading what holds for the whole installation. These rows exist
 * once per installation, so the test has a database of its own in memory.
 */
import "next-vibe/tooling/testing/env";

import { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, it, mock } from "bun:test";
import { getTableName } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  installationModuleIds,
  usedTables,
} from "next-vibe/core/installation-modules/catalog";
import {
  isCreditSalesOn,
  isWebsiteOn,
  saveModuleSelection,
} from "next-vibe/core/installation-modules/store.server";
import * as actualDatabase from "next-vibe/database";

import { paymentTransactions } from "../../payment/db";
import { LimitMode } from "./enum";
import { scopedTranslation } from "./i18n";
import { CreditLimitsRepository } from "./repository";
import { readLimitSettings } from "./settings";

/** Only the database in memory knows it, so nothing else can be saved over. */
const REVISION = "00000000-0000-4000-8000-0000000000a1";
const pg = new PGlite();
// The mock replaces the module in place, so keep what it had.
const actual = { ...actualDatabase };
void mock.module("next-vibe/database", () => ({ ...actual, db: drizzle(pg) }));

const { t } = scopedTranslation.scopedT(defaultLocale);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE installation_module_settings (
      singleton boolean PRIMARY KEY DEFAULT true,
      disabled text[] NOT NULL,
      revision uuid NOT NULL DEFAULT gen_random_uuid()
    );
    CREATE TABLE credit_limit_settings (
      singleton boolean PRIMARY KEY DEFAULT true,
      time_zone text NOT NULL
    );
    CREATE TABLE credit_limits (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid,
      "window" text NOT NULL,
      amount numeric CHECK (amount >= 0),
      updated_at timestamp NOT NULL DEFAULT now(),
      UNIQUE NULLS NOT DISTINCT (user_id, "window")
    );
    CREATE TABLE credit_limit_requests (decided_at timestamp);
    CREATE TABLE users (id uuid PRIMARY KEY, private_name text, email text);
    INSERT INTO installation_module_settings (disabled, revision)
      VALUES ('{}', '${REVISION}');
    INSERT INTO credit_limit_settings (time_zone) VALUES ('Asia/Tokyo');
  `);
});

it("knows sales by the table that holds the payments", () => {
  expect(usedTables).toEqual([getTableName(paymentTransactions)]);
});

it("leaves an unset default empty and changes one without the others", async () => {
  // Stops before the first write when this is not the database in memory.
  expect((await readLimitSettings()).savedTimeZone).toBe("Asia/Tokyo");
  expect(await CreditLimitsRepository.changeSettings({ week: 50 }, t)).toEqual({
    success: true,
    data: {
      settings: {
        mode: LimitMode.BUY,
        timeZone: "Asia/Tokyo",
        day: null,
        week: 50,
        month: null,
        locked: false,
        openRequests: 0,
        own: [],
      },
    },
  });
  expect(
    await CreditLimitsRepository.changeSettings(
      { day: 5, timeZone: "Europe/Berlin" },
      t,
    ),
  ).toMatchObject({
    data: {
      settings: { day: 5, week: 50, month: null, timeZone: "Europe/Berlin" },
    },
  });
  expect(
    await CreditLimitsRepository.changeSettings({ week: null }, t),
  ).toMatchObject({ data: { settings: { day: 5, week: null, month: null } } });
});

it("asks an administrator where the installation sells no credits", async () => {
  expect(await isWebsiteOn()).toBe(true);
  expect((await readLimitSettings()).mode).toBe(LimitMode.BUY);
  expect(
    await saveModuleSelection(
      REVISION,
      installationModuleIds.filter(
        (id) => id !== "website" && id !== "creditSales",
      ),
    ),
  ).toBe("saved");
  expect(await isWebsiteOn()).toBe(false);
  expect(await isCreditSalesOn()).toBe(false);
  expect((await readLimitSettings()).mode).toBe(LimitMode.ASK);
});
