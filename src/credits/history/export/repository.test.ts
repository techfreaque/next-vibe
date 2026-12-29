/**
 * Credit history CSV export through the generic route handler against a dev DB.
 * Requires the dev DB, like the other credits repository tests.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { ImageGenModelId } from "next-vibe/agent/media/image-generation/models";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { runEndpoint } from "next-vibe/execute-tool/repository/run-endpoint";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { creditTransactions, creditWallets } from "../../db";
import {
  CreditHistoryDirection,
  CreditHistorySource,
  CreditHistoryUsageKind,
  CreditTransactionType,
} from "../../enum";
import { scopedTranslation as creditsScoped } from "../../i18n";
import { CreditRepository } from "../../repository";
import { CSV_BOM } from "./csv";
import exportDefinition from "./definition";
import { tools } from "./route";

const DE: CountryLanguage = "de-DE";
const logger = createEndpointLogger(false, DE);
const stamp = Date.now();
const GRANT = 41;
const ledgerDay = "2026-02-02";
const fromAndTo = { from: ledgerDay, to: ledgerDay };

describe("credit history CSV export", () => {
  let owner: TestUser;
  let packId: string;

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
    expect(granted.success && granted.data.packId).toBeTruthy();
    if (!granted.success || !granted.data.packId) {
      return;
    }
    packId = granted.data.packId;
    const [wallet] = await db
      .select({ id: creditWallets.id })
      .from(creditWallets)
      .where(eq(creditWallets.userId, owner.user.id))
      .limit(1);
    expect(wallet).toBeDefined();
    if (!wallet) {
      return;
    }
    const imageDebit = {
      walletId: wallet.id,
      packId,
      balanceAfter: 20,
      modelId: ImageGenModelId.FLUX_PRO,
      type: CreditTransactionType.USAGE,
      createdAt: new Date(`${ledgerDay}T00:00:00Z`),
    };
    const purchase = {
      walletId: wallet.id,
      packId,
      balanceAfter: 20,
      createdAt: new Date(`${ledgerDay}T23:59:59.999Z`),
      type: CreditTransactionType.PURCHASE,
    };
    await db.insert(creditTransactions).values([
      { ...imageDebit, amount: -7.25 },
      { ...imageDebit, amount: -8.25, packId: null },
      { ...imageDebit, amount: -9.25, modelId: null },
      {
        ...imageDebit,
        amount: -10.25,
        createdAt: new Date("2026-02-03T00:00:00Z"),
      },
      { ...purchase, amount: 17.75, metadata: { bonusGrant: true } },
      { ...purchase, amount: 18.75 },
    ]);
  }, 60_000);

  afterAll(async () => {
    if (owner) {
      await deleteTestUser(owner.user.id);
    }
  }, 60_000);

  function exportRows(
    data: Parameters<typeof tools.GET>[0]["data"],
    user = owner.user,
  ) {
    return runEndpoint({
      definition: exportDefinition.GET,
      handler: tools.GET,
      input: data,
      locale: DE,
      logger,
      user,
      platform: Platform.NEXT_API,
      toolExecutionContext: rootlessToolExecutionContext(),
    });
  }

  it("exports the caller's ledger with localized headers", async () => {
    const result = await exportRows({});
    expect(result).toMatchObject({ success: true });
    if (!("success" in result && result.success)) {
      return;
    }
    expect(result.data.truncated).toBe(false);
    expect(result.data.rowCount).toBeGreaterThan(0);
    expect(result.data.fileName).toBe(
      `credit-history-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    const lines = result.data.csv.slice(CSV_BOM.length).split("\r\n");
    expect(lines[0]).toBe(
      "Datum (UTC),Typ,Modell oder Funktion,Betrag (Credits),Kontostand danach,Nachrichten-ID",
    );
    expect(lines.some((line) => line.includes(`,${GRANT},`))).toBe(true);
  });

  it("returns no rows for a range before the account existed", async () => {
    const result = await exportRows({ from: "2001-01-01", to: "2001-01-31" });
    expect(result).toMatchObject({ success: true });
    if (!("success" in result && result.success)) {
      return;
    }
    expect(result.data.rowCount).toBe(0);
    expect(result.data.fileName).toBe(
      "credit-history-2001-01-01-to-2001-01-31.csv",
    );
  });

  it("intersects outgoing and incoming filters for customers and targeted administrators", async () => {
    const admin = await resolveTestAdminUser();
    for (const { user, targetUserId } of [
      { user: owner.user, targetUserId: admin.id },
      { user: admin, targetUserId: owner.user.id },
    ]) {
      const common = { ...fromAndTo, targetUserId, packId };
      const outgoing = await exportRows(
        {
          ...common,
          direction: CreditHistoryDirection.OUT,
          usageKind: CreditHistoryUsageKind.IMAGE,
          typeFilter: CreditTransactionType.USAGE,
        },
        user,
      );
      expect(outgoing).toMatchObject({ success: true });
      if ("success" in outgoing && outgoing.success) {
        expect(outgoing.data.rowCount).toBe(1);
        expect(outgoing.data.csv).toContain(",-7.25,");
      }

      const incoming = await exportRows(
        {
          ...common,
          direction: CreditHistoryDirection.IN,
          source: CreditHistorySource.GRANT,
          typeFilter: CreditTransactionType.PURCHASE,
        },
        user,
      );
      expect(incoming).toMatchObject({ success: true });
      if ("success" in incoming && incoming.success) {
        expect(incoming.data.rowCount).toBe(1);
        expect(incoming.data.csv).toContain(",17.75,");
      }

      const mismatchedType = await exportRows(
        {
          ...common,
          direction: CreditHistoryDirection.OUT,
          typeFilter: CreditTransactionType.PURCHASE,
        },
        user,
      );
      expect(mismatchedType).toMatchObject({
        success: true,
        data: { rowCount: 0 },
      });
    }
  });

  it("does not export an account's pack through a different customer's login", async () => {
    const customer = await createTestUser(
      `credit-export-other-${stamp}@example.com`,
    );
    expect(customer.success).toBe(true);
    if (!customer.success) {
      return;
    }
    try {
      const result = await exportRows(
        { packId, targetUserId: owner.user.id },
        customer.data.user,
      );
      expect(result).toMatchObject({ success: true, data: { rowCount: 0 } });
    } finally {
      await deleteTestUser(customer.data.user.id);
    }
  });

  it("rejects an inverted range", async () => {
    const result = await exportRows({ from: "2026-12-01", to: "2026-11-01" });
    expect(result).toMatchObject({ success: false });
  });
});
