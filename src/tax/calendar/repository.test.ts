import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import { statutoryFilings } from "../filings/db";
import {
  FilingKind,
  FilingMode,
  FilingSource,
  FilingStatus,
} from "../filings/enum";
import { companyTaxRegimes } from "../regime/db";
import { CompanyTaxRegime } from "../regime/enum";
import {
  buildTaxCalendarCsv,
  getNextVatDueDate,
  shiftWeekendToMonday,
  vatPeriodDeadline,
} from "./model";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const logger = createEndpointLogger(false, defaultLocale);

const memberUser: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.CUSTOMER],
  isPublic: false,
};

const outsiderUser: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.CUSTOMER],
  isPublic: false,
};

let TaxCalendarRepository: (typeof import("./repository"))["TaxCalendarRepository"];

beforeAll(async () => {
  ({ TaxCalendarRepository } = await import("./repository"));
  await pg.exec(`
    CREATE TABLE companies (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      type text NOT NULL,
      owner_user_id uuid NOT NULL,
      country text,
      currency text DEFAULT 'EUR',
      fiscal_year_start integer DEFAULT 1,
      is_active boolean NOT NULL DEFAULT true,
      vat_number text,
      tax_id text,
      registration_number text,
      address_line1 text,
      address_line2 text,
      city text,
      postal_code text,
      region text,
      email text,
      phone text,
      website text,
      logo_url text,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      user_id uuid NOT NULL,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp DEFAULT now() NOT NULL,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE company_tax_regimes (
      company_id uuid NOT NULL,
      effective_from date NOT NULL,
      regime text NOT NULL,
      recorded_by uuid,
      recorded_at timestamp DEFAULT now() NOT NULL,
      PRIMARY KEY (company_id, effective_from)
    );
    CREATE TABLE statutory_filings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      country text NOT NULL,
      kind text NOT NULL,
      mode text NOT NULL,
      status text NOT NULL,
      source text NOT NULL,
      period text,
      period_from date NOT NULL,
      period_to date NOT NULL,
      form_code text NOT NULL,
      form_variant text,
      form_valid_from date,
      form_valid_to date,
      form_url text,
      portal_name text,
      portal_url text,
      portal_guide text,
      previous_id uuid,
      relation text,
      artifact_name text NOT NULL,
      artifact_mime text NOT NULL,
      artifact_sha256 text NOT NULL,
      artifact_contents text NOT NULL,
      created_at timestamptz DEFAULT now() NOT NULL,
      created_by uuid NOT NULL,
      created_platform text NOT NULL,
      downloaded_at timestamptz,
      downloaded_by uuid,
      downloaded_platform text,
      resolved_at timestamptz,
      resolved_by uuid,
      resolved_platform text,
      sandbox_reference text,
      receipt_reference text,
      receipt_reference_key text,
      receipt_issuer text,
      submitted_on date,
      acknowledged_on date,
      receipt_name text,
      receipt_mime text,
      receipt_sha256 text,
      receipt_contents text
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

async function seedCompany(params: {
  name: string;
  country: string | null;
  regime?: (typeof CompanyTaxRegime)[keyof typeof CompanyTaxRegime];
  memberRole?: (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];
}): Promise<string> {
  const companyId = crypto.randomUUID();
  await db.insert(companies).values({
    id: companyId,
    name: params.name,
    type: CompanyType.B2B,
    ownerUserId: memberUser.id,
    country: params.country,
    currency: "EUR",
  });
  await db.insert(companyMembers).values({
    companyId,
    userId: memberUser.id,
    role: params.memberRole ?? CompanyMemberRole.VIEWER,
    isActive: true,
  });
  if (params.regime) {
    await db.insert(companyTaxRegimes).values({
      companyId,
      effectiveFrom: "2025-01-01",
      regime: params.regime,
      recordedBy: memberUser.id,
    });
  }
  return companyId;
}

test("shows the standard filing date for the selected VAT period", () => {
  expect(vatPeriodDeadline("DE", "2026-11-30")).toBe("2026-12-10");
  expect(vatPeriodDeadline("DE", "2026-04-30")).toBe("2026-05-11");
  expect(vatPeriodDeadline("AT", "2026-03-31")).toBe("2026-05-15");
  expect(vatPeriodDeadline("SK", "2026-03-31")).toBe("2026-04-27");
});

test("weekend shift moves Saturday (+2d) and Sunday (+1d) deadlines to Monday", () => {
  // 2026-04-25 is Saturday -> 2026-04-27 (Monday)
  const sat = shiftWeekendToMonday("2026-04-25");
  expect(sat.statutoryDate).toBe("2026-04-25");
  expect(sat.dueDate).toBe("2026-04-27");
  expect(sat.shiftedFromWeekend).toBe(true);

  // 2026-05-10 is Sunday -> 2026-05-11 (Monday)
  const sun = shiftWeekendToMonday("2026-05-10");
  expect(sun.statutoryDate).toBe("2026-05-10");
  expect(sun.dueDate).toBe("2026-05-11");
  expect(sun.shiftedFromWeekend).toBe(true);

  // 2026-04-15 is Wednesday -> unchanged
  const wed = shiftWeekendToMonday("2026-04-15");
  expect(wed.dueDate).toBe("2026-04-15");
  expect(wed.shiftedFromWeekend).toBe(false);
});

test("SK profile builds VAT + Control Statement + EC Sales + Annual + Quarterly, shifts weekends, and reconciles statutoryFilings", async () => {
  const companyId = await seedCompany({
    name: "Slovak Test s.r.o.",
    country: "SK",
    regime: CompanyTaxRegime.STANDARD,
  });

  const confirmedVatId = crypto.randomUUID();
  const draftControlId = crypto.randomUUID();

  // Record a CONFIRMED VAT filing for 2026-02 (due 2026-03-25, past asOfDate 2026-04-15 -> should be FILED, not OVERDUE!)
  // Record a DRAFT Control Statement for 2026-03 (due 2026-04-27 -> should be PREPARED!)
  // Leave 2026-02 Control Statement unfiled -> should be OVERDUE!
  await db.insert(statutoryFilings).values([
    {
      id: confirmedVatId,
      companyId,
      country: "SK",
      kind: FilingKind.VAT,
      mode: FilingMode.MANUAL,
      status: FilingStatus.CONFIRMED,
      source: FilingSource.REPORT,
      period: "2026-02",
      periodFrom: "2026-02-01",
      periodTo: "2026-02-28",
      formCode: "DPHv25",
      artifactName: "DPH_2026-02.xml",
      artifactMime: "application/xml",
      artifactSha256: "a".repeat(64),
      artifactContents: "<dph/>",
      createdBy: memberUser.id,
      createdPlatform: "test",
      downloadedAt: new Date("2026-03-20T10:00:00.000Z"),
      downloadedBy: memberUser.id,
      downloadedPlatform: "test",
      resolvedAt: new Date("2026-03-22T12:00:00.000Z"),
      resolvedBy: memberUser.id,
      resolvedPlatform: "test",
      receiptReference: "FS-2026-0001",
      receiptReferenceKey: "FS-2026-0001",
      receiptIssuer: "Finančná správa",
      submittedOn: "2026-03-22",
      acknowledgedOn: "2026-03-22",
      receiptName: "receipt.pdf",
      receiptMime: "application/pdf",
      receiptSha256: "b".repeat(64),
      receiptContents: "receipt-bytes",
    },
    {
      id: draftControlId,
      companyId,
      country: "SK",
      kind: FilingKind.CONTROL,
      mode: FilingMode.MANUAL,
      status: FilingStatus.DRAFT,
      source: FilingSource.REPORT,
      period: "2026-03",
      periodFrom: "2026-03-01",
      periodTo: "2026-03-31",
      formCode: "KVDPHv25",
      artifactName: "KVDPH_2026-03.xml",
      artifactMime: "application/xml",
      artifactSha256: "c".repeat(64),
      artifactContents: "<kvdph/>",
      createdBy: memberUser.id,
      createdPlatform: "test",
    },
  ]);

  const result = await TaxCalendarRepository.getCalendar(
    { companyId, asOfDate: "2026-04-15", horizonDays: 90 },
    logger,
    memberUser,
    defaultLocale,
  );

  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }

  expect(result.data.country).toBe("SK");
  expect(result.data.taxRegime).toBe(CompanyTaxRegime.STANDARD);
  expect(result.data.disclaimer).toContain("standard statutory rules");
  expect(result.data.disclaimer).toContain("accountant");

  // 2026-02 VAT Return -> FILED via recorded filing
  const febVat = result.data.obligations.find(
    (o) => o.kind === "VAT_RETURN" && o.periodLabel === "2026-02",
  );
  expect(febVat).toBeDefined();
  expect(febVat?.status).toBe("FILED");
  expect(febVat?.filingId).toBe(confirmedVatId);
  expect(febVat?.submittedAt).toBe("2026-03-22");
  expect(febVat?.receiptReference).toBe("FS-2026-0001");

  // 2026-02 Control Statement -> OVERDUE (due 2026-03-25 < 2026-04-15)
  const febControl = result.data.obligations.find(
    (o) => o.kind === "VAT_CONTROL_STATEMENT" && o.periodLabel === "2026-02",
  );
  expect(febControl).toBeDefined();
  expect(febControl?.status).toBe("OVERDUE");
  expect(febControl?.dueDate).toBe("2026-03-25");

  // 2026-03 VAT Return -> 2026-04-25 (Sat) shifted to Monday 2026-04-27 -> DUE_SOON (12 days <= 14)
  const marVat = result.data.obligations.find(
    (o) => o.kind === "VAT_RETURN" && o.periodLabel === "2026-03",
  );
  expect(marVat).toBeDefined();
  expect(marVat?.statutoryDate).toBe("2026-04-25");
  expect(marVat?.dueDate).toBe("2026-04-27");
  expect(marVat?.shiftedFromWeekend).toBe(true);
  expect(marVat?.daysUntilDue).toBe(12);
  expect(marVat?.status).toBe("DUE_SOON");
  expect(marVat?.toolAlias).toBe("tax-vat-return");

  // 2026-03 Control Statement -> PREPARED via draft filing
  const marControl = result.data.obligations.find(
    (o) => o.kind === "VAT_CONTROL_STATEMENT" && o.periodLabel === "2026-03",
  );
  expect(marControl?.status).toBe("PREPARED");
  expect(marControl?.filingId).toBe(draftControlId);

  // 2025 Annual Income Tax & Financial Statements (Mar 31, 2026 -> within 30d lookback!)
  const annualTax = result.data.obligations.find(
    (o) => o.kind === "ANNUAL_INCOME_TAX" && o.periodLabel === "2025",
  );
  expect(annualTax?.dueDate).toBe("2026-03-31");
  expect(annualTax?.toolAlias).toBe("tax-income-return");

  const annualStatements = result.data.obligations.find(
    (o) => o.kind === "FINANCIAL_STATEMENTS" && o.periodLabel === "2025",
  );
  expect(annualStatements?.dueDate).toBe("2026-03-31");
  expect(annualStatements?.toolAlias).toBe("coa-statutory-statements");

  // CSV builder produces valid output
  const csv = buildTaxCalendarCsv({
    companyName: result.data.reportCompanyName,
    country: result.data.country,
    asOfDate: result.data.asOfDateResponse,
    headers: {
      company: "Company",
      country: "Country",
      obligation: "Obligation",
      period: "Period",
      dueDate: "Due Date",
      statutoryDate: "Statutory Date",
      status: "Status",
      daysUntilDue: "Days",
      formCode: "Form",
      rule: "Rule",
    },
    kindLabels: {
      VAT_RETURN: "VAT Return",
      VAT_CONTROL_STATEMENT: "VAT Control",
      EC_SALES_LIST: "EC Sales",
      ANNUAL_INCOME_TAX: "Annual Income Tax",
      FINANCIAL_STATEMENTS: "Financial Statements",
      QUARTERLY_TAX_ADVANCE: "Quarterly Advance",
    },
    statusLabels: {
      OVERDUE: "Overdue",
      DUE_SOON: "Due Soon",
      PREPARED: "Prepared",
      UPCOMING: "Upcoming",
      FILED: "Filed",
    },
    obligations: result.data.obligations,
  });
  expect(csv).not.toBeNull();
  expect(csv?.content).toContain("2026-04-27");
});

test("DE standard vs DE_SMALL_BUSINESS: UStVA on 10th shifted for Sunday, skipped for Kleinunternehmer", async () => {
  const stdCompanyId = await seedCompany({
    name: "German Standard GmbH",
    country: "DE",
    regime: CompanyTaxRegime.STANDARD,
  });
  const smallBizCompanyId = await seedCompany({
    name: "German Kleinunternehmer UG",
    country: "DE",
    regime: CompanyTaxRegime.DE_SMALL_BUSINESS,
  });

  const stdRes = await TaxCalendarRepository.getCalendar(
    { companyId: stdCompanyId, asOfDate: "2026-04-15", horizonDays: 120 },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(stdRes.success).toBe(true);
  if (!stdRes.success) {
    return;
  }

  // April 2026 UStVA due 2026-05-10 (Sunday) -> shifted to Monday 2026-05-11!
  const aprUstva = stdRes.data.obligations.find(
    (o) => o.kind === "VAT_RETURN" && o.periodLabel === "2026-04",
  );
  expect(aprUstva).toBeDefined();
  expect(aprUstva?.statutoryDate).toBe("2026-05-10");
  expect(aprUstva?.dueDate).toBe("2026-05-11");
  expect(aprUstva?.shiftedFromWeekend).toBe(true);
  expect(aprUstva?.formCode).toBe("UStVA");

  // DE has NO SK Control Statement
  expect(
    stdRes.data.obligations.some((o) => o.kind === "VAT_CONTROL_STATEMENT"),
  ).toBe(false);

  // DE 2025 Annual Income Tax due July 31, 2026
  const deAnnual = stdRes.data.obligations.find(
    (o) => o.kind === "ANNUAL_INCOME_TAX" && o.periodLabel === "2025",
  );
  expect(deAnnual?.dueDate).toBe("2026-07-31");

  // DE_SMALL_BUSINESS skips UStVA and EC Sales List, keeps Annual & Quarterly
  const smallRes = await TaxCalendarRepository.getCalendar(
    { companyId: smallBizCompanyId, asOfDate: "2026-04-15", horizonDays: 120 },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(smallRes.success).toBe(true);
  if (!smallRes.success) {
    return;
  }
  expect(smallRes.data.obligations.some((o) => o.kind === "VAT_RETURN")).toBe(
    false,
  );
  expect(
    smallRes.data.obligations.some((o) => o.kind === "EC_SALES_LIST"),
  ).toBe(false);
  expect(
    smallRes.data.obligations.some((o) => o.kind === "ANNUAL_INCOME_TAX"),
  ).toBe(true);
  expect(
    smallRes.data.obligations.some((o) => o.kind === "QUARTERLY_TAX_ADVANCE"),
  ).toBe(true);
});

test("AT profile schedules UVA on 15th of 2nd following month, EC Sales end of following month, and Apr 30 / Jun 30 annuals", async () => {
  const atCompanyId = await seedCompany({
    name: "Austrian Test GmbH",
    country: "AT",
    regime: CompanyTaxRegime.STANDARD,
  });

  const res = await TaxCalendarRepository.getCalendar(
    { companyId: atCompanyId, asOfDate: "2026-04-10", horizonDays: 120 },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(res.success).toBe(true);
  if (!res.success) {
    return;
  }

  expect(res.data.country).toBe("AT");

  // Feb 2026 UVA -> 15th of 2nd following month = 2026-04-15 (Wed)
  const febUva = res.data.obligations.find(
    (o) => o.kind === "VAT_RETURN" && o.periodLabel === "2026-02",
  );
  expect(febUva?.dueDate).toBe("2026-04-15");
  expect(febUva?.status).toBe("DUE_SOON");

  // Mar 2026 EC Sales -> end of following month = 2026-04-30 (Thu)
  const marEc = res.data.obligations.find(
    (o) => o.kind === "EC_SALES_LIST" && o.periodLabel === "2026-03",
  );
  expect(marEc?.dueDate).toBe("2026-04-30");

  // Annual income tax Apr 30, 2026 & financial statements Jun 30, 2026
  const annualTax = res.data.obligations.find(
    (o) => o.kind === "ANNUAL_INCOME_TAX" && o.periodLabel === "2025",
  );
  expect(annualTax?.dueDate).toBe("2026-04-30");
  const annualStmt = res.data.obligations.find(
    (o) => o.kind === "FINANCIAL_STATEMENTS" && o.periodLabel === "2025",
  );
  expect(annualStmt?.dueDate).toBe("2026-06-30");
});

test("Generic country fallback (FR -> XX) schedules VAT on 20th following month and Mar 31 annuals", async () => {
  const genericCompanyId = await seedCompany({
    name: "Generic Intl SAS",
    country: "FR",
    regime: CompanyTaxRegime.STANDARD,
  });

  const res = await TaxCalendarRepository.getCalendar(
    { companyId: genericCompanyId, asOfDate: "2026-04-10", horizonDays: 60 },
    logger,
    memberUser,
    defaultLocale,
  );
  expect(res.success).toBe(true);
  if (!res.success) {
    return;
  }

  expect(res.data.country).toBe("XX");
  expect(res.data.companyCountryRaw).toBe("FR");

  // Mar 2026 VAT -> 2026-04-20 (Monday)
  const marVat = res.data.obligations.find(
    (o) => o.kind === "VAT_RETURN" && o.periodLabel === "2026-03",
  );
  expect(marVat?.dueDate).toBe("2026-04-20");
  expect(marVat?.status).toBe("DUE_SOON");
});

test("getNextVatDueDate returns next due date per country profile and respects weekend shifts", () => {
  expect(
    getNextVatDueDate({
      country: "SK",
      regime: CompanyTaxRegime.STANDARD,
      asOfDate: "2026-04-15",
    }),
  ).toBe("2026-04-27");
  expect(
    getNextVatDueDate({
      country: "DE",
      regime: CompanyTaxRegime.STANDARD,
      asOfDate: "2026-04-15",
    }),
  ).toBe("2026-05-11");
  expect(
    getNextVatDueDate({
      country: "DE",
      regime: CompanyTaxRegime.DE_SMALL_BUSINESS,
      asOfDate: "2026-04-15",
    }),
  ).toBeNull();
  expect(
    getNextVatDueDate({
      country: "AT",
      regime: CompanyTaxRegime.STANDARD,
      asOfDate: "2026-04-10",
    }),
  ).toBe("2026-04-15");
  expect(
    getNextVatDueDate({
      country: "US",
      regime: CompanyTaxRegime.STANDARD,
      asOfDate: "2026-04-10",
    }),
  ).toBe("2026-04-20");
});

test("foreign user receives 403 FORBIDDEN", async () => {
  const companyId = await seedCompany({
    name: "Private Co",
    country: "SK",
  });

  const res = await TaxCalendarRepository.getCalendar(
    { companyId, asOfDate: "2026-04-15", horizonDays: 90 },
    logger,
    outsiderUser,
    defaultLocale,
  );

  expect(res.success).toBe(false);
  if (res.success) {
    return;
  }
  expect(res.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
});
