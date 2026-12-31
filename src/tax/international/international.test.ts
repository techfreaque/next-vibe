import { readTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * OSS / IOSS worksheet and withholding tax register: pure aggregation and
 * rate tests plus isolated PGlite DB tests (invoices, credit notes of an
 * earlier quarter, withholding create, register totals and settlement).
 */

import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";
import { InvoiceStatus } from "@/payment/enum";

import { VatTreatment } from "../compliance/enum";
import {
  aggregateOss,
  calculateWithholding,
  parseOssPeriod,
  withholdingDueDate,
} from "./shared/calculator";
import {
  OssScheme,
  WithholdingBasis,
  WithholdingDirection,
  WithholdingIncomeType,
  WithholdingStatus,
} from "./enum";
import { getWithholdingRules } from "./shared/country-rules";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

const logger = createEndpointLogger(false, defaultLocale);
const companySk = crypto.randomUUID();
const accountant = crypto.randomUUID();
const viewer = crypto.randomUUID();

describe("OSS aggregation", () => {
  const q3 = parseOssPeriod("2026-Q3", false);
  it("parses periods and rejects the wrong shape per scheme", () => {
    expect(q3).toEqual({
      key: "2026-Q3",
      from: "2026-07-01",
      through: "2026-09-30",
    });
    expect(parseOssPeriod("2026-10", false)).toBe(null);
    expect(parseOssPeriod("2026-10", true)?.through).toBe("2026-10-31");
  });

  it("groups B2C supplies per country and rate and books old credit notes as corrections", () => {
    if (!q3) {
      throw new Error("period");
    }
    const base = {
      currency: "EUR",
      customerVatId: null,
      vatCharged: true,
      supplyDate: "2026-08-01",
      correctsSupplyDate: null,
      importedGoods: false,
    };
    const result = aggregateOss(
      [
        {
          ...base,
          id: "1",
          customerCountry: "DE",
          lines: [{ taxRate: 0.19, taxAmount: 1.9, lineTotal: 11.9 }],
        },
        {
          ...base,
          id: "2",
          customerCountry: "de",
          lines: [{ taxRate: 0.19, taxAmount: 3.8, lineTotal: 23.8 }],
        },
        {
          ...base,
          id: "3",
          customerCountry: "SK",
          lines: [{ taxRate: 0.23, taxAmount: 2.3, lineTotal: 12.3 }],
        },
        {
          ...base,
          id: "4",
          customerCountry: "FR",
          customerVatId: "FR123",
          lines: [{ taxRate: 0.2, taxAmount: 2, lineTotal: 12 }],
        },
        {
          ...base,
          id: "5",
          customerCountry: "US",
          lines: [{ taxRate: 0, taxAmount: 0, lineTotal: 10 }],
        },
        {
          ...base,
          id: "6",
          customerCountry: "DE",
          correctsSupplyDate: "2026-05-20",
          lines: [{ taxRate: 0.19, taxAmount: -1.9, lineTotal: -11.9 }],
        },
      ],
      "UNION",
      "SK",
      q3,
    );
    expect(result.rows).toEqual([
      {
        currency: "EUR",
        country: "DE",
        rateBps: 1900,
        standardRateBps: 1900,
        documentCount: 2,
        netCents: 3000,
        vatCents: 570,
      },
    ]);
    expect(result.corrections).toHaveLength(1);
    expect(result.corrections[0]?.period).toBe("2026-Q2");
    expect(result.corrections[0]?.vatCents).toBe(-190);
    expect(result.excluded.DOMESTIC).toBe(1);
    expect(result.excluded.B2B).toBe(1);
    expect(result.excluded.OUTSIDE_SCHEME).toBe(1);
  });
});

describe("withholding math", () => {
  const rules = getWithholdingRules("SK");
  it("uses statutory, treaty, exemption and manual rates", () => {
    const statutory = calculateWithholding(rules, {
      incomeType: "ROYALTIES",
      grossCents: 100_000,
      treatyRatePpm: null,
      exempt: false,
      nonCooperative: false,
      manualRatePpm: null,
    });
    expect(statutory.ok && statutory.withheldCents).toBe(19_000);
    const treaty = calculateWithholding(rules, {
      incomeType: "ROYALTIES",
      grossCents: 100_000,
      treatyRatePpm: 100_000,
      exempt: false,
      nonCooperative: false,
      manualRatePpm: null,
    });
    expect(treaty.ok && treaty.basis).toBe("TREATY");
    const tooHigh = calculateWithholding(rules, {
      incomeType: "ROYALTIES",
      grossCents: 100_000,
      treatyRatePpm: 250_000,
      exempt: false,
      nonCooperative: false,
      manualRatePpm: null,
    });
    expect(tooHigh.ok).toBe(false);
    const nonCoop = calculateWithholding(rules, {
      incomeType: "INTEREST",
      grossCents: 100_000,
      treatyRatePpm: null,
      exempt: false,
      nonCooperative: true,
      manualRatePpm: null,
    });
    expect(nonCoop.ok && nonCoop.withheldCents).toBe(35_000);
    const de = getWithholdingRules("DE");
    const noRate = calculateWithholding(de, {
      incomeType: "INTEREST",
      grossCents: 100_000,
      treatyRatePpm: null,
      exempt: false,
      nonCooperative: false,
      manualRatePpm: null,
    });
    expect(noRate.ok).toBe(false);
    if (rules && de) {
      expect(withholdingDueDate(rules, "2026-03-12")).toBe("2026-04-15");
      expect(withholdingDueDate(de, "2026-02-12")).toBe("2026-04-10");
    }
  });
});

function withholdingMigrationSql(): string {
  return readTestMigrations()
    .flatMap((sqlText) => sqlText.split("--> statement-breakpoint"))
    .filter((statement) => statement.includes("tax_withholding_records"))
    .join(";\n");
}

let OssReturnRepository: (typeof import("./oss/repository"))["OssReturnRepository"];
let WithholdingCreateRepository: (typeof import("./withholding/create/repository"))["WithholdingCreateRepository"];
let WithholdingListRepository: (typeof import("./withholding/list/repository"))["WithholdingListRepository"];
let WithholdingRecordRepository: (typeof import("./withholding/[recordId]/repository"))["WithholdingRecordRepository"];
let WithholdingReverseRepository: (typeof import("./withholding/[recordId]/reverse/repository"))["WithholdingReverseRepository"];
let WithholdingRemitRepository: (typeof import("./withholding/[recordId]/remit/repository"))["WithholdingRemitRepository"];

const legal = (
  country: string,
  vat: string | null,
  supplyDate: string,
): string =>
  JSON.stringify({
    legal: {
      version: 1,
      country: "SK",
      regime: "STANDARD",
      treatment: VatTreatment.DOMESTIC,
      issueDate: supplyDate,
      supplyDate,
      issuer: party("SK", null),
      customer: party(country, vat),
      notes: [],
    },
  });
function party(
  country: string,
  vat: string | null,
): Record<string, string | null> {
  return {
    name: "X",
    addressLine1: null,
    addressLine2: null,
    city: null,
    postalCode: null,
    country,
    registrationNumber: null,
    taxId: null,
    vatNumber: vat,
    email: null,
  };
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (
      id uuid PRIMARY KEY,
      name text NOT NULL DEFAULT 'Fixture Co',
      currency text,
      country text,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      user_id uuid NOT NULL,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY,
      company_id uuid,
      currency text NOT NULL,
      status text NOT NULL,
      invoice_date date NOT NULL,
      metadata jsonb
    );
    CREATE TABLE payment_invoice_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      invoice_id uuid NOT NULL,
      tax_rate numeric NOT NULL,
      tax_amount numeric NOT NULL,
      line_total numeric NOT NULL
    );
  `);
  await pg.exec(withholdingMigrationSql());
  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2)`, [
    accountant,
    viewer,
  ]);
  await pg.query(
    `INSERT INTO companies (id, name, currency, country) VALUES ($1, 'Alpha SK', 'EUR', 'SK')`,
    [companySk],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role) VALUES ($1, $2, $3), ($1, $4, $5)`,
    [
      companySk,
      accountant,
      CompanyMemberRole.ACCOUNTANT,
      viewer,
      CompanyMemberRole.VIEWER,
    ],
  );
  const inv1 = crypto.randomUUID();
  const inv2 = crypto.randomUUID();
  const old = crypto.randomUUID();
  const credit = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_invoices (id, company_id, currency, status, invoice_date, metadata) VALUES
      ($1, $5, 'EUR', $6, '2026-08-01', $7),
      ($2, $5, 'EUR', $6, '2026-08-02', $8),
      ($3, $5, 'EUR', $6, '2026-05-02', $9),
      ($4, $5, 'EUR', $6, '2026-08-20', $10)`,
    [
      inv1,
      inv2,
      old,
      credit,
      companySk,
      InvoiceStatus.PAID,
      legal("AT", null, "2026-08-01"),
      legal("AT", "ATU1234", "2026-08-02"),
      legal("AT", null, "2026-05-02"),
      JSON.stringify({ originalInvoiceId: old }),
    ],
  );
  await pg.query(
    `INSERT INTO payment_invoice_lines (invoice_id, tax_rate, tax_amount, line_total) VALUES
      ($1, 0.2, 4, 24), ($2, 0.2, 2, 12), ($3, 0.2, 2, 12), ($4, 0.2, -2, -12)`,
    [inv1, inv2, old, credit],
  );

  ({ OssReturnRepository } = await import("./oss/repository"));
  ({ WithholdingCreateRepository } =
    await import("./withholding/create/repository"));
  ({ WithholdingListRepository } =
    await import("./withholding/list/repository"));
  ({ WithholdingRecordRepository } =
    await import("./withholding/[recordId]/repository"));
  ({ WithholdingReverseRepository } =
    await import("./withholding/[recordId]/reverse/repository"));
  ({ WithholdingRemitRepository } =
    await import("./withholding/[recordId]/remit/repository"));
});

