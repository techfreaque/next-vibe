/**
 * What a quote hands over: accepting it opens the order with the quote's
 * pricelist (not the partner's current one), converting it directly gives
 * the invoice the quote's customer master and that customer's terms.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { contactPartners } from "@/contacts/db";
import { paymentTerms } from "@/payment/payment-terms/db";
import { salesOrders, salesPricelists } from "@/sales/db";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

import { paymentEstimateLines, paymentEstimates, paymentInvoices } from "../../db";
import { EstimateStatus } from "../../enum";
import acceptDefinition from "../[estimateId]/accept/definition";
import convertDefinition from "../[estimateId]/convert-to-invoice/definition";

const TIMEOUT = 60_000;

describe("quote handover", () => {
  let admin: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  let quotePricelistId = "";
  let partnerPricelistId = "";
  let termsId = "";

  const sentQuote = async (number: string): Promise<string> => {
    const [estimate] = await db
      .insert(paymentEstimates)
      .values({
        companyId: fixture.companyId,
        estimateNumber: number,
        status: EstimateStatus.SENT,
        partnerId: fixture.partnerId,
        pricelistId: quotePricelistId,
        customerName: "Acme Buyer GmbH",
        customerEmail: "buyer@example.com",
        currency: "EUR",
        subtotal: 100,
        taxAmount: 19,
        total: 119,
        sentAt: new Date(),
      })
      .returning({ id: paymentEstimates.id });
    const estimateId = estimate?.id ?? "";
    await db.insert(paymentEstimateLines).values({
      estimateId,
      description: "Installation",
      productId: fixture.serviceProductId,
      quantity: 1,
      unitPrice: 100,
      taxRate: 0.19,
      taxAmount: 19,
      lineTotal: 119,
      sortOrder: 0,
    });
    return estimateId;
  };

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Quote handover ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    fixture = created;
    const [quoteList, partnerList] = await db
      .insert(salesPricelists)
      .values([
        { companyId: fixture.companyId, name: "Quote prices 2026" },
        { companyId: fixture.companyId, name: "Partner prices 2027" },
      ])
      .returning({ id: salesPricelists.id });
    quotePricelistId = quoteList?.id ?? "";
    partnerPricelistId = partnerList?.id ?? "";
    const [terms] = await db
      .insert(paymentTerms)
      .values({ companyId: fixture.companyId, name: "Net 21" })
      .returning({ id: paymentTerms.id });
    termsId = terms?.id ?? "";
    // The partner moved to another pricelist after the quote was sent.
    await db
      .update(contactPartners)
      .set({
        pricelistId: partnerPricelistId,
        customerPaymentTermsId: termsId,
      })
      .where(eq(contactPartners.id, fixture.partnerId));
  }, TIMEOUT);

  afterAll(async () => {
    if (!fixture) {
      return;
    }
    await db.execute(
      sql`update contact_partners set pricelist_id = null, customer_payment_terms_id = null where company_id = ${fixture.companyId}`,
    );
    await deleteSalesFixture(fixture.companyId);
    for (const statement of [
      sql`delete from payment_terms where company_id = ${fixture.companyId}`,
      sql`delete from sales_pricelists where company_id = ${fixture.companyId}`,
    ]) {
      await db.execute(statement).catch(() => undefined);
    }
  }, TIMEOUT);

  it(
    "accepting keeps the quote's pricelist on the order",
    async () => {
      const estimateId = await sentQuote("EST-HAND-0001");
      const accepted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: acceptDefinition.POST,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(accepted.success ? true : accepted.message).toBe(true);
      const [order] = await db
        .select({ pricelistId: salesOrders.pricelistId })
        .from(salesOrders)
        .where(eq(salesOrders.estimateId, estimateId));
      expect(order?.pricelistId).toBe(quotePricelistId);
    },
    TIMEOUT,
  );

  it(
    "a direct invoice carries the quote's customer and their terms",
    async () => {
      const estimateId = await sentQuote("EST-HAND-0002");
      const converted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: convertDefinition.POST,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(converted.success ? true : converted.message).toBe(true);
      const [estimate] = await db
        .select({ invoiceId: paymentEstimates.invoiceId })
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, estimateId));
      const [invoice] = await db
        .select({
          partnerId: paymentInvoices.partnerId,
          paymentTermsId: paymentInvoices.paymentTermsId,
        })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, estimate?.invoiceId ?? ""));
      expect(invoice?.partnerId).toBe(fixture.partnerId);
      expect(invoice?.paymentTermsId).toBe(termsId);
    },
    TIMEOUT,
  );
});
