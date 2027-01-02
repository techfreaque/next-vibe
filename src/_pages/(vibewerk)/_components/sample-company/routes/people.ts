import {
  ExpensePaidBy,
  ExpenseReportScope,
  ExpenseReportStatus,
} from "@/expenses/enum";
import approve from "@/expenses/report/[reportId]/approve/definition";
import report from "@/expenses/report/[reportId]/get/definition";
import reports, {
  type ExpenseReportListRequestOutput,
  type ExpenseReportListResponseOutput,
} from "@/expenses/report/list/definition";
import batch from "@/finance/payroll-import/[batchId]/definition";
import batches from "@/finance/payroll-import/list/definition";
import employee from "@/hr/employee/[employeeId]/get/definition";
import employees, {
  type EmployeeListResponseOutput,
} from "@/hr/employee/list/definition";
import { EmploymentType, HrStatusFilter } from "@/hr/enum";

import {
  DIESEL_REPORT_ID,
  EMPLOYER_SHARE,
  noon,
  PEOPLE,
} from "../../samples/app-samples";
import { sampleCalendar } from "../../samples/calendar";
import { samplePlace } from "../../samples/place";
import { cents, sumOf } from "../../samples/pricing";
import type { SampleCompany } from "../company";
import { found, sampleAnswer, toLookAt } from "./answer";
import { balancesOf } from "./time-off";

type Employee = EmployeeListResponseOutput["employees"][number];

/** When the visitor approved a report. */
const approvals = new WeakMap<SampleCompany, Map<string, Date>>();

const FULL_WEEK = 40;
const HALF_WEEK = 24;

/** What comes off a wage for insurance, as a share of the gross. */
const EMPLOYEE_SHARE = 0.2;

function weeklyHours({ employmentType }: Employee): number {
  return employmentType === EmploymentType.PART_TIME ? HALF_WEEK : FULL_WEEK;
}

/** Splits an amount by hours, to the cent. */
function split(amount: number, weights: readonly number[]): number[] {
  const all = weights.reduce((sum, weight) => sum + weight, 0);
  let given = 0;
  return weights.map((weight, index) => {
    const part =
      index === weights.length - 1
        ? amount - given
        : Math.round((amount * weight) / all);
    given += part;
    return part;
  });
}

type Report = ExpenseReportListResponseOutput["reports"][number];

/** The choices above the list that stand for a state. */
function inScope(
  { status }: Report,
  scope: ExpenseReportListRequestOutput["scope"],
): boolean {
  const { SUBMITTED, APPROVED } = ExpenseReportStatus;
  switch (scope) {
    case ExpenseReportScope.TO_APPROVE:
      return status === SUBMITTED;
    case ExpenseReportScope.TO_POST:
    case ExpenseReportScope.OPEN_REPAYMENTS:
      return status === APPROVED;
    case ExpenseReportScope.TO_REIMBURSE:
      return false;
    default:
      return true;
  }
}

