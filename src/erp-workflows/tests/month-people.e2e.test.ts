/**
 * The people side of a month on the generic (XX) profile, 20% VAT, through
 * the real endpoints on the Atlas database:
 *   - an employee (HR) files an expense report: 120 gross at 20% on the
 *     project, posted (Dr G&A 100 + VAT 20 / Cr employee payable 120) and
 *     reimbursed from the bank (payable back to 0);
 *   - the employee logs 6 + 2.5 hours on a time-and-materials project at 90
 *     an hour; the hours become one invoice of 8.5 x 90 = 765 + 153 VAT;
 *   - a CRM opportunity turns into a draft quote for its customer;
 *   - the P&L by PROJECT dimension shows the project's revenue 765 and the
 *     expense 100: result 665.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import dimensionReportDefinition from "@/chart-of-accounts/dimensions/report/definition";
import contactCreateDefinition from "@/contacts/partner/create/definition";
import { PartnerKind } from "@/contacts/enum";
import opportunityQuoteDefinition from "@/crm/opportunity/[opportunityId]/quote/definition";
import opportunityCreateDefinition from "@/crm/opportunity/create/definition";
import attachmentUploadDefinition from "@/documents/attachment/upload/definition";
import { AttachmentRecordType } from "@/documents/enum";
import { ExpensePaidBy, ExpenseReportStatus } from "@/expenses/enum";
import expenseApproveDefinition from "@/expenses/report/[reportId]/approve/definition";
import expenseLineAddDefinition from "@/expenses/report/[reportId]/line/add/definition";
import expensePostDefinition from "@/expenses/report/[reportId]/post/definition";
import expenseReimburseDefinition from "@/expenses/report/[reportId]/reimburse/definition";
import expenseSubmitDefinition from "@/expenses/report/[reportId]/submit/definition";
import expenseCreateDefinition from "@/expenses/report/create/definition";
import openingApplyDefinition from "@/finance/opening-balance/apply/definition";
import employeeCreateDefinition from "@/hr/employee/create/definition";
import estimateGetDefinition from "@/payment/estimate/[estimateId]/get/definition";
import invoiceGetDefinition from "@/payment/invoice/[invoiceId]/get/definition";
import invoiceSendDefinition from "@/payment/invoice/[invoiceId]/send/definition";
import { ProjectBillingMode, InvoiceGrouping, ProjectInvoiceMode } from "@/projects/enum";
import projectInvoiceDefinition from "@/projects/project/[projectId]/invoice/definition";
import projectCreateDefinition from "@/projects/project/create/definition";
import timesheetCreateDefinition from "@/projects/timesheet/create/definition";

import {
  createWorkflowCompany,
  expectAmount,
  ok,
  todayUtc,
  trialBalance,
  type WorkflowCompany,
} from "./month-fixture";
import { profitLoss } from "./reports";

const TIMEOUT = 300_000;

/** Codes of the XX (IFRS) template. */
const XX = {
  bank: "1120",
  receivable: "1130",
  inputVat: "1160",
  vat: "2120",
  employeePayable: "2170",
  capital: "3100",
  revenue: "4200",
  admin: "5500",
} as const;

/** Hand-computed amounts (EUR, 20% VAT). */
const P = {
  openingBank: 5_000,
  /** Gross receipt; 120 / 1.2 = 100 net, 20 VAT */
  expenseGross: 120,
  expenseNet: 100,
  expenseVat: 20,
  hourlyRate: 90,
  hours: [6, 2.5],
  /** 6 + 2.5 */
  totalHours: 8.5,
  /** 8.5 x 90 */
  invoiceNet: 765,
  /** 765 x 20% */
  invoiceVat: 153,
  /** 765 + 153 */
  invoiceGross: 918,
  /** 765 - 100 */
  projectResult: 665,
  /** 5,000 - 120 reimbursed */
  bankEnd: 4_880,
  opportunityRevenue: 2_400,
} as const;

