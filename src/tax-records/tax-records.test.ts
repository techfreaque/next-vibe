import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { NextRequest } from "next-vibe/ui/lib/request";
import { resolve } from "node:path";
import { z } from "zod";

import { CompanyMemberRole } from "@/companies/enum";

import definition, {
  type TaxRecordResponse,
  type TaxRecordsResponse,
} from "./definition";
import {
  RecordClass,
  type RecordClassValue,
  RecordMethod,
  type RecordMethodValue,
} from "./enum";
import methodDefinition from "./method/definition";
import { getTaxRecordsProfile } from "./profile";

const pg = new PGlite();
const db = drizzle(pg);
let routeUser: JwtPrivatePayloadType | undefined;
mock.module("next-vibe/database", () => ({
  db,
  runOnLongRunningPool: <T>(fn: () => Promise<T>): Promise<T> => fn(),
}));
mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    getAuthMinimalUser: (): Promise<JwtPrivatePayloadType | undefined> =>
      Promise.resolve(routeUser),
  },
}));

let taxRecords: typeof import("./route");
let method: typeof import("./method/route");

beforeAll(async () => {
  taxRecords = await import("./route");
  method = await import("./method/route");
  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL, country text, is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
      company_id uuid NOT NULL REFERENCES companies(id), user_id uuid NOT NULL REFERENCES users(id),
      role text NOT NULL, is_active boolean NOT NULL DEFAULT true, PRIMARY KEY (company_id, user_id)
    );
  `);
  const directory = resolve(import.meta.dir, "../../drizzle");
  const createsMethods =
    /^\s*CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:"public"\.)?"tax_record_methods"\s*\(/imu;
  const createsEntries =
    /^\s*CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:"public"\.)?"tax_record_entries"\s*\(/imu;
  const migrations: string[] = [];
  for (const file of new Bun.Glob("*.sql").scanSync({ cwd: directory })) {
    const sql = await Bun.file(resolve(directory, file)).text();
    if (createsMethods.test(sql) && createsEntries.test(sql)) {
      migrations.push(sql);
    }
  }
  expect(migrations).toHaveLength(1);
  const [migration] = migrations;
  if (migration) {
    await pg.exec(migration);
  }
  // The first import compiles the whole route.
}, 60_000);

afterAll(() => pg.close());

function signIn(
  id: string,
  role: typeof UserRole.ADMIN | typeof UserRole.CUSTOMER = UserRole.ADMIN,
): void {
  routeUser = {
    id,
    leadId: crypto.randomUUID(),
    roles: [role],
    isPublic: false,
  };
}

async function member(
  companyId: string,
  role: string,
  active = true,
): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query("INSERT INTO users (id) VALUES ($1)", [id]);
  await pg.query("INSERT INTO company_members VALUES ($1, $2, $3, $4)", [
    companyId,
    id,
    role,
    active,
  ]);
  return id;
}

async function company(
  country: string,
  active = true,
): Promise<{ id: string; owner: string }> {
  const id = crypto.randomUUID();
  await pg.query("INSERT INTO companies VALUES ($1, $2, $3, $4)", [
    id,
    "Tax records fixture",
    country,
    active,
  ]);
  const owner = await member(id, CompanyMemberRole.OWNER);
  return { id, owner };
}

const params = { params: Promise.resolve({ locale: defaultLocale }) };
const base = `https://example.test/api/${defaultLocale}/tax-records`;
const headers = {
  authorization: "Bearer fixture",
  "content-type": "application/json",
};

function browse(
  companyId: string,
  year: number,
  month?: number,
  page = 1,
): Promise<Response> {
  const url = new URL(base);
  url.searchParams.set("companyId", companyId);
  url.searchParams.set("year", String(year));
  url.searchParams.set("page", String(page));
  if (month !== undefined) {
    url.searchParams.set("month", String(month));
  }
  return taxRecords.GET(new NextRequest(url, { headers }), params);
}

function choose(
  companyId: string,
  year: number,
  selected: typeof RecordMethodValue,
  eligibilityConfirmed = false,
  eligibilityReference?: string,
): Promise<Response> {
  return method.POST(
    new NextRequest(`${base}/method`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        companyId,
        year,
        method: selected,
        eligibilityConfirmed,
        eligibilityReference,
      }),
    }),
    params,
  );
}

