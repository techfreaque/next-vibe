import { readTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Travel orders, logbook and motor tax: pure calculator tests plus isolated
 * PGlite DB tests for request -> approve -> settle (asserting the expense
 * report rows), approval rights, logbook odometer checks and the motor tax
 * worksheet.
 */

import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { CompanyMemberRole } from "@/companies/enum";
import { expenseLines, expenseReports } from "@/expenses/db";
import { ExpensePaidBy, ExpenseReportStatus } from "@/expenses/enum";

import {
  computeMotorTax,
  computePerDiem,
} from "./shared/calculator";
import {
  TravelDecision,
  TravelOrderStatus,
  TravelTransport,
  TripPurpose,
  TripDistanceWay,
  VehicleFuel,
  VehicleOwnership,
} from "./enum";
import { clockFromTyped } from "./orders/shared/clock";
import { getTravelProfile } from "./shared/country-rules";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

const logger = createEndpointLogger(false, defaultLocale);

const companySk = crypto.randomUUID();
const companyUs = crypto.randomUUID();
const ownerUser = crypto.randomUUID();
const travellerUser = crypto.randomUUID();
const outsiderUser = crypto.randomUUID();
const managerUser = crypto.randomUUID();
const travellerEmployee = crypto.randomUUID();
const managerEmployee = crypto.randomUUID();
const carAsset = crypto.randomUUID();
/** Set once the car is added. */
let car = crypto.randomUUID();
const travelAccount = crypto.randomUUID();

function travelMigrationSql(): string {
  return [...readTestMigrations()]
    .filter((sqlText) => /"(?:travel_orders|vehicle_trips)"/.test(sqlText))
    .flatMap((sqlText) => sqlText.split("--> statement-breakpoint"))
    .filter((statement) => !statement.includes("tax_withholding_records"))
    .join(";\n");
}

const sk = getTravelProfile("SK");
const de = getTravelProfile("DE");
const at = getTravelProfile("AT");

describe("per diem", () => {
  it("DE: one day over 8 h pays the partial rate, a breakfast cuts 20 % of the full day", () => {
    if (!de) {
      throw new Error("DE profile missing");
    }
    const single = computePerDiem(de.travel, {
      departAt: new Date("2026-03-10T07:00:00Z"),
      returnAt: new Date("2026-03-10T17:30:00Z"),
      breakfasts: 0,
      lunches: 0,
      dinners: 0,
      foreignDailyRateCents: null,
    });
    expect(single.totalCents).toBe(1400);
    const multi = computePerDiem(de.travel, {
      departAt: new Date("2026-03-10T15:00:00Z"),
      returnAt: new Date("2026-03-12T10:00:00Z"),
      breakfasts: 2,
      lunches: 0,
      dinners: 0,
      foreignDailyRateCents: null,
    });
    // 14 + 28 + 14, breakfasts on the first two days: -5.60 each.
    expect(multi.days.map((day) => day.allowanceCents)).toEqual([
      1400, 2800, 1400,
    ]);
    expect(multi.totalCents).toBe(5600 - 2 * 560);
  });

  it("SK: tiers by hours per calendar day, meal cut as share of the day", () => {
    if (!sk) {
      throw new Error("SK profile missing");
    }
    const result = computePerDiem(sk.travel, {
      departAt: new Date("2026-03-10T06:00:00Z"),
      returnAt: new Date("2026-03-10T19:00:00Z"),
      breakfasts: 0,
      lunches: 1,
      dinners: 0,
      foreignDailyRateCents: null,
    });
    expect(result.days[0]?.allowanceCents).toBe(1160);
    expect(result.totalCents).toBe(1160 - 464);
  });

  it("AT: started hours above 3 h, capped at the daily rate; foreign rate scales", () => {
    if (!at) {
      throw new Error("AT profile missing");
    }
    const short = computePerDiem(at.travel, {
      departAt: new Date("2026-03-10T08:00:00Z"),
      returnAt: new Date("2026-03-10T13:10:00Z"),
      breakfasts: 0,
      lunches: 0,
      dinners: 0,
      foreignDailyRateCents: null,
    });
    expect(short.totalCents).toBe(6 * 250);
    const abroad = computePerDiem(at.travel, {
      departAt: new Date("2026-03-10T00:00:00Z"),
      returnAt: new Date("2026-03-11T00:00:00Z"),
      breakfasts: 0,
      lunches: 0,
      dinners: 0,
      foreignDailyRateCents: 4500,
    });
    expect(abroad.totalCents).toBe(4500);
  });
});

describe("logbook and motor tax math", () => {
  it("reads the time as people type it", () => {
    expect(
      ["830", "8:30", "8.30", "8", "08:30", "1745"].map(clockFromTyped),
    ).toEqual(["08:30", "08:30", "08:30", "08:00", "08:30", "17:45"]);
    expect(["", "25:00", "abc"].map(clockFromTyped)).toEqual(["", "25:00", "abc"]);
  });

  it("SK motor tax: age reduction, months of use, electric exempt, advances", () => {
    if (!sk?.motorTax) {
      throw new Error("SK motor tax missing");
    }
    const result = computeMotorTax(sk.motorTax, 2026, [
      {
        id: "a",
        name: "A",
        plate: "A1",
        fuel: "DIESEL",
        firstRegistration: "2024-06-01",
        businessUseFrom: "2024-06-01",
        businessUseTo: null,
        annualTaxBaseCents: 100_000,
      },
      {
        id: "b",
        name: "B",
        plate: "B1",
        fuel: "PETROL",
        firstRegistration: "2010-01-01",
        businessUseFrom: "2026-10-15",
        businessUseTo: null,
        annualTaxBaseCents: 60_000,
      },
      {
        id: "c",
        name: "C",
        plate: "C1",
        fuel: "ELECTRIC",
        firstRegistration: "2025-01-01",
        businessUseFrom: "2025-01-01",
        businessUseTo: null,
        annualTaxBaseCents: 50_000,
      },
    ]);
    // A: 19 months old -> -25 %, 12 months: 750.00
    // B: 192 months old -> +20 %, Oct-Dec = 3 months: 720 * 3 / 12 = 180.00
    expect(result.rows.map((row) => row.taxCents)).toEqual([75_000, 18_000, 0]);
    expect(result.totalCents).toBe(93_000);
    expect(result.dueDate).toBe("2027-01-31");
    expect(result.nextYearFrequency).toBe("QUARTERLY");
    expect(
      result.nextYearInstalments.reduce((sum, i) => sum + i.amountCents, 0),
    ).toBe(93_000);
  });
});

let TravelOrderCreateRepository: (typeof import("./orders/create/repository"))["TravelOrderCreateRepository"];
let TravelOrderDecideRepository: (typeof import("./orders/[orderId]/decide/repository"))["TravelOrderDecideRepository"];
let TravelOrderUpdateRepository: (typeof import("./orders/[orderId]/update/repository"))["TravelOrderUpdateRepository"];
let TravelOrderWithdrawRepository: (typeof import("./orders/[orderId]/withdraw/repository"))["TravelOrderWithdrawRepository"];
let ExpenseReportCreateRepository: (typeof import("../report/create/repository"))["ExpenseReportCreateRepository"];
let TravelOrderSettleRepository: (typeof import("./orders/[orderId]/settle/repository"))["TravelOrderSettleRepository"];
let TravelOrderGetRepository: (typeof import("./orders/[orderId]/get/repository"))["TravelOrderGetRepository"];
let TravelOrdersListRepository: (typeof import("./orders/list/repository"))["TravelOrdersListRepository"];
let FleetVehicleRepository: (typeof import("./vehicles/repository"))["FleetVehicleRepository"];
let VehicleTripGetRepository: (typeof import("./logbook/[tripId]/get/repository"))["VehicleTripGetRepository"];
let VehicleTripUpdateRepository: (typeof import("./logbook/[tripId]/update/repository"))["VehicleTripUpdateRepository"];
let VehicleTripCancelRepository: (typeof import("./logbook/[tripId]/cancel/repository"))["VehicleTripCancelRepository"];
let VehicleTripAddRepository: (typeof import("./logbook/add/repository"))["VehicleTripAddRepository"];
let VehicleLogbookRepository: (typeof import("./logbook/list/repository"))["VehicleLogbookRepository"];
let MotorTaxRepository: (typeof import("./motor-tax/repository"))["MotorTaxRepository"];

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY, private_name text NOT NULL DEFAULT 'Olga Owner');
    CREATE TABLE companies (
      id uuid PRIMARY KEY,
      name text NOT NULL DEFAULT 'Fixture Co',
      currency text,
      country text,
      city text,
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
    CREATE TABLE hr_employees (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      user_id uuid,
      name text NOT NULL,
      manager_id uuid,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE fixed_assets (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      name text NOT NULL
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      code text NOT NULL,
      name text NOT NULL
    );
    ${CHART_TEST_DDL}
    CREATE TABLE expense_reports (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      employee_id uuid NOT NULL,
      report_number text NOT NULL,
      title text NOT NULL,
      status text NOT NULL,
      currency text NOT NULL,
      total numeric(14,4) NOT NULL DEFAULT 0,
      tax_amount numeric(14,4) NOT NULL DEFAULT 0,
      reimbursable_total numeric(14,4) NOT NULL DEFAULT 0,
      submitted_at timestamp,
      approved_by_user_id uuid,
      approved_at timestamp,
      refused_reason text,
      journal_entry_id uuid,
      posted_at timestamp,
      payment_journal_entry_id uuid,
      paid_at timestamp,
      created_by_user_id uuid,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE record_attachments (
      company_id uuid, record_type text, record_id uuid, deleted_at timestamp
    );
    CREATE TABLE expense_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      report_id uuid NOT NULL REFERENCES expense_reports(id),
      expense_date date NOT NULL,
      description text NOT NULL,
      merchant text,
      account_id uuid,
      amount numeric(14,4) NOT NULL,
      tax_rate numeric(7,4) NOT NULL DEFAULT 0,
      tax_amount numeric(14,4) NOT NULL DEFAULT 0,
      paid_by text NOT NULL,
      dimension_id uuid,
      project_id uuid,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
  `);
  await pg.exec(travelMigrationSql());
  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2), ($3), ($4)`, [
    ownerUser,
    travellerUser,
    outsiderUser,
    managerUser,
  ]);
  await pg.query(
    `INSERT INTO companies (id, name, currency, country) VALUES
      ($1, 'Alpha SK', 'EUR', 'SK'), ($2, 'Beta US', 'USD', 'US')`,
    [companySk, companyUs],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role) VALUES
      ($1, $2, $3), ($1, $4, $5), ($6, $7, $3), ($1, $8, $5)`,
    [
      companySk,
      ownerUser,
      CompanyMemberRole.OWNER,
      travellerUser,
      CompanyMemberRole.MEMBER,
      companyUs,
      outsiderUser,
      managerUser,
    ],
  );
  await pg.query(
    `INSERT INTO hr_employees (id, company_id, user_id, name, manager_id) VALUES
      ($1, $2, $3, 'Mira Manager', NULL), ($4, $2, $5, 'Jana Traveller', $1)`,
    [
      managerEmployee,
      companySk,
      managerUser,
      travellerEmployee,
      travellerUser,
    ],
  );
  await pg.query(
    `INSERT INTO fixed_assets (id, company_id, name) VALUES ($1, $2, 'Octavia')`,
    [carAsset, companySk],
  );
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, code, name) VALUES ($1, $2, '512', 'Travel')`,
    [travelAccount, companySk],
  );

  ({ TravelOrderCreateRepository } =
    await import("./orders/create/repository"));
  ({ TravelOrderDecideRepository } =
    await import("./orders/[orderId]/decide/repository"));
  ({ TravelOrderUpdateRepository } =
    await import("./orders/[orderId]/update/repository"));
  ({ TravelOrderWithdrawRepository } =
    await import("./orders/[orderId]/withdraw/repository"));
  ({ ExpenseReportCreateRepository } =
    await import("../report/create/repository"));
  ({ TravelOrderSettleRepository } =
    await import("./orders/[orderId]/settle/repository"));
  ({ TravelOrderGetRepository } =
    await import("./orders/[orderId]/get/repository"));
  ({ TravelOrdersListRepository } = await import("./orders/list/repository"));
  ({ FleetVehicleRepository } = await import("./vehicles/repository"));
  ({ VehicleTripAddRepository } = await import("./logbook/add/repository"));
  ({ VehicleTripGetRepository } =
    await import("./logbook/[tripId]/get/repository"));
  ({ VehicleTripUpdateRepository } =
    await import("./logbook/[tripId]/update/repository"));
  ({ VehicleTripCancelRepository } =
    await import("./logbook/[tripId]/cancel/repository"));
  ({ VehicleLogbookRepository } = await import("./logbook/list/repository"));
  ({ MotorTaxRepository } = await import("./motor-tax/repository"));
});

