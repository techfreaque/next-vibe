/**
 * Storage use on a database: bytes per store (originals, live and removed
 * attachments), duplicates, monthly growth with the stock before the
 * window, cost at a price per GB-month, the quota status and the largest
 * files, isolated per company and limited to members.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";

import { QuotaStatus, StorageStore } from "./enum";
import { readStorageFigures } from "./figures";
import { BYTES_PER_GB, BYTES_PER_MB, projectStorage } from "./model";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const memberId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const today = new Date("2026-12-11T10:00:00Z");
const MB = BYTES_PER_MB;

function original(company: string, bytes: number, at: string): string {
  return `INSERT INTO accounting_originals (company_id, filename, length, recorded_at)
    VALUES ('${company}', 'bill-${at}.pdf', ${bytes}, '${at}');`;
}
function attachment(
  bytes: number,
  at: string,
  sha: string,
  deletedAt?: string,
): string {
  return `INSERT INTO record_attachments (company_id, filename, length, sha256, created_at, deleted_at)
    VALUES ('${companyId}', 'scan-${sha}.jpg', ${bytes}, '${sha}', '${at}', ${deletedAt ? `'${deletedAt}'` : "null"});`;
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL, currency text, is_active boolean DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, user_id uuid NOT NULL,
      role text NOT NULL, is_active boolean DEFAULT true, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE accounting_originals (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      filename text NOT NULL, length integer NOT NULL, recorded_at timestamptz NOT NULL
    );
    CREATE TABLE record_attachments (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      filename text NOT NULL, length integer NOT NULL, sha256 text NOT NULL,
      created_at timestamp NOT NULL, deleted_at timestamp
    );
    INSERT INTO companies (id, name, currency) VALUES
      ('${companyId}', 'Docs s.r.o.', 'EUR'), ('${otherCompanyId}', 'Other', 'EUR');
    INSERT INTO company_members (company_id, user_id, role) VALUES
      ('${companyId}', '${memberId}', '${CompanyMemberRole.MEMBER}'),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}');
    -- Before the 12-month window: 100 MB.
    ${original(companyId, 100 * MB, "2025-06-10")}
    -- Inside the window: 20 MB in 2026-11, 10 MB in 2026-12.
    ${original(companyId, 20 * MB, "2026-11-03")}
    ${attachment(4 * MB, "2026-12-01", "aaa")}
    ${attachment(4 * MB, "2026-12-02", "aaa")}
    ${attachment(2 * MB, "2026-12-03", "bbb", "2026-12-05")}
    -- Another company's file never counts.
    ${original(otherCompanyId, 999 * MB, "2026-12-01")}
  `);
});

afterAll(async () => {
  await pg.close();
});

describe("storage projection model", () => {
  it("prices per GB-month and reports the quota state", () => {
    const projection = projectStorage(
      BYTES_PER_GB,
      [
        {
          month: "2026-12",
          addedBytes: BYTES_PER_GB / 4,
          addedFiles: 1,
          cumulativeBytes: BYTES_PER_GB,
        },
      ],
      0.2,
      BYTES_PER_GB + BYTES_PER_GB / 4,
    );
    expect(projection).toMatchObject({
      averageMonthlyGrowthBytes: BYTES_PER_GB / 4,
      projectedBytes12Months: 4 * BYTES_PER_GB,
      monthlyCost: 0.2,
      projectedMonthlyCost12Months: 0.8,
      usedPercent: 80,
      quotaStatus: QuotaStatus.NEAR,
      monthsUntilFull: 1,
    });
    expect(projectStorage(10, [], null, 5)).toMatchObject({
      quotaStatus: QuotaStatus.OVER,
      monthlyCost: null,
      monthsUntilFull: null,
    });
  });
});

describe("storage usage report", () => {
  it("sums stores, growth, duplicates and cost for the company only", async () => {
    const { StorageUsageRepository } = await import("./repository");
    const report = await StorageUsageRepository.calculate(
      { companyId, pricePerGbMonth: 1, quotaMb: 1000 },
      memberId,
      logger,
      defaultLocale,
      today,
    );
    expect(report.success).toBe(true);
    if (!report.success) {
      return;
    }
    const { data } = report;
    expect(data.snapshotAt).toBe(today.toISOString());
    expect(data.stores).toEqual([
      { store: StorageStore.ORIGINALS, files: 2, bytes: 120 * MB },
      { store: StorageStore.ATTACHMENTS, files: 2, bytes: 8 * MB },
      { store: StorageStore.DELETED_ATTACHMENTS, files: 1, bytes: 2 * MB },
    ]);
    expect(data.totalBytes).toBe(130 * MB);
    expect(data.totalFiles).toBe(5);
    expect(data.duplicateFiles).toBe(1);
    expect(data.duplicateBytes).toBe(4 * MB);
    expect(data.growth).toHaveLength(12);
    expect(data.growth[0]).toMatchObject({
      month: "2026-01",
      addedBytes: 0,
      cumulativeBytes: 100 * MB,
    });
    expect(data.growth.at(-2)).toMatchObject({
      month: "2026-11",
      addedBytes: 20 * MB,
      cumulativeBytes: 120 * MB,
    });
    expect(data.growth.at(-1)).toMatchObject({
      month: "2026-12",
      addedBytes: 10 * MB,
      addedFiles: 3,
      cumulativeBytes: 130 * MB,
    });
    // Last 6 months added 30 MB: 5 MB a month.
    expect(data.averageMonthlyGrowthBytes).toBe(5 * MB);
    expect(data.monthlyCost).toBe(0.13);
    expect(data.quotaStatus).toBe(QuotaStatus.OK);
    expect(data.usedPercent).toBe(13);
    expect(data.monthsUntilFull).toBe(174);
    expect(data.priceCurrencyResponse).toBe("EUR");
    expect(data.largestFiles[0]).toMatchObject({
      store: StorageStore.ORIGINALS,
      bytes: 100 * MB,
    });
    expect(data.largestFiles).toHaveLength(5);

    const native = readStorageFigures(data, defaultLocale, [], {
      from: new Date("2026-11-01T00:00:00Z"),
      to: new Date("2026-12-01T00:00:00Z"),
    });
    expect(native.storageSnapshot?.footer).toMatchObject({
      files: data.totalFiles,
      bytes: data.totalBytes,
    });
    expect(native.storageCostNow?.current.value).toBe(data.monthlyCost);
    expect(native.storageGrowthAverage?.current.value).toBe(data.averageMonthlyGrowthBytes);
    expect(native.storageGrowth?.rows).toMatchObject([
      { key: "2026-11", cells: { added: 20 * MB, retained: 120 * MB } },
    ]);
    expect(native.storageLargestFiles?.rows.map(({ cells }) => cells["bytes"])).toEqual(
      data.largestFiles.map(({ bytes }) => bytes),
    );
  });

  it("refuses viewers", async () => {
    const { StorageUsageRepository } = await import("./repository");
    const report = await StorageUsageRepository.calculate(
      { companyId },
      viewerId,
      logger,
      defaultLocale,
      today,
    );
    expect(report.success).toBe(false);
    if (!report.success) {
      expect(report.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
  });
});