function capture(
  companyId: string,
  cashDate: string,
  classification: typeof RecordClassValue,
  amount: string,
  currency: string,
  reference: string,
): Promise<Response> {
  return taxRecords.POST(
    new NextRequest(base, {
      method: "POST",
      headers,
      body: JSON.stringify({
        companyId,
        cashDate,
        classification,
        amount,
        currency,
        reference,
      }),
    }),
    params,
  );
}

async function records(response: Response): Promise<TaxRecordsResponse> {
  expect(response.status).toBe(200);
  return z
    .object({ success: z.literal(true), data: definition.GET.responseSchema })
    .parse(await response.json()).data;
}

async function saved(
  response: Response,
): Promise<TaxRecordResponse["savedEntry"]> {
  expect(response.status).toBe(200);
  return z
    .object({ success: z.literal(true), data: definition.POST.responseSchema })
    .parse(await response.json()).data.savedEntry;
}

test("decodes the typed route, keeps date boundaries and currencies separate, and totals beyond the page", async () => {
  const { id, owner } = await company("PL");
  signIn(owner, UserRole.CUSTOMER);
  for (const year of [2025, 2026, 2027]) {
    const chosen = await choose(id, year, RecordMethod.ACTUAL);
    expect(chosen.status).toBe(200);
    expect(
      z
        .object({
          success: z.literal(true),
          data: methodDefinition.POST.responseSchema,
        })
        .parse(await chosen.json()).data,
    ).toEqual({ workspaceMethod: RecordMethod.ACTUAL, yearApplied: year });
  }
  const input = [
    ["2025-12-31", RecordClass.TAXABLE_INCOME, "80", "PLN", "before-year"],
    ["2026-01-01", RecordClass.TAXABLE_INCOME, "0.10", "EUR", "year-start"],
    ["2026-02-01", RecordClass.TAXABLE_INCOME, "12", "EUR", "month-start"],
    ["2026-02-28", RecordClass.DEDUCTIBLE, "3", "EUR", "deductible"],
    ["2026-02-28", RecordClass.NON_DEDUCTIBLE, "7", "EUR", "non-deductible"],
    ["2026-02-28", RecordClass.TAXABLE_INCOME, "17", "USD", "foreign"],
    ["2026-03-01", RecordClass.OTHER_INCOME, "0.20", "EUR", "after-month"],
    ["2026-12-31", RecordClass.TAXABLE_INCOME, "10.40", "EUR", "year-end"],
    ["2027-01-01", RecordClass.TAXABLE_INCOME, "300", "EUR", "after-year"],
  ] as const;
  for (const [day, classification, amount, currency, reference] of input) {
    await saved(
      await capture(id, day, classification, amount, currency, reference),
    );
  }

  for (let index = 0; index < 26; index++) {
    await saved(
      await capture(
        id,
        "2026-02-15",
        RecordClass.OTHER_INCOME,
        "0.0001",
        "EUR",
        `split-${index}`,
      ),
    );
  }
  const feb = await records(await browse(id, 2026, 2));
  expect(feb.period).toEqual({
    year: 2026,
    month: 2,
    from: "2026-02-01",
    until: "2026-03-01",
  });
  expect(feb.entries).toHaveLength(25);
  expect(feb.total).toBe(30);
  expect(feb.totals).toEqual([
    {
      currency: "EUR",
      income: "12.0026",
      taxableIncome: "12.0000",
      deductible: "3.0000",
      nonDeductible: "7.0000",
      contributions: "0.0000",
    },
    {
      currency: "USD",
      income: "17.0000",
      taxableIncome: "17.0000",
      deductible: "0.0000",
      nonDeductible: "0.0000",
      contributions: "0.0000",
    },
  ]);
  const page2 = await records(await browse(id, 2026, 2, 2));
  expect(page2.entries).toHaveLength(5);
  expect(
    page2.entries
      .map((entry) => entry.id)
      .some((entryId) => feb.entries.some((entry) => entry.id === entryId)),
  ).toBe(false);
  expect(page2.totals).toEqual(feb.totals);
  const annual = await records(await browse(id, 2026));
  expect(annual.period.until).toBe("2027-01-01");
  expect(annual.total).toBe(33);
  expect(annual.totals[0]).toMatchObject({
    currency: "EUR",
    income: "22.7026",
    taxableIncome: "22.5000",
  });
  expect(annual.ledgerIntegration).toBe(false);

  const first = await saved(
    await capture(
      id,
      "2026-02-28",
      RecordClass.NON_DEDUCTIBLE,
      "7",
      "EUR",
      "non-deductible",
    ),
  );
  const retry = await saved(
    await capture(
      id,
      "2026-02-28",
      RecordClass.NON_DEDUCTIBLE,
      "7.0000",
      "eur",
      "non-deductible",
    ),
  );
  expect(retry.id).toBe(first.id);
  expect((await records(await browse(id, 2026, 2))).total).toBe(30);
  expect(
    (
      await capture(
        id,
        "2026-02-29",
        RecordClass.DEDUCTIBLE,
        "1",
        "EUR",
        "invalid-date",
      )
    ).status,
  ).toBe(400);
});

