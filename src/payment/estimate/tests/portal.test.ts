/**
 * Customer quote link on a real database: token rules, what the customer
 * sees, accept (sales order included) and decline, idempotency and the
 * refusals (declined, expired, never sent).
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { z } from "zod";

import { salesOrderLines, salesOrders } from "@/sales/db";
import { SalesOrderStatus } from "@/sales/enum";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

import { paymentEstimateLines, paymentEstimates } from "../../db";
import { EstimateStatus } from "../../enum";
import { generateInvoiceViewToken } from "../../invoice/shared/view-token";
import getDefinition from "../[estimateId]/get/definition";
import publicAcceptDefinition from "../[estimateId]/public-accept/definition";
import publicDeclineDefinition from "../[estimateId]/public-decline/definition";
import publicViewDefinition from "../[estimateId]/public-view/definition";
import {
  generateEstimateViewToken,
  verifyEstimateViewToken,
} from "../shared/token";

const TIMEOUT = 60_000;
const DAY = 24 * 60 * 60 * 1000;
const CUSTOMER_EMAIL = "portal-buyer@example.com";

const portalMetadata = z.object({
  portalAcceptance: z
    .object({ name: z.string(), acceptedAt: z.iso.datetime() })
    .optional(),
  portalDecline: z
    .object({ reason: z.string(), declinedAt: z.iso.datetime() })
    .optional(),
});

describe("customer quote link", () => {
  let admin: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Quote portal ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    fixture = created;
    cleanups.push(() => deleteSalesFixture(created.companyId));
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  /** A quote with one stocked product line: 4 x 25.00 at 19 %. */
  const createQuote = async (
    status: (typeof EstimateStatus)[keyof typeof EstimateStatus],
    validUntil: Date | null,
  ): Promise<string> => {
    const [estimate] = await db
      .insert(paymentEstimates)
      .values({
        companyId: fixture.companyId,
        estimateNumber: `EST-PORTAL-${crypto.randomUUID().slice(0, 6)}`,
        status,
        partnerId: fixture.partnerId,
        customerName: "Portal Buyer GmbH",
        customerEmail: CUSTOMER_EMAIL,
        currency: "EUR",
        validUntil,
        terms: "Payment within 14 days.",
        subtotal: 100,
        taxAmount: 19,
        total: 119,
        sentAt: status === EstimateStatus.DRAFT ? null : new Date(),
        metadata: { internalNote: "staff only" },
      })
      .returning({ id: paymentEstimates.id });
    const estimateId = estimate?.id ?? "";
    await db.insert(paymentEstimateLines).values({
      estimateId,
      description: "Steel bracket",
      productId: fixture.goodsProductId,
      quantity: 4,
      unitPrice: 25,
      taxRate: 0.19,
      taxAmount: 19,
      lineTotal: 119,
      sortOrder: 0,
    });
    return estimateId;
  };

  const view = (estimateId: string, token: string) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: publicViewDefinition.GET,
      urlPathParams: { estimateId },
      data: { token },
    });
  const accept = (estimateId: string, name = "Jane Customer") =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: publicAcceptDefinition.POST,
      urlPathParams: { estimateId },
      data: {
        token: generateEstimateViewToken(estimateId),
        name,
        confirmTerms: true,
      },
    });
  const decline = (estimateId: string, reason: string) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: publicDeclineDefinition.POST,
      urlPathParams: { estimateId },
      data: { token: generateEstimateViewToken(estimateId), reason },
    });
  const readQuote = async (estimateId: string) => {
    const [row] = await db
      .select()
      .from(paymentEstimates)
      .where(eq(paymentEstimates.id, estimateId));
    return row;
  };

  it(
    "accepts only its own token: wrong, malformed and invoice tokens are refused",
    async () => {
      const estimateId = await createQuote(EstimateStatus.SENT, null);
      const token = generateEstimateViewToken(estimateId);
      expect(verifyEstimateViewToken(estimateId, token)).toBe(true);
      expect(verifyEstimateViewToken(estimateId, "not-a-token")).toBe(false);
      expect(
        verifyEstimateViewToken(crypto.randomUUID(), token),
      ).toBe(false);
      const invoiceToken = generateInvoiceViewToken(estimateId);
      expect(invoiceToken).not.toBe(token);
      expect(verifyEstimateViewToken(estimateId, invoiceToken)).toBe(false);

      for (const bad of ["x", invoiceToken, "0".repeat(64)]) {
        const result = await view(estimateId, bad);
        expect(!result.success && result.errorType).toBe(
          ErrorResponseTypes.FORBIDDEN,
        );
      }
      const refused = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: publicAcceptDefinition.POST,
        urlPathParams: { estimateId },
        data: { token: invoiceToken, name: "Mallory", confirmTerms: true },
      });
      expect(!refused.success && refused.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const unticked = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: publicAcceptDefinition.POST,
        urlPathParams: { estimateId },
        data: { token, name: "Jane Customer", confirmTerms: false },
      });
      expect(unticked.success).toBe(false);
      expect((await readQuote(estimateId))?.status).toBe(EstimateStatus.SENT);
    },
    TIMEOUT,
  );

  it(
    "shows the customer the quote without staff-only fields",
    async () => {
      const estimateId = await createQuote(
        EstimateStatus.SENT,
        new Date(Date.now() + 10 * DAY),
      );
      const result = await view(estimateId, generateEstimateViewToken(estimateId));
      expect(result.success ? true : result.message).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data).toMatchObject({
        id: estimateId,
        status: EstimateStatus.SENT,
        canRespond: true,
        customerName: "Portal Buyer GmbH",
        terms: "Payment within 14 days.",
        total: 119,
      });
      expect(result.data.lines).toHaveLength(1);
      for (const hidden of [
        "customerEmail",
        "partnerId",
        "companyId",
        "invoiceId",
        "metadata",
        "customerId",
      ]) {
        expect(Object.keys(result.data)).not.toContain(hidden);
      }
      const serialized = JSON.stringify(result.data);
      expect(serialized).not.toContain(CUSTOMER_EMAIL);
      expect(serialized).not.toContain("staff only");
      expect(serialized).not.toContain(fixture.partnerId);
    },
    TIMEOUT,
  );

  it(
    "accepting with a typed name confirms a sales order once; a second accept answers the same",
    async () => {
      const estimateId = await createQuote(
        EstimateStatus.SENT,
        new Date(Date.now() + 10 * DAY),
      );
      const first = await accept(estimateId, "  Jane Customer ");
      expect(first.success ? true : first.message).toBe(true);
      if (!first.success) {
        return;
      }
      expect(first.data.status).toBe(EstimateStatus.ACCEPTED);
      expect(first.data.acceptedName).toBe("Jane Customer");
      expect(first.data.orderNumber).not.toBeNull();

      const stored = await readQuote(estimateId);
      expect(stored?.status).toBe(EstimateStatus.ACCEPTED);
      expect(stored?.acceptedAt).toBeInstanceOf(Date);
      const metadata = portalMetadata.parse(stored?.metadata);
      expect(metadata.portalAcceptance?.name).toBe("Jane Customer");
      // Staff metadata survives the merge.
      expect(z.object({ internalNote: z.string() }).parse(stored?.metadata))
        .toEqual({ internalNote: "staff only" });

      const orders = await db
        .select()
        .from(salesOrders)
        .where(eq(salesOrders.estimateId, estimateId));
      expect(orders).toHaveLength(1);
      const order = orders[0];
      expect(order).toMatchObject({
        companyId: fixture.companyId,
        partnerId: fixture.partnerId,
        status: SalesOrderStatus.CONFIRMED,
        orderNumber: first.data.orderNumber,
        // The company owner is the actor of record for a customer acceptance.
        createdByUserId: admin.id,
        subtotal: 100,
        total: 119,
      });
      const lines = await db
        .select()
        .from(salesOrderLines)
        .where(eq(salesOrderLines.orderId, order?.id ?? ""));
      expect(lines).toHaveLength(1);
      expect(lines[0]).toMatchObject({
        productId: fixture.goodsProductId,
        quantity: 4,
        unitPrice: 25,
      });

      const second = await accept(estimateId, "Someone Else");
      expect(second.success ? true : second.message).toBe(true);
      if (second.success) {
        expect(second.data).toMatchObject({
          status: EstimateStatus.ACCEPTED,
          acceptedName: "Jane Customer",
          orderNumber: first.data.orderNumber,
        });
      }
      expect(
        await db
          .select({ id: salesOrders.id })
          .from(salesOrders)
          .where(eq(salesOrders.estimateId, estimateId)),
      ).toHaveLength(1);

      const shown = await view(estimateId, generateEstimateViewToken(estimateId));
      expect(shown.success && shown.data).toMatchObject({
        status: EstimateStatus.ACCEPTED,
        canRespond: false,
        acceptedName: "Jane Customer",
      });

      // Staff see who accepted and can copy the link.
      const staff = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: getDefinition.GET,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(staff.success ? true : staff.message).toBe(true);
      if (staff.success) {
        expect(staff.data.portalAcceptedName).toBe("Jane Customer");
        expect(staff.data.portalAcceptedAt).not.toBeNull();
        expect(staff.data.customerLink).toContain(
          `/quote/${estimateId}?token=${generateEstimateViewToken(estimateId)}`,
        );
      }
      const declineAfterAccept = await decline(estimateId, "Changed my mind");
      expect(!declineAfterAccept.success && declineAfterAccept.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "declining stores the reason; accepting afterwards is refused",
    async () => {
      const estimateId = await createQuote(EstimateStatus.SENT, null);
      const declined = await decline(estimateId, "Price is above our budget");
      expect(declined.success ? true : declined.message).toBe(true);
      if (declined.success) {
        expect(declined.data).toMatchObject({
          status: EstimateStatus.DECLINED,
          declineReason: "Price is above our budget",
        });
      }
      const stored = await readQuote(estimateId);
      expect(stored?.status).toBe(EstimateStatus.DECLINED);
      expect(stored?.declinedAt).toBeInstanceOf(Date);
      expect(portalMetadata.parse(stored?.metadata).portalDecline?.reason).toBe(
        "Price is above our budget",
      );

      const again = await decline(estimateId, "Second answer");
      expect(again.success && again.data.declineReason).toBe(
        "Price is above our budget",
      );

      const refused = await accept(estimateId);
      expect(!refused.success && refused.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      expect((await readQuote(estimateId))?.status).toBe(
        EstimateStatus.DECLINED,
      );
      expect(
        await db
          .select({ id: salesOrders.id })
          .from(salesOrders)
          .where(eq(salesOrders.estimateId, estimateId)),
      ).toHaveLength(0);

      const staff = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: getDefinition.GET,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(staff.success && staff.data.portalDeclineReason).toBe(
        "Price is above our budget",
      );
    },
    TIMEOUT,
  );

  it(
    "an expired quote shows as expired and can be neither accepted nor declined",
    async () => {
      const estimateId = await createQuote(
        EstimateStatus.SENT,
        new Date(Date.now() - DAY),
      );
      const shown = await view(estimateId, generateEstimateViewToken(estimateId));
      expect(shown.success && shown.data).toMatchObject({
        status: EstimateStatus.EXPIRED,
        canRespond: false,
      });
      const refused = await accept(estimateId);
      expect(!refused.success && refused.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      const declineRefused = await decline(estimateId, "Too late anyway");
      expect(!declineRefused.success && declineRefused.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      expect((await readQuote(estimateId))?.status).toBe(EstimateStatus.SENT);
    },
    TIMEOUT,
  );

  it(
    "a draft that was never sent is not visible and cannot be accepted",
    async () => {
      const estimateId = await createQuote(EstimateStatus.DRAFT, null);
      const shown = await view(estimateId, generateEstimateViewToken(estimateId));
      expect(!shown.success && shown.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
      const refused = await accept(estimateId);
      expect(refused.success).toBe(false);
      expect((await readQuote(estimateId))?.status).toBe(EstimateStatus.DRAFT);
      expect(
        await db
          .select({ id: salesOrders.id })
          .from(salesOrders)
          .where(eq(salesOrders.estimateId, estimateId)),
      ).toHaveLength(0);
    },
    TIMEOUT,
  );
});
