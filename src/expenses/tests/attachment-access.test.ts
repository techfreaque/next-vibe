/**
 * Receipts on expense reports follow the report's visibility: a MEMBER only
 * reaches files of their own reports or of reports they approve as manager,
 * never a colleague's. Once a report is submitted its receipts are evidence
 * (no delete), and posted, paid or cancelled reports take no new files.
 * Real database, real route handlers via sendTestRequest.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { CompanyMemberRole } from "@/companies/enum";
import attachmentDelete from "@/documents/attachment/[attachmentId]/delete/definition";
import attachmentDownload from "@/documents/attachment/[attachmentId]/download/definition";
import attachmentList from "@/documents/attachment/list/definition";
import attachmentUpload from "@/documents/attachment/upload/definition";
import { AttachmentRecordType } from "@/documents/enum";

import { ExpensePaidBy, ExpenseReportStatus } from "../enum";
import reportApprove from "../report/[reportId]/approve/definition";
import reportCancel from "../report/[reportId]/cancel/definition";
import lineAdd from "../report/[reportId]/line/add/definition";
import reportPost from "../report/[reportId]/post/definition";
import reportSubmit from "../report/[reportId]/submit/definition";
import reportCreate from "../report/create/definition";
import {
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

function pdf(label: string): string {
  return Buffer.from(
    `%PDF-1.7\n% Receipt ${label} ${crypto.randomUUID()}\n%%EOF\n`,
  ).toString("base64");
}

describe("expense report attachments", () => {
  let owner: JwtPrivatePayloadType;
  let manager: JwtPrivatePayloadType;
  let worker: JwtPrivatePayloadType;
  let colleague: JwtPrivatePayloadType;
  let accountant: JwtPrivatePayloadType;
  let fx: ExpensesCompany;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const created = await Promise.all(
      ["manager", "worker", "colleague", "accountant"].map((role) =>
        createTestUser(`exp-att-${role}-${tag}@example.com`, `Receipts ${role}`),
      ),
    );
    for (const result of created) {
      if (result.success) {
        const id = result.data.user.id;
        cleanups.push(() => deleteTestUser(id));
      }
    }
    const [m, w, c, a] = created;
    if (!m?.success || !w?.success || !c?.success || !a?.success) {
      throw new Error("test users not created");
    }
    manager = m.data.user;
    worker = w.data.user;
    colleague = c.data.user;
    accountant = a.data.user;
    const company = await createExpensesCompany({
      ownerUserId: owner.id,
      name: `Expense receipts ${tag}`,
      managerUserId: manager.id,
      workerUserId: worker.id,
      members: [
        // A plain MEMBER: neither the employee nor their manager.
        { userId: colleague.id, role: CompanyMemberRole.MEMBER },
        { userId: accountant.id, role: CompanyMemberRole.ACCOUNTANT },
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

  /** The worker's draft with one employee-paid line. */
  async function workerDraft(): Promise<string> {
    const created = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: reportCreate.POST,
      data: { companyId: fx.companyId, title: "Customer visit Hamburg" },
      user: worker,
    });
    if (!created.success) {
      throw new Error(created.message);
    }
    const reportId = created.data.report.id;
    const line = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: lineAdd.POST,
      urlPathParams: { reportId },
      data: {
        expenseDate: today,
        description: "Train ticket Berlin to Hamburg",
        accountId: fx.travelId,
        amount: 119,
        taxRate: 19,
        paidBy: ExpensePaidBy.EMPLOYEE,
      },
      user: worker,
    });
    expect(line.success).toBe(true);
    return reportId;
  }

  async function upload(
    by: JwtPrivatePayloadType,
    reportId: string,
    label: string,
  ): ReturnType<typeof sendTestRequest<typeof attachmentUpload.POST>> {
    return await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: attachmentUpload.POST,
      data: {
        companyId: fx.companyId,
        recordType: AttachmentRecordType.EXPENSE_REPORT,
        recordId: reportId,
        filename: `${label}.pdf`,
        mimeType: "application/pdf",
        contentBase64: pdf(label),
      },
      user: by,
    });
  }

  async function listFor(
    by: JwtPrivatePayloadType,
    reportId?: string,
  ): Promise<{ ids: string[]; expenseCount: number }> {
    const listed = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: attachmentList.GET,
      data: {
        companyId: fx.companyId,
        recordType: reportId ? AttachmentRecordType.EXPENSE_REPORT : undefined,
        recordId: reportId,
        page: 1,
        pageSize: 100,
      },
      user: by,
    });
    expect(listed.success).toBe(true);
    if (!listed.success) {
      return { ids: [], expenseCount: -1 };
    }
    return {
      ids: listed.data.attachments.map((file) => file.id),
      expenseCount:
        listed.data.countsByType[AttachmentRecordType.EXPENSE_REPORT] ?? 0,
    };
  }

  async function download(
    by: JwtPrivatePayloadType,
    attachmentId: string,
  ): ReturnType<typeof sendTestRequest<typeof attachmentDownload.GET>> {
    return await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: attachmentDownload.GET,
      urlPathParams: { attachmentId },
      user: by,
    });
  }

  async function remove(
    by: JwtPrivatePayloadType,
    attachmentId: string,
  ): ReturnType<typeof sendTestRequest<typeof attachmentDelete.POST>> {
    return await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: attachmentDelete.POST,
      urlPathParams: { attachmentId },
      data: { reason: "Wrong receipt attached" },
      user: by,
    });
  }

  it(
    "hides a colleague's receipts from a MEMBER: no list entry, count, download, upload or delete",
    async () => {
      const reportId = await workerDraft();
      const uploaded = await upload(worker, reportId, "train-receipt");
      expect(uploaded.success).toBe(true);
      if (!uploaded.success) {
        return;
      }
      const fileId = uploaded.data.id;

      // The employee, their manager, the owner and the accountant see it.
      for (const reader of [worker, manager, owner, accountant]) {
        const { ids } = await listFor(reader);
        expect(ids).toContain(fileId);
        const file = await download(reader, fileId);
        expect(file.success).toBe(true);
      }

      // A plain colleague sees nothing of it.
      const all = await listFor(colleague);
      expect(all.ids).not.toContain(fileId);
      expect(all.expenseCount).toBe(0);
      const panel = await listFor(colleague, reportId);
      expect(panel.ids).toEqual([]);
      const leaked = await download(colleague, fileId);
      expect(leaked.success).toBe(false);
      expect(!leaked.success && leaked.errorType.errorCode).toBe(404);
      const planted = await upload(colleague, reportId, "planted");
      expect(planted.success).toBe(false);
      expect(!planted.success && planted.errorType.errorCode).toBe(404);
      const removed = await remove(colleague, fileId);
      expect(removed.success).toBe(false);
      expect(!removed.success && removed.errorType.errorCode).toBe(404);
    },
    TIMEOUT,
  );

  it(
    "keeps receipts as evidence from submission on and refuses files on posted or cancelled reports",
    async () => {
      const reportId = await workerDraft();
      const receipt = await upload(worker, reportId, "hotel-receipt");
      expect(receipt.success).toBe(true);
      if (!receipt.success) {
        return;
      }
      const submitted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportSubmit.POST,
        urlPathParams: { reportId },
        user: worker,
      });
      expect(submitted.success && submitted.data.report.status).toBe(
        ExpenseReportStatus.SUBMITTED,
      );

      // Submitted: the receipt is evidence, not even its uploader deletes it.
      const deleted = await remove(worker, receipt.data.id);
      expect(deleted.success).toBe(false);
      expect(!deleted.success && deleted.errorType.errorCode).toBe(403);
      const listed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: attachmentList.GET,
        data: {
          companyId: fx.companyId,
          recordType: AttachmentRecordType.EXPENSE_REPORT,
          recordId: reportId,
          page: 1,
          pageSize: 25,
        },
        user: worker,
      });
      expect(listed.success && listed.data.attachments[0]?.isEvidence).toBe(
        true,
      );

      const approved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportApprove.POST,
        urlPathParams: { reportId },
        user: manager,
      });
      expect(approved.success).toBe(true);
      const posted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: {},
        user: accountant,
      });
      expect(posted.success && posted.data.report.status).toBe(
        ExpenseReportStatus.POSTED,
      );

      // Posted: no new files, not even from finance.
      const late = await upload(accountant, reportId, "late-receipt");
      expect(late.success).toBe(false);
      expect(!late.success && late.errorType.errorCode).toBe(409);

      // Cancelled: no new files either.
      const cancelledId = await workerDraft();
      const cancelled = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCancel.POST,
        urlPathParams: { reportId: cancelledId },
        user: worker,
      });
      expect(cancelled.success).toBe(true);
      const onCancelled = await upload(worker, cancelledId, "cancelled");
      expect(onCancelled.success).toBe(false);
      expect(!onCancelled.success && onCancelled.errorType.errorCode).toBe(409);
    },
    TIMEOUT,
  );
});
