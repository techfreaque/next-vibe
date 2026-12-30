/**
 * Expense report from start to finish on a fresh company, only through
 * endpoints: the employee creates a report, adds two receipts, uploads the
 * scan through the Documents app and submits; the manager finds it under
 * "to approve" and approves; accounting finds it under "to post", posts it,
 * finds it under "to reimburse" and pays the employee back.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { journalEntryLines } from "@/chart-of-accounts/db";
import { LineType } from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import attachmentUpload from "@/documents/attachment/upload/definition";
import { AttachmentRecordType } from "@/documents/enum";
import { hrEmployees } from "@/hr/db";

import {
  ExpensePaidBy,
  ExpenseReportScope,
  ExpenseReportStatus,
} from "../enum";
import reportApprove from "../report/[reportId]/approve/definition";
import reportGet from "../report/[reportId]/get/definition";
import lineAdd from "../report/[reportId]/line/add/definition";
import reportPost from "../report/[reportId]/post/definition";
import reportReimburse from "../report/[reportId]/reimburse/definition";
import reportSubmit from "../report/[reportId]/submit/definition";
import reportCreate from "../report/create/definition";
import markPaid from "../repayment/mark-paid/definition";
import reportList from "../report/list/definition";
import {
  createExpensesCompany,
  deleteExpensesCompany,
  type ExpensesCompany,
} from "./fixture";

const TIMEOUT = 90_000;

describe("expense report workflow", () => {
  let owner: JwtPrivatePayloadType;
  let manager: JwtPrivatePayloadType;
  let worker: JwtPrivatePayloadType;
  let accountant: JwtPrivatePayloadType;
  let fx: ExpensesCompany;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const created = await Promise.all(
      ["manager", "worker", "accountant"].map((role) =>
        createTestUser(`exp-flow-${role}-${tag}@example.com`, `Flow ${role}`),
      ),
    );
    for (const result of created) {
      if (result.success) {
        const id = result.data.user.id;
        cleanups.push(() => deleteTestUser(id));
      }
    }
    const [m, w, a] = created;
    if (!m?.success || !w?.success || !a?.success) {
      throw new Error("test users not created");
    }
    manager = m.data.user;
    worker = w.data.user;
    accountant = a.data.user;
    const company = await createExpensesCompany({
      ownerUserId: owner.id,
      name: `Expenses flow ${tag}`,
      managerUserId: manager.id,
      workerUserId: worker.id,
      members: [{ userId: accountant.id, role: CompanyMemberRole.ACCOUNTANT }],
    });
    if (!company) {
      throw new Error("company not created");
    }
    fx = company;
    cleanups.unshift(() => deleteExpensesCompany(company.companyId));
    await db.insert(hrEmployees).values({
      companyId: company.companyId,
      name: "Rosa Owner",
      userId: owner.id,
    });
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  async function inScope(
    user: JwtPrivatePayloadType,
    scope: (typeof ExpenseReportScope)[keyof typeof ExpenseReportScope],
  ): Promise<string[]> {
    const list = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: reportList.GET,
      data: { companyId: fx.companyId, scope, page: 1, pageSize: 50 },
      user,
    });
    expect(list.success).toBe(true);
    return list.success ? list.data.reports.map((report) => report.id) : [];
  }

  it(
    "runs create, receipts, submit, approve, post and reimburse end to end",
    async () => {
      const day = new Date(
        Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1),
      );

      // 1. The employee starts a report for themselves.
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: { companyId: fx.companyId, title: "Trade fair Munich" },
        user: worker,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const reportId = created.data.report.id;
      expect(created.data.report.status).toBe(ExpenseReportStatus.DRAFT);

      // 2. Two receipts.
      for (const line of [
        {
          description: "Train ticket Berlin to Munich",
          accountId: fx.travelId,
          amount: 119,
          taxRate: 19,
          paidBy: ExpensePaidBy.EMPLOYEE,
          dimensionId: fx.dimensionId,
        },
        {
          description: "Client lunch",
          accountId: fx.mealsId,
          amount: 53.5,
          taxRate: 7,
          paidBy: ExpensePaidBy.COMPANY,
          dimensionId: undefined,
        },
      ]) {
        const added = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: lineAdd.POST,
          urlPathParams: { reportId },
          data: { ...line, expenseDate: day },
          user: worker,
        });
        expect(added.success).toBe(true);
      }

      // 3. The scan goes up through the Documents app.
      const upload = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: attachmentUpload.POST,
        data: {
          companyId: fx.companyId,
          recordType: AttachmentRecordType.EXPENSE_REPORT,
          recordId: reportId,
          filename: "receipts.pdf",
          mimeType: "application/pdf",
          contentBase64: Buffer.from(
            `%PDF-1.4\n% receipts ${crypto.randomUUID()}\n`,
          ).toString("base64"),
        },
        user: worker,
      });
      expect(upload.success).toBe(true);

      // 4. Submit; the manager sees it under "to approve", the employee does not.
      const submitted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportSubmit.POST,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(submitted.success && submitted.data.report.status).toBe(
        ExpenseReportStatus.SUBMITTED,
      );
      expect(await inScope(manager, ExpenseReportScope.TO_APPROVE)).toContain(
        reportId,
      );
      expect(await inScope(worker, ExpenseReportScope.TO_APPROVE)).not.toContain(
        reportId,
      );
      expect(await inScope(worker, ExpenseReportScope.MINE)).toContain(reportId);

      const approved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportApprove.POST,
        urlPathParams: { reportId },
        user: manager,
      });
      expect(approved.success && approved.data.report.status).toBe(
        ExpenseReportStatus.APPROVED,
      );

      const openRepayments = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportList.GET,
        data: {
          companyId: fx.companyId,
          scope: ExpenseReportScope.OPEN_REPAYMENTS,
          page: 1,
          pageSize: 50,
        },
        user: owner,
      });
      expect(openRepayments.success && openRepayments.data.reports).toEqual([
        expect.objectContaining({ id: reportId, openAmount: 119, total: 172.5 }),
      ]);
      expect(
        await inScope(accountant, ExpenseReportScope.TO_REIMBURSE),
      ).not.toContain(reportId);

      // 5. Accounting posts it from "to post".
      expect(await inScope(accountant, ExpenseReportScope.TO_POST)).toContain(
        reportId,
      );
      expect(await inScope(manager, ExpenseReportScope.TO_POST)).toEqual([]);
      const posted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: { companyPaidAccountId: fx.cardId },
        user: accountant,
      });
      expect(posted.success && posted.data.report.status).toBe(
        ExpenseReportStatus.POSTED,
      );

      // 6. ... and pays the employee back from "to reimburse".
      expect(
        await inScope(accountant, ExpenseReportScope.TO_REIMBURSE),
      ).toContain(reportId);
      const paid = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportReimburse.POST,
        urlPathParams: { reportId },
        data: {},
        user: accountant,
      });
      expect(paid.success && paid.data.report.status).toBe(
        ExpenseReportStatus.PAID,
      );

      expect(await inScope(owner, ExpenseReportScope.OPEN_REPAYMENTS)).not.toContain(
        reportId,
      );

      // 7. The record shows both entries and the receipt.
      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportGet.GET,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(record.success).toBe(true);
      if (!record.success) {
        return;
      }
      expect(record.data.receiptCount).toBe(1);
      expect(record.data.journalEntryNumber).not.toBeNull();
      expect(record.data.paymentJournalEntryNumber).not.toBeNull();
      expect(record.data.canEdit || record.data.canCancel).toBe(false);

      // Ledger: payable credited 119 at posting and debited 119 at payment.
      const payable = await db
        .select({
          type: journalEntryLines.type,
          amount: journalEntryLines.amount,
        })
        .from(journalEntryLines)
        .where(eq(journalEntryLines.accountId, fx.payableId));
      const net = payable.reduce(
        (total, line) =>
          total +
          (line.type === LineType.CREDIT ? 1 : -1) *
            Math.round(Number(line.amount) * 100),
        0,
      );
      expect(payable).toHaveLength(2);
      expect(net).toBe(0);
      const bank = await db
        .select({
          type: journalEntryLines.type,
          amount: journalEntryLines.amount,
        })
        .from(journalEntryLines)
        .where(eq(journalEntryLines.accountId, fx.bankId));
      expect(bank).toHaveLength(1);
      expect(bank[0]?.type).toBe(LineType.CREDIT);
      expect(Number(bank[0]?.amount)).toBe(119);
    },
    TIMEOUT,
  );
  it(
    "sends a taxi receipt and tracks repayment separately from the books",
    async () => {
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: {
          companyId: fx.companyId,
          title: "Taxi to a customer",
          expenseDate: new Date("2026-03-10T00:00:00Z"),
          amount: 24.5,
          taxRate: 7,
          sendForApproval: true,
          receiptName: "taxi.pdf",
          receiptType: "application/pdf",
          receiptBase64: Buffer.from("%PDF-1.4\n% taxi receipt\n").toString("base64"),
        },
        user: worker,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      expect(created.data.receiptSaved).toBe(true);
      expect(created.data.report.total).toBe(24.5);
      expect(created.data.report.reimbursableTotal).toBe(24.5);

      const reportId = created.data.report.id;
      expect(created.data.report.status).toBe(ExpenseReportStatus.SUBMITTED);
      expect(await inScope(manager, ExpenseReportScope.TO_APPROVE)).toContain(
        reportId,
      );
      const handoff = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportGet.GET,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(handoff.success && handoff.data.approverNames).toEqual([
        "Mara Boss",
        "Rosa Owner",
      ]);
      expect(handoff.success && handoff.data.canDecide).toBe(false);
      expect(handoff.success && handoff.data.hasEligibleApprover).toBe(true);

      const approved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportApprove.POST,
        urlPathParams: { reportId },
        user: manager,
      });
      expect(approved.success && approved.data.report.status).toBe(ExpenseReportStatus.APPROVED);
      expect(await inScope(accountant, ExpenseReportScope.OPEN_REPAYMENTS)).toContain(reportId);
      const mark = (user: JwtPrivatePayloadType, expectedAmount: number) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: markPaid.POST,
          data: {
            companyId: fx.companyId,
            employeeId: fx.workerEmployeeId,
            currency: "EUR",
            expectedAmount,
            search: "Taxi to a customer",
          },
          user,
        });
      expect((await mark(worker, 24.5)).success).toBe(false);
      expect((await mark(accountant, 24)).success).toBe(false);
      const concurrent = await Promise.all([mark(accountant, 24.5), mark(accountant, 24.5)]);
      expect(concurrent.filter((result) => result.success)).toHaveLength(1);
      expect((await mark(accountant, 24.5)).success).toBe(false);
      expect(await inScope(accountant, ExpenseReportScope.OPEN_REPAYMENTS)).not.toContain(reportId);
      expect(await inScope(accountant, ExpenseReportScope.TO_POST)).toContain(reportId);
      const paid = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportGet.GET,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(paid.success && paid.data.paidAt).toBeTruthy();
      expect(paid.success && paid.data.paymentJournalEntryId).toBeNull();
      expect(paid.success && paid.data.canCancel).toBe(false);
    },
    TIMEOUT,
  );

});
