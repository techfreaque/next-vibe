/**
 * Payment terms: instalment split with cent remainder on the last line,
 * month-end due dates, early payment discount, the default terms created
 * once per company, validation of the shares, invoices that take the
 * customer's terms (due date + schedule on the record and in the PDF text),
 * bills that take the vendor's terms, and cross-company refusal.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, sql } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { journalEntries } from "@/chart-of-accounts/db";
import { contactPartners } from "@/contacts/db";
import partnerUpdate from "@/contacts/partner/[partnerId]/update/definition";
import billCreate from "@/payment/bill/create/definition";
import {
  paymentBills,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import invoiceSend from "@/payment/invoice/[invoiceId]/send/definition";
import invoiceCreate from "@/payment/invoice/create/definition";
import { purchasingVendors } from "@/purchasing/db";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";
import { VatTreatment } from "@/tax/compliance/enum";

import termUpdate from "./[termId]/update/definition";
import termCreate from "./create/definition";
import { paymentTermLines, paymentTerms } from "./db";
import termList from "./list/definition";
import { computeSchedule, readStoredSchedule } from "./schedule";
import { invoiceTermsText } from "./shared";

const TIMEOUT = 60_000;
const DAY_MS = 86_400_000;

function utcDay(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

function todayPlus(days: number): Date {
  const today = new Date();
  return new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) +
      days * DAY_MS,
  );
}

const line = (
  percent: number,
  days: number,
  extra: Partial<{
    endOfMonth: boolean;
    discountPercent: number;
    discountDays: number;
  }> = {},
): {
  percent: number;
  days: number;
  endOfMonth: boolean;
  discountPercent: number | null;
  discountDays: number | null;
} => ({
  percent,
  days,
  endOfMonth: extra.endOfMonth ?? false,
  discountPercent: extra.discountPercent ?? null,
  discountDays: extra.discountDays ?? null,
});

describe("payment schedule", () => {
  it("splits 50/50 on 1,000.01 with the extra cent on the last instalment", () => {
    const schedule = computeSchedule(
      { lines: [line(50, 0), line(50, 30)] },
      utcDay("2027-03-01"),
      1000.01,
    );
    expect(schedule.map((instalment) => instalment.amount)).toEqual([
      500, 500.01,
    ]);
    expect(schedule.map((i) => i.dueDate.toISOString().slice(0, 10))).toEqual(
      ["2027-03-01", "2027-03-31"],
    );
  });

  it("puts end-of-month instalments on the last day of the month reached", () => {
    const terms = { lines: [line(100, 30, { endOfMonth: true })] };
    expect(
      computeSchedule(terms, utcDay("2027-01-20"), 100)[0]?.dueDate,
    ).toEqual(utcDay("2027-02-28"));
    expect(
      computeSchedule(terms, utcDay("2028-01-20"), 100)[0]?.dueDate,
    ).toEqual(utcDay("2028-02-29"));
  });

  it("shows a 2% discount within 10 days as 20.00 on 1,000", () => {
    const [instalment] = computeSchedule(
      { lines: [line(100, 30, { discountPercent: 2, discountDays: 10 })] },
      utcDay("2027-05-03"),
      1000,
    );
    expect(instalment).toMatchObject({
      amount: 1000,
      discountAmount: 20,
      discountPercent: 2,
    });
    expect(instalment?.discountUntil).toEqual(utcDay("2027-05-13"));
    expect(instalment?.dueDate).toEqual(utcDay("2027-06-02"));
  });

  it("keeps thirds adding up to the total", () => {
    const schedule = computeSchedule(
      { lines: [line(33.3333, 0), line(33.3333, 30), line(33.3334, 60)] },
      utcDay("2027-03-01"),
      100,
    );
    expect(schedule.map((i) => i.amount)).toEqual([33.33, 33.33, 33.34]);
  });
});

describe("payment terms on documents", () => {
  let admin: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  let foreign: SalesFixture;
  let days30Id: string;
  let half30Id: string;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const outsiderUser = await createTestUser(
      `terms-outsider-${tag}@example.com`,
      "Terms Outsider",
    );
    expect(outsiderUser.success).toBe(true);
    if (!outsiderUser.success) {
      return;
    }
    outsider = outsiderUser.data.user;
    cleanups.push(() => deleteTestUser(outsiderUser.data.user.id));
    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Terms test ${tag}`,
    });
    const other = await createSalesFixture({
      ownerUserId: outsider.id,
      name: `Terms foreign ${tag}`,
      withChart: false,
    });
    expect(created && other).toBeTruthy();
    if (!created || !other) {
      return;
    }
    fixture = created;
    foreign = other;
    for (const companyId of [created.companyId, other.companyId]) {
      cleanups.unshift(async () => {
        await db.execute(
          sql`delete from payment_bill_lines where bill_id in (select id from payment_bills where company_id = ${companyId})`,
        );
        await db.execute(
          sql`delete from payment_bills where company_id = ${companyId}`,
        );
        await db.execute(
          sql`delete from purchasing_vendors where company_id = ${companyId}`,
        );
        await deleteSalesFixture(companyId);
      });
    }
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "creates the five default terms once and refuses shares that do not add up to 100",
    async () => {
      const first = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: termList.GET,
        data: { companyId: fixture.companyId },
        user: admin,
      });
      const again = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: termList.GET,
        data: { companyId: fixture.companyId },
        user: admin,
      });
      expect(first.success && again.success).toBe(true);
      if (!first.success) {
        return;
      }
      const rows = await db
        .select({ nameKey: paymentTerms.nameKey })
        .from(paymentTerms)
        .where(eq(paymentTerms.companyId, fixture.companyId));
      expect(rows.length).toBe(5);
      expect(first.data.terms.map((term) => term.name)).toEqual([
        "Due immediately",
        "14 days net",
        "30 days net",
        "30 days net, 2% within 10 days",
        "50% now, 50% in 30 days",
      ]);
      expect(first.data.terms.every((term) => term.isDefault)).toBe(true);
      days30Id = first.data.terms[2]?.id ?? "";
      half30Id = first.data.terms[4]?.id ?? "";
      expect(first.data.terms[3]?.summary).toBe(
        "100% in 30 days, 2% off within 10 days",
      );

      const short = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: termCreate.POST,
        data: {
          companyId: fixture.companyId,
          name: "Broken",
          lines: [line(60, 0), line(30, 30)],
        },
        user: admin,
      });
      expect(short.success).toBe(false);
      if (!short.success) {
        expect(short.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
      }
      const lateDiscount = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: termCreate.POST,
        data: {
          companyId: fixture.companyId,
          name: "Late discount",
          lines: [line(100, 10, { discountPercent: 3, discountDays: 14 })],
        },
        user: admin,
      });
      expect(lateDiscount.success).toBe(false);
      // End of month + 10 days falls due well after day 14: a 14-day
      // discount window is valid there.
      const eomDiscount = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: termCreate.POST,
        data: {
          companyId: fixture.companyId,
          name: "EOM discount",
          lines: [
            line(100, 10, {
              endOfMonth: true,
              discountPercent: 2,
              discountDays: 14,
            }),
          ],
        },
        user: admin,
      });
      expect(eomDiscount.success ? true : eomDiscount.message).toBe(true);

      const own = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: termCreate.POST,
        data: {
          companyId: fixture.companyId,
          name: "Thirds",
          lines: [line(33.3333, 0), line(33.3333, 30), line(33.3334, 60)],
        },
        user: admin,
      });
      expect(own.success && own.data.term.lines.length).toBe(3);
    },
    TIMEOUT,
  );

  it(
    "gives an invoice for a 30-days customer due date +30 and the schedule on the record",
    async () => {
      const assigned = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerUpdate.PATCH,
        urlPathParams: { partnerId: fixture.partnerId },
        data: { customerPaymentTermsId: days30Id },
        user: admin,
      });
      expect(assigned.success).toBe(true);

      const invoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceCreate.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          vatTreatment: VatTreatment.DOMESTIC,
          lineItems: [
            {
              description: "Consulting",
              quantity: 10,
              unitPrice: 84.034,
              taxRate: 0.19,
            },
          ],
        },
        user: admin,
      });
      expect(invoice.success).toBe(true);
      if (!invoice.success) {
        return;
      }
      const invoiceId = invoice.data.invoice.id;
      expect(new Date(invoice.data.invoice.dueDate ?? 0)).toEqual(
        todayPlus(30),
      );

      const sent = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceSend.POST,
        urlPathParams: { invoiceId },
        user: admin,
      });
      expect(sent.success).toBe(true);
      const [issued] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId));
      expect(issued?.paymentTermsId).toBe(days30Id);
      expect(issued?.dueDate).toEqual(todayPlus(30));
      const schedule = readStoredSchedule(issued?.metadata ?? null);
      expect(schedule).toEqual([
        {
          dueDate: todayPlus(30).toISOString().slice(0, 10),
          amount: Number(issued?.amount),
        },
      ]);
      // Issuing still posts the receivable.
      const [entry] = await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(eq(journalEntries.sourceId, invoiceId));
      expect(entry).toBeTruthy();
      const text = await invoiceTermsText(
        db,
        {
          paymentTermsId: issued?.paymentTermsId ?? null,
          currency: issued?.currency ?? "EUR",
          metadata: issued?.metadata ?? null,
        },
        "en-US",
      );
      expect(text[0]).toBe("Payment terms: 30 days net");
      expect(text[1]).toContain("due on");
    },
    TIMEOUT,
  );

  it(
    "splits an invoice with picked 50/50 terms into two instalments on send",
    async () => {
      const invoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceCreate.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          paymentTermsId: half30Id,
          vatTreatment: VatTreatment.DOMESTIC,
          lineItems: [
            {
              description: "Machine",
              quantity: 1,
              unitPrice: 1000.01,
              taxRate: 0,
            },
          ],
        },
        user: admin,
      });
      expect(invoice.success).toBe(true);
      if (!invoice.success) {
        return;
      }
      const invoiceId = invoice.data.invoice.id;
      const sent = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceSend.POST,
        urlPathParams: { invoiceId },
        user: admin,
      });
      expect(sent.success).toBe(true);
      const [issued] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId));
      expect(issued?.paymentTermsId).toBe(half30Id);
      expect(readStoredSchedule(issued?.metadata ?? null)).toEqual([
        { dueDate: todayPlus(0).toISOString().slice(0, 10), amount: 500 },
        { dueDate: todayPlus(30).toISOString().slice(0, 10), amount: 500.01 },
      ]);
      expect(issued?.dueDate).toEqual(todayPlus(30));
    },
    TIMEOUT,
  );

  it(
    "keeps terms archived after drafting and drops a stale draft schedule",
    async () => {
      const [term] = await db
        .insert(paymentTerms)
        .values({ companyId: fixture.companyId, name: "Half now, half in 14" })
        .returning({ id: paymentTerms.id });
      const termId = term?.id ?? "";
      await db.insert(paymentTermLines).values([
        { termId, sequence: 0, percent: "50", days: 0 },
        { termId, sequence: 1, percent: "50", days: 14 },
      ]);
      const invoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceCreate.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          paymentTermsId: termId,
          vatTreatment: VatTreatment.DOMESTIC,
          lineItems: [
            { description: "Draft line", quantity: 1, unitPrice: 100, taxRate: 0 },
          ],
        },
        user: admin,
      });
      expect(invoice.success).toBe(true);
      if (!invoice.success) {
        return;
      }
      const invoiceId = invoice.data.invoice.id;
      // The draft grows to 1,000.00 and the term is archived before issue.
      await db
        .update(paymentInvoiceLines)
        .set({ unitPrice: 1000, lineTotal: 1000 })
        .where(eq(paymentInvoiceLines.invoiceId, invoiceId));
      await db
        .update(paymentInvoices)
        .set({ amount: "1000.00" })
        .where(eq(paymentInvoices.id, invoiceId));
      await db
        .update(paymentTerms)
        .set({ isActive: false })
        .where(eq(paymentTerms.id, termId));
      const sent = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceSend.POST,
        urlPathParams: { invoiceId },
        user: admin,
      });
      expect(sent.success ? true : sent.message).toBe(true);
      const [issued] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId));
      expect(issued?.paymentTermsId).toBe(termId);
      expect(readStoredSchedule(issued?.metadata ?? null)).toEqual([
        { dueDate: todayPlus(0).toISOString().slice(0, 10), amount: 500 },
        { dueDate: todayPlus(14).toISOString().slice(0, 10), amount: 500 },
      ]);
    },
    TIMEOUT,
  );

  it(
    "dates a bill from the vendor contact's payment terms",
    async () => {
      const [vendorPartner] = await db
        .insert(contactPartners)
        .values({
          companyId: fixture.companyId,
          name: "Steel Supplier AG",
          isVendor: true,
          vendorPaymentTermsId: days30Id,
        })
        .returning({ id: contactPartners.id });
      const [vendor] = await db
        .insert(purchasingVendors)
        .values({
          companyId: fixture.companyId,
          name: "Steel Supplier AG",
          partnerId: vendorPartner?.id,
          defaultPaymentTermsDays: 7,
        })
        .returning({ id: purchasingVendors.id });
      const bill = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: billCreate.POST,
        data: {
          companyId: fixture.companyId,
          vendorId: vendor?.id,
          billNumber: "ST-4711",
          billDate: new Date("2027-01-20"),
          currency: "EUR",
        },
        user: admin,
      });
      expect(bill.success).toBe(true);
      const [row] = await db
        .select({ dueDate: paymentBills.dueDate })
        .from(paymentBills)
        .where(
          and(
            eq(paymentBills.companyId, fixture.companyId),
            eq(paymentBills.billNumber, "ST-4711"),
          ),
        );
      // 30 days of the terms, not the vendor's 7 days.
      expect(row?.dueDate).toEqual(utcDay("2027-02-19"));
    },
    TIMEOUT,
  );

  it(
    "refuses other companies' terms",
    async () => {
      const edit = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: termUpdate.PATCH,
        urlPathParams: { termId: days30Id },
        data: { name: "Mine now" },
        user: outsider,
      });
      expect(edit.success).toBe(false);
      if (!edit.success) {
        expect(edit.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
      }
      const list = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: termList.GET,
        data: { companyId: fixture.companyId },
        user: outsider,
      });
      expect(list.success).toBe(false);
      // Our partner cannot use another company's terms.
      const [foreignTerm] = await db
        .insert(paymentTerms)
        .values({ companyId: foreign.companyId, name: "Foreign 10 days" })
        .returning({ id: paymentTerms.id });
      const assign = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerUpdate.PATCH,
        urlPathParams: { partnerId: fixture.partnerId },
        data: { customerPaymentTermsId: foreignTerm?.id },
        user: admin,
      });
      expect(assign.success).toBe(false);
      if (!assign.success) {
        expect(assign.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
      }
      // Nor pick them on an invoice.
      const ownInvoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceCreate.POST,
        data: {
          companyId: fixture.companyId,
          paymentTermsId: foreignTerm?.id,
          vatTreatment: VatTreatment.DOMESTIC,
        },
        user: admin,
      });
      expect(ownInvoice.success).toBe(false);
      const invoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceCreate.POST,
        data: {
          companyId: foreign.companyId,
          paymentTermsId: days30Id,
          vatTreatment: VatTreatment.DOMESTIC,
        },
        user: outsider,
      });
      expect(invoice.success).toBe(false);
    },
    TIMEOUT,
  );
});
