/**
 * Month end: after the trading month of month-goods (same flow, own
 * company), close the period, prove that nothing posts into it any more,
 * reopen it and prove the books did not move.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { journalEntries } from "@/chart-of-accounts/db";
import { LineType, PeriodStatus } from "@/chart-of-accounts/enum";
import journalCreateDefinition from "@/chart-of-accounts/journal/create/definition";
import periodCloseDefinition from "@/chart-of-accounts/period/[periodId]/close/definition";
import periodGetDefinition from "@/chart-of-accounts/period/[periodId]/get/definition";
import periodReopenDefinition from "@/chart-of-accounts/period/[periodId]/reopen/definition";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import invoiceSendDefinition from "@/payment/invoice/[invoiceId]/send/definition";
import invoiceCreateDefinition from "@/payment/invoice/create/definition";

import { DE, GOODS, type GoodsMonth, runGoodsMonth } from "./goods-month";
import {
  createWorkflowCompany,
  expectAmount,
  ok,
  todayUtc,
  trialBalance,
  type TrialBalanceView,
  type WorkflowCompany,
} from "./month-fixture";

const TIMEOUT = 300_000;

describe("month end close of the trading company (DE)", () => {
  const cleanups: (() => Promise<void>)[] = [];
  let company: WorkflowCompany;
  let month: GoodsMonth;
  let before: TrialBalanceView;
  let entriesBefore = 0;

  const countEntries = async (): Promise<number> =>
    (
      await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(eq(journalEntries.companyId, company.companyId))
    ).length;

  const readPeriod = async () =>
    (
      await ok(
        "period get",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: periodGetDefinition.GET,
          user: company.admin,
          urlPathParams: { periodId: company.periodId },
          data: {},
        }),
      )
    ).result;

  beforeAll(async () => {
    company = await createWorkflowCompany({
      name: `WF month close ${crypto.randomUUID().slice(0, 8)}`,
      country: "DE",
      cleanups,
    });
    month = await runGoodsMonth(company);
    before = await trialBalance(company);
    entriesBefore = await countEntries();
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "the month's books are as computed by hand before the close",
    () => {
      expect(before.isBalanced).toBe(true);
      expectAmount("trial balance bank", before.balance(DE.bank), GOODS.bankEnd);
      expectAmount("trial balance inventory", before.balance(DE.inventory), GOODS.inventoryLeft);
      expectAmount("trial balance AR", before.balance(DE.receivable), 0);
      expectAmount("trial balance AP", before.balance(DE.payable), 0);
      expectAmount("trial balance GRNI", before.balance(DE.grni), 0);
    },
    TIMEOUT,
  );

  it(
    "closes the period once the close checklist is clear",
    async () => {
      const period = await readPeriod();
      expect(period.status).toBe(PeriodStatus.OPEN);
      const review =
        period.closeReview ?? expect.unreachable("period get returned no close review");
      expect(
        review.canLock
          ? "clear"
          : `close checklist blocked: ${JSON.stringify(review.checks)}`,
      ).toBe("clear");
      const closed = await ok(
        "period close",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: periodCloseDefinition.POST,
          user: company.admin,
          urlPathParams: { periodId: company.periodId },
          data: {
            revision: review.revision,
            accrualEvidence: "No accruals or deferrals this month",
          },
        }),
      );
      expect(closed.closed).toBe(true);
      expect((await readPeriod()).status).toBe(PeriodStatus.CLOSED);
    },
    TIMEOUT,
  );

  it(
    "refuses a manual journal and an invoice posting into the closed period",
    async () => {
      const journal = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: journalCreateDefinition.POST,
        user: company.admin,
        data: {
          companyId: company.companyId,
          periodId: company.periodId,
          date: todayUtc(),
          description: "Late bank fee",
          lines: [
            { accountId: company.accountId("4900"), type: LineType.DEBIT, amount: 5 },
            { accountId: company.accountId(DE.bank), type: LineType.CREDIT, amount: 5 },
          ],
        },
      });
      expect(journal.success ? "journal posted into a closed period" : "refused").toBe(
        "refused",
      );

      // A new sales invoice can be drafted, but sending (posting) is refused.
      const draft = await ok(
        "invoice create (closed period)",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: invoiceCreateDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            partnerId: month.customerId,
            currency: "EUR",
            lineItems: [
              { description: "Late order", quantity: 1, unitPrice: 100, taxRate: 0.19 },
            ],
          },
        }),
      );
      const sent = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceSendDefinition.POST,
        user: company.admin,
        urlPathParams: { invoiceId: draft.invoice.id },
        data: {},
      });
      expect(sent.success ? "invoice posted into a closed period" : "refused").toBe(
        "refused",
      );
      if (!sent.success) {
        expect([
          ErrorResponseTypes.CONFLICT.errorKey,
          ErrorResponseTypes.VALIDATION_ERROR.errorKey,
        ]).toContain(sent.errorType.errorKey);
      }
      const [stillDraft] = await db
        .select({ status: paymentInvoices.status })
        .from(paymentInvoices)
        .where(
          and(
            eq(paymentInvoices.id, draft.invoice.id),
            eq(paymentInvoices.companyId, company.companyId),
          ),
        );
      expect(stillDraft?.status).toBe(InvoiceStatus.DRAFT);
      expect(await countEntries()).toBe(entriesBefore);
    },
    TIMEOUT,
  );

  it(
    "reopens the period with a reason and the trial balance is unchanged",
    async () => {
      const period = await readPeriod();
      const closedAt =
        period.reopenableClosedAt ?? expect.unreachable("closed period is not reopenable");
      const reopened = await ok(
        "period reopen",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: periodReopenDefinition.POST,
          user: company.admin,
          urlPathParams: { periodId: company.periodId },
          data: {
            closedAt,
            reason: "Supplier credit note arrived late",
            confirmOrdinary: true,
          },
        }),
      );
      expect(reopened.reopened).toBe(true);
      const after = await readPeriod();
      expect(after.status).toBe(PeriodStatus.OPEN);
      expect(after.reopeningHistory).toHaveLength(1);

      const tb = await trialBalance(company);
      expect(tb.isBalanced).toBe(true);
      expect(tb.rows).toEqual(before.rows);
      expectAmount("trial balance bank after reopen", tb.balance(DE.bank), GOODS.bankEnd);
      expectAmount(
        "trial balance inventory after reopen",
        tb.balance(DE.inventory),
        GOODS.inventoryLeft,
      );
      expect(await countEntries()).toBe(entriesBefore);
    },
    TIMEOUT,
  );
});