test("enforces company boundaries and roles on reads, elections, and writes", async () => {
  const { id, owner } = await company("SK");
  const outsider = await company("SK");
  const accountant = await member(id, CompanyMemberRole.ACCOUNTANT);
  const viewer = await member(id, CompanyMemberRole.VIEWER);
  const inactive = await member(id, CompanyMemberRole.ADMIN, false);
  const invalid = await member(id, "legacy-role");
  const inactiveCompany = await company("SK", false);

  signIn(owner);
  expect((await choose(id, 2026, RecordMethod.ACTUAL)).status).toBe(200);
  for (const denied of [outsider.owner, inactive, invalid]) {
    signIn(denied);
    expect((await browse(id, 2026)).status).toBe(403);
    expect((await choose(id, 2026, RecordMethod.ACTUAL)).status).toBe(403);
    expect(
      (
        await capture(
          id,
          "2026-12-01",
          RecordClass.DEDUCTIBLE,
          "5",
          "EUR",
          "fixture",
        )
      ).status,
    ).toBe(403);
  }
  signIn(inactiveCompany.owner);
  expect((await browse(inactiveCompany.id, 2026)).status).toBe(403);
  signIn(viewer);
  expect((await records(await browse(id, 2026))).canAddRecord).toBe(false);
  expect(
    (
      await capture(
        id,
        "2026-12-01",
        RecordClass.DEDUCTIBLE,
        "5",
        "EUR",
        "fixture",
      )
    ).status,
  ).toBe(403);
  signIn(accountant);
  expect((await choose(id, 2026, RecordMethod.ACTUAL)).status).toBe(403);
  expect(
    (
      await capture(
        id,
        "2025-12-01",
        RecordClass.DEDUCTIBLE,
        "5",
        "EUR",
        "fixture",
      )
    ).status,
  ).toBe(404);
  await saved(
    await capture(
      id,
      "2026-12-01",
      RecordClass.DEDUCTIBLE,
      "5",
      "EUR",
      "fixture",
    ),
  );
});

