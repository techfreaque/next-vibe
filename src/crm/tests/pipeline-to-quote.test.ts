/**
 * Workflow: a new opportunity gets a call scheduled, moves to Proposal sent,
 * creates a draft quote (and the customer contact it needs) and is won.
 * The quote is read back through the estimate endpoint.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { EstimateStatus } from "@/payment/enum";
import estimateGet from "@/payment/estimate/[estimateId]/get/definition";

import activityCreate from "../activity/create/definition";
import { CrmActivityKind, OpportunityStatus } from "../enum";
import opportunityGet from "../opportunity/[opportunityId]/get/definition";
import opportunityMove from "../opportunity/[opportunityId]/move/definition";
import opportunityQuote from "../opportunity/[opportunityId]/quote/definition";
import opportunityWon from "../opportunity/[opportunityId]/won/definition";
import opportunityCreate from "../opportunity/create/definition";
import stageList from "../stage/list/definition";
import { createCrmCompany, deleteCrmCompany } from "./fixture";

const TIMEOUT = 60_000;

describe("CRM workflow: opportunity to quote to won", () => {
  let admin: JwtPrivatePayloadType;
  let companyId = "";

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const created = await createCrmCompany({
      ownerUserId: admin.id,
      name: `CRM workflow ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).toBeTruthy();
    companyId = created ?? "";
  }, TIMEOUT);

  afterAll(async () => {
    if (companyId) {
      await deleteCrmCompany(companyId);
    }
  }, TIMEOUT);

  it(
    "runs the whole sales cycle",
    async () => {
      const stages = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: stageList.GET,
        data: { companyId },
        user: admin,
      });
      expect(stages.success).toBe(true);
      if (!stages.success) {
        return;
      }
      const proposal = stages.data.stages.find(
        (stage) => stage.name === "Proposal sent",
      );

      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityCreate.POST,
        data: {
          companyId,
          title: "Website relaunch",
          companyName: "Example Trading GmbH",
          contactName: "Erika Muster",
          email: "erika@example.com",
          expectedRevenue: 12000,
          currency: "EUR",
        },
        user: admin,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const opportunityId = created.data.opportunity.id;
      expect(created.data.opportunity.partnerId).toBeNull();

      const activity = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityCreate.POST,
        data: {
          opportunityId,
          kind: CrmActivityKind.MEETING,
          summary: "Kick-off meeting",
          dueDate: new Date(new Date().toISOString().slice(0, 10)),
        },
        user: admin,
      });
      expect(activity.success).toBe(true);

      const moved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityMove.POST,
        urlPathParams: { opportunityId },
        data: { stageId: proposal?.id ?? "" },
        user: admin,
      });
      expect(moved.success && moved.data.opportunity).toMatchObject({
        stageName: "Proposal sent",
        probability: 50,
      });

      const quote = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityQuote.POST,
        urlPathParams: { opportunityId },
        user: admin,
      });
      expect(quote.success).toBe(true);
      if (!quote.success) {
        return;
      }
      expect(quote.data.partnerCreated).toBe(true);
      expect(quote.data.estimate.status).toBe(EstimateStatus.DRAFT);
      const partnerId = quote.data.opportunity.partnerId;
      expect(partnerId).toBeTruthy();

      const again = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityQuote.POST,
        urlPathParams: { opportunityId },
        user: admin,
      });
      expect(again.success).toBe(false);

      const estimate = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateGet.GET,
        urlPathParams: { estimateId: quote.data.estimate.id },
        user: admin,
      });
      expect(estimate.success && estimate.data).toMatchObject({
        status: EstimateStatus.DRAFT,
        partnerId,
        estimateNumber: quote.data.estimate.estimateNumber,
      });

      const won = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityWon.POST,
        urlPathParams: { opportunityId },
        user: admin,
      });
      expect(won.success && won.data.opportunity).toMatchObject({
        status: OpportunityStatus.WON,
        stageName: "Won",
        probability: 100,
      });

      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityGet.GET,
        urlPathParams: { opportunityId },
        user: admin,
      });
      expect(record.success && record.data.estimate?.id).toBe(
        quote.data.estimate.id,
      );
      expect(record.success && record.data.activities.length).toBe(1);
    },
    TIMEOUT,
  );
});
