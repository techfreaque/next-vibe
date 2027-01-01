import { accountingPeriods } from "@/chart-of-accounts/db";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { z } from "zod";

import {
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { RecordClass, RecordMethod } from "@/tax-records/enum";

import { CompanyTaxRegime } from "../regime/enum";

import {
  businessRate,
  corporateMinimum,
  corporateRate,
  personalWorksheet,
} from "./calculation";
import type definition from "./definition";
import { ReturnKind, Taxpayer } from "./enum";
import {
  type Evidence,
  evidenceSchema,
  type Worksheet,
  worksheetSchema,
} from "./model";
import { centsFromBookUnits, roundRatio } from "./money";
import { incomeReturnForms, incomeReturnProfile } from "./profile";
import { IncomeReturnRepository } from "./repository";
import * as route from "./route";

const pg = new PGlite();
const db = drizzle(pg);
let signedIn: JwtPrivatePayloadType | undefined;
mock.module("next-vibe/database", () => ({ db }));
mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    getAuthMinimalUser: (): Promise<JwtPrivatePayloadType | undefined> =>
      Promise.resolve(signedIn),
  },
}));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const germanCompanyId = crypto.randomUUID();
const fiscalCompanyId = crypto.randomUUID();
const ownerId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const inactiveId = crypto.randomUUID();
const pseudoOwnerId = crypto.randomUUID();
const periodId = crypto.randomUUID();
const foreignPeriodId = crypto.randomUUID();
const priorPeriodId = crypto.randomUUID();
const nextPeriodId = crypto.randomUUID();
const bankId = crypto.randomUUID();
const foreignBankId = crypto.randomUUID();
const partnerAllocationId = crypto.randomUUID();
const revenueId = crypto.randomUUID();
const expenseId = crypto.randomUUID();
const incomeTaxId = crypto.randomUUID();
const foreignRevenueId = crypto.randomUUID();

async function postLine(
  scope: string,
  period: string,
  account: string,
  amount: string,
  options: {
    date?: string;
    lineType?: typeof LineType.DEBIT | typeof LineType.CREDIT;
    source?:
      | typeof JournalSourceType.MANUAL
      | typeof JournalSourceType.PERIOD_CLOSE;
    status?: typeof JournalEntryStatus.POSTED | typeof JournalEntryStatus.DRAFT;
    currency?: string;
    translated?: string;
    functionalCurrency?: string;
    rate?: string;
    counterAmount?: string;
    counterAccount?: string;
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    "INSERT INTO journal_entries VALUES ($1,$2,$3,$4,$5,$6,NULL,NULL)",
    [
      id,
      scope,
      period,
      options.date ?? "2025-06-05",
      options.status ?? JournalEntryStatus.POSTED,
      options.source ?? JournalSourceType.MANUAL,
    ],
  );
  const side = options.lineType ?? LineType.CREDIT;
  const opposite = side === LineType.CREDIT ? LineType.DEBIT : LineType.CREDIT;
  const bank = scope === companyId ? bankId : foreignBankId;
  for (const [lineAccount, direction, lineAmount] of [
    [account, side, amount],
    [options.counterAccount ?? bank, opposite, options.counterAmount ?? amount],
  ]) {
    await pg.query(
      "INSERT INTO journal_entry_lines VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
      [
        id,
        lineAccount,
        direction,
        lineAmount,
        options.currency ?? "EUR",
        options.translated ?? null,
        options.functionalCurrency ?? null,
        options.rate ?? null,
      ],
    );
  }
  return id;
}