describe("a month of people work (XX): expenses, hours, CRM", () => {
  const cleanups: (() => Promise<void>)[] = [];
  let company: WorkflowCompany;
  let customerId = "";
  let employeeId = "";
  let projectId = "";
  let projectDimensionId = "";

  beforeAll(async () => {
    company = await createWorkflowCompany({
      name: `WF people month ${crypto.randomUUID().slice(0, 8)}`,
      country: "XX",
      cleanups,
    });
    await ok(
      "opening balance apply",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: openingApplyDefinition.POST,
        user: company.admin,
        data: {
          companyId: company.companyId,
          goLiveDate: new Date(company.periodStart),
          trialBalance: [
            "accountCode;debit;credit",
            `${XX.bank};${P.openingBank};0`,
            `${XX.capital};0;${P.openingBank}`,
          ].join("\n"),
          confirmed: true,
        },
      }),
    );
    const customer = await ok(
      "contact create (customer)",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: contactCreateDefinition.POST,
        user: company.admin,
        data: {
          companyId: company.companyId,
          kind: PartnerKind.COMPANY,
          name: "Harbour Logistics Ltd",
          isCustomer: true,
          city: "Example City",
        },
      }),
    );
    customerId = customer.partner.id;
    const employee = await ok(
      "employee create",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreateDefinition.POST,
        user: company.admin,
        data: {
          companyId: company.companyId,
          name: "Field Engineer",
          jobTitle: "Engineer",
          hourlyCost: 40,
        },
      }),
    );
    employeeId = employee.employee.id;
    const project = await ok(
      "project create",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreateDefinition.POST,
        user: company.admin,
        data: {
          companyId: company.companyId,
          name: "Warehouse automation",
          code: "WA-1",
          partnerId: customerId,
          billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
          hourlyRate: P.hourlyRate,
          currency: "EUR",
          createDimension: true,
        },
      }),
    );
    projectId = project.project.id;
    projectDimensionId =
      project.project.dimensionId ?? expect.unreachable("project got no dimension");
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "an expense report on the project is posted and reimbursed: employee payable back to 0",
    async () => {
      const report = await ok(
        "expense report create",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: expenseCreateDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            employeeId,
            title: "Site visit",
            currency: "EUR",
          },
        }),
      );
      const reportId = report.report.id;
      const added = await ok(
        "expense line add",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: expenseLineAddDefinition.POST,
          user: company.admin,
          urlPathParams: { reportId },
          data: {
            expenseDate: todayUtc(),
            description: "Cable and connectors",
            merchant: "Example Electrics",
            accountId: company.accountId(XX.admin),
            amount: P.expenseGross,
            taxRate: 20,
            paidBy: ExpensePaidBy.EMPLOYEE,
            projectId,
          },
        }),
      );
      expectAmount("expense report total", added.report.total, P.expenseGross);
      await ok(
        "receipt upload",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: attachmentUploadDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            recordType: AttachmentRecordType.EXPENSE_REPORT,
            recordId: reportId,
            filename: "receipt.pdf",
            mimeType: "application/pdf",
            contentBase64: Buffer.from(
              `%PDF-1.4\n% receipt ${crypto.randomUUID()}\n`,
            ).toString("base64"),
          },
        }),
      );
      for (const [step, endpoint] of [
        ["expense report submit", expenseSubmitDefinition.POST],
        ["expense report approve", expenseApproveDefinition.POST],
      ] as const) {
        await ok(
          step,
          sendTestRequest({
            toolExecutionContext: undefined,
            endpoint,
            user: company.admin,
            urlPathParams: { reportId },
          }),
        );
      }
      const posted = await ok(
        "expense report post",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: expensePostDefinition.POST,
          user: company.admin,
          urlPathParams: { reportId },
          data: {},
        }),
      );
      expect(posted.report.status).toBe(ExpenseReportStatus.POSTED);
      let tb = await trialBalance(company);
      expectAmount("trial balance employee payable after posting", -tb.balance(XX.employeePayable), P.expenseGross);
      expectAmount("trial balance G&A expense", tb.balance(XX.admin), P.expenseNet);
      expectAmount("trial balance input VAT", tb.balance(XX.inputVat), P.expenseVat);

      const paid = await ok(
        "expense report reimburse",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: expenseReimburseDefinition.POST,
          user: company.admin,
          urlPathParams: { reportId },
          data: { bankAccountId: company.accountId(XX.bank) },
        }),
      );
      expect(paid.report.status).toBe(ExpenseReportStatus.PAID);
      tb = await trialBalance(company);
      expectAmount("trial balance employee payable after reimbursement", tb.balance(XX.employeePayable), 0);
      expectAmount("trial balance bank after reimbursement", tb.balance(XX.bank), P.bankEnd);
    },
    TIMEOUT,
  );

  it(
    "project hours become one invoice: total = hours x rate",
    async () => {
      for (const hours of P.hours) {
        await ok(
          `timesheet ${hours} h`,
          sendTestRequest({
            toolExecutionContext: undefined,
            endpoint: timesheetCreateDefinition.POST,
            user: company.admin,
            data: {
              projectId,
              employeeId,
              entryDate: todayUtc(),
              hours,
              description: "Commissioning",
              billable: true,
            },
          }),
        );
      }
      const invoiced = await ok(
        "project invoice",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: projectInvoiceDefinition.POST,
          user: company.admin,
          urlPathParams: { projectId },
          data: {
            mode: ProjectInvoiceMode.HOURS,
            grouping: InvoiceGrouping.PER_TASK,
            taxRate: 0.2,
          },
        }),
      );
      expect(invoiced.invoice.hours).toBe(P.totalHours);
      expectAmount("project invoice net (8.5 x 90)", invoiced.invoice.netAmount, P.invoiceNet);
      expectAmount("project invoice VAT", invoiced.invoice.taxAmount, P.invoiceVat);
      expectAmount("project invoice total", invoiced.invoice.total, P.invoiceGross);
      const invoiceId = invoiced.invoice.invoiceId;
      await ok(
        "project invoice send",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: invoiceSendDefinition.POST,
          user: company.admin,
          urlPathParams: { invoiceId },
          data: {},
        }),
      );
      const record = await ok(
        "invoice get",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: invoiceGetDefinition.GET,
          user: company.admin,
          urlPathParams: { invoiceId },
        }),
      );
      expectAmount("invoice record total", Number(record.amount), P.invoiceGross);
      const tb = await trialBalance(company);
      expectAmount("trial balance AR", tb.balance(XX.receivable), P.invoiceGross);
      expectAmount("trial balance revenue", -tb.balance(XX.revenue), P.invoiceNet);
    },
    TIMEOUT,
  );

  it(
    "a CRM opportunity becomes a draft quote for its customer",
    async () => {
      const opportunity = await ok(
        "opportunity create",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: opportunityCreateDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            title: "Second warehouse line",
            partnerId: customerId,
            expectedRevenue: P.opportunityRevenue,
            currency: "EUR",
          },
        }),
      );
      const quoted = await ok(
        "opportunity quote",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: opportunityQuoteDefinition.POST,
          user: company.admin,
          urlPathParams: { opportunityId: opportunity.opportunity.id },
        }),
      );
      expect(quoted.partnerCreated).toBe(false);
      expect(quoted.opportunity.estimateId).toBe(quoted.estimate.id);
      const estimate = await ok(
        "quote get",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: estimateGetDefinition.GET,
          user: company.admin,
          urlPathParams: { estimateId: quoted.estimate.id },
        }),
      );
      expect(estimate.companyId).toBe(company.companyId);
      expect(estimate.partnerId).toBe(customerId);
      expect(quoted.estimate.status).toBe(estimate.status);
    },
    TIMEOUT,
  );

  it(
    "the P&L per PROJECT dimension shows the project's revenue and cost",
    async () => {
      const report = await ok(
        "P&L by dimension",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: dimensionReportDefinition.GET,
          user: company.admin,
          data: {
            companyId: company.companyId,
            dimensionType: "PROJECT",
            currency: "EUR",
            from: new Date(company.periodStart),
            to: new Date(company.periodEnd),
          },
        }),
      );
      const project = report.dimensions.find(
        (row) => row.dimensionId === projectDimensionId,
      );
      expectAmount("P&L by dimension: project revenue", project?.revenue, P.invoiceNet);
      expectAmount("P&L by dimension: project expenses", project?.expenses, P.expenseNet);
      expectAmount("P&L by dimension: project result", project?.netResult, P.projectResult);
      expect(report.reconciles).toBe(true);

      const pl = await profitLoss(company);
      expectAmount("P&L revenue", pl.totalRevenue, P.invoiceNet);
      expectAmount("P&L expenses", pl.totalExpenses, P.expenseNet);
      expectAmount("P&L by dimension total = P&L", report.netProfit, pl.netProfit);
    },
    TIMEOUT,
  );
});
