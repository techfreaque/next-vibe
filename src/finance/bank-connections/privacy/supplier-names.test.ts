import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";

import { bankFeedDays, bankFeedMappings } from "../db";
import {
  enableBankingConsentAccounts,
  enableBankingConsents,
} from "../enable-banking/consent/db";
import { bankPrivacyReview, bankPrivacySettings } from "./db";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
const accountId = crypto.randomUUID();
const connectionId = crypto.randomUUID();
const actorId = crypto.randomUUID();
const consentId = crypto.randomUUID();
const supplierId = crypto.randomUUID();

beforeAll(async () => {
  for (const table of [
    companies,
    companyMembers,
    contactPartners,
    bankFeedMappings,
    bankFeedDays,
    enableBankingConsents,
    enableBankingConsentAccounts,
    bankPrivacySettings,
    bankPrivacyReview,
  ]) {
    await pg.exec(looseTable(table));
  }
  await pg.exec(
    `CREATE UNIQUE INDEX ON finance_bank_privacy_review (mapping_id, source_identity)`,
  );
  await testDb.insert(companies).values({
    id: companyId,
    name: "Mixed account company",
    type: CompanyType.B2B,
    ownerUserId: actorId,
  });
  await testDb
    .insert(companyMembers)
    .values({ companyId, userId: actorId, role: CompanyMemberRole.OWNER });
  await testDb.insert(contactPartners).values([
    {
      id: supplierId,
      companyId,
      name: "Model Studio",
      isVendor: true,
      bankCounterpartyNames: ["model studio"],
    },
    { companyId, name: "Corner Shop", isVendor: true },
    {
      companyId: crypto.randomUUID(),
      name: "Supplier of another company",
      isVendor: true,
      bankCounterpartyNames: ["burger"],
    },
  ]);
  const consentUntil = new Date(Date.now() + 86_400_000);
  await testDb.insert(enableBankingConsents).values({
    id: consentId,
    attemptId: crypto.randomUUID(),
    actorId,
    companyId,
    bankName: "Mixed bank",
    bankCountry: "DE",
    sessionEncrypted: "none",
    consentUntil,
  });
  await testDb.insert(enableBankingConsentAccounts).values({
    id: connectionId,
    consentId,
    ordinal: 0,
    currency: "EUR",
    identifiersEncrypted: "none",
  });
  await testDb.insert(bankFeedMappings).values({
    companyId,
    accountId,
    actorId,
    consentAccountId: connectionId,
    startDay: "2026-12-01",
  });
});

afterAll(() => pg.close());

describe("supplier bank names on a mixed account", () => {
  it("imports a payment to a known supplier without a rule and holds the rest", async () => {
    const { screenBankRows } = await import("./repository");
    const row = (transactionId: string, counterparty: string) => ({
      transactionId,
      bookedDate: "2026-12-16",
      amount: "-14.1300",
      currency: "EUR",
      counterparty,
    });
    const screened = await screenBankRows(
      {
        companyId,
        accountId,
        connectionId,
        actorId,
        dryRun: false,
        rows: [
          row("supplier", "Model Studio, Inc."),
          // On file as a supplier, but nobody said how the bank shows it.
          row("unnamed", "Corner Shop"),
          row("foreign", "Burger House"),
        ],
      },
      logger,
      defaultLocale,
    );
    expect(screened).toMatchObject({
      success: true,
      data: { held: 2, business: [{ counterparty: "Model Studio, Inc." }] },
    });
    if (!screened.success) {
      return;
    }
    expect([...screened.data.supplierAttribution.values()]).toEqual([
      supplierId,
    ]);
  });
});