beforeAll(async () => {
  // Disposable PGlite schema. Exercise the route and actual Drizzle queries,
  // including cross-company rows that violate the logical unit boundary.
  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    CREATE TABLE companies (id uuid PRIMARY KEY, name text NOT NULL, country text,
      currency text, fiscal_year_start int, owner_user_id uuid NOT NULL, is_active boolean NOT NULL, type text NOT NULL);
    CREATE TABLE company_members (id uuid PRIMARY KEY, company_id uuid, user_id uuid, role text,
      is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    ${looseTable(accountingPeriods)}
    CREATE TABLE coa_templates (id uuid PRIMARY KEY, country text);
    CREATE TABLE coa_template_nodes (id uuid PRIMARY KEY, template_id uuid, code text);
    CREATE TABLE account_nodes (id uuid PRIMARY KEY, company_id uuid, code text, type text, template_node_id uuid);
    CREATE TABLE journal_entries (id uuid PRIMARY KEY, company_id uuid, period_id uuid, date timestamp,
      status text, source_type text, source_id uuid, reversal_of_id uuid);
    CREATE TABLE journal_entry_lines (journal_entry_id uuid, account_id uuid, type text,
      amount numeric(20,4), currency text, functional_amount numeric(20,4), functional_currency text, exchange_rate numeric(16,8));
    CREATE TABLE company_tax_regimes (company_id uuid, effective_from date, regime text);
    CREATE TABLE tax_record_methods (company_id uuid, year int, method text, profile_country text);
    CREATE TABLE tax_record_entries (company_id uuid, year int, cash_date date,
      classification text, amount numeric(20,4), currency text);
  `);
  for (const [id, country, month, active] of [
    [companyId, "SK", 1, true],
    [otherCompanyId, "SK", 1, false],
    [germanCompanyId, "DE", 1, true],
    [fiscalCompanyId, "SK", 7, true],
  ]) {
    await pg.query(
      "INSERT INTO companies VALUES ($1, 'Income fixture', $2, 'EUR', $3, $4, $5,$6)",
      [id, country, month, ownerId, active, CompanyType.B2B],
    );
  }
  for (const [scope, user, role, active] of [
    [companyId, ownerId, CompanyMemberRole.OWNER, true],
    [companyId, accountantId, CompanyMemberRole.ACCOUNTANT, true],
    [companyId, viewerId, CompanyMemberRole.VIEWER, true],
    [companyId, inactiveId, CompanyMemberRole.ADMIN, false],
    [companyId, pseudoOwnerId, CompanyMemberRole.OWNER, true],
    [otherCompanyId, ownerId, CompanyMemberRole.OWNER, true],
    [germanCompanyId, ownerId, CompanyMemberRole.OWNER, true],
    [fiscalCompanyId, ownerId, CompanyMemberRole.OWNER, true],
  ]) {
    await pg.query(
      "INSERT INTO company_members VALUES ($1,$2,$3,$4,$5,NULL,now(),now(),now())",
      [crypto.randomUUID(), scope, user, role, active],
    );
  }
  await pg.query(
    "INSERT INTO accounting_periods (id, company_id, start_date, end_date, status) VALUES ($1,$2,'2025-01-01','2025-12-31',$3),($4,$5,'2025-01-01','2025-12-31',$3)",
    [periodId, companyId, PeriodStatus.CLOSED, foreignPeriodId, otherCompanyId],
  );
  for (const [id, scope, code, classification] of [
    [bankId, companyId, "221", AccountType.ASSET],
    [foreignBankId, otherCompanyId, "221", AccountType.ASSET],
    [partnerAllocationId, companyId, "596", AccountType.EXPENSE],
    [revenueId, companyId, "602", AccountType.REVENUE],
    [expenseId, companyId, "518", AccountType.EXPENSE],
    [incomeTaxId, companyId, "591-100", AccountType.EXPENSE],
    [foreignRevenueId, otherCompanyId, "602", AccountType.REVENUE],
  ]) {
    await pg.query("INSERT INTO account_nodes VALUES ($1,$2,$3,$4,NULL)", [
      id,
      scope,
      code,
      classification,
    ]);
  }
  await postLine(companyId, periodId, revenueId, "1000.0000");
  await postLine(companyId, periodId, expenseId, "99.9550", {
    lineType: LineType.DEBIT,
  });
  await postLine(companyId, periodId, incomeTaxId, "90.00", {
    lineType: LineType.DEBIT,
  });
  await pg.query(
    "INSERT INTO accounting_periods (id, company_id, start_date, end_date, status) VALUES ($1,$2,'2024-01-01','2024-12-31',$3),($4,$2,'2026-01-01','2026-12-31',$3)",
    [priorPeriodId, companyId, PeriodStatus.CLOSED, nextPeriodId],
  );
  await postLine(companyId, priorPeriodId, revenueId, "7000.00", {
    date: "2024-12-31T23:59:59",
  });
  await postLine(companyId, nextPeriodId, revenueId, "8000.00", {
    date: "2026-01-01",
  });
  await postLine(companyId, periodId, revenueId, "500.00", {
    source: JournalSourceType.PERIOD_CLOSE,
  });
  await postLine(otherCompanyId, foreignPeriodId, foreignRevenueId, "9000.00");
  await pg.query(
    "INSERT INTO tax_record_methods VALUES ($1,2025,$2,'SK'),($1,2024,$2,'SK'),($3,2025,$2,'SK')",
    [companyId, RecordMethod.ACTUAL, otherCompanyId],
  );
  for (const [scope, year, date, classification, amount] of [
    [companyId, 2025, "2025-01-01", RecordClass.TAXABLE_INCOME, "50000.005"],
    [companyId, 2025, "2025-12-31", RecordClass.DEDUCTIBLE, "412.555"],
    [companyId, 2025, "2025-12-31", RecordClass.OTHER_INCOME, "123.000"],
    [companyId, 2024, "2024-12-31", RecordClass.TAXABLE_INCOME, "500000.000"],
    [
      otherCompanyId,
      2025,
      "2025-01-01",
      RecordClass.TAXABLE_INCOME,
      "9000000.000",
    ],
  ]) {
    await pg.query(
      "INSERT INTO tax_record_entries VALUES ($1,$2,$3,$4,$5,'EUR')",
      [scope, year, date, classification, amount],
    );
  }
}, 120_000);

afterAll(() => pg.close());

function signIn(id: string, role = UserRole.CUSTOMER): void {
  signedIn = {
    id,
    leadId: crypto.randomUUID(),
    roles: [role],
    isPublic: false,
  };
}

const params = { params: Promise.resolve({ locale: defaultLocale }) };
const headers = {
  authorization: "Bearer fixture",
  "content-type": "application/json",
};
const request = {
  companyId,
  year: 2025,
  taxpayer: Taxpayer.CORPORATION,
  returnKind: ReturnKind.ORIGINAL,
} satisfies typeof definition.POST.types.RequestInput;

function prepare(
  overrides: Partial<typeof definition.POST.types.RequestInput> = {},
): Promise<Response> {
  return route.POST(
    new NextRequest(
      `https://example.test/api/${defaultLocale}/tax/income-return`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ ...request, ...overrides }),
      },
    ),
    params,
  );
}

