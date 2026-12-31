import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";

import { ExpenseReportStatus } from "../enum";
import { MARK_REPAYMENT_PAID_ALIAS } from "./constants";
import type { ExpenseFiguresResponse } from "./definition";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
const otherCompany = crypto.randomUUID();
const manager = crypto.randomUUID();
const viewer = crypto.randomUUID();
const accountant = crypto.randomUUID();
const managerEmployee = crypto.randomUUID();
const directReport = crypto.randomUUID();
const unrelatedEmployee = crypto.randomUUID();
const foreignEmployee = crypto.randomUUID();
const otherManagerEmployee = crypto.randomUUID();
const inconsistentEmployee = crypto.randomUUID();

beforeAll(async () => {
  const { APPROVED, POSTED, PAID, DRAFT } = ExpenseReportStatus;
  await pg.exec(`
    create table companies(id uuid primary key, is_active boolean, currency text);
    create table company_members(id uuid, company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    create table hr_employees(id uuid primary key, company_id uuid, user_id uuid, manager_id uuid, name text);
    create table expense_reports(id uuid primary key default gen_random_uuid(), company_id uuid, employee_id uuid, report_number text, title text, status text, reimbursable_total numeric(14,4), currency text, paid_at timestamp);
    insert into companies values ('${companyId}', true, 'EUR'), ('${otherCompany}', true, 'EUR');
    insert into company_members(company_id, user_id, role, is_active) values
      ('${companyId}', '${manager}', '${CompanyMemberRole.MEMBER}', true),
      ('${companyId}', '${viewer}', '${CompanyMemberRole.VIEWER}', true),
      ('${companyId}', '${accountant}', '${CompanyMemberRole.ACCOUNTANT}', true);
    insert into hr_employees values
      ('${managerEmployee}', '${companyId}', '${manager}', null, 'Manager'),
      ('${directReport}', '${companyId}', null, '${managerEmployee}', 'Alex'),
      ('${unrelatedEmployee}', '${companyId}', null, null, 'Alex'),
      ('${foreignEmployee}', '${otherCompany}', null, null, 'Foreign'),
      ('${otherManagerEmployee}', '${otherCompany}', '${manager}', null, 'External manager'),
      ('${inconsistentEmployee}', '${companyId}', null, '${otherManagerEmployee}', 'Other department');
    insert into expense_reports(company_id, employee_id, report_number, title, status, reimbursable_total, currency) values
      ('${companyId}', '${managerEmployee}', 'R-1', 'Cab fare', '${APPROVED}', 16.25, 'EUR'),
      ('${companyId}', '${directReport}', 'R-2', 'Rail fare', '${APPROVED}', 12.40, 'EUR'),
      ('${companyId}', '${directReport}', 'R-3', 'Hotel', '${POSTED}', 99.95, 'EUR'),
      ('${companyId}', '${directReport}', 'R-4', 'Bus fare', '${POSTED}', 8, 'USD'),
      ('${companyId}', '${directReport}', 'R-5', 'Paid fare', '${PAID}', 1000, 'EUR'),
      ('${companyId}', '${directReport}', 'R-6', 'Draft fare', '${DRAFT}', 1000, 'EUR'),
      ('${companyId}', '${directReport}', 'R-7', 'Company card', '${APPROVED}', 0, 'EUR'),
      ('${companyId}', '${unrelatedEmployee}', 'R-8', 'Books', '${APPROVED}', 25, 'EUR'),
      ('${otherCompany}', '${foreignEmployee}', 'R-9', 'Other company', '${APPROVED}', 1000, 'EUR'),
      ('${companyId}', '${inconsistentEmployee}', 'R-10', 'Other department', '${POSTED}', 5, 'EUR');
    insert into expense_reports(company_id, employee_id, report_number, title, status, reimbursable_total, currency, paid_at) values
      ('${companyId}', '${directReport}', 'R-11', 'Repaid before booking', '${APPROVED}', 1000, 'EUR', now());
  `);
});
afterAll(() => pg.close());

const expenseFiguresModule = import("./repository");

test("repayment figures sum only visible, unpaid reports by employee and currency", async () => {
  const { ExpenseFiguresRepository } = await expenseFiguresModule;
  const result = await ExpenseFiguresRepository.read({ companyId }, manager, logger, defaultLocale);
  expect(result.success && result.data.openRepaymentsTotal).toMatchObject({
    current: { value: 128.60 },
    unit: { currency: "EUR" },
    more: [{ value: 8, unit: { currency: "USD" } }],
  });
  expect(result.success && result.data.openRepaymentsByEmployee?.rows).toMatchObject([
    { cells: { employee: "Alex", currency: "EUR", amount: 112.35, count: 2 } },
    { cells: { employee: "Alex", currency: "USD", amount: 8, count: 1 } },
    { cells: { employee: "Manager", currency: "EUR", amount: 16.25, count: 1 } },
  ]);
});

test("viewers see company totals, search and status carry through, and outsiders are refused", async () => {
  const { ExpenseFiguresRepository } = await expenseFiguresModule;
  const all = await ExpenseFiguresRepository.read({ companyId }, viewer, logger, defaultLocale);
  expect(all.success && all.data.openRepaymentsTotal?.current.value).toBe(158.60);
  expect(all.success && all.data.openRepaymentsByEmployee?.rows.filter(({ cells }) => cells.employee === "Alex").length).toBe(3);
  const filtered = await ExpenseFiguresRepository.read(
    { companyId, employeeId: directReport, search: "fare", status: ExpenseReportStatus.POSTED },
    viewer,
    logger,
    defaultLocale,
  );
  expect(filtered.success && filtered.data.openRepaymentsByEmployee?.rows).toMatchObject([
    { cells: { employee: "Alex", currency: "USD", amount: 8, count: 1 } },
  ]);
  const forbidden = await ExpenseFiguresRepository.read(
    { companyId: otherCompany },
    viewer,
    logger,
    defaultLocale,
  );
  expect(forbidden.success).toBe(false);
});

test("only finance roles get the step that marks a person's sum as paid", async () => {
  const { ExpenseFiguresRepository } = await expenseFiguresModule;
  const rows = async (
    userId: string,
    employeeId?: string,
  ): Promise<
    NonNullable<
      ExpenseFiguresResponse["openRepaymentsByEmployee"]
    >["rows"]
  > => {
    const result = await ExpenseFiguresRepository.read(
      { companyId, employeeId, search: "fare" },
      userId,
      logger,
      defaultLocale,
    );
    return result.success
      ? (result.data.openRepaymentsByEmployee?.rows ?? [])
      : [];
  };
  expect((await rows(viewer)).some(({ actions }) => actions)).toBe(false);
  expect(await rows(accountant, directReport)).toMatchObject([
    {
      link: { data: { employeeId: directReport, search: "fare" } },
      actions: [
        {
          tool: MARK_REPAYMENT_PAID_ALIAS,
          data: {
            companyId,
            employeeId: directReport,
            currency: "EUR",
            expectedAmount: 12.4,
            search: "fare",
          },
        },
      ],
    },
    { actions: [{ data: { currency: "USD", expectedAmount: 8 } }] },
  ]);
});
