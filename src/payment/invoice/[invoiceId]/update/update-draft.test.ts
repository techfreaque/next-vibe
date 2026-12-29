/**
 * A draft invoice is changed before it goes out: lines keep their id, a
 * product without a typed price takes the list price, and an issued or foreign
 * invoice stays as it is.
 */

import { asc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { contactPartners } from "@/contacts/db";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { productPrices } from "@/products/db";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

import invoiceCreate from "../../create/definition";
import invoiceUpdate, { type InvoiceUpdateRequestOutput } from "./definition";

const TIMEOUT = 90_000;

describe("Edit an invoice draft", () => {
  let admin: JwtPrivatePayloadType;
  let company: SalesFixture;
  let other: SalesFixture;
  let customers: string[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const first = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Draft edit ${tag}`,
    });
    const second = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Draft edit other ${tag}`,
      withChart: false,
    });
    expect(first && second).toBeTruthy();
    if (!first || !second) {
      return;
    }
    company = first;
    other = second;
    await db.insert(productPrices).values({
      productId: company.goodsProductId,
      currency: "EUR",
      price: 40,
      tierName: "standard",
    });
    const rows = await db
      .insert(contactPartners)
      .values(
        ["Northwind GmbH", "Southwind GmbH"].map((name) => ({
          companyId: company.companyId,
          name,
          isCustomer: true,
        })),
      )
      .returning({ id: contactPartners.id });
    customers = rows.map(({ id }) => id);
  }, TIMEOUT);

  afterAll(async () => {
    await Promise.all(
      [company, other].map(({ companyId }) => deleteSalesFixture(companyId)),
    );
  }, TIMEOUT);

  const createDraft = async (): Promise<string> => {
    const created = await sendTestRequest({
      endpoint: invoiceCreate.POST,
      user: admin,
      toolExecutionContext: undefined,
      data: {
        companyId: company.companyId,
        partnerId: customers[0],
        notes: "First version",
        lineItems: [
          { description: "Setup", quantity: 1, unitPrice: 100, taxRate: 0.19 },
          { description: "Typo", quantity: 1, unitPrice: 5, taxRate: 0.19 },
        ],
      },
    });
    expect(created.success).toBe(true);
    return created.success ? created.data.invoice.id : "";
  };
  const linesOf = (
    invoiceId: string,
  ): Promise<(typeof paymentInvoiceLines.$inferSelect)[]> =>
    db
      .select()
      .from(paymentInvoiceLines)
      .where(eq(paymentInvoiceLines.invoiceId, invoiceId))
      .orderBy(asc(paymentInvoiceLines.sortOrder));
  const edit = (
    invoiceId: string,
    data: InvoiceUpdateRequestOutput,
  ): ReturnType<typeof sendTestRequest<typeof invoiceUpdate.PATCH>> =>
    sendTestRequest({
      endpoint: invoiceUpdate.PATCH,
      user: admin,
      toolExecutionContext: undefined,
      urlPathParams: { invoiceId },
      data,
    });

  it(
    "changes the customer, keeps line ids and prices a product",
    async () => {
      const invoiceId = await createDraft();
      const [setup] = await linesOf(invoiceId);
      const saved = await edit(invoiceId, {
        partnerId: customers[1],
        lineItems: [
          {
            id: setup?.id,
            description: "Setup and training",
            quantity: 2,
            unitPrice: 100,
            taxRate: 0.19,
          },
          {
            productId: company.goodsProductId,
            description: "Goods",
            quantity: 3,
            taxRate: 0.19,
          },
        ],
      });
      expect(saved.success).toBe(true);
      const lines = await linesOf(invoiceId);
      expect(lines.map((line) => line.description)).toEqual([
        "Setup and training",
        "Goods",
      ]);
      expect(lines[0]?.id).toBe(setup?.id);
      expect(lines[1]?.unitPrice).toBe(40);
      expect(lines[1]?.productId).toBe(company.goodsProductId);
      const [invoice] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId));
      // (2 x 100 + 3 x 40) + 19 %
      expect(invoice?.amount).toBe("380.80");
      expect(invoice?.partnerId).toBe(customers[1]);
      expect(invoice?.metadata).toMatchObject({
        partnerId: customers[1],
        customerName: "Southwind GmbH",
      });
      expect(invoice?.notes).toBeNull();
    },
    TIMEOUT,
  );

  it(
    "refuses foreign lines and products and an issued invoice, changing nothing",
    async () => {
      const [invoiceId, second] = [await createDraft(), await createDraft()];
      const before = await linesOf(invoiceId);
      const [foreignLine] = await linesOf(second);
      const line = { description: "X", quantity: 1, unitPrice: 1, taxRate: 0 };
      for (const lineItem of [
        { ...line, id: foreignLine?.id },
        { ...line, productId: other.goodsProductId },
      ]) {
        const refused = await edit(invoiceId, {
          partnerId: customers[0],
          lineItems: [lineItem],
        });
        expect(refused.success).toBe(false);
      }
      await db
        .update(paymentInvoices)
        .set({ status: InvoiceStatus.OPEN })
        .where(eq(paymentInvoices.id, invoiceId));
      const issued = await edit(invoiceId, {
        partnerId: customers[1],
        lineItems: [line],
      });
      expect(issued.success).toBe(false);
      expect(await linesOf(invoiceId)).toEqual(before);
      expect(await linesOf(second)).toHaveLength(2);
    },
    TIMEOUT,
  );
});