async function worksheet(response: Response): Promise<Worksheet> {
  expect(response.status).toBe(200);
  const data = z
    .object({
      success: z.literal(true),
      data: z.object({ worksheet: worksheetSchema }),
    })
    .parse(await response.json());
  return data.data.worksheet;
}

function value(result: Worksheet, line: string): string | undefined {
  return result.lines.find((row) => row.line === line)?.amount;
}

const corporate: Evidence = {
  corporate: {
    residentCorporation: "REG-2025#1",
    legalFormCode: "112",
    period: { from: "2025-01-01", through: "2025-12-31" },
    ledgerReview: "GL-2025#2",
    reconciliation: "TAXREC-2025#1",
    taxableRevenue: { amount: "100000.00", reference: "REVENUE-2025#1" },
    adjustments: [
      { line: "130", amount: "100.00", reference: "INV-1#1", reason: "§ 21" },
      { line: "230", amount: "10.00", reference: "GRANT-6#2", reason: "§ 13" },
    ],
    minimumTax: { treatment: "standard", reference: "LICENCE-2025#1" },
  },
  priorLosses: {
    reference: "LOSS-REVIEW#1",
    currentTaxpayerStatus: "ordinaryFullYear",
    entries: [
      {
        year: 2024,
        amount: "200",
        reference: "DPPO-2024#D",
        eligibility: "ordinaryFullYear",
      },
    ],
  },
  taxAdvances: {
    reference: "ADVANCES-2025#1",
    payments: [{ amount: "50.00", reference: "BANK-14#12" }],
  },
};

const business: Evidence = {
  business: {
    taxpayerIdentityReview: "REG-FO-2025#1",
    selfAndActiveIncomeReview: "SCH6-2025#1",
    basisAndWithholdingReview: "SCH6-2025#2",
    expenses: { method: "actual" },
  },
  priorLosses: { reference: "LOSS-REVIEW-FO#1", entries: [] },
  taxAdvances: { reference: "ADVANCES-FO#1", payments: [] },
};

