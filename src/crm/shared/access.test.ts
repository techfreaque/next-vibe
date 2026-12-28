/**
 * CRM and Documents guards (ERP review M24): another company's ids answer
 * NOT_FOUND like missing ones, closed deals keep their forecast, a quoted
 * deal keeps its currency, the pipeline keeps one active stage that is not
 * the won stage, and a new deal defaults to the company currency.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { companies } from "@/companies/db";
import attachmentDownload from "@/documents/attachment/[attachmentId]/download/definition";
import { recordAttachments } from "@/documents/db";
import { AttachmentRecordType } from "@/documents/enum";

import { crmOpportunities, crmStages } from "../db";
import { OpportunityStatus } from "../enum";
import opportunityGet from "../opportunity/[opportunityId]/get/definition";
import opportunityUpdate from "../opportunity/[opportunityId]/update/definition";
import opportunityCreate from "../opportunity/create/definition";
import stageUpdate from "../stage/[stageId]/update/definition";
import { createCrmCompany, deleteCrmCompany } from "../tests/fixture";

const TIMEOUT = 60_000;

describe("CRM guards", () => {
  let admin: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let companyId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const outsiderUser = await createTestUser(
      `crm-guard-outsider-${tag}@example.com`,
      "CRM Guard Outsider",
    );
    expect(outsiderUser.success).toBe(true);
    if (!outsiderUser.success) {
      return;
    }
    outsider = outsiderUser.data.user;
    cleanups.push(() => deleteTestUser(outsiderUser.data.user.id));
    const created = await createCrmCompany({
      ownerUserId: admin.id,
      name: `CRM guards ${tag}`,
    });
    expect(created).toBeTruthy();
    companyId = created ?? "";
    cleanups.unshift(async () => {
      await db
        .delete(recordAttachments)
        .where(eq(recordAttachments.companyId, companyId));
      await deleteCrmCompany(companyId);
    });
    await db
      .update(companies)
      .set({ currency: "USD" })
      .where(eq(companies.id, companyId));
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  const create = async (title: string): Promise<string> => {
    const response = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: opportunityCreate.POST,
      data: { companyId, title, expectedRevenue: 1000 },
      user: admin,
    });
    expect(response.success ? true : response.message).toBe(true);
    return response.success ? response.data.opportunity.id : "";
  };

  it(
    "defaults the deal currency to the company currency",
    async () => {
      const id = await create("Currency deal");
      const [row] = await db
        .select({ currency: crmOpportunities.currency })
        .from(crmOpportunities)
        .where(eq(crmOpportunities.id, id));
      expect(row?.currency).toBe("USD");
    },
    TIMEOUT,
  );

  it(
    "keeps closed and quoted deals fixed",
    async () => {
      const won = await create("Won deal");
      await db
        .update(crmOpportunities)
        .set({ status: OpportunityStatus.WON, probability: 100 })
        .where(eq(crmOpportunities.id, won));
      const changed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityUpdate.PATCH,
        urlPathParams: { opportunityId: won },
        data: { probability: 20 },
        user: admin,
      });
      expect(!changed.success && changed.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      const renamed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityUpdate.PATCH,
        urlPathParams: { opportunityId: won },
        data: { title: "Won deal (renamed)" },
        user: admin,
      });
      expect(renamed.success ? true : renamed.message).toBe(true);

      const quoted = await create("Quoted deal");
      await db
        .update(crmOpportunities)
        .set({ estimateId: crypto.randomUUID() })
        .where(eq(crmOpportunities.id, quoted));
      const recurrency = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityUpdate.PATCH,
        urlPathParams: { opportunityId: quoted },
        data: { currency: "EUR" },
        user: admin,
      });
      expect(!recurrency.success && recurrency.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "keeps one active stage that is not the won stage",
    async () => {
      const open = await db
        .select({ id: crmStages.id })
        .from(crmStages)
        .where(
          and(
            eq(crmStages.companyId, companyId),
            eq(crmStages.isActive, true),
            eq(crmStages.isWonStage, false),
          ),
        );
      const [last, ...rest] = open;
      for (const stage of rest) {
        await db
          .update(crmStages)
          .set({ isActive: false })
          .where(eq(crmStages.id, stage.id));
      }
      const flipped = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: stageUpdate.PATCH,
        urlPathParams: { stageId: last?.id ?? "" },
        data: { isWonStage: true },
        user: admin,
      });
      expect(!flipped.success && flipped.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "answers NOT_FOUND for another company's opportunity and attachment",
    async () => {
      const id = await create("Private deal");
      const read = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityGet.GET,
        urlPathParams: { opportunityId: id },
        user: outsider,
      });
      expect(!read.success && read.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
      const bytes = Buffer.from("%PDF-1.4\n% guard\n");
      const [attachment] = await db
        .insert(recordAttachments)
        .values({
          companyId,
          recordType: AttachmentRecordType.BILL,
          recordId: crypto.randomUUID(),
          filename: "bill.pdf",
          mimeType: "application/pdf",
          length: bytes.length,
          sha256: crypto.randomUUID().replaceAll("-", ""),
          contents: bytes,
        })
        .returning({ id: recordAttachments.id });
      const download = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: attachmentDownload.GET,
        urlPathParams: { attachmentId: attachment?.id ?? "" },
        user: outsider,
      });
      expect(!download.success && download.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
    },
    TIMEOUT,
  );
});
