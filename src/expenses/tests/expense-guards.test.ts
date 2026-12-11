/**
 * Expense report guards (ERP review M13): sub-cent amounts are refused,
 * a dimension archived after the line was added blocks the posting, payment
 * needs a posting that still stands and a date on or after it, and a former
 * employee files no new report for themselves.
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

import { journalEntries } from "@/chart-of-accounts/db";
import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";
import { JournalEntryStatus } from "@/chart-of-accounts/enum";
import { hrEmployees } from "@/hr/db";

import { expenseReports } from "../db";
import { ExpensePaidBy, ExpenseReportStatus } from "../enum";
import reportApprove from "../report/[reportId]/approve/definition";
import lineAdd from "../report/[reportId]/line/add/definition";
import reportPost from "../report/[reportId]/post/definition";
import reportReimburse from "../report/[reportId]/reimburse/definition";
import reportCreate from "../report/create/definition";
import {
  createExpensesCompany,
  deleteExpensesCompany,
  type ExpensesCompany,
} from "./fixture";

const TIMEOUT = 90_000;
const DAY_MS = 86_400_000;

describe("expense report guards", () => {
  let owner: JwtPrivatePayloadType;
  let manager: JwtPrivatePayloadType;
  let worker: JwtPrivatePayloadType;
  let fx: ExpensesCompany;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const created = await Promise.all(
      ["manager", "worker"].map((role) =>
        createTestUser(`exp-guard-${role}-${tag}@example.com`, `Guard ${role}`),
      ),
    );
    for (const result of created) {
      if (result.success) {
        const id = result.data.user.id;
        cleanups.push(() => deleteTestUser(id));
      }
    }
    const [m, w] = created;
    if (!m?.success || !w?.success) {
      throw new Error("test users not created");
    }
    manager = m.data.user;
    worker = w.data.user;
    const company = await createExpensesCompany({
      ownerUserId: owner.id,
      name: `Expenses guards ${tag}`,
      managerUserId: manager.id,
      workerUserId: worker.id,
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

  const today = (): Date => {
    const now = new Date();
    return new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
  };

  it(
    "guards amount, dimension, payment date and a reversed posting",
    async () => {
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: { companyId: fx.companyId, title: "Customer visit" },
        user: worker,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const reportId = created.data.report.id;
      const line = {
        description: "Taxi",
        accountId: fx.travelId,
        taxRate: 19,
        paidBy: ExpensePaidBy.EMPLOYEE,
        expenseDate: today(),
      };

      const tiny = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineAdd.POST,
        urlPathParams: { reportId },
        data: { ...line, amount: 0.004 },
        user: worker,
      });
      expect(tiny.success).toBe(false);

      const added = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineAdd.POST,
        urlPathParams: { reportId },
        data: { ...line, amount: 23.8, dimensionId: fx.dimensionId },
        user: worker,
      });
      expect(added.success).toBe(true);
      // Submit needs a receipt upload (covered by the workflow test).
      await db
        .update(expenseReports)
        .set({ status: ExpenseReportStatus.SUBMITTED })
        .where(eq(expenseReports.id, reportId));
      const approved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportApprove.POST,
        urlPathParams: { reportId },
        user: manager,
      });
      expect(approved.success ? true : approved.message).toBe(true);

      // The dimension is archived before the posting.
      await db
        .update(accountingDimensions)
        .set({ isActive: false })
        .where(eq(accountingDimensions.id, fx.dimensionId));
      const blocked = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: {},
        user: owner,
      });
      expect(blocked.success).toBe(false);
      await db
        .update(accountingDimensions)
        .set({ isActive: true })
        .where(eq(accountingDimensions.id, fx.dimensionId));

      const posted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportPost.POST,
        urlPathParams: { reportId },
        data: { postingDate: today() },
        user: owner,
      });
      expect(posted.success ? true : posted.message).toBe(true);

      // Paid the day before it was posted: refused.
      const early = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportReimburse.POST,
        urlPathParams: { reportId },
        data: { paidAt: new Date(today().getTime() - DAY_MS) },
        user: owner,
      });
      expect(early.success).toBe(false);

      // The posting was reversed: refused.
      const [report] = await db
        .select({ journalEntryId: expenseReports.journalEntryId })
        .from(expenseReports)
        .where(eq(expenseReports.id, reportId));
      await db
        .update(journalEntries)
        .set({ status: JournalEntryStatus.REVERSED })
        .where(eq(journalEntries.id, report?.journalEntryId ?? ""));
      const reversed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportReimburse.POST,
        urlPathParams: { reportId },
        data: {},
        user: owner,
      });
      expect(reversed.success).toBe(false);
      await db
        .update(journalEntries)
        .set({ status: JournalEntryStatus.POSTED })
        .where(eq(journalEntries.id, report?.journalEntryId ?? ""));
      const paid = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportReimburse.POST,
        urlPathParams: { reportId },
        data: {},
        user: owner,
      });
      expect(paid.success ? true : paid.message).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "refuses a new own report from a former employee",
    async () => {
      await db
        .update(hrEmployees)
        .set({ isActive: false })
        .where(eq(hrEmployees.id, fx.workerEmployeeId));
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: reportCreate.POST,
        data: { companyId: fx.companyId, title: "After leaving" },
        user: worker,
      });
      await db
        .update(hrEmployees)
        .set({ isActive: true })
        .where(eq(hrEmployees.id, fx.workerEmployeeId));
      expect(created.success).toBe(false);
    },
    TIMEOUT,
  );
});