async function validateForm(
  form: keyof typeof incomeReturnForms,
  result: Worksheet,
): Promise<void> {
  const fixtures = join(import.meta.dir, "fixtures");
  const xsd = join(fixtures, `${form}.xsd`);
  const bytes = await Bun.file(xsd).arrayBuffer();
  expect(createHash("sha256").update(new Uint8Array(bytes)).digest("hex")).toBe(
    incomeReturnForms[form].sha256,
  );
  let xml = await Bun.file(join(fixtures, `${form}.contract.xml`)).text();
  for (const row of result.lines) {
    if (row.line) {
      const marker = `<r${row.line}/>`;
      expect(xml).toContain(marker);
      xml = xml.replace(marker, `<r${row.line}>${row.amount}</r${row.line}>`);
    }
  }
  function validate(input: string): number {
    return Bun.spawnSync(
      ["xmllint", "--nonet", "--noout", "--schema", xsd, "-"],
      {
        stdin: new TextEncoder().encode(input),
        stdout: "ignore",
        stderr: "ignore",
      },
    ).exitCode;
  }
  expect(validate(xml)).toBe(0);
  expect(validate(xml.replace("<rdp>1</rdp>", "<rdp>2</rdp>"))).toBe(3);
  const tableLine = form === "DPPOv25" ? "100" : "39";
  expect(
    validate(
      xml.replace(
        new RegExp(`<r${tableLine}>[^<]+</r${tableLine}>`, "u"),
        `<r${tableLine}>0.001</r${tableLine}>`,
      ),
    ),
  ).toBe(3);
  expect(result.filingXml).toBeNull();
}

test("corporate route traces before-tax profit, documented adjustments, losses and advances without issuing a return", async () => {
  signIn(accountantId);
  const result = await worksheet(
    await prepare({ evidence: JSON.stringify(corporate) }),
  );
  expect(result.form).toBe("DPPOv25");
  expect(result.lines.find((line) => line.key === "postedResult")?.amount).toBe(
    "810.0450",
  );
  expect(value(result, "100")).toBe("900.05");
  expect(value(result, "130")).toBe("100.00");
  expect(value(result, "230")).toBe("10.00");
  expect(value(result, "400")).toBe("990.05");
  expect(value(result, "410")).toBe("200.00");
  expect(value(result, "500")).toBe("790.05");
  expect(value(result, "600")).toBe("79.01");
  expect(value(result, "1010")).toBe("50.00");
  expect(result.lines.find((row) => row.key === "minimumTax")?.amount).toBe(
    "960.00",
  );
  expect(
    result.lines.find((row) => row.key === "settlementBeforeOtherCredits")
      ?.amount,
  ).toBe("910.00");
  expect(result.blockers).toEqual(["corporateFiling"]);
  await validateForm("DPPOv25", result);
});

test("personal route imports only the owner's selected cash records and withholds all-personal return", async () => {
  signIn(ownerId);
  const result = await worksheet(
    await prepare({
      taxpayer: Taxpayer.SELF,
      evidence: JSON.stringify(business),
    }),
  );
  expect(result.form).toBe("DPFOBv25");
  expect(value(result, "39")).toBe("50000.01");
  expect(value(result, "40")).toBe("412.56");
  expect(value(result, "45")).toBe("49587.45");
  expect(
    result.lines.find((row) => row.key === "unclassifiedIncome")?.amount,
  ).toBe("123.00");
  expect(result.blockers).toContain("personalEmployment");
  expect(result.blockers).toContain("personalRentalRoyalties");
  expect(result.blockers).toContain("personalCapital");
  expect(result.blockers).toContain("personalOther");
  await validateForm("DPFOBv25", result);
});

test("requires active finance membership and reserves personal access for the actual active owner", async () => {
  for (const id of [viewerId, outsiderId, inactiveId]) {
    signIn(id);
    expect((await prepare()).status).toBe(403);
  }
  signIn(accountantId);
  expect(
    (
      await prepare({
        taxpayer: Taxpayer.SELF,
        evidence: JSON.stringify(business),
      })
    ).status,
  ).toBe(403);
  signIn(pseudoOwnerId);
  expect(
    (
      await prepare({
        taxpayer: Taxpayer.SELF,
        evidence: JSON.stringify(business),
      })
    ).status,
  ).toBe(403);
  signedIn = {
    id: outsiderId,
    leadId: crypto.randomUUID(),
    roles: [UserRole.ADMIN],
    isPublic: false,
  };
  expect((await prepare()).status).toBe(403);
  signIn(ownerId);
  expect((await prepare({ companyId: otherCompanyId })).status).toBe(403);
});