export const peopleAnswers = [
  sampleAnswer(employees.GET, ({ records }, { data }) => {
    const rows = records.employees.employees.filter(
      (row) =>
        found(data.search, row.name, row.jobTitle, row.employeeNumber) &&
        (!data.departmentId || row.departmentId === data.departmentId) &&
        (!data.employmentType || row.employmentType === data.employmentType) &&
        data.status !== HrStatusFilter.ARCHIVED,
    );
    return { ...records.employees, total: rows.length, employees: rows };
  }),

  toLookAt(
    sampleAnswer(employee.GET, (company, { urlPathParams }) => {
      const all = company.records.employees.employees;
      const person = all.find(({ id }) => id === urlPathParams.employeeId);
      if (!person) {
        return undefined;
      }
      const year = new Date().getUTCFullYear();
      const balances = balancesOf(company, year, person.id);
      return {
        id: person.id,
        companyId: company.companyId,
        name: person.name,
        employeeNumber: person.employeeNumber,
        jobTitle: person.jobTitle,
        workEmail: person.workEmail,
        workPhone: person.workPhone,
        departmentId: person.departmentId,
        departmentName: person.departmentName,
        managerId: person.managerId,
        managerName: person.managerName,
        employmentType: person.employmentType,
        weeklyHours: weeklyHours(person),
        startDate: person.startDate,
        endDate: null,
        country: samplePlace(company.locale).country,
        workplace: {
          country: samplePlace(company.locale).country,
          region: null,
        },
        workWeek: null,
        extraWorkDays: [],
        daysOff: [],
        loginEmail: null,
        isActive: true,
        canWrite: false,
        canRequestTimeOff: false,
        canSeePrivate: false,
        iban: null,
        hourlyCost: null,
        notes: null,
        directReports: all
          .filter(({ managerId }) => managerId === person.id)
          .map(({ id, name, jobTitle }) => ({ id, name, jobTitle })),
        year,
        daysTakenThisYear: sumOf(balances.map(({ taken }) => taken)),
        balances,
      };
    }),
  ),

  sampleAnswer(reports.GET, ({ records: { expenses } }, { data }) => {
    const rows = expenses.reports.filter(
      (row) =>
        found(data.search, row.title, row.employeeName, row.reportNumber) &&
        inScope(row, data.scope) &&
        (!data.status || row.status === data.status) &&
        (!data.employeeId || row.employeeId === data.employeeId),
    );
    return { ...expenses, total: rows.length, reports: rows };
  }),

  sampleAnswer(approve.POST, (company, { urlPathParams }) => {
    const { expenses } = company.records;
    const waits = expenses.reports.find(
      ({ id, status }) =>
        id === urlPathParams.reportId &&
        status === ExpenseReportStatus.SUBMITTED,
    );
    if (!waits) {
      return undefined;
    }
    const decided = { ...waits, status: ExpenseReportStatus.APPROVED };
    const given = approvals.get(company) ?? new Map<string, Date>();
    approvals.set(company, given.set(waits.id, new Date()));
    company.change({
      expenses: {
        ...expenses,
        reports: expenses.reports.map((row) => (row === waits ? decided : row)),
      },
    });
    if (waits.id === DIESEL_REPORT_ID) {
      company.finish("expense");
    }
    return {
      report: {
        id: decided.id,
        companyId: company.companyId,
        reportNumber: decided.reportNumber,
        title: decided.title,
        employeeName: decided.employeeName,
        status: decided.status,
        currency: decided.currency,
        total: decided.total,
        reimbursableTotal: decided.reimbursableTotal,
        journalEntryId: null,
        paymentJournalEntryId: null,
      },
    };
  }),

  toLookAt(
    sampleAnswer(report.GET, (company, { urlPathParams }) => {
      const row = company.records.expenses.reports.find(
        ({ id }) => id === urlPathParams.reportId,
      );
      if (!row) {
        return undefined;
      }
      const { rate } = company.shop;
      const netAmount = cents(row.total / (1 + rate));
      const taxAmount = cents(row.total - netAmount);
      const spent = row.firstExpenseDate ?? sampleCalendar().day(-1);
      const paid = row.status === ExpenseReportStatus.PAID;
      return {
        id: row.id,
        companyId: company.companyId,
        reportNumber: row.reportNumber,
        title: row.title,
        status: row.status,
        employeeId: row.employeeId,
        employeeName: row.employeeName,
        currency: row.currency,
        total: row.total,
        taxAmount,
        netAmount,
        reimbursableTotal: row.reimbursableTotal,
        companyPaidTotal: 0,
        submittedAt: noon(spent),
        approvedAt: paid
          ? noon(spent)
          : (approvals.get(company)?.get(row.id) ?? null),
        refusedReason: null,
        journalEntryId: null,
        journalEntryNumber: null,
        postedAt: null,
        paymentJournalEntryId: null,
        paymentJournalEntryNumber: null,
        paidAt: null,
        createdAt: noon(spent),
        receiptCount: 1,
        receiptsRequired: true,
        canEdit: false,
        canSubmit: false,
        canDecide: row.status === ExpenseReportStatus.SUBMITTED,
        canPost: false,
        canReimburse: false,
        canCancel: false,
        trip: null,
        lines: [
          {
            id: `${row.id.slice(0, -5)}6${row.id.slice(-4)}`,
            expenseDate: spent,
            description: row.title,
            merchant: null,
            accountId: null,
            accountName: null,
            amount: row.total,
            taxRate: cents(rate * 100),
            taxAmount,
            netAmount,
            paidBy: ExpensePaidBy.EMPLOYEE,
            dimensionId: null,
            dimensionName: null,
            projectId: null,
            allowance: null,
          },
        ],
      };
    }),
  ),

  sampleAnswer(batches.GET, ({ records: { payroll } }, { data }) => {
    const rows = payroll.batches.filter(
      ({ status }) => !data.status || status === data.status,
    );
    return { ...payroll, totalCount: rows.length, batches: rows };
  }),

  toLookAt(
    sampleAnswer(batch.GET, (company, { urlPathParams }) => {
      const { payroll, employees: staff } = company.records;
      const row = payroll.batches.find(
        ({ id }) => id === urlPathParams.batchId,
      );
      if (!row) {
        return undefined;
      }
      const gross = Math.round(Number(row.totalGross) * 100);
      const net = Math.round(Number(row.totalNetPayable) * 100);
      const open = Math.round(Number(row.totalOpen) * 100);
      const [employerSocial = 0, employerHealth = 0] = split(
        Math.round(gross * EMPLOYER_SHARE),
        [1, 1],
      );
      const [employeeSocial = 0, employeeHealth = 0] = split(
        Math.round(gross * EMPLOYEE_SHARE),
        [1, 1],
      );
      // An owner has no wage, a mayor has one.
      const paid = staff.employees.filter(
        ({ id }) => company.books.taxes || id !== PEOPLE.weidner,
      );
      const weights = paid.map(weeklyHours);
      const costs = split(gross + employerSocial + employerHealth, weights);
      const wages = split(net, weights);
      const record: typeof batch.GET.types.ResponseOutput = {
        canManage: false,
        mappingConfigured: true,
        id: row.id,
        companyId: company.companyId,
        companyName: company.records.settings.name,
        batchNumber: row.batchNumber,
        payrollPeriod: row.payrollPeriod,
        payDate: row.payDate,
        sourceFormat: "CSV_STANDARD",
        sourceFileName: null,
        sourceSha256: null,
        currency: samplePlace(company.locale).currency,
        employeeCount: row.employeeCount,
        totalGrossCents: gross,
        totalEmployerSocialCents: employerSocial,
        totalEmployerHealthCents: employerHealth,
        totalEmployeeSocialCents: employeeSocial,
        totalEmployeeHealthCents: employeeHealth,
        totalIncomeTaxCents: gross - net - employeeSocial - employeeHealth,
        totalOtherDeductionsCents: 0,
        totalNetPayableCents: net,
        isBalanced: true,
        discrepancyCents: 0,
        status: row.status,
        journalEntryId: null,
        reversalJournalEntryId: null,
        notes: null,
        createdAt: noon(`${row.payrollPeriod}-25`),
        postedAt: open ? null : noon(row.payDate),
        reversedAt: null,
        paidCents: net - open,
        payments: [],
        people: paid.map(({ name }, index) => ({
          employeeRef: name,
          employerCostCents: costs[index] ?? 0,
          netPayableCents: wages[index] ?? 0,
        })),
        discrepantLines: [],
        glPreview: [],
      };
      return record;
    }),
  ),
];
