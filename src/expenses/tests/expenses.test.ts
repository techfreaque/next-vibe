/**
 * Expense reports on a disposable company: totals, submit and approval
 * rules, posting (Dr expense + input VAT / Cr employee payable + company
 * card), reimbursement, refusal loop, edit locks, company isolation,
 * VIEWER and the dimension on the journal line.
 *
 * Example used throughout:
 *   train 119.00 at 19 % paid by the employee  -> net 100.00, VAT 19.00
 *   lunch  53.50 at  7 % paid by the company   -> net  50.00, VAT  3.50
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import { journalLineDimensions } from "@/chart-of-accounts/dimensions/db";
import { JournalSourceType, LineType } from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { projects } from "@/projects/db";

import { expenseLines } from "../db";
import { ExpensePaidBy, ExpenseReportStatus } from "../enum";
import reportApprove from "../report/[reportId]/approve/definition";
import reportGet from "../report/[reportId]/get/definition";
import lineAdd from "../report/[reportId]/line/add/definition";
import lineRemove from "../report/[reportId]/line/[lineId]/remove/definition";
import reportPost from "../report/[reportId]/post/definition";
import reportRefuse from "../report/[reportId]/refuse/definition";
import reportReimburse from "../report/[reportId]/reimburse/definition";
import reportSubmit from "../report/[reportId]/submit/definition";
import reportUpdate from "../report/[reportId]/update/definition";
import reportCreate from "../report/create/definition";
import { reportRights } from "../shared/access";
import { lineTaxCents } from "../shared/report";
import {
  attachReceipt,
  createExpensesCompany,
  deleteExpensesCompany,
  type ExpensesCompany,
} from "./fixture";

const TIMEOUT = 90_000;
const today = new Date(
  Date.UTC(
    new Date().getUTCFullYear(),
    new Date().getUTCMonth(),
    new Date().getUTCDate(),
  ),
);

interface Ledger {
  account: string;
  type: string;
  amount: number;
}

async function ledgerOf(entryId: string): Promise<Ledger[]> {
  const rows = await db
    .select({
      account: journalEntryLines.accountId,
      type: journalEntryLines.type,
      amount: journalEntryLines.amount,
    })
    .from(journalEntryLines)
    .where(eq(journalEntryLines.journalEntryId, entryId));
  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

function sum(lines: readonly Ledger[], type: string): number {
  return (
    Math.round(
      lines
        .filter((line) => line.type === type)
        .reduce((total, line) => total + line.amount * 100, 0),
    ) / 100
  );
}

function amountOn(lines: readonly Ledger[], account: string, type: string): number {
  return sum(
    lines.filter((line) => line.account === account),
    type,
  );
}

describe("line tax", () => {
  it("takes the VAT out of the gross amount, rounded to cents", () => {
    expect(lineTaxCents(11_900, 19)).toBe(1_900);
    expect(lineTaxCents(5_350, 7)).toBe(350);
    expect(lineTaxCents(1_000, 19)).toBe(160);
    expect(lineTaxCents(1_000, 0)).toBe(0);
  });
});

describe("expense reports", () => {
  let owner: JwtPrivatePayloadType;
  let manager: JwtPrivatePayloadType;
  let worker: JwtPrivatePayloadType;
  let accountant: JwtPrivatePayloadType;
  let viewer: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let fx: ExpensesCompany;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const created = await Promise.all(
      ["manager", "worker", "accountant", "viewer", "outsider"].map((role) =>
        createTestUser(`exp-${role}-${tag}@example.com`, `Expenses ${role}`),
      ),
    );
    for (const result of created) {
      if (result.success) {
        const id = result.data.user.id;
        cleanups.push(() => deleteTestUser(id));
      }
    }
    const [m, w, a, v, o] = created;
    if (!m?.success || !w?.success || !a?.success || !v?.success || !o?.success) {
      throw new Error("test users not created");
    }
    manager = m.data.user;
    worker = w.data.user;
    accountant = a.data.user;
    viewer = v.data.user;
    outsider = o.data.user;
    const company = await createExpensesCompany({
      ownerUserId: owner.id,
      name: `Expenses ${tag}`,
      managerUserId: manager.id,
      workerUserId: worker.id,
      members: [
        { userId: accountant.id, role: CompanyMemberRole.ACCOUNTANT },
        { userId: viewer.id, role: CompanyMemberRole.VIEWER },
      ],
    });
    if (!company) {
      throw new Error("company not created");
    }
    fx = company;
    cleanups.unshift(() => deleteExpensesCompany(company.companyId));
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  /** A draft with the train (employee) and lunch (company) lines. */
  async function draftWithTwoLines(
    by: JwtPrivatePayloadType,
    withDimension = false,
  ): Promise<string> {
    const created = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: reportCreate.POST,
      data: { companyId: fx.companyId, title: "Trade fair Munich" },
      user: by,
    });
    expect(created.success).toBe(true);
    if (!created.success) {
      throw new Error(created.message);
    }
    const reportId = created.data.report.id;
    const train = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: lineAdd.POST,
      urlPathParams: { reportId },
      data: {
        expenseDate: today,
        description: "Train ticket Berlin to Munich",
        merchant: "Deutsche Bahn",
        accountId: fx.travelId,
        amount: 119,
        taxRate: 19,
        paidBy: ExpensePaidBy.EMPLOYEE,
        dimensionId: withDimension ? fx.dimensionId : undefined,
      },
      user: by,
    });
    expect(train.success).toBe(true);
    const lunch = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: lineAdd.POST,
      urlPathParams: { reportId },
      data: {
        expenseDate: today,
        description: "Client lunch",
        accountId: fx.mealsId,
        amount: 53.5,
        taxRate: 7,
        paidBy: ExpensePaidBy.COMPANY,
      },
      user: by,
    });
    expect(lunch.success).toBe(true);
    return reportId;
  }

  it(
    "computes totals, numbers the report and refuses submit without a receipt",
    async () => {
      const reportId = await draftWithTwoLines(worker);
      const report = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportGet.GET,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(report.success).toBe(true);
      if (!report.success) {
        return;
      }
      expect(report.data.reportNumber).toMatch(/^EXP-\d{4}-\d{4}$/);
      expect(report.data.employeeName).toBe("Tom Traveller");
      expect(report.data.total).toBe(172.5);
      expect(report.data.taxAmount).toBe(22.5);
      expect(report.data.netAmount).toBe(150);
      expect(report.data.reimbursableTotal).toBe(119);
      expect(report.data.companyPaidTotal).toBe(53.5);
      expect(report.data.lines.map((line) => line.taxAmount)).toEqual([
        19, 3.5,
      ]);
      expect(report.data.canSubmit).toBe(true);
      expect(report.data.receiptsRequired).toBe(true);

      const noReceipt = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportSubmit.POST,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(noReceipt.success).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "runs submit, manager approval (never self), post and reimbursement with balanced entries",
    async () => {
      const reportId = await draftWithTwoLines(worker, true);
      await attachReceipt(fx.companyId, reportId, worker.id);

      const submitted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportSubmit.POST,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(submitted.success && submitted.data.report.status).toBe(
        ExpenseReportStatus.SUBMITTED,
      );

      // Lines are locked once submitted.
      const lockedAdd = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineAdd.POST,
        urlPathParams: { reportId },
        data: {
          expenseDate: today,
          description: "Taxi",
          amount: 20,
          taxRate: 7,
          paidBy: ExpensePaidBy.EMPLOYEE,
        },
        user: worker,
      });
      expect(lockedAdd.success).toBe(false);
      expect(!lockedAdd.success && lockedAdd.errorType.errorCode).toBe(409);

      // The employee cannot approve their own report.
      const self = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportApprove.POST,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(self.success).toBe(false);
      // An accountant is not an approver.
      const byAccountant = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportApprove.POST,
        urlPathParams: { reportId },
        user: accountant,
      });
      expect(byAccountant.success).toBe(false);

      const approved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportApprove.POST,
        urlPathParams: { reportId },
        user: manager,
      });
      expect(approved.success && approved.data.report.status).toBe(
        ExpenseReportStatus.APPROVED,
      );

      // The employee cannot post; company-paid lines need the card account.
      const byWorker = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: { companyPaidAccountId: fx.cardId },
        user: worker,
      });
      expect(byWorker.success).toBe(false);
      const noCard = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: {},
        user: accountant,
      });
      expect(noCard.success).toBe(false);
      const wrongCard = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: { companyPaidAccountId: fx.travelId },
        user: accountant,
      });
      expect(wrongCard.success).toBe(false);

      const posted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: { companyPaidAccountId: fx.cardId },
        user: accountant,
      });
      expect(posted.success).toBe(true);
      if (!posted.success || !posted.data.report.journalEntryId) {
        throw new Error("not posted");
      }
      expect(posted.data.report.status).toBe(ExpenseReportStatus.POSTED);
      const entryId = posted.data.report.journalEntryId;
      const [entry] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, entryId));
      expect(entry?.sourceType).toBe(JournalSourceType.EXPENSE_REPORT);
      expect(entry?.sourceId).toBe(reportId);

      const lines = await ledgerOf(entryId);
      expect(amountOn(lines, fx.travelId, LineType.DEBIT)).toBe(100);
      expect(amountOn(lines, fx.mealsId, LineType.DEBIT)).toBe(50);
      expect(amountOn(lines, fx.vatId, LineType.DEBIT)).toBe(22.5);
      expect(amountOn(lines, fx.payableId, LineType.CREDIT)).toBe(119);
      expect(amountOn(lines, fx.cardId, LineType.CREDIT)).toBe(53.5);
      expect(sum(lines, LineType.DEBIT)).toBe(172.5);
      expect(sum(lines, LineType.CREDIT)).toBe(172.5);

      // The train line's project dimension sits on its debit line (100 %).
      const dims = await db
        .select({
          dimensionId: journalLineDimensions.dimensionId,
          amount: journalLineDimensions.amount,
          percentage: journalLineDimensions.percentage,
          accountId: journalEntryLines.accountId,
        })
        .from(journalLineDimensions)
        .innerJoin(
          journalEntryLines,
          eq(journalEntryLines.id, journalLineDimensions.journalEntryLineId),
        )
        .where(eq(journalEntryLines.journalEntryId, entryId));
      expect(dims).toHaveLength(1);
      expect(dims[0]?.dimensionId).toBe(fx.dimensionId);
      expect(dims[0]?.accountId).toBe(fx.travelId);
      expect(Number(dims[0]?.amount)).toBe(100);
      expect(Number(dims[0]?.percentage)).toBe(100);

      // Posted reports cannot be cancelled or posted twice.
      const again = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: { companyPaidAccountId: fx.cardId },
        user: accountant,
      });
      expect(again.success).toBe(false);

      const paid = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportReimburse.POST,
        urlPathParams: { reportId },
        data: { bankAccountId: fx.bankId },
        user: accountant,
      });
      expect(paid.success).toBe(true);
      if (!paid.success || !paid.data.report.paymentJournalEntryId) {
        throw new Error("not reimbursed");
      }
      expect(paid.data.report.status).toBe(ExpenseReportStatus.PAID);
      const paymentId = paid.data.report.paymentJournalEntryId;
      const [payment] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, paymentId));
      expect(payment?.sourceType).toBe(JournalSourceType.EXPENSE_REIMBURSEMENT);
      expect(payment?.sourceId).toBe(reportId);
      const paymentLines = await ledgerOf(paymentId);
      expect(amountOn(paymentLines, fx.payableId, LineType.DEBIT)).toBe(119);
      expect(amountOn(paymentLines, fx.bankId, LineType.CREDIT)).toBe(119);
      expect(sum(paymentLines, LineType.DEBIT)).toBe(
        sum(paymentLines, LineType.CREDIT),
      );

      // The employee payable nets to zero over both entries.
      const payable = [...lines, ...paymentLines].filter(
        (line) => line.account === fx.payableId,
      );
      expect(sum(payable, LineType.CREDIT) - sum(payable, LineType.DEBIT)).toBe(
        0,
      );
    },
    TIMEOUT,
  );

  it(
    "loops refuse -> edit -> resubmit and requires a reason",
    async () => {
      const reportId = await draftWithTwoLines(worker);
      await attachReceipt(fx.companyId, reportId, worker.id);
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportSubmit.POST,
        urlPathParams: { reportId },
        user: worker,
      });
      const noReason = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportRefuse.POST,
        urlPathParams: { reportId },
        data: { reason: " " },
        user: manager,
      });
      expect(noReason.success).toBe(false);
      const refused = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportRefuse.POST,
        urlPathParams: { reportId },
        data: { reason: "The lunch was private." },
        user: manager,
      });
      expect(refused.success && refused.data.report.status).toBe(
        ExpenseReportStatus.REFUSED,
      );
      const seen = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportGet.GET,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(seen.success && seen.data.refusedReason).toBe(
        "The lunch was private.",
      );
      const lunch = seen.success
        ? seen.data.lines.find((line) => line.paidBy === ExpensePaidBy.COMPANY)
        : undefined;
      if (!lunch) {
        throw new Error("lunch line missing");
      }
      const removed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineRemove.POST,
        urlPathParams: { reportId, lineId: lunch.id },
        user: worker,
      });
      expect(removed.success && removed.data.report.status).toBe(
        ExpenseReportStatus.DRAFT,
      );
      expect(removed.success && removed.data.report.total).toBe(119);
      const resubmitted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportSubmit.POST,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(resubmitted.success && resubmitted.data.report.status).toBe(
        ExpenseReportStatus.SUBMITTED,
      );
      const cleared = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportGet.GET,
        urlPathParams: { reportId },
        user: manager,
      });
      expect(cleared.success && cleared.data.refusedReason).toBeNull();
    },
    TIMEOUT,
  );

  it(
    "hides reports from other companies and refuses writes by VIEWER",
    async () => {
      const reportId = await draftWithTwoLines(worker);
      const foreign = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportGet.GET,
        urlPathParams: { reportId },
        user: outsider,
      });
      expect(foreign.success).toBe(false);
      expect(!foreign.success && foreign.errorType.errorCode).toBe(404);
      const foreignEdit = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportUpdate.PATCH,
        urlPathParams: { reportId },
        data: { title: "Hijacked" },
        user: outsider,
      });
      expect(foreignEdit.success).toBe(false);

      const viewerRead = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportGet.GET,
        urlPathParams: { reportId },
        user: viewer,
      });
      expect(viewerRead.success).toBe(true);
      const viewerEdit = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportUpdate.PATCH,
        urlPathParams: { reportId },
        data: { title: "Changed by viewer" },
        user: viewer,
      });
      expect(viewerEdit.success).toBe(false);
      const viewerCreate = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: { companyId: fx.companyId, title: "Viewer report" },
        user: viewer,
      });
      expect(viewerCreate.success).toBe(false);
      // A member cannot file a report for someone else.
      const forOther = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: {
          companyId: fx.companyId,
          employeeId: fx.managerEmployeeId,
          title: "For my boss",
        },
        user: worker,
      });
      expect(forOther.success).toBe(false);
      // An accountant can.
      const byAccountant = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: {
          companyId: fx.companyId,
          employeeId: fx.workerEmployeeId,
          title: "Filed by accounting",
        },
        user: accountant,
      });
      expect(byAccountant.success && byAccountant.data.report.employeeName).toBe(
        "Tom Traveller",
      );
    },
    TIMEOUT,
  );

  it(
    "closes a report the company paid in full at posting",
    async () => {
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: { companyId: fx.companyId, title: "Card only" },
        user: worker,
      });
      if (!created.success) {
        throw new Error(created.message);
      }
      const reportId = created.data.report.id;
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineAdd.POST,
        urlPathParams: { reportId },
        data: {
          expenseDate: today,
          description: "Hotel",
          accountId: fx.travelId,
          amount: 107,
          taxRate: 7,
          paidBy: ExpensePaidBy.COMPANY,
        },
        user: worker,
      });
      await attachReceipt(fx.companyId, reportId, worker.id);
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportSubmit.POST,
        urlPathParams: { reportId },
        user: worker,
      });
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportApprove.POST,
        urlPathParams: { reportId },
        user: owner,
      });
      const posted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: { companyPaidAccountId: fx.cardId },
        user: owner,
      });
      expect(posted.success && posted.data.report.status).toBe(
        ExpenseReportStatus.PAID,
      );
      if (!posted.success || !posted.data.report.journalEntryId) {
        return;
      }
      const lines = await ledgerOf(posted.data.report.journalEntryId);
      expect(amountOn(lines, fx.travelId, LineType.DEBIT)).toBe(100);
      expect(amountOn(lines, fx.vatId, LineType.DEBIT)).toBe(7);
      expect(amountOn(lines, fx.cardId, LineType.CREDIT)).toBe(107);
      expect(
        lines.some((line) => line.account === fx.payableId),
      ).toBe(false);
      const entries = await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(
          and(
            eq(journalEntries.companyId, fx.companyId),
            eq(journalEntries.sourceId, reportId),
            inArray(journalEntries.sourceType, [
              JournalSourceType.EXPENSE_REIMBURSEMENT,
            ]),
          ),
        );
      expect(entries).toHaveLength(0);
    },
    TIMEOUT,
  );
});