test("provides generic source figures for other years and countries and distinguishes corrections", async () => {
  signIn(ownerId);
  const previous = await worksheet(await prepare({ year: 2024 }));
  expect(previous.form).toBeNull();
  expect(previous.from).toBe("2024-01-01");
  expect(
    previous.lines.find((row) => row.key === "postedRevenue")?.amount,
  ).toBe("7000.0000");
  expect(previous.blockers).toContain("unsupportedYear");
  const other = await worksheet(await prepare({ companyId: germanCompanyId }));
  expect(other.form).toBeNull();
  expect(other.blockers).toContain("unsupportedCountry");
  const fiscal = await worksheet(await prepare({ companyId: fiscalCompanyId }));
  expect(fiscal.form).toBeNull();
  expect(fiscal.blockers).toContain("nonCalendar");
  const correction = await worksheet(
    await prepare({ returnKind: ReturnKind.CORRECTIVE }),
  );
  expect(correction.blockers).toContain("previousReturn");
  expect(correction.blockers).toContain("correctiveFiling");
  const supplement = await worksheet(
    await prepare({
      returnKind: ReturnKind.SUPPLEMENTARY,
      evidence: JSON.stringify({
        previousReturn: { taxYear: 2025, reference: "FILING-2025#1" },
      }),
    }),
  );
  expect(supplement.blockers).toContain("supplementaryFiling");
  expect(supplement.blockers).not.toContain("previousReturn");
  expect(supplement.filingXml).toBeNull();
  expect(
    (
      await prepare({
        returnKind: ReturnKind.CORRECTIVE,
        evidence: JSON.stringify({
          previousReturn: { taxYear: 2024, reference: "FILING-2024#1" },
        }),
      })
    ).status,
  ).toBe(400);
});

test("rejects duplicate document items and loss years before computing a worksheet", async () => {
  signIn(ownerId);
  const duplicate = {
    ...corporate,
    taxAdvances: {
      reference: "BANK-REVIEW",
      payments: [{ amount: "50.00", reference: " inv-1#1 " }],
    },
  };
  expect((await prepare({ evidence: JSON.stringify(duplicate) })).status).toBe(
    400,
  );
  const lossDuplicate = {
    priorLosses: {
      reference: "LOSS",
      entries: [
        {
          year: 2024,
          amount: "100",
          reference: "FORM-D-1",
          eligibility: "ordinaryFullYear",
        },
        {
          year: 2024,
          amount: "100",
          reference: "FORM-D-2",
          eligibility: "ordinaryFullYear",
        },
      ],
    },
  };
  expect(
    (await prepare({ evidence: JSON.stringify(lossDuplicate) })).status,
  ).toBe(400);
  const result = await worksheet(
    await prepare({
      evidence: JSON.stringify({
        ...corporate,
        priorLosses: {
          reference: "LOSS",
          entries: [
            {
              year: 2019,
              amount: "100",
              reference: "FORM-2019",
              eligibility: "ordinaryFullYear",
            },
          ],
        },
      }),
    }),
  );
  expect(result.blockers).toContain("lossEligibility");
  expect(value(result, "600")).toBeUndefined();
});

test("does not mix actual expenses, duplicate insurance or full-year VAT status into flat expenses", async () => {
  signIn(ownerId);
  const flat = {
    ...business,
    business: {
      ...business.business,
      expenses: {
        method: "flat",
        vatStatus: "partYear",
        eligibilityReference: "VAT-2025#1",
        paidInsuranceReview: "INSURANCE-REVIEW-2025#1",
        paidInsurance: [{ amount: "250.00", reference: "INSURANCE-CASH#1" }],
      },
    },
  };
  const result = await worksheet(
    await prepare({ taxpayer: Taxpayer.SELF, evidence: JSON.stringify(flat) }),
  );
  expect(value(result, "40")).toBe("20250.00");
  expect(value(result, "45")).toBe("29750.01");
  await pg.query(
    "INSERT INTO company_tax_regimes VALUES ($1,'2024-12-01',$2)",
    [companyId, CompanyTaxRegime.STANDARD],
  );
  try {
    const conflict = await worksheet(
      await prepare({
        taxpayer: Taxpayer.SELF,
        evidence: JSON.stringify(flat),
      }),
    );
    expect(conflict.blockers).toContain("cashVatConflict");
    expect(value(conflict, "40")).toBeUndefined();
  } finally {
    await pg.query("DELETE FROM company_tax_regimes WHERE company_id=$1", [
      companyId,
    ]);
  }
  const parsed = evidenceSchema.parse(flat);
  const flatCash = {
    method: RecordMethod.FLAT_RATE,
    profileCountry: "SK",
    vatHistory: null,
    totals: [
      {
        currency: "EUR",
        classification: RecordClass.TAXABLE_INCOME,
        amount: "1000.00",
      },
      {
        currency: "EUR",
        classification: RecordClass.PAID_CONTRIBUTION,
        amount: "250.00",
      },
    ],
  };
  expect(
    personalWorksheet(
      incomeReturnProfile("SK", 2025).statutory,
      flatCash,
      parsed,
    ).blockers,
  ).toContain("cashInsuranceOverlap");
  expect(
    (
      await prepare({
        taxpayer: Taxpayer.SELF,
        evidence: JSON.stringify({
          ...flat,
          business: {
            ...flat.business,
            expenses: { ...flat.business.expenses, vatStatus: "fullYear" },
          },
        }),
      })
    ).status,
  ).toBe(400);
});

