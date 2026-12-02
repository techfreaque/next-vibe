/**
 * Credit history CSV export against the dev DB: the caller's own ledger,
 * labels in the caller's locale, day-range filter, inverted range rejected.
 * Requires the dev DB, like the other credits repository tests.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { scopedTranslation as creditsScoped } from "../../i18n";
import { CreditRepository } from "../../repository";
import { CSV_BOM, utcDay } from "./csv";
import { scopedTranslation } from "./i18n";
import { CreditHistoryExportRepository } from "./repository";

const DE: CountryLanguage = "de-DE";
const logger = createEndpointLogger(false, DE);
const { t } = scopedTranslation.scopedT(DE);
const stamp = Date.now();
const GRANT = 41;

describe("credit history CSV export", () => {
  let owner: TestUser;

  beforeAll(async () => {
    const created = await createTestUser(`credit-export-${stamp}@example.com`);
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    owner = created.data;
    const granted = await CreditRepository.addUserCredits(
      owner.user.id,
      GRANT,
      "permanent",
      logger,
      creditsScoped.scopedT(DE).t,
      undefined,
      `credit-export-${stamp}`,
    );
    expect(granted.success).toBe(true);
  }, 60_000);

  afterAll(async () => {
    if (owner) {
      await deleteTestUser(owner.user.id);
    }
  }, 60_000);

  it("exports the caller's ledger with localized headers", async () => {
    const result = await CreditHistoryExportRepository.exportCsv(
      {},
      owner.user,
      logger,
      DE,
      t,
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.truncated).toBe(false);
    expect(result.data.rowCount).toBeGreaterThan(0);
    expect(result.data.fileName).toBe(
      `credit-history-${utcDay(new Date())}.csv`,
    );
    const lines = result.data.csv.slice(CSV_BOM.length).split("\r\n");
    expect(lines[0]).toBe(
      "Datum (UTC),Typ,Modell oder Funktion,Betrag (Credits),Kontostand danach,Nachrichten-ID",
    );
    expect(lines.some((line) => line.includes(`,${GRANT},`))).toBe(true);
  });

  it("returns no rows for a range before the account existed", async () => {
    const result = await CreditHistoryExportRepository.exportCsv(
      { from: "2001-01-01", to: "2001-01-31" },
      owner.user,
      logger,
      DE,
      t,
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.rowCount).toBe(0);
    expect(result.data.fileName).toBe(
      "credit-history-2001-01-01-to-2001-01-31.csv",
    );
  });

  it("rejects an inverted range", async () => {
    const result = await CreditHistoryExportRepository.exportCsv(
      { from: "2026-12-01", to: "2026-11-01" },
      owner.user,
      logger,
      DE,
      t,
    );
    expect(result.success).toBe(false);
  });
});