test("requires a 2026 Slovak election with evidence and adds eligible paid contributions outside the cap", async () => {
  const { id, owner } = await company("SK");
  signIn(owner);
  expect(
    (await choose(id, 2025, RecordMethod.FLAT_RATE, true, "FO-2025")).status,
  ).toBe(400);
  expect(
    (await choose(id, 2027, RecordMethod.FLAT_RATE, true, "FO-2027")).status,
  ).toBe(400);
  expect((await choose(id, 2026, RecordMethod.FLAT_RATE)).status).toBe(400);
  expect(
    (await choose(id, 2026, RecordMethod.FLAT_RATE, true, "FO-2026")).status,
  ).toBe(200);
  expect(
    (await choose(id, 2026, RecordMethod.FLAT_RATE, true, "other")).status,
  ).toBe(409);
  expect((await choose(id, 2026, RecordMethod.ACTUAL)).status).toBe(409);
  const ineligible = await company("US");
  signIn(ineligible.owner);
  expect(
    (await choose(ineligible.id, 2026, RecordMethod.FLAT_RATE, true, "FO-2026"))
      .status,
  ).toBe(400);
  expect(
    (await records(await browse(ineligible.id, 2026))).flatRateSources,
  ).toEqual([]);

  signIn(owner);
  await saved(
    await capture(
      id,
      "2026-01-01",
      RecordClass.TAXABLE_INCOME,
      "0.01",
      "EUR",
      "rounding",
    ),
  );
  expect((await records(await browse(id, 2026))).estimate).toMatchObject({
    allowance: "0.0100",
  });
  await saved(
    await capture(
      id,
      "2026-12-31",
      RecordClass.TAXABLE_INCOME,
      "40000",
      "EUR",
      "annual limit",
    ),
  );
  await saved(
    await capture(
      id,
      "2026-12-31",
      RecordClass.PAID_CONTRIBUTION,
      "300",
      "EUR",
      "contributions",
    ),
  );
  await saved(
    await capture(
      id,
      "2026-12-31",
      RecordClass.OTHER_INCOME,
      "1000",
      "USD",
      "outside qualified income",
    ),
  );
  expect(
    (
      await capture(
        id,
        "2026-12-31",
        RecordClass.DEDUCTIBLE,
        "2",
        "EUR",
        "actual expense",
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await capture(
        id,
        "2026-12-31",
        RecordClass.TAXABLE_INCOME,
        "0.001",
        "EUR",
        "too precise",
      )
    ).status,
  ).toBe(400);
  expect((await records(await browse(id, 2026, 12))).estimate).toBeUndefined();
  expect((await records(await browse(id, 2026))).estimate).toEqual({
    currency: "EUR",
    taxableIncome: "40000.0100",
    allowance: "20000.0000",
    contributions: "300.0000",
    deduction: "20300.0000",
  });
  await saved(
    await capture(
      id,
      "2026-12-31",
      RecordClass.TAXABLE_INCOME,
      "20",
      "USD",
      "conversion needed",
    ),
  );
  const blocked = await records(await browse(id, 2026));
  expect(blocked.estimate).toBeUndefined();
  expect(blocked.estimateBlocked).toBe(true);
});

test("treats a changed country profile as a conflict on election retry", async () => {
  const actual = await company("DE");
  signIn(actual.owner);
  expect((await choose(actual.id, 2026, RecordMethod.ACTUAL)).status).toBe(200);
  expect((await choose(actual.id, 2026, RecordMethod.ACTUAL)).status).toBe(200);
  await pg.query("UPDATE companies SET country = $1 WHERE id = $2", [
    "AT",
    actual.id,
  ]);
  expect((await choose(actual.id, 2026, RecordMethod.ACTUAL)).status).toBe(409);

  const flat = await company("SK");
  signIn(flat.owner);
  expect(
    (await choose(flat.id, 2026, RecordMethod.FLAT_RATE, true, "FO-2026"))
      .status,
  ).toBe(200);
  await pg.query("UPDATE companies SET country = $1 WHERE id = $2", [
    "DE",
    flat.id,
  ]);
  expect(
    (await choose(flat.id, 2026, RecordMethod.FLAT_RATE, true, "FO-2026"))
      .status,
  ).toBe(409);
  expect(await records(await browse(flat.id, 2026))).toMatchObject({
    workspaceMethod: RecordMethod.FLAT_RATE,
    canAddRecord: false,
    estimateBlocked: true,
  });
});

test("uses country dispatch for every profile and limits the verified rule to the 2026 tax year", () => {
  expect(getTaxRecordsProfile(" sk ", 2026).flatRate).toMatchObject({
    year: 2026,
    ratePercent: 60,
    cap: "20000",
  });
  for (const country of ["AT", "DE", "JP", null]) {
    expect(getTaxRecordsProfile(country, 2026).flatRate).toBeNull();
  }
  expect(getTaxRecordsProfile("SK", 2027).flatRate).toBeNull();
});