test("applies 2025 inclusive thresholds and cent rounding", () => {
  const profile = incomeReturnProfile(" sk ", 2025).statutory;
  expect(profile).not.toBeNull();
  if (!profile) {
    return;
  }
  expect(corporateRate(profile, BigInt(10_000_000))).toBe(BigInt(10));
  expect(corporateRate(profile, BigInt(10_000_001))).toBe(BigInt(21));
  expect(corporateRate(profile, BigInt(500_000_000))).toBe(BigInt(21));
  expect(corporateRate(profile, BigInt(500_000_001))).toBe(BigInt(24));
  expect(corporateMinimum(profile, BigInt(5_000_000), "standard")).toBe(
    BigInt(34_000),
  );
  expect(corporateMinimum(profile, BigInt(5_000_001), "standard")).toBe(
    BigInt(96_000),
  );
  expect(corporateMinimum(profile, BigInt(25_000_001), "half")).toBe(
    BigInt(96_000),
  );
  expect(corporateMinimum(profile, BigInt(500_000_001), "standard")).toBe(
    BigInt(384_000),
  );
  expect(corporateMinimum(profile, BigInt(500_000_001), "exempt")).toBe(
    BigInt(0),
  );
  expect(businessRate(profile, BigInt(10_000_000))).toBe("15");
  expect(businessRate(profile, BigInt(10_000_001))).toBe("19 / 25");
  expect(profile.personalRates.bracketThrough).toBe(BigInt(4_844_143));
  expect(centsFromBookUnits(-BigInt(50))).toBe(-BigInt(1));
  expect(centsFromBookUnits(-BigInt(49))).toBe(BigInt(0));
  expect(roundRatio(BigInt(79005) * BigInt(10), BigInt(100))).toBe(
    BigInt(7901),
  );
  expect(incomeReturnProfile("SK", 2026).statutory).toBeNull();
});

async function removeJournals(...ids: string[]): Promise<void> {
  await pg.query(
    "DELETE FROM journal_entry_lines WHERE journal_entry_id = ANY($1::uuid[])",
    [ids],
  );
  await pg.query("DELETE FROM journal_entries WHERE id = ANY($1::uuid[])", [
    ids,
  ]);
}

test("blocks misdated postings, period-assigned drafts, cross-company references and individually unbalanced journals", async () => {
  signIn(accountantId);
  const outOfYear = await postLine(companyId, periodId, revenueId, "10", {
    date: "2026-01-02",
    status: JournalEntryStatus.DRAFT,
  });
  const wrongPeriod = await postLine(
    companyId,
    priorPeriodId,
    revenueId,
    "20.00",
  );
  const wrongCompany = await postLine(
    companyId,
    foreignPeriodId,
    revenueId,
    "30.00",
  );
  const wrongAccount = await postLine(
    companyId,
    periodId,
    foreignRevenueId,
    "40.00",
  );
  const imbalancedCredit = await postLine(
    companyId,
    periodId,
    revenueId,
    "100.00",
    { counterAmount: "99.9999" },
  );
  const imbalancedDebit = await postLine(
    companyId,
    periodId,
    expenseId,
    "100.00",
    { lineType: LineType.DEBIT, counterAmount: "99.9999" },
  );
  try {
    const result = await worksheet(
      await prepare({ evidence: JSON.stringify(corporate) }),
    );
    expect(result.blockers).toContain("openBooks");
    expect(result.blockers).toContain("ledgerPeriods");
    expect(result.blockers).toContain("ledgerBalance");
    expect(value(result, "100")).toBeUndefined();
    expect(
      result.lines.find((row) => row.key === "postedRevenue")?.amount,
    ).toBe("1100.0000");
    expect(result.filingXml).toBeNull();
  } finally {
    await removeJournals(
      outOfYear,
      wrongPeriod,
      wrongCompany,
      wrongAccount,
      imbalancedCredit,
      imbalancedDebit,
    );
  }
});

