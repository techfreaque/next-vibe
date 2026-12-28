/**
 * Invoice and quote lines only take products of the document's company.
 * Company A adding company B's product (with or without a typed price) is
 * refused, and company B's confidential list price never reaches company A.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import estimateCreate from "@/payment/estimate/create/definition";
import estimateLineAdd from "@/payment/estimate/line/add/definition";
import invoiceCreate from "@/payment/invoice/create/definition";
import { productPrices } from "@/products/db";
import { resolveUnitPrice } from "@/sales/pricelist/shared/pricing";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";
import { VatTreatment } from "@/tax/compliance/enum";

import invoiceLineAdd from "./definition";

const TIMEOUT = 60_000;
/** Company B's confidential list price. */
const SECRET_PRICE = 987.65;

describe("document lines stay inside the company", () => {
  let admin: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let own: SalesFixture;
  let foreign: SalesFixture;
  let invoiceId = "";
  let estimateId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const outsiderUser = await createTestUser(
      `line-scope-outsider-${tag}@example.com`,
      "Line Scope Outsider",
    );
    expect(outsiderUser.success).toBe(true);
    if (!outsiderUser.success) {
      return;
    }
    outsider = outsiderUser.data.user;
    cleanups.push(() => deleteTestUser(outsiderUser.data.user.id));

    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Line scope A ${tag}`,
    });
    const other = await createSalesFixture({
      ownerUserId: outsider.id,
      name: `Line scope B ${tag}`,
      withChart: false,
    });
    expect(created).not.toBeNull();
    expect(other).not.toBeNull();
    if (!created || !other) {
      return;
    }
    own = created;
    foreign = other;
    cleanups.unshift(() => deleteSalesFixture(created.companyId));
    cleanups.unshift(() => deleteSalesFixture(other.companyId));
    await db.insert(productPrices).values({
      productId: foreign.serviceProductId,
      currency: "EUR",
      price: SECRET_PRICE,
      tierName: "standard",
    });

    const invoice = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: invoiceCreate.POST,
      data: {
        companyId: own.companyId,
        partnerId: own.partnerId,
        vatTreatment: VatTreatment.DOMESTIC,
      },
      user: admin,
    });
    expect(invoice.success).toBe(true);
    invoiceId = invoice.success ? invoice.data.invoice.id : "";

    const quote = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: estimateCreate.POST,
      data: { companyId: own.companyId, partnerId: own.partnerId, lines: [] },
      user: admin,
    });
    expect(quote.success).toBe(true);
    estimateId = quote.success ? quote.data.estimate.id : "";
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "refuses company B's product on a company A invoice line, priced or not",
    async () => {
      const unpriced = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceLineAdd.POST,
        data: {
          invoiceId,
          productId: foreign.serviceProductId,
          description: "Borrowed product",
          quantity: 1,
          taxRate: 0,
        },
        user: admin,
      });
      expect(unpriced).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
      expect(JSON.stringify(unpriced)).not.toContain(String(SECRET_PRICE));

      const priced = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceLineAdd.POST,
        data: {
          invoiceId,
          productId: foreign.serviceProductId,
          description: "Borrowed product",
          quantity: 1,
          unitPrice: 10,
          taxRate: 0,
        },
        user: admin,
      });
      expect(priced).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    },
    TIMEOUT,
  );

  it(
    "still fills the price of its own product",
    async () => {
      const line = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceLineAdd.POST,
        data: {
          invoiceId,
          productId: own.serviceProductId,
          description: "Installation",
          quantity: 1,
          taxRate: 0,
        },
        user: admin,
      });
      expect(line.success).toBe(true);
      expect(line.success && line.data.line.unitPrice).toBe(50);
    },
    TIMEOUT,
  );

  it(
    "refuses company B's product on a company A quote line",
    async () => {
      const unpriced = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateLineAdd.POST,
        data: {
          estimateId,
          productId: foreign.serviceProductId,
          description: "Borrowed product",
          quantity: 1,
          taxRate: 0,
        },
        user: admin,
      });
      expect(unpriced).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
      expect(JSON.stringify(unpriced)).not.toContain(String(SECRET_PRICE));
    },
    TIMEOUT,
  );

  it(
    "never prices another company's product from the pricing service",
    async () => {
      expect(
        await resolveUnitPrice(db, {
          companyId: own.companyId,
          userId: admin.id,
          partnerId: own.partnerId,
          productId: foreign.serviceProductId,
          quantity: 1,
          currency: "EUR",
        }),
      ).toBeNull();
    },
    TIMEOUT,
  );
});