describe("expense reports without an employee payable account", () => {
  let owner: JwtPrivatePayloadType;
  let manager: JwtPrivatePayloadType;
  let worker: JwtPrivatePayloadType;
  let fx: ExpensesCompany;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const [m, w] = await Promise.all([
      createTestUser(`exp-np-manager-${tag}@example.com`, "No payable boss"),
      createTestUser(`exp-np-worker-${tag}@example.com`, "No payable worker"),
    ]);
    for (const result of [m, w]) {
      if (result.success) {
        const id = result.data.user.id;
        cleanups.push(() => deleteTestUser(id));
      }
    }
    if (!m.success || !w.success) {
      throw new Error("test users not created");
    }
    manager = m.data.user;
    worker = w.data.user;
    const company = await createExpensesCompany({
      ownerUserId: owner.id,
      name: `Expenses no payable ${tag}`,
      managerUserId: manager.id,
      workerUserId: worker.id,
      withPayable: false,
    });
    if (!company) {
      throw new Error("company not created");
    }
    fx = company;
    cleanups.unshift(() => deleteExpensesCompany(company.companyId));
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "names the missing EMPLOYEE_PAYABLE subtype instead of posting",
    async () => {
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: { companyId: fx.companyId, title: "Taxi" },
        user: worker,
      });
      if (!created.success) {
        throw new Error(created.message);
      }
      const reportId = created.data.report.id;
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineAdd.POST,
        urlPathParams: { reportId },
        data: {
          expenseDate: today,
          description: "Taxi to the airport",
          accountId: fx.travelId,
          amount: 21.4,
          taxRate: 7,
          paidBy: ExpensePaidBy.EMPLOYEE,
        },
        user: worker,
      });
      await attachReceipt(fx.companyId, reportId, worker.id);
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportSubmit.POST,
        urlPathParams: { reportId },
        user: worker,
      });
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportApprove.POST,
        urlPathParams: { reportId },
        user: manager,
      });
      const posted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: {},
        user: owner,
      });
      expect(posted.success).toBe(false);
      expect(!posted.success && posted.message).toContain("EMPLOYEE_PAYABLE");
      const entries = await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(eq(journalEntries.companyId, fx.companyId));
      expect(entries).toHaveLength(0);
    },
    TIMEOUT,
  );
  it(
    "books a line on a project: only this company's projects, cost tagged with the project's dimension",
    async () => {
      const projectId = crypto.randomUUID();
      // Runs before the company delete (which removes the dimension).
      cleanups.unshift(async () => {
        await db.delete(projects).where(eq(projects.id, projectId));
      });
      await db.insert(projects).values({
        id: projectId,
        companyId: fx.companyId,
        name: "Trade fair stand",
        dimensionId: fx.dimensionId,
      });
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: { companyId: fx.companyId, title: "Stand build" },
        user: worker,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const reportId = created.data.report.id;
      const line = (project: string) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: lineAdd.POST,
          urlPathParams: { reportId },
          data: {
            expenseDate: today,
            description: "Stand material",
            accountId: fx.travelId,
            amount: 59.5,
            taxRate: 19,
            paidBy: ExpensePaidBy.EMPLOYEE,
            projectId: project,
          },
          user: worker,
        });
      // A project id that is not one of this company's projects is refused.
      const foreign = await line(crypto.randomUUID());
      expect(!foreign.success && foreign.errorType.errorCode).toBe(400);
      const booked = await line(projectId);
      expect(booked.success).toBe(true);
      const rows = await db
        .select({
          projectId: expenseLines.projectId,
          dimensionId: expenseLines.dimensionId,
        })
        .from(expenseLines)
        .where(eq(expenseLines.reportId, reportId));
      expect(rows).toEqual([{ projectId, dimensionId: fx.dimensionId }]);
    },
    TIMEOUT,
  );
});

describe("expense report rights", () => {
  it("never lets a VIEWER decide, even as the employee's manager", () => {
    const report = {
      status: ExpenseReportStatus.SUBMITTED,
      reimbursableTotal: "10.00",
    };
    const employee = { userId: "employee-user" };
    const asManager = (role: typeof CompanyMemberRole.VIEWER | typeof CompanyMemberRole.MEMBER): boolean =>
      reportRights(report, employee, { role, userId: "manager-user" }, true)
        .canDecide;
    expect(asManager(CompanyMemberRole.MEMBER)).toBe(true);
    expect(asManager(CompanyMemberRole.VIEWER)).toBe(false);
  });
});