test("requires known EUR functional books and validates foreign values and their booked rates", async () => {
  signIn(accountantId);
  const read = async (): Promise<Worksheet> =>
    worksheet(await prepare({ evidence: JSON.stringify(corporate) }));
  try {
    for (const currency of [null, "USD"]) {
      await pg.query("UPDATE companies SET currency = $2 WHERE id = $1", [
        companyId,
        currency,
      ]);
      const result = await read();
      expect(result.blockers).toContain("mixedCurrency");
      expect(value(result, "100")).toBeUndefined();
    }
  } finally {
    await pg.query("UPDATE companies SET currency = 'EUR' WHERE id = $1", [
      companyId,
    ]);
  }
  const fx = await postLine(companyId, periodId, revenueId, "100.0000", {
    date: "2025-12-31T23:59:59",
    currency: "USD",
    translated: "90.00",
    functionalCurrency: "EUR",
    rate: "0.9",
  });
  try {
    expect(value(await read(), "100")).toBe("990.05");
    for (const rate of [null, "0", "0.8"]) {
      await pg.query(
        "UPDATE journal_entry_lines SET exchange_rate = $2 WHERE journal_entry_id = $1",
        [fx, rate],
      );
      const result = await read();
      expect(result.blockers).toContain("mixedCurrency");
      expect(value(result, "100")).toBeUndefined();
    }
  } finally {
    await removeJournals(fx);
  }
});

test("requires statutory legal and period evidence and flags partner allocations or mismapped tax accounts", async () => {
  signIn(accountantId);
  const facts = corporate.corporate;
  expect(facts?.legalFormCode).toBe("112");
  const read = async (evidence: Evidence): Promise<Worksheet> =>
    worksheet(await prepare({ evidence: JSON.stringify(evidence) }));
  for (const code of [undefined, "111", "113"]) {
    const result = await read({
      ...corporate,
      corporate: { adjustments: [], ...facts, legalFormCode: code },
    });
    expect(result.blockers).toContain("corporateScope");
    expect(value(result, "100")).toBeUndefined();
  }
  const short = await read({
    ...corporate,
    corporate: {
      adjustments: [],
      ...facts,
      period: { from: "2025-03-01", through: "2025-12-31" },
    },
  });
  expect(short.blockers).toContain("corporatePeriod");
  expect(value(short, "100")).toBeUndefined();
  const partner = await postLine(
    companyId,
    periodId,
    partnerAllocationId,
    "25.00",
    { lineType: LineType.DEBIT },
  );
  try {
    const result = await read(corporate);
    expect(result.blockers).toContain("ledgerTaxAccounts");
    expect(value(result, "100")).toBeUndefined();
  } finally {
    await removeJournals(partner);
  }
  const template = crypto.randomUUID();
  const node = crypto.randomUUID();
  await pg.query("INSERT INTO coa_templates VALUES ($1,'DE')", [template]);
  await pg.query("INSERT INTO coa_template_nodes VALUES ($1,$2,'591')", [
    node,
    template,
  ]);
  await pg.query(
    "UPDATE account_nodes SET template_node_id = $2 WHERE id = $1",
    [incomeTaxId, node],
  );
  try {
    expect((await read(corporate)).blockers).toContain("ledgerTaxAccounts");
  } finally {
    await pg.query(
      "UPDATE account_nodes SET template_node_id = NULL WHERE id = $1",
      [incomeTaxId],
    );
  }
  await pg.query("UPDATE companies SET type = $2 WHERE id = $1", [
    companyId,
    CompanyType.INDIVIDUAL,
  ]);
  try {
    const result = await read(corporate);
    expect(result.blockers).toContain("corporateScope");
    expect(result.form).toBeNull();
  } finally {
    await pg.query("UPDATE companies SET type = $2 WHERE id = $1", [
      companyId,
      CompanyType.B2B,
    ]);
  }
});

