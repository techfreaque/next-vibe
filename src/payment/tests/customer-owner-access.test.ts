/**
 * A real SaaS company owner has the platform role CUSTOMER, not ADMIN. They
 * work with their own company's contacts, quotes, invoices and bill
 * payments; another user's company stays invisible; and the platform's own
 * checkout invoice (no company) stays read-only for the user it was issued to.
 *
 * Real Atlas DB, disposable users and company.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { PartnerRoleFilter, PartnerStatusFilter } from "@/contacts/enum";
import partnerArchive from "@/contacts/partner/[partnerId]/archive/definition";
import partnerGet from "@/contacts/partner/[partnerId]/get/definition";
import partnerUpdate from "@/contacts/partner/[partnerId]/update/definition";
import partnerCreate from "@/contacts/partner/create/definition";
import partnerList from "@/contacts/partner/list/definition";
import billPay from "@/payment/bill/[billId]/pay/definition";
import { paymentEstimates, paymentInvoices } from "@/payment/db";
import { InvoiceStatus, ManualPaymentMethod } from "@/payment/enum";
import estimateGet from "@/payment/estimate/[estimateId]/get/definition";
import estimateCreate from "@/payment/estimate/create/definition";
import estimateList from "@/payment/estimate/list/definition";
import invoiceDeliver from "@/payment/invoice/[invoiceId]/deliver/definition";
import invoiceGet from "@/payment/invoice/[invoiceId]/get/definition";
import invoiceRecordPayment from "@/payment/invoice/[invoiceId]/record-payment/definition";
import invoiceVoid from "@/payment/invoice/[invoiceId]/void/definition";
import invoiceCreate from "@/payment/invoice/create/definition";
import invoiceLineAdd from "@/payment/invoice/line/add/definition";
import invoiceList from "@/payment/invoice/list/definition";
import recurringRun from "@/payment/invoice/recurring/run/definition";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

const TIMEOUT = 90_000;

describe("company owner with the CUSTOMER platform role", () => {
  let owner: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  let personalInvoiceId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    const tag = crypto.randomUUID().slice(0, 8);
    const users = await Promise.all([
      createTestUser(`erp-owner-${tag}@example.com`, "ERP Owner"),
      createTestUser(`erp-outsider-${tag}@example.com`, "ERP Outsider"),
    ]);
    for (const created of users) {
      expect(created.success).toBe(true);
      if (created.success) {
        const id = created.data.user.id;
        cleanups.push(() => deleteTestUser(id));
      }
    }
    const [o, x] = users;
    if (!o?.success || !x?.success) {
      return;
    }
    owner = o.data.user;
    outsider = x.data.user;
    expect(owner.roles).toContain(UserRole.CUSTOMER);
    expect(owner.roles).not.toContain(UserRole.ADMIN);

    const created = await createSalesFixture({
      ownerUserId: owner.id,
      name: `Owner access ${tag}`,
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    fixture = created;
    cleanups.unshift(async () => {
      await db
        .delete(paymentEstimates)
        .where(eq(paymentEstimates.companyId, created.companyId));
      await deleteSalesFixture(created.companyId);
    });

    // The platform's own checkout invoice for this user: no company.
    const [personal] = await db
      .insert(paymentInvoices)
      .values({
        userId: owner.id,
        providerInvoiceId: `test-checkout-${tag}`,
        amount: "20.00",
        currency: "EUR",
        status: InvoiceStatus.OPEN,
      })
      .returning({ id: paymentInvoices.id });
    personalInvoiceId = personal?.id ?? "";
    cleanups.unshift(async () => {
      await db
        .delete(paymentInvoices)
        .where(inArray(paymentInvoices.id, [personalInvoiceId]));
    });
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "manages the company's contacts",
    async () => {
      const listed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerList.GET,
        data: {
          companyId: fixture.companyId,
          role: PartnerRoleFilter.ALL,
          status: PartnerStatusFilter.ACTIVE,
          page: 1,
          pageSize: 20,
        },
        user: owner,
      });
      expect(listed.success).toBe(true);

      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerCreate.POST,
        data: { companyId: fixture.companyId, name: "Heron Freight GmbH" },
        user: owner,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const partnerId = created.data.partner.id;

      const read = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerGet.GET,
        urlPathParams: { partnerId },
        user: owner,
      });
      expect(read.success).toBe(true);

      const updated = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerUpdate.PATCH,
        urlPathParams: { partnerId },
        data: { name: "Heron Freight AG" },
        user: owner,
      });
      expect(updated.success).toBe(true);

      // Another user's company contacts stay hidden.
      const foreign = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerGet.GET,
        urlPathParams: { partnerId },
        user: outsider,
      });
      expect(foreign.success).toBe(false);
      expect(!foreign.success && foreign.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );

      const archived = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerArchive.POST,
        urlPathParams: { partnerId },
        data: { restore: false },
        user: owner,
      });
      expect(archived.success).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "creates, reads and extends quotes and invoices of the company",
    async () => {
      const quote = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateCreate.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          lines: [
            { description: "Route audit", quantity: 1, unitPrice: 80, taxRate: 0.19 },
          ],
        },
        user: owner,
      });
      expect(quote.success).toBe(true);
      if (!quote.success) {
        return;
      }
      const quoteRead = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateGet.GET,
        urlPathParams: { estimateId: quote.data.estimate.id },
        user: owner,
      });
      expect(quoteRead.success).toBe(true);
      const quotes = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateList.GET,
        data: { companyId: fixture.companyId, page: 1, pageSize: 20 },
        user: owner,
      });
      expect(quotes.success).toBe(true);
      const quoteForeign = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateGet.GET,
        urlPathParams: { estimateId: quote.data.estimate.id },
        user: outsider,
      });
      expect(quoteForeign.success).toBe(false);

      const invoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceCreate.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          lineItems: [
            { description: "Route audit", quantity: 1, unitPrice: 80, taxRate: 0.19 },
          ],
        },
        user: owner,
      });
      expect(invoice.success).toBe(true);
      if (!invoice.success) {
        return;
      }
      const invoiceId = invoice.data.invoice.id;
      const line = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceLineAdd.POST,
        data: {
          invoiceId,
          description: "Customs paperwork",
          quantity: 2,
          unitPrice: 15,
          taxRate: 0.19,
        },
        user: owner,
      });
      expect(line.success).toBe(true);
      const read = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceGet.GET,
        urlPathParams: { invoiceId },
        user: owner,
      });
      expect(read.success).toBe(true);
      const listed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceList.GET,
        data: { companyId: fixture.companyId, page: 1, pageSize: 20 },
        user: owner,
      });
      expect(listed.success).toBe(true);
      expect(
        listed.success && listed.data.invoices.some(({ id }) => id === invoiceId),
      ).toBe(true);

      const foreign = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceGet.GET,
        urlPathParams: { invoiceId },
        user: outsider,
      });
      expect(foreign.success).toBe(false);
      const foreignVoid = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceVoid.POST,
        urlPathParams: { invoiceId },
        user: outsider,
      });
      expect(foreignVoid.success).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "previews the company's due recurring invoices but never runs every company",
    async () => {
      const own = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: recurringRun.POST,
        data: { companyId: fixture.companyId, dryRun: true },
        user: owner,
      });
      expect(own.success).toBe(true);
      const everyone = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: recurringRun.POST,
        data: { dryRun: true },
        user: owner,
      });
      expect(everyone.success).toBe(false);
      expect(!everyone.success && everyone.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
    },
    TIMEOUT,
  );

  it(
    "reaches the bill payment action (an unknown bill is not found, not forbidden)",
    async () => {
      const paid = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: billPay.POST,
        urlPathParams: { billId: crypto.randomUUID() },
        data: {},
        user: owner,
      });
      expect(paid.success).toBe(false);
      expect(!paid.success && paid.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    },
    TIMEOUT,
  );

  it(
    "only reads the platform checkout invoice issued to them",
    async () => {
      const read = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceGet.GET,
        urlPathParams: { invoiceId: personalInvoiceId },
        user: owner,
      });
      expect(read.success).toBe(true);

      const recorded = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceRecordPayment.POST,
        urlPathParams: { invoiceId: personalInvoiceId },
        data: { method: ManualPaymentMethod.CASH, amount: 20 },
        user: owner,
      });
      expect(recorded.success).toBe(false);
      expect(!recorded.success && recorded.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );

      const voided = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceVoid.POST,
        urlPathParams: { invoiceId: personalInvoiceId },
        user: owner,
      });
      expect(voided.success).toBe(false);

      const mailed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceDeliver.POST,
        urlPathParams: { invoiceId: personalInvoiceId },
        data: { recipientEmail: "someone@example.com", isResend: false },
        user: owner,
      });
      expect(mailed.success).toBe(false);

      const [row] = await db
        .select({ status: paymentInvoices.status })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, personalInvoiceId));
      expect(row?.status).toBe(InvoiceStatus.OPEN);
    },
    TIMEOUT,
  );
});
