/**
 * Workflow: a B2B customer without a login gets a quote and an invoice.
 * Contact with INVOICE address -> quote with partnerId -> invoice with
 * partnerId (due date from payment terms) -> send -> legal snapshot shows the
 * invoice address and VAT ID, the AR entry is posted and balanced, lists
 * show the contact's name.
 *
 * Real Atlas DB, disposable company with its own accounts and open period.
 */

import { eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { paymentEstimates, paymentInvoices } from "@/payment/db";
import estimateCreate from "@/payment/estimate/create/definition";
import estimateGet from "@/payment/estimate/[estimateId]/get/definition";
import estimateList from "@/payment/estimate/list/definition";
import invoiceCreate from "@/payment/invoice/create/definition";
import invoiceGet from "@/payment/invoice/[invoiceId]/get/definition";
import invoiceSend from "@/payment/invoice/[invoiceId]/send/definition";
import invoiceList from "@/payment/invoice/list/definition";
import { VatTreatment } from "@/tax/compliance/enum";
import { readLegalSnapshot } from "@/tax/compliance/legal-snapshot";

import { PartnerAddressType } from "../enum";
import partnerCreate from "./create/definition";
import partnerGet from "./[partnerId]/get/definition";

const TIMEOUT = 90_000;
const run = crypto.randomUUID().slice(0, 8);
const customerName = `Kestrel Logistics ${run}`;

describe("Customer contact to issued invoice", () => {
  let admin: JwtPrivatePayloadType;
  const companyId = crypto.randomUUID();
  const foreignCompanyId = crypto.randomUUID();

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const today = new Date();
    await db.insert(companies).values([
      {
        id: companyId,
        name: `Contacts Invoicing ${run}`,
        type: CompanyType.B2B,
        ownerUserId: admin.id,
        currency: "EUR",
        country: "DE",
        addressLine1: "Werkstraße 3",
        postalCode: "04109",
        city: "Leipzig",
        vatNumber: "DE111222333",
        taxId: "231/123/45678",
        email: "office@example.com",
      },
      {
        id: foreignCompanyId,
        name: `Contacts Other ${run}`,
        type: CompanyType.B2B,
        ownerUserId: admin.id,
        currency: "EUR",
      },
    ]);
    await db.insert(companyMembers).values([
      {
        companyId,
        userId: admin.id,
        role: CompanyMemberRole.OWNER,
        invitedByUserId: admin.id,
        isActive: true,
      },
      {
        companyId: foreignCompanyId,
        userId: admin.id,
        role: CompanyMemberRole.OWNER,
        invitedByUserId: admin.id,
        isActive: true,
      },
    ]);
    await db.insert(accountNodes).values([
      {
        companyId,
        code: "1400",
        name: "Receivables",
        type: AccountType.ASSET,
        subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
      },
      {
        companyId,
        code: "8400",
        name: "Revenue",
        type: AccountType.REVENUE,
        subtype: AccountSubtype.REVENUE_SALES,
      },
      {
        companyId,
        code: "1776",
        name: "Output VAT 19%",
        type: AccountType.LIABILITY,
        subtype: AccountSubtype.VAT_PAYABLE,
      },
    ]);
    await db.insert(accountingPeriods).values({
      companyId,
      name: `Contacts ${run}`,
      startDate: new Date(Date.UTC(today.getUTCFullYear(), 0, 1)),
      endDate: new Date(Date.UTC(today.getUTCFullYear(), 11, 31, 23, 59, 59)),
    });
  }, TIMEOUT);

  afterAll(async () => {
    const ids = [companyId, foreignCompanyId];
    await db.delete(paymentInvoices).where(inArray(paymentInvoices.companyId, ids));
    await db.delete(paymentEstimates).where(inArray(paymentEstimates.companyId, ids));
    await db.delete(journalEntries).where(inArray(journalEntries.companyId, ids));
    await db.delete(accountNodes).where(inArray(accountNodes.companyId, ids));
    await db
      .delete(accountingPeriods)
      .where(inArray(accountingPeriods.companyId, ids));
    await db.delete(companies).where(inArray(companies.id, ids));
  }, TIMEOUT);

  it(
    "quotes and invoices a contact and snapshots its invoice address at issue",
    async () => {
      const customer = await sendTestRequest({
        endpoint: partnerCreate.POST,
        user: admin,
        toolExecutionContext: undefined,
        data: {
          companyId,
          name: customerName,
          vatNumber: "DE444555666",
          email: "office@example.com",
          addressLine1: "Hafenweg 1",
          postalCode: "20457",
          city: "Hamburg",
          country: "DE",
          customerPaymentTermsDays: 21,
        },
      });
      expect(customer.success).toBe(true);
      if (!customer.success) {
        return;
      }
      const partnerId = customer.data.partner.id;
      const billing = await sendTestRequest({
        endpoint: partnerCreate.POST,
        user: admin,
        toolExecutionContext: undefined,
        data: {
          companyId,
          name: "Kestrel Accounts Payable",
          parentId: partnerId,
          addressType: PartnerAddressType.INVOICE,
          email: "invoices@example.com",
          addressLine1: "Postfach 1188",
          postalCode: "20001",
          city: "Hamburg",
          country: "DE",
        },
      });
      expect(billing.success).toBe(true);

      // A contact of another company is refused on this company's documents.
      const foreign = await sendTestRequest({
        endpoint: partnerCreate.POST,
        user: admin,
        toolExecutionContext: undefined,
        data: { companyId: foreignCompanyId, name: `Other ${run}` },
      });
      expect(foreign.success).toBe(true);
      if (foreign.success) {
        const refused = await sendTestRequest({
          endpoint: invoiceCreate.POST,
          user: admin,
          toolExecutionContext: undefined,
          data: { companyId, partnerId: foreign.data.partner.id },
        });
        expect(refused.success).toBe(false);
      }

      const quote = await sendTestRequest({
        endpoint: estimateCreate.POST,
        user: admin,
        toolExecutionContext: undefined,
        data: {
          companyId,
          partnerId,
          lines: [
            { description: "Freight audit", quantity: 2, unitPrice: 119, taxRate: 0.19 },
          ],
        },
      });
      expect(quote.success).toBe(true);
      if (!quote.success) {
        return;
      }
      expect(quote.data.estimate.partnerId).toBe(partnerId);
      const quoteRecord = await sendTestRequest({
        endpoint: estimateGet.GET,
        user: admin,
        toolExecutionContext: undefined,
        urlPathParams: { estimateId: quote.data.estimate.id },
      });
      expect(quoteRecord.success && quoteRecord.data.customerName).toBe(
        customerName,
      );
      const quotes = await sendTestRequest({
        endpoint: estimateList.GET,
        user: admin,
        toolExecutionContext: undefined,
        data: { companyId, partnerId, page: 1, pageSize: 20 },
      });
      expect(
        quotes.success && quotes.data.estimates.map((row) => row.customerName),
      ).toEqual([customerName]);

      const invoice = await sendTestRequest({
        endpoint: invoiceCreate.POST,
        user: admin,
        toolExecutionContext: undefined,
        data: {
          companyId,
          partnerId,
          vatTreatment: VatTreatment.DOMESTIC,
          lineItems: [
            { description: "Freight audit", quantity: 2, unitPrice: 100, taxRate: 0.19 },
          ],
        },
      });
      expect(invoice.success).toBe(true);
      if (!invoice.success) {
        return;
      }
      const invoiceId = invoice.data.invoice.id;
      expect(invoice.data.invoice.partnerId).toBe(partnerId);
      expect(invoice.data.invoice.amount).toBe("238.00");
      // No due date given: 21 days of customer payment terms.
      const due = new Date();
      due.setUTCHours(0, 0, 0, 0);
      due.setUTCDate(due.getUTCDate() + 21);
      expect(new Date(invoice.data.invoice.dueDate ?? 0).toISOString()).toBe(
        due.toISOString(),
      );

      const sent = await sendTestRequest({
        endpoint: invoiceSend.POST,
        user: admin,
        toolExecutionContext: undefined,
        urlPathParams: { invoiceId },
        data: {},
      });
      expect(sent.success).toBe(true);

      const [issued] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId));
      expect(issued?.partnerId).toBe(partnerId);
      const legal = readLegalSnapshot(issued?.metadata ?? null);
      expect(legal?.customer).toEqual({
        name: customerName,
        recipient: "Kestrel Accounts Payable",
        addressLine1: "Postfach 1188",
        addressLine2: null,
        city: "Hamburg",
        postalCode: "20001",
        country: "DE",
        registrationNumber: null,
        taxId: null,
        vatNumber: "DE444555666",
        email: "invoices@example.com",
        phone: null,
      });

      expect(issued?.journalEntryId).toBeTruthy();
      const [entry] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, issued?.journalEntryId ?? crypto.randomUUID()));
      expect(entry).toMatchObject({
        companyId,
        sourceType: JournalSourceType.AR_INVOICE,
        sourceId: invoiceId,
      });
      const lines = await db
        .select({
          type: journalEntryLines.type,
          amount: journalEntryLines.amount,
          subtype: accountNodes.subtype,
        })
        .from(journalEntryLines)
        .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
        .where(eq(journalEntryLines.journalEntryId, entry?.id ?? crypto.randomUUID()));
      const sum = (type: string): number =>
        lines
          .filter((line) => line.type === type)
          .reduce((total, line) => total + Number(line.amount), 0);
      expect(sum(LineType.DEBIT)).toBeCloseTo(238, 2);
      expect(sum(LineType.CREDIT)).toBeCloseTo(238, 2);
      expect(
        lines
          .filter((line) => line.subtype === AccountSubtype.ACCOUNTS_RECEIVABLE)
          .map((line) => [line.type, Number(line.amount)]),
      ).toEqual([[LineType.DEBIT, 238]]);
      expect(
        lines
          .filter((line) => line.subtype === AccountSubtype.VAT_PAYABLE)
          .map((line) => Number(line.amount)),
      ).toEqual([38]);

      const listed = await sendTestRequest({
        endpoint: invoiceList.GET,
        user: admin,
        toolExecutionContext: undefined,
        data: { companyId, search: customerName, page: 1, pageSize: 20 },
      });
      expect(listed.success).toBe(true);
      if (listed.success) {
        expect(listed.data.invoices.map((row) => row.id)).toEqual([invoiceId]);
        expect(listed.data.invoices[0]).toMatchObject({
          customerName,
          partnerId,
        });
      }
      const record = await sendTestRequest({
        endpoint: invoiceGet.GET,
        user: admin,
        toolExecutionContext: undefined,
        urlPathParams: { invoiceId },
      });
      expect(record.success && record.data.customerName).toBe(customerName);

      const contact = await sendTestRequest({
        endpoint: partnerGet.GET,
        user: admin,
        toolExecutionContext: undefined,
        urlPathParams: { partnerId },
      });
      expect(contact.success).toBe(true);
      if (contact.success) {
        expect(contact.data.quoteCount).toBe(1);
        expect(contact.data.invoiceCount).toBe(1);
      }
    },
    TIMEOUT,
  );
});