test("pins the 2025 official loss example and applies each vintage against the remaining base", async () => {
  signIn(ownerId);
  const entries = [
    {
      year: 2023,
      amount: "1000",
      reference: "LOSS-2023",
      eligibility: "ordinaryFullYear",
    },
    {
      year: 2024,
      amount: "4000",
      reference: "LOSS-2024",
      eligibility: "ordinaryFullYear",
    },
  ] satisfies NonNullable<Evidence["priorLosses"]>["entries"];
  const priorLosses = {
    reference: "REVIEW-LOSS",
    currentTaxpayerStatus: "ordinaryFullYear",
    entries,
  } satisfies Evidence["priorLosses"];
  const corporateResult = await worksheet(
    await prepare({
      evidence: JSON.stringify({
        ...corporate,
        corporate: {
          ...corporate.corporate,
          adjustments: [
            {
              line: "130",
              amount: "2099.95",
              reference: "CORP-ADJ",
              reason: "§ 21",
            },
          ],
        },
        priorLosses,
      }),
    }),
  );
  expect(value(corporateResult, "400")).toBe("3000.00");
  expect(value(corporateResult, "410")).toBe("2500.00");
  expect(value(corporateResult, "500")).toBe("500.00");
  const originalExpenses = "412.555";
  const setExpense = async (amount: string): Promise<void> => {
    await pg.query(
      "UPDATE tax_record_entries SET amount=$2 WHERE company_id=$1 AND classification=$3 AND year=2025",
      [companyId, amount, RecordClass.DEDUCTIBLE],
    );
  };
  const read = async (evidence: Evidence): Promise<Worksheet> =>
    worksheet(
      await prepare({
        taxpayer: Taxpayer.SELF,
        evidence: JSON.stringify(evidence),
      }),
    );
  try {
    await setExpense("47000.01");
    const result = await read({ ...business, priorLosses });
    expect(value(result, "45")).toBe("3000.00");
    expect(value(result, "54")).toBe("1000.00");
    expect(value(result, "54a")).toBe("1500.00");
    expect(value(result, "55")).toBe("500.00");
    const third = await read({
      ...business,
      priorLosses: {
        ...priorLosses,
        entries: [
          {
            year: 2022,
            amount: "4000",
            reference: "LOSS-2022",
            eligibility: "ordinaryFullYear",
          },
          ...entries,
        ],
      },
    });
    expect(value(third, "53")).toBe("1500.00");
    expect(value(third, "54")).toBe("1000.00");
    expect(value(third, "54a")).toBe("500.00");
    expect(value(third, "55")).toBe("0.00");
    for (const currentTaxpayerStatus of ["micro", "shortYear"] as const) {
      const unsupported = await read({
        ...business,
        priorLosses: { ...priorLosses, currentTaxpayerStatus },
      });
      expect(unsupported.blockers).toContain("lossEligibility");
      expect(value(unsupported, "54a")).toBeUndefined();
    }
    await setExpense("51000.01");
    const loss = await read(business);
    expect(value(loss, "42")).toBe("-1000.00");
    expect(value(loss, "46")).toBe("-1000.00");
    expect(value(loss, "45")).toBeUndefined();
    await validateForm("DPFOBv25", loss);
  } finally {
    await setExpense(originalExpenses);
  }
});

test("rejects agent platforms and public actors at the repository boundary", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const actor = {
    id: ownerId,
    leadId: crypto.randomUUID(),
    roles: [UserRole.ADMIN],
    isPublic: false,
  } satisfies JwtPrivatePayloadType;
  for (const platform of [
    Platform.AI,
    Platform.MCP,
    Platform.CRON,
    Platform.REMOTE_SKILL,
  ]) {
    const denied = await IncomeReturnRepository.handle(
      {
        ...request,
        taxpayer: Taxpayer.SELF,
        evidence: JSON.stringify(business),
      },
      actor,
      platform,
      logger,
      defaultLocale,
    );
    expect(denied.success).toBe(false);
    expect(!denied.success && denied.errorType.errorCode).toBe(403);
  }
  const publicResult = await IncomeReturnRepository.handle(
    request,
    { leadId: crypto.randomUUID(), roles: [UserRole.PUBLIC], isPublic: true },
    Platform.NEXT_API,
    logger,
    defaultLocale,
  );
  expect(!publicResult.success && publicResult.errorType.errorCode).toBe(403);
});
