/**
 * Quote to order through the customer link, end to end on a real database:
 * staff create and send the quote, the email carries the public link, the
 * customer opens it, accepts with their name and a confirmed sales order
 * exists.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { salesOrders } from "@/sales/db";
import { SalesOrderStatus } from "@/sales/enum";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

import { paymentEstimates } from "../../db";
import { EstimateStatus } from "../../enum";
import publicAcceptDefinition from "../[estimateId]/public-accept/definition";
import publicViewDefinition from "../[estimateId]/public-view/definition";
import {
  type EstimateMailPayload,
  EstimateSendRepository,
} from "../[estimateId]/send/repository";
import createDefinition from "../create/definition";
import { buildEstimateViewUrl } from "../shared/token";

const TIMEOUT = 60_000;

describe("quote to order via the customer link", () => {
  let admin: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Quote workflow ${crypto.randomUUID().slice(0, 8)}`,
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

  it(
    "create, send by email, open the link, accept: the order exists",
    async () => {
      const validUntil = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: createDefinition.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          customerName: "Workflow Buyer AG",
          customerEmail: "workflow-buyer@example.com",
          currency: "EUR",
          validUntil,
          title: "Bracket order",
          lines: [
            {
              productId: fixture.goodsProductId,
              description: "Steel bracket",
              quantity: 6,
              unitPrice: 12.5,
              taxRate: 0.19,
            },
          ],
        },
        user: admin,
      });
      expect(created.success ? true : created.message).toBe(true);
      if (!created.success) {
        return;
      }
      const estimateId = created.data.estimate.id;
      expect(created.data.estimate.status).toBe(EstimateStatus.DRAFT);

      const mails: EstimateMailPayload[] = [];
      const logger = createEndpointLogger(false, "en-US");
      const sent = await EstimateSendRepository.sendEstimate(
        admin.id,
        { estimateId },
        "workflow-buyer@example.com",
        logger,
        "en-US",
        (payload) => {
          mails.push(payload);
          return Promise.resolve(true);
        },
      );
      expect(sent.success ? true : sent.message).toBe(true);
      if (!sent.success) {
        return;
      }
      const link = buildEstimateViewUrl(estimateId, "en-US");
      expect(sent.data.viewUrl).toBe(link);
      expect(sent.data.emailedTo).toBe("workflow-buyer@example.com");
      expect(mails).toHaveLength(1);
      expect(mails[0]?.to).toBe("workflow-buyer@example.com");
      expect(mails[0]?.subject).toContain(created.data.estimate.estimateNumber);
      expect(mails[0]?.text).toContain(link);

      // The customer follows the link from the email.
      const url = new URL(link);
      expect(url.pathname).toBe(`/en-US/quote/${estimateId}`);
      const token = url.searchParams.get("token") ?? "";
      const opened = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: publicViewDefinition.GET,
        urlPathParams: { estimateId },
        data: { token },
      });
      expect(opened.success ? true : opened.message).toBe(true);
      if (!opened.success) {
        return;
      }
      expect(opened.data).toMatchObject({
        status: EstimateStatus.SENT,
        canRespond: true,
        title: "Bracket order",
      });
      expect(opened.data.lines[0]?.description).toBe("Steel bracket");

      const accepted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: publicAcceptDefinition.POST,
        urlPathParams: { estimateId },
        data: { token, name: "Wanda Workflow", confirmTerms: true },
      });
      expect(accepted.success ? true : accepted.message).toBe(true);
      if (!accepted.success) {
        return;
      }
      expect(accepted.data.status).toBe(EstimateStatus.ACCEPTED);

      const [quote] = await db
        .select({ status: paymentEstimates.status })
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, estimateId));
      expect(quote?.status).toBe(EstimateStatus.ACCEPTED);
      const [order] = await db
        .select()
        .from(salesOrders)
        .where(eq(salesOrders.estimateId, estimateId));
      expect(order).toMatchObject({
        companyId: fixture.companyId,
        partnerId: fixture.partnerId,
        status: SalesOrderStatus.CONFIRMED,
        orderNumber: accepted.data.orderNumber,
      });
    },
    TIMEOUT,
  );

  it(
    "without a customer email the quote is still sent and staff get the link to share",
    async () => {
      const [estimate] = await db
        .insert(paymentEstimates)
        .values({
          companyId: fixture.companyId,
          estimateNumber: `EST-NOMAIL-${crypto.randomUUID().slice(0, 6)}`,
          status: EstimateStatus.DRAFT,
          currency: "EUR",
        })
        .returning({ id: paymentEstimates.id });
      const estimateId = estimate?.id ?? "";
      const mails: EstimateMailPayload[] = [];
      const sent = await EstimateSendRepository.sendEstimate(
        admin.id,
        { estimateId },
        undefined,
        createEndpointLogger(false, "en-US"),
        "en-US",
        (payload) => {
          mails.push(payload);
          return Promise.resolve(true);
        },
      );
      expect(sent.success && sent.data).toMatchObject({
        emailedTo: null,
        viewUrl: buildEstimateViewUrl(estimateId, "en-US"),
      });
      expect(mails).toHaveLength(0);
    },
    TIMEOUT,
  );
});
