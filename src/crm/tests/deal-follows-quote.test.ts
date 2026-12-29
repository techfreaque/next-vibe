/**
 * Workflow: a deal's customer gets a quote from the full quote form, the draft
 * is corrected in place, sent and accepted. The deal moves along by itself and
 * every record finds the others.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import estimateAccept from "@/payment/estimate/[estimateId]/accept/definition";
import estimateGet from "@/payment/estimate/[estimateId]/get/definition";
import estimateSend from "@/payment/estimate/[estimateId]/send/definition";
import estimateUpdate from "@/payment/estimate/[estimateId]/update/definition";
import estimateCreate from "@/payment/estimate/create/definition";
import { SaleStepKind, SaleStepStatus } from "@/sales/enum";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";
import saleTrail from "@/sales/trail/definition";

import { crmOpportunities } from "../db";
import { OpportunityStatus } from "../enum";
import opportunityGet, {
  type CrmOpportunityGetResponseOutput,
} from "../opportunity/[opportunityId]/get/definition";
import opportunityCreate from "../opportunity/create/definition";

const TIMEOUT = 60_000;

describe("CRM workflow: the deal follows its quote", () => {
  let admin: JwtPrivatePayloadType;
  let fixture: SalesFixture;

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `CRM quote flow ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).not.toBeNull();
    if (created) {
      fixture = created;
    }
  }, TIMEOUT);

  afterAll(async () => {
    if (fixture) {
      await db
        .delete(crmOpportunities)
        .where(eq(crmOpportunities.companyId, fixture.companyId));
      await deleteSalesFixture(fixture.companyId);
    }
  }, TIMEOUT);

  const readDeal = async (
    opportunityId: string,
  ): Promise<CrmOpportunityGetResponseOutput | null> => {
    const read = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: opportunityGet.GET,
      urlPathParams: { opportunityId },
      user: admin,
    });
    return read.success ? read.data : null;
  };

  it(
    "quotes, corrects, sends and wins without touching the deal",
    async () => {
      const deal = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityCreate.POST,
        data: {
          companyId: fixture.companyId,
          title: "Steel for the hall",
          partnerId: fixture.partnerId,
          currency: "EUR",
        },
        user: admin,
      });
      expect(deal.success ? true : deal.message).toBe(true);
      const opportunityId = deal.success ? deal.data.opportunity.id : "";
      // The contact's details show without being typed into the deal.
      expect(await readDeal(opportunityId)).toMatchObject({
        companyName: "Acme Buyer GmbH",
        email: "buyer@example.com",
      });

      const line = {
        productId: fixture.goodsProductId,
        description: "Steel bracket",
        quantity: 2,
        unitPrice: 10,
        taxRate: 0.19,
      };
      const quote = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateCreate.POST,
        data: {
          companyId: fixture.companyId,
          opportunityId,
          partnerId: fixture.partnerId,
          lines: [line],
        },
        user: admin,
      });
      expect(quote.success ? true : quote.message).toBe(true);
      const estimateId = quote.success ? quote.data.estimate.id : "";
      expect(await readDeal(opportunityId)).toMatchObject({
        estimate: { id: estimateId },
        expectedRevenue: 20,
        status: OpportunityStatus.OPEN,
      });

      const corrected = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateUpdate.PATCH,
        urlPathParams: { estimateId },
        data: {
          partnerId: fixture.partnerId,
          currency: "EUR",
          title: "Steel for the hall",
          lines: [
            { ...line, quantity: 3 },
            { description: "Delivery", quantity: 1, unitPrice: 5, taxRate: 0.19 },
          ],
        },
        user: admin,
      });
      expect(corrected.success ? true : corrected.message).toBe(true);
      const read = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateGet.GET,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(read.success && read.data).toMatchObject({
        subtotal: 35,
        taxAmount: 6.65,
        total: 41.65,
      });
      expect(read.success && read.data.lines).toHaveLength(2);

      const sent = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateSend.POST,
        urlPathParams: { estimateId },
        data: {},
        user: admin,
      });
      expect(sent.success ? true : sent.message).toBe(true);
      expect(await readDeal(opportunityId)).toMatchObject({
        stageName: "Proposal sent",
      });
      const late = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateUpdate.PATCH,
        urlPathParams: { estimateId },
        data: { partnerId: fixture.partnerId, currency: "EUR", lines: [line] },
        user: admin,
      });
      expect(late.success).toBe(false);

      const accepted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateAccept.POST,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(accepted.success ? true : accepted.message).toBe(true);
      const won = await readDeal(opportunityId);
      expect(won).toMatchObject({
        status: OpportunityStatus.WON,
        probability: 100,
      });
      expect(won?.wonAt).toBeTruthy();

      const orderId = accepted.success ? (accepted.data.orderId ?? "") : "";
      const courses = [];
      for (const [recordType, recordId] of [
        [SaleStepKind.DEAL, opportunityId],
        [SaleStepKind.QUOTE, estimateId],
        [SaleStepKind.ORDER, orderId],
      ] as const) {
        const course = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: saleTrail.GET,
          data: { recordType, recordId },
          user: admin,
        });
        courses.push(
          course.success
            ? course.data.steps.map(({ kind, status }) => [kind, status])
            : course.message,
        );
      }
      const expected = [
        [SaleStepKind.DEAL, SaleStepStatus.WON],
        [SaleStepKind.QUOTE, SaleStepStatus.ACCEPTED],
        [SaleStepKind.ORDER, SaleStepStatus.CONFIRMED],
      ];
      expect(courses).toEqual([expected, expected, expected]);
    },
    TIMEOUT,
  );
});