afterAll(async () => {
  await pg.close();
});

describe("OSS worksheet from the books", () => {
  it("reports Q3 B2C sales to AT and the correction of Q2", async () => {
    const result = await OssReturnRepository.prepare(
      { companyId: companySk, scheme: OssScheme.UNION, period: "2026-Q3" },
      viewer,
      logger,
      defaultLocale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.rows).toHaveLength(1);
    expect(result.data.rows[0]?.vatCents).toBe(400);
    expect(result.data.corrections[0]?.period).toBe("2026-Q2");
    expect(result.data.corrections[0]?.vatCents).toBe(-200);
    expect(result.data.totalVatCents).toBe(200);
    expect(result.data.csv.split("\n")).toHaveLength(3);
  });

  it("refuses the non-Union scheme for an EU company", async () => {
    const result = await OssReturnRepository.prepare(
      { companyId: companySk, scheme: OssScheme.NON_UNION, period: "2026-Q3" },
      viewer,
      logger,
      defaultLocale,
    );
    expect(result.success).toBe(false);
  });
});

describe("withholding register", () => {
  let recordId = "";
  it("needs a certificate for a treaty rate, then records tax and due date", async () => {
    const input = {
      companyId: companySk,
      direction: WithholdingDirection.WITHHELD,
      payeeName: "Example Media LLC",
      counterpartyCountry: "US",
      incomeType: WithholdingIncomeType.ROYALTIES,
      paymentDate: new Date("2026-03-12"),
      gross: 1000,
      treatyRatePercent: 10,
      exempt: false,
      nonCooperative: false,
    };
    const missing = await WithholdingCreateRepository.create(
      input,
      accountant,
      logger,
      defaultLocale,
    );
    expect(missing.success).toBe(false);
    const created = await WithholdingCreateRepository.create(
      { ...input, certificateRef: "Form 6166" },
      accountant,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    recordId = created.data.record.id;
    expect(created.data.record.basis).toBe(WithholdingBasis.TREATY);
    expect(created.data.record.withheldCents).toBe(10_000);
    expect(created.data.record.netCents).toBe(90_000);
    expect(created.data.record.dueDate).toBe("2026-04-15");

    const viewerTry = await WithholdingCreateRepository.create(
      { ...input, certificateRef: "x" },
      viewer,
      logger,
      defaultLocale,
    );
    expect(viewerTry.success).toBe(false);

    const suffered = await WithholdingCreateRepository.create(
      {
        companyId: companySk,
        direction: WithholdingDirection.SUFFERED,
        payeeName: "Customer GmbH",
        counterpartyCountry: "DE",
        incomeType: WithholdingIncomeType.ROYALTIES,
        paymentDate: new Date("2026-04-02"),
        gross: 500,
        manualRatePercent: 15.825,
        exempt: false,
        nonCooperative: false,
      },
      accountant,
      logger,
      defaultLocale,
    );
    expect(suffered.success && suffered.data.record.withheldCents).toBe(7913);
  });

  it("filters the entries and keeps the totals of all of them", async () => {
    const list = async (
      filter: Partial<Parameters<typeof WithholdingListRepository.list>[0]>,
    ): Promise<string[]> => {
      const result = await WithholdingListRepository.list(
        { companyId: companySk, ...filter },
        viewer,
        logger,
        defaultLocale,
      );
      expect(result.success && result.data.toRemit).toEqual(
        filter.year === 2025 ? [] : [{ currency: "EUR", amountCents: 10_000 }],
      );
      return result.success
        ? result.data.records.map((record) => record.payeeName)
        : [];
    };
    expect(await list({})).toEqual(["Customer GmbH", "Example Media LLC"]);
    expect(await list({ direction: WithholdingDirection.SUFFERED })).toEqual([
      "Customer GmbH",
    ]);
    expect(await list({ status: WithholdingStatus.REMITTED })).toEqual([]);
    expect(await list({ year: 2025 })).toEqual([]);
  });

  it("opens one entry for members and hides it from strangers", async () => {
    const read = (
      userId: string,
    ): ReturnType<typeof WithholdingRecordRepository.get> =>
      WithholdingRecordRepository.get(recordId, userId, logger, defaultLocale);
    const seen = await read(viewer);
    expect(seen.success && seen.data.record.payeeName).toBe(
      "Example Media LLC",
    );
    expect(seen.success && seen.data.canWrite).toBe(false);
    const own = await read(accountant);
    expect(own.success && own.data.canWrite).toBe(true);
    const stranger = await read(crypto.randomUUID());
    expect(!stranger.success && stranger.errorType).toBe(
      ErrorResponseTypes.NOT_FOUND,
    );
  });

  it("summarises the register per currency for its members", async () => {
    const open = (
      userId: string,
      year?: number,
    ): ReturnType<typeof WithholdingListRepository.open> =>
      WithholdingListRepository.open(
        { companyId: companySk, year, figures: ["collectionSummary"] },
        {
          id: userId,
          leadId: crypto.randomUUID(),
          isPublic: false,
          roles: [UserPermissionRole.CUSTOMER],
        },
        logger,
        defaultLocale,
      );
    const summary = await open(viewer);
    expect(
      summary.success && summary.data.collectionSummary?.rows,
    ).toMatchObject([
      {
        cells: {
          currency: "EUR",
          "sum.toRemit": "100.00",
          "sum.creditable": "79.13",
        },
      },
    ]);
    const empty = await open(viewer, 2025);
    expect(empty.success && empty.data.collectionSummary?.rows).toEqual([]);
    expect((await open(crypto.randomUUID())).success).toBe(false);
  });

  it("totals what is open and creditable, then settles once", async () => {
    const register = await WithholdingListRepository.list(
      { companyId: companySk, year: 2026 },
      viewer,
      logger,
      defaultLocale,
    );
    expect(register.success).toBe(true);
    if (register.success) {
      expect(register.data.toRemit).toEqual([
        { currency: "EUR", amountCents: 10_000 },
      ]);
      expect(register.data.creditable).toEqual([
        { currency: "EUR", amountCents: 7913 },
      ]);
    }
    const remitted = await WithholdingRemitRepository.remit(
      { settledOn: new Date("2026-04-14"), settlementRef: "Transfer 14 April" },
      { recordId },
      accountant,
      logger,
      defaultLocale,
    );
    expect(remitted.success && remitted.data.record.status).toBe(
      WithholdingStatus.REMITTED,
    );
    const twice = await WithholdingRemitRepository.remit(
      { settledOn: new Date("2026-04-15"), settlementRef: "again" },
      { recordId },
      accountant,
      logger,
      defaultLocale,
    );
    expect(twice.success).toBe(false);
  });

  const register = async (): Promise<
    Extract<
      Awaited<ReturnType<typeof WithholdingListRepository.list>>,
      { success: true }
    >["data"]
  > => {
    const result = await WithholdingListRepository.list(
      { companyId: companySk },
      viewer,
      logger,
      defaultLocale,
    );
    if (!result.success) {
      // oxlint-disable-next-line oxlint-plugin-restricted/restricted-syntax -- test helper
      throw new Error(result.message);
    }
    return result.data;
  };
  const wrongPayment = {
    companyId: companySk,
    direction: WithholdingDirection.WITHHELD,
    payeeName: "Wrong Payee",
    counterpartyCountry: "US",
    incomeType: WithholdingIncomeType.ROYALTIES,
    paymentDate: new Date("2026-05-04"),
    gross: 200,
    treatyRatePercent: 10,
    certificateRef: "Form 6166",
    exempt: false,
    nonCooperative: false,
  };

  it("cancels an open entry once, keeps it visible and out of the totals", async () => {
    const before = await register();
    const wrong = await WithholdingCreateRepository.create(
      wrongPayment,
      accountant,
      logger,
      defaultLocale,
    );
    expect(wrong.success).toBe(true);
    const id = wrong.success ? wrong.data.record.id : "";
    const reverse = (
      userId: string,
    ): ReturnType<typeof WithholdingReverseRepository.reverse> =>
      WithholdingReverseRepository.reverse(
        { reason: "Entered twice" },
        { recordId: id },
        userId,
        logger,
        defaultLocale,
      );
    expect((await reverse(viewer)).success).toBe(false);
    const done = await reverse(accountant);
    expect(done.success && done.data.record.status).toBe(
      WithholdingStatus.CANCELLED,
    );
    expect(done.success && done.data.record.reversalReason).toBe(
      "Entered twice",
    );
    const again = await reverse(accountant);
    expect(!again.success && again.errorType).toBe(ErrorResponseTypes.CONFLICT);
    const after = await register();
    expect(after.toRemit).toEqual(before.toRemit);
    expect(after.records.length).toBe(before.records.length + 1);
  });

  it("corrects a paid entry: it stays as filed and only the difference is open", async () => {
    const before = await register();
    const correction = {
      ...wrongPayment,
      payeeName: "Example Media LLC",
      gross: 1200,
      correctsRecordId: recordId,
    };
    const noReason = await WithholdingCreateRepository.create(
      correction,
      accountant,
      logger,
      defaultLocale,
    );
    expect(noReason.success).toBe(false);
    const corrected = await WithholdingCreateRepository.create(
      { ...correction, correctionReason: "Gross was 1,200" },
      accountant,
      logger,
      defaultLocale,
    );
    expect(corrected.success && corrected.data.record.correctsRecordId).toBe(
      recordId,
    );
    const after = await register();
    expect(before.toRemit).toEqual([]);
    expect(after.toRemit).toEqual([{ currency: "EUR", amountCents: 2000 }]);
    expect(after.remitted).toEqual(before.remitted);

    const original = await WithholdingRecordRepository.get(
      recordId,
      viewer,
      logger,
      defaultLocale,
    );
    expect(original.success).toBe(true);
    if (!original.success) {
      return;
    }
    expect(original.data.record.status).toBe(WithholdingStatus.REMITTED);
    expect(original.data.correctedRecordId).toBe(
      corrected.success ? corrected.data.record.id : null,
    );
    const counter = await WithholdingRecordRepository.get(
      original.data.counterRecordId ?? "",
      viewer,
      logger,
      defaultLocale,
    );
    expect(counter.success && counter.data.record.withheldCents).toBe(-10_000);

    const twice = await WithholdingCreateRepository.create(
      { ...correction, correctionReason: "Again" },
      accountant,
      logger,
      defaultLocale,
    );
    expect(!twice.success && twice.errorType).toBe(ErrorResponseTypes.CONFLICT);
    expect((await register()).records.length).toBe(after.records.length);
  });
});