afterAll(async () => {
  await pg.close();
});

describe("travel order workflow", () => {
  let orderId = "";

  it("a member requests a domestic trip by own car with an estimate", async () => {
    const created = await TravelOrderCreateRepository.create(
      {
        companyId: companySk,
        purpose: "Customer workshop",
        destination: "Košice",
        destinationCountry: "SK",
        departAt: new Date("2026-03-10T06:00:00Z"),
        returnAt: new Date("2026-03-10T19:00:00Z"),
        transport: TravelTransport.PRIVATE_CAR,
        distanceKm: 400,
        breakfasts: 0,
        lunches: 0,
        dinners: 0,
        advance: 20,
      },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    orderId = created.data.order.id;
    expect(created.data.order.orderNumber).toBe("TRV-2026-0001");
    expect(created.data.order.status).toBe(TravelOrderStatus.REQUESTED);
    expect(created.data.order.perDiemCents).toBe(1160);
    expect(created.data.order.mileageCents).toBe(400 * 27);
  });

  it("refuses a trip abroad without the foreign daily rate", async () => {
    const created = await TravelOrderCreateRepository.create(
      {
        companyId: companySk,
        purpose: "Fair",
        destination: "Vienna",
        destinationCountry: "AT",
        departAt: new Date("2026-03-12T06:00:00Z"),
        returnAt: new Date("2026-03-12T19:00:00Z"),
        transport: TravelTransport.PUBLIC_TRANSPORT,
        distanceKm: 0,
        breakfasts: 0,
        lunches: 0,
        dinners: 0,
        advance: 0,
      },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(created.success).toBe(false);
  });

  it("the manager sees the team's trip and may decide, the traveller only looks", async () => {
    for (const [userId, canDecide] of [
      [managerUser, true],
      [travellerUser, false],
      [ownerUser, true],
    ] as const) {
      const list = await TravelOrdersListRepository.list(
        { companyId: companySk },
        userId,
        logger,
        defaultLocale,
      );
      expect(list.success && list.data.orders.map((row) => row.canDecide)).toEqual([
        canDecide,
      ]);
      const trip = await TravelOrderGetRepository.get(
        { orderId },
        userId,
        logger,
        defaultLocale,
      );
      expect(trip.success && trip.data.canDecide).toBe(canDecide);
      expect(trip.success && trip.data.total).toBe(119.6);
    }
    const outsider = await TravelOrderGetRepository.get(
      { orderId },
      outsiderUser,
      logger,
      defaultLocale,
    );
    expect(outsider.success).toBe(false);
  });

  it("the traveller cannot approve the own trip; the owner can", async () => {
    const own = await TravelOrderDecideRepository.decide(
      { decision: TravelDecision.APPROVE },
      { orderId },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(own.success).toBe(false);
    if (!own.success) {
      expect(own.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
    const outsider = await TravelOrderDecideRepository.decide(
      { decision: TravelDecision.APPROVE },
      { orderId },
      outsiderUser,
      logger,
      defaultLocale,
    );
    expect(outsider.success).toBe(false);
    const approved = await TravelOrderDecideRepository.decide(
      { decision: TravelDecision.APPROVE },
      { orderId },
      ownerUser,
      logger,
      defaultLocale,
    );
    expect(approved.success).toBe(true);
    if (approved.success) {
      expect(approved.data.order.status).toBe(TravelOrderStatus.APPROVED);
    }
  });

  it("settlement recalculates and opens an expense report with both lines", async () => {
    const settled = await TravelOrderSettleRepository.settle(
      {
        returnAt: new Date("2026-03-10T23:30:00Z"),
        distanceKm: 410,
        lunches: 1,
        perDiemAccountId: travelAccount,
      },
      { orderId },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(settled.success).toBe(true);
    if (!settled.success) {
      return;
    }
    // 17.5 h -> 11.60, lunch cut 40 %: 6.96; mileage 410 x 0.27 = 110.70
    expect(settled.data.order.perDiemCents).toBe(696);
    expect(settled.data.order.mileageCents).toBe(11_070);
    expect(settled.data.totalCents).toBe(11_766);
    expect(settled.data.netDueCents).toBe(11_766 - 2000);
    const [report] = await testDb
      .select()
      .from(expenseReports)
      .where(eq(expenseReports.id, settled.data.expenseReportId));
    expect(report?.status).toBe(ExpenseReportStatus.DRAFT);
    expect(report?.employeeId).toBe(travellerEmployee);
    expect(Number(report?.reimbursableTotal)).toBeCloseTo(117.66, 2);
    const lines = await testDb
      .select()
      .from(expenseLines)
      .where(eq(expenseLines.reportId, settled.data.expenseReportId));
    expect(
      lines.map((line) => Number(line.amount)).toSorted((a, b) => a - b),
    ).toEqual([6.96, 110.7]);
    expect(lines.find((line) => Number(line.amount) === 6.96)?.accountId).toBe(
      travelAccount,
    );

    const again = await TravelOrderSettleRepository.settle(
      {},
      { orderId },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(again.success).toBe(false);
  });

  it("lists own trips for the member and nothing for another company", async () => {
    const mine = await TravelOrdersListRepository.list(
      { companyId: companySk },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(mine.success && mine.data.orders.length).toBe(1);
    const foreign = await TravelOrdersListRepository.list(
      { companyId: companyUs },
      outsiderUser,
      logger,
      defaultLocale,
    );
    // US has no travel rules: a clear "not configured", never a borrowed default.
    expect(foreign.success).toBe(false);
  });
});

describe("changing, withdrawing and receipts", () => {
  const plan = {
    purpose: "Trade fair",
    destination: "Žilina",
    destinationCountry: "SK",
    departAt: new Date("2026-04-14T06:00:00Z"),
    returnAt: new Date("2026-04-14T19:00:00Z"),
    transport: TravelTransport.PUBLIC_TRANSPORT,
    distanceKm: 0,
    breakfasts: 0,
    lunches: 0,
    dinners: 0,
    advance: 0,
  };
  const request = async (): Promise<string> => {
    const created = await TravelOrderCreateRepository.create(
      { ...plan, companyId: companySk },
      travellerUser,
      logger,
      defaultLocale,
    );
    return created.success ? created.data.order.id : "";
  };
  const open = async (orderId: string, userId = travellerUser) => {
    const trip = await TravelOrderGetRepository.get(
      { orderId },
      userId,
      logger,
      defaultLocale,
    );
    return trip.success ? trip.data : undefined;
  };
  const approve = async (orderId: string) =>
    TravelOrderDecideRepository.decide(
      { decision: TravelDecision.APPROVE },
      { orderId },
      managerUser,
      logger,
      defaultLocale,
    );

  it("names who approves, manager first, and never the traveller", async () => {
    const trip = await open(await request());
    expect(trip?.approverNames).toEqual(["Mira Manager", "Olga Owner"]);
    expect(trip?.canChange).toBe(true);
    expect(trip?.canWithdraw).toBe(true);
  });

  it("a changed trip needs approval again; only the traveller or finance change it", async () => {
    const orderId = await request();
    expect((await approve(orderId)).success).toBe(true);
    const approved = await open(orderId);
    expect(approved?.approverNames).toEqual([]);
    expect(approved?.decidedAt).not.toBeNull();
    const byManager = await TravelOrderUpdateRepository.update(
      plan,
      { orderId },
      managerUser,
      logger,
      defaultLocale,
    );
    expect(byManager.success).toBe(false);
    const changed = await TravelOrderUpdateRepository.update(
      { ...plan, destination: "Martin", returnAt: new Date("2026-04-14T09:00:00Z") },
      { orderId },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(changed.success && changed.data.order.destination).toBe("Martin");
    expect(changed.success && changed.data.order.perDiemCents).toBe(0);
    const trip = await open(orderId);
    expect(trip?.status).toBe(TravelOrderStatus.REQUESTED);
    expect(trip?.decidedByName).toBeNull();
  });

  it("a withdrawn trip stays, and nobody can approve or change it", async () => {
    const orderId = await request();
    const withdrawn = await TravelOrderWithdrawRepository.withdraw(
      { orderId },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(withdrawn.success && withdrawn.data.order.status).toBe(
      TravelOrderStatus.WITHDRAWN,
    );
    expect((await approve(orderId)).success).toBe(false);
    const trip = await open(orderId);
    expect([trip?.canChange, trip?.canWithdraw, trip?.canAddReceipt]).toEqual([
      false,
      false,
      false,
    ]);
  });

  it("a hotel receipt and the allowance end up in one expense report", async () => {
    const orderId = await request();
    const receipt = await ExpenseReportCreateRepository.createReport(
      {
        companyId: companySk,
        travelOrderId: orderId,
        title: "Hotel",
        amount: 90,
        expenseDate: new Date("2026-04-14"),
      },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(receipt.success).toBe(true);
    const linked = await open(orderId);
    expect(linked?.expenseReportId).toBe(
      receipt.success ? receipt.data.report.id : "",
    );
    expect((await approve(orderId)).success).toBe(true);
    const settled = await TravelOrderSettleRepository.settle(
      {},
      { orderId },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(settled.success && settled.data.expenseReportId).toBe(
      linked?.expenseReportId ?? "",
    );
    expect(settled.success && settled.data.totalCents).toBe(9000 + 1160);
  });

  it("adds every receipt to the one report and says what comes back", async () => {
    const orderId = await request();
    const addReceipt = async (change: {
      title: string;
      amount: number;
      paidBy?: typeof ExpensePaidBy.COMPANY;
      currency?: "PLN";
    }) =>
      ExpenseReportCreateRepository.createReport(
        { companyId: companySk, travelOrderId: orderId, ...change },
        travellerUser,
        logger,
        defaultLocale,
      );
    expect((await addReceipt({ title: "Hotel", amount: 90 })).success).toBe(true);
    expect((await addReceipt({ title: "Taxi", amount: 20 })).success).toBe(true);
    expect(
      (
        await addReceipt({
          title: "Train",
          amount: 50,
          paidBy: ExpensePaidBy.COMPANY,
        })
      ).success,
    ).toBe(true);
    expect(
      (await addReceipt({ title: "Museum", amount: 5, currency: "PLN" })).success,
    ).toBe(false);

    const planned = await open(orderId);
    expect(
      new Set(planned?.payback.receipts.map(({ description }) => description)),
    ).toEqual(new Set(["Hotel", "Taxi", "Train"]));
    expect(planned?.payback.days).toHaveLength(1);
    expect(planned?.payback.dueCents).toBe(1160 + 9000 + 2000);
    expect(planned?.total).toBe(121.6);
    expect(planned?.canAddReceipt).toBe(true);

    await approve(orderId);
    await TravelOrderSettleRepository.settle(
      {},
      { orderId },
      travellerUser,
      logger,
      defaultLocale,
    );
    const settled = await open(orderId);
    // The allowance is a line of the report now; it must not count twice.
    expect(settled?.payback).toEqual(planned?.payback ?? settled?.payback);
    expect(settled?.total).toBe(121.6);
    expect(settled?.canAddReceipt).toBe(true);

    const { allowanceOf, tripOfReport } =
      await import("./orders/shared/trip-report");
    const trip = await tripOfReport(testDb, settled?.expenseReportId ?? "");
    if (!trip) {
      return expect.unreachable("the report does not know its trip");
    }
    expect(trip.id).toBe(orderId);
    const lines = await testDb
      .select({ description: expenseLines.description })
      .from(expenseLines)
      .where(eq(expenseLines.reportId, trip.expenseReportId ?? ""))
      .orderBy(expenseLines.sortOrder);
    expect(
      lines.map(({ description }) => allowanceOf(trip, description)),
    ).toEqual([null, null, null, "perDiem"]);
  });

  it("finds trips by place, person and period", async () => {
    const find = async (query: { search?: string; from?: Date; to?: Date }) => {
      const list = await TravelOrdersListRepository.list(
        { companyId: companySk, ...query },
        ownerUser,
        logger,
        defaultLocale,
      );
      return list.success ? list.data.orders.map((row) => row.destination) : [];
    };
    expect(await find({ search: "marti" })).toEqual(["Martin"]);
    expect(new Set(await find({ search: "jana" })).size).toBe(3);
    expect(await find({ search: "%" })).toEqual([]);
    expect(
      await find({ from: new Date("2026-03-01"), to: new Date("2026-03-31") }),
    ).toEqual(["Košice"]);
  });
});

describe("company car logbook and motor tax", () => {
  it("adds a leased car without an asset, then flags an odometer gap", async () => {
    const unregistered = await VehicleTripAddRepository.add(
      {
        companyId: companySk,
        vehicleId: car,
        tripDate: new Date("2026-03-10"),
        route: "Bratislava - Košice",
        purpose: TripPurpose.BUSINESS,
        odometerStart: 1000,
        odometerEnd: 1400,
      },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(unregistered.success).toBe(false);

    const leased = {
      companyId: companySk,
      name: "Octavia",
      plate: "ba-123ab",
      ownership: VehicleOwnership.LEASED,
    };
    const withoutReading = await FleetVehicleRepository.save(
      leased, ownerUser, logger, defaultLocale,
    );
    expect(withoutReading.success).toBe(false);
    const saved = await FleetVehicleRepository.save(
      { ...leased, firstOdometer: 1000 },
      ownerUser, logger, defaultLocale,
    );
    if (!saved.success) {
      return expect.unreachable(saved.message);
    }
    car = saved.data.id;
    const fresh = await VehicleLogbookRepository.list(
      { companyId: companySk, vehicleId: car },
      travellerUser, logger, defaultLocale,
    );
    expect(fresh.success && fresh.data.lastOdometer).toBe(1000);
    const incomplete = await MotorTaxRepository.calculate(
      { companyId: companySk, taxYear: 2026, advancesPaid: 0 },
      ownerUser, logger, defaultLocale,
    );
    expect(incomplete.success && incomplete.data).toMatchObject({
      rows: [], totalCents: 0, incomplete: ["BA-123AB · Octavia"],
    });

    const first = await VehicleTripAddRepository.add(
      {
        companyId: companySk,
        vehicleId: car,
        tripDate: new Date("2026-03-10"),
        route: "Bratislava - Košice",
        purpose: TripPurpose.BUSINESS,
        odometerStart: 1000,
        odometerEnd: 1400,
      },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(first.success && first.data.tripKm).toBe(400);
    const second = await VehicleTripAddRepository.add(
      {
        companyId: companySk,
        vehicleId: car,
        tripDate: new Date("2026-03-11"),
        route: "Košice - home",
        purpose: TripPurpose.PRIVATE,
        odometerStart: 1450,
        odometerEnd: 1550,
        fuelLitres: 40,
        fuelCost: 64,
      },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(second.success && second.data.tripKm).toBe(100);

    const book = await VehicleLogbookRepository.list(
      { companyId: companySk, vehicleId: car },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(book.success).toBe(true);
    if (book.success) {
      expect(book.data.car?.plate).toBe("BA-123AB");
      expect(book.data.businessKm).toBe(400);
      expect(book.data.privateKm).toBe(100);
      expect(book.data.gaps).toMatchObject([
        { fromKm: 1400, toKm: 1450, before: { tripDate: "2026-03-10" } },
      ]);
      expect(book.data.lastOdometer).toBe(1550);
      expect(book.data.trips.map((trip) => trip.odometerEnd)).toEqual([
        1550, 1400,
      ]);
    }
  });

  it("links only eligible company-car drives and leaves manual drives separate", async () => {
    await pg.query(
      "INSERT INTO fixed_assets (id, company_id, name) VALUES ($1, $2, 'Office laptop')",
      [crypto.randomUUID(), companySk],
    );
    const register = await FleetVehicleRepository.save(
      {
        companyId: companySk, vehicleId: car, assetId: carAsset,
        name: "Octavia", plate: "ba-123ab", ownership: VehicleOwnership.BOUGHT,
        firstOdometer: 1000,
        fuel: VehicleFuel.DIESEL, powerKw: 110,
        firstRegistration: new Date("2024-06-01"),
        annualTaxBase: 1000, businessUseFrom: new Date("2024-06-01"),
      }, ownerUser, logger, defaultLocale,
    );
    expect(register.success).toBe(true);
    const sameAsset = await FleetVehicleRepository.save(
      {
        companyId: companySk, assetId: carAsset, name: "Golf", plate: "x-1",
        ownership: VehicleOwnership.BOUGHT, firstOdometer: 0,
      }, ownerUser, logger, defaultLocale,
    );
    expect(sameAsset.success).toBe(false);
    const fleet = await VehicleLogbookRepository.list(
      { companyId: companySk }, travellerUser, logger, defaultLocale,
    );
    expect(fleet.success && fleet.data.vehicles).toEqual([
      {
        id: car, name: "Octavia", plate: "BA-123AB",
        ownership: VehicleOwnership.BOUGHT,
        // The gap, and the business drive without customer and driver.
        tripCount: 2, lastOdometer: 1550, open: 2,
      },
    ]);

    const plan = {
      companyId: companySk,
      purpose: "Site visit", destination: "Košice", destinationCountry: "SK",
      departAt: new Date("2026-03-12T06:00:00Z"),
      returnAt: new Date("2026-03-12T19:00:00Z"),
      breakfasts: 0, lunches: 0, dinners: 0, distanceKm: 35,
      advance: 0,
    };
    const companyTrip = await TravelOrderCreateRepository.create(
      { ...plan, transport: TravelTransport.COMPANY_VEHICLE, vehicleId: car },
      travellerUser, logger, defaultLocale,
    );
    const privateTrip = await TravelOrderCreateRepository.create(
      {
        ...plan, transport: TravelTransport.PRIVATE_CAR,
        distanceKm: 35, distanceWay: TripDistanceWay.ONE_WAY,
      },
      travellerUser, logger, defaultLocale,
    );
    for (const refused of [
      // How far an own car went decides the money: no km, no trip.
      { transport: TravelTransport.PRIVATE_CAR, distanceKm: undefined },
      // A car of the company is no own car.
      { transport: TravelTransport.PRIVATE_CAR, vehicleId: car },
    ]) {
      const result = await TravelOrderCreateRepository.create(
        { ...plan, ...refused }, travellerUser, logger, defaultLocale,
      );
      expect(result.success).toBe(false);
    }
    expect(companyTrip.success).toBe(true);
    expect(privateTrip.success).toBe(true);
    if (!companyTrip.success || !privateTrip.success) {
      return;
    }
    const orderId = companyTrip.data.order.id;
    const drive = {
      companyId: companySk, vehicleId: car, travelOrderId: orderId,
      tripDate: new Date("2026-03-12"), route: "Košice",
      purpose: TripPurpose.BUSINESS, odometerStart: 1560, odometerEnd: 1595,
    };
    const open = async () => TravelOrderGetRepository.get(
      { orderId }, travellerUser, logger, defaultLocale,
    );
    const before = await open();
    expect(before.success && before.data.loggedDistanceKm).toBeNull();

    const wrongOrder = await VehicleTripAddRepository.add(
      { ...drive, travelOrderId: privateTrip.data.order.id },
      travellerUser, logger, defaultLocale,
    );
    expect(wrongOrder.success).toBe(false);
    expect(privateTrip.data.order.mileageCents).toBe(70 * 27);

    for (const invalid of [
      { tripDate: new Date("2026-03-11") },
      { tripDate: new Date("2026-03-13") },
      { driverEmployeeId: managerEmployee },
    ]) {
      const result = await VehicleTripAddRepository.add(
        { ...drive, ...invalid }, travellerUser, logger, defaultLocale,
      );
      expect(result.success).toBe(false);
    }
    const standalone = await VehicleTripAddRepository.add(
      { ...drive, travelOrderId: undefined, odometerStart: undefined, odometerEnd: 1560 },
      travellerUser, logger, defaultLocale,
    );
    expect(standalone.success && standalone.data.tripKm).toBe(10);
    const afterStandalone = await open();
    expect(afterStandalone.success && afterStandalone.data.loggedDistanceKm).toBeNull();


    const saved = await VehicleTripAddRepository.add(drive, travellerUser, logger, defaultLocale);
    expect(saved.success && saved.data.tripKm).toBe(35);
    const otherCar = await TravelOrderUpdateRepository.update(
      { ...plan, transport: TravelTransport.PRIVATE_CAR },
      { orderId },
      travellerUser,
      logger,
      defaultLocale,
    );
    expect(otherCar.success).toBe(false);
    const reopened = await open();
    expect(reopened.success && reopened.data.loggedDistanceKm).toBe(35);
    expect(reopened.success && reopened.data.mileageCents).toBe(0);
    expect(reopened.success && reopened.data.total).toBe(
      companyTrip.data.order.perDiemCents / 100,
    );
    expect(reopened.success && reopened.data.expenseReportId).toBeNull();
  });

  it("takes a late drive into its gap and refuses what no car can have driven", async () => {
    const late = {
      companyId: companySk, vehicleId: car,
      tripDate: new Date("2026-03-11"), route: "Nitra",
      purpose: TripPurpose.BUSINESS, odometerStart: 1400, odometerEnd: 1450,
    };
    const tooLow = await VehicleTripAddRepository.add(
      { ...late, odometerStart: 1380 }, travellerUser, logger, defaultLocale,
    );
    expect(tooLow.success).toBe(false);
    expect(!tooLow.success && tooLow.message).toContain("1,400");
    const tooHigh = await VehicleTripAddRepository.add(
      { ...late, odometerEnd: 1700 }, travellerUser, logger, defaultLocale,
    );
    expect(tooHigh.success).toBe(false);
    for (const impossible of [
      { tripDate: new Date("2026-03-20"), odometerStart: 1300, odometerEnd: 1310 },
      { odometerEnd: 1400 },
      { tripDate: new Date("2027-12-31"), odometerStart: undefined, odometerEnd: 1700 },
    ]) {
      const result = await VehicleTripAddRepository.add(
        { ...late, ...impossible }, travellerUser, logger, defaultLocale,
      );
      expect(result.success).toBe(false);
    }
    const fits = await VehicleTripAddRepository.add(
      late, travellerUser, logger, defaultLocale,
    );
    expect(fits.success).toBe(true);
  });

  it("takes the km of a forgotten drive out of the drive that holds them", async () => {
    const own = async () => {
      const read = await VehicleLogbookRepository.list(
        { companyId: companySk, vehicleId: car },
        travellerUser, logger, defaultLocale,
      );
      return read.success ? read.data : expect.unreachable(read.message);
    };
    const before = await own();
    const host = before.trips.find((trip) => trip.route === "Bratislava - Košice");
    if (!host) {
      return expect.unreachable("the first drive is missing");
    }
    const forgotten = {
      companyId: companySk, vehicleId: car, insideTripId: host.id,
      tripDate: new Date("2026-03-10"), route: "Trnava",
      purpose: TripPurpose.BUSINESS, km: 60,
    };
    const tooLong = await VehicleTripAddRepository.add(
      { ...forgotten, km: 400 }, travellerUser, logger, defaultLocale,
    );
    expect(tooLong.success).toBe(false);
    const added = await VehicleTripAddRepository.add(
      forgotten, travellerUser, logger, defaultLocale,
    );
    expect(added.success && added.data).toMatchObject({
      tripKm: 60, other: { tripDate: "2026-03-10", km: 340 },
    });
    const after = await own();
    expect(after.businessKm).toBe(before.businessKm);
    expect(after.lastOdometer).toBe(before.lastOdometer);
    expect(after.gaps).toEqual(before.gaps);
    expect(after.trips.find(({ id }) => id === host.id)).toMatchObject({
      odometerStart: 1060, odometerEnd: 1400,
      history: [{ changes: [{ field: "odometerStart", from: "1000", to: "1060" }] }],
    });
  });

  it("corrects and cancels a drive without hiding what it said before", async () => {
    const book = async () => {
      const read = await VehicleLogbookRepository.list(
        { companyId: companySk, vehicleId: car },
        travellerUser, logger, defaultLocale,
      );
      return read.success ? read.data : expect.unreachable(read.message);
    };
    const before = await book();
    const late = before.trips.find((trip) => trip.route === "Nitra" && !trip.cancelled);
    if (!late) {
      return expect.unreachable("the late drive is missing");
    }
    const same = {
      tripDate: new Date(late.tripDate), route: late.route, purpose: late.purpose,
      odometerStart: late.odometerStart, odometerEnd: late.odometerEnd,
      changeReason: "typing error",
    };
    const correct = async (change: { [K in keyof typeof same]?: (typeof same)[K] | undefined }, user = travellerUser) =>
      VehicleTripUpdateRepository.update(
        { ...same, ...change }, { tripId: late.id }, user, logger, defaultLocale,
      );
    expect((await correct({})).success).toBe(false);
    expect((await correct({ odometerStart: 1390 })).success).toBe(false);
    expect((await correct({ odometerEnd: 1445 }, managerUser)).success).toBe(false);
    expect((await correct({ odometerEnd: 1445 }, outsiderUser)).success).toBe(false);
    // Overwriting needs a reason.
    expect((await correct({ odometerEnd: 1445, changeReason: undefined })).success).toBe(false);
    const changed = await correct({ odometerEnd: 1445, route: "Nitra and back" });
    expect(changed.success || changed.message).toBe(true);

    const page = async () => {
      const read = await VehicleTripGetRepository.get(
        { tripId: late.id }, travellerUser, logger, defaultLocale,
      );
      return read.success ? read.data : expect.unreachable(read.message);
    };
    const corrected = await page();
    expect(corrected.history).toHaveLength(1);
    expect(corrected.history[0]).toMatchObject({
      reason: "typing error",
      changes: [
        { field: "route", from: "Nitra", to: "Nitra and back" },
        { field: "odometerEnd", from: "1450", to: "1445" },
      ],
    });
    // The next drive starts where this one ends now, and says why.
    const next = (await book()).trips.find((trip) => trip.route === "Košice - home");
    expect(next).toMatchObject({
      odometerStart: 1445, odometerEnd: 1550,
      history: [{ changes: [{ field: "odometerStart", from: "1450", to: "1445" }] }],
    });
    expect((await book()).gaps).toEqual([]);

    const cancel = async () => VehicleTripCancelRepository.cancel(
      { changeReason: "entered twice" }, { tripId: late.id },
      ownerUser, logger, defaultLocale,
    );
    expect((await cancel()).success).toBe(true);
    expect((await cancel()).success).toBe(false);
    expect((await correct({ odometerEnd: 1440 })).success).toBe(false);
    const after = await book();
    expect(after.trips).toHaveLength(before.trips.length);
    expect(after.businessKm).toBe(before.businessKm - 50);
    expect(after.trips.find(({ id }) => id === late.id)?.cancelled).toBe(true);
    const cancelledPage = await page();
    expect(cancelledPage.canChange).toBe(false);
    expect(cancelledPage.history).toHaveLength(2);
  });

  it("works out the yearly motor tax for the registered car", async () => {
    const tax = await MotorTaxRepository.calculate(
      { companyId: companySk, taxYear: 2026, advancesPaid: 100 },
      ownerUser,
      logger,
      defaultLocale,
    );
    expect(tax.success).toBe(true);
    if (tax.success) {
      expect(tax.data.totalCents).toBe(75_000);
      expect(tax.data.balanceCents).toBe(65_000);
      expect(tax.data.nextYearFrequency).toBe("QUARTERLY");
    }
  });
});
