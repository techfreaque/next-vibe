/**
 * CRM Opportunity Update Repository
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { customerPartnerIdFor } from "@/contacts/partner/shared/document-customer";

import { crmOpportunities } from "../../../db";
import { OpportunityStatus } from "../../../enum";
import { isCompanyMember } from "../../../shared/access";
import { crmDay } from "../../../shared/endpoint-basics";
import { runOpportunityAction } from "../../shared/action";
import type {
  CrmOpportunityUpdateRequestOutput,
  CrmOpportunityUpdateResponseOutput,
} from "./definition";

function text(value: string | undefined): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export class CrmOpportunityUpdateRepository {
  static async updateOpportunity(
    opportunityId: string,
    userId: string,
    data: CrmOpportunityUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmOpportunityUpdateResponseOutput>> {
    return runOpportunityAction(
      opportunityId,
      userId,
      logger,
      locale,
      "update",
      async ({ tx, opportunity, companyId, t }) => {
        // A picked platform account resolves to its linked contact record.
        const partnerId = data.partnerId
          ? await customerPartnerIdFor(tx, companyId, data.partnerId)
          : null;
        if (
          (data.partnerId && !partnerId) ||
          (data.ownerUserId &&
            !(await isCompanyMember(tx, companyId, data.ownerUserId)))
        ) {
          return fail({
            message: t("errors.invalidReference"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          });
        }
        const expectedRevenue =
          typeof data.expectedRevenue === "number"
            ? data.expectedRevenue.toFixed(2)
            : data.expectedRevenue;
        const expectedCloseDate = data.expectedCloseDate
          ? crmDay(data.expectedCloseDate)
          : data.expectedCloseDate;
        // A won or lost deal keeps its forecast; reopen it to change it. The
        // edit form sends the saved forecast along, which changes nothing.
        if (
          opportunity.status !== OpportunityStatus.OPEN &&
          ((data.probability !== undefined &&
            data.probability !== opportunity.probability) ||
            (expectedRevenue !== undefined &&
              Number(expectedRevenue ?? 0) !==
                Number(opportunity.expectedRevenue ?? 0)) ||
            (expectedCloseDate !== undefined &&
              expectedCloseDate !== opportunity.expectedCloseDate))
        ) {
          return fail({
            message: t("errors.notOpen"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        // The quote was made in the deal's currency.
        if (
          opportunity.estimateId &&
          data.currency !== undefined &&
          data.currency !== opportunity.currency
        ) {
          return fail({
            message: t("errors.quoteExists"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const values: Partial<typeof crmOpportunities.$inferInsert> = {
          updatedAt: new Date(),
        };
        if (data.title !== undefined) {
          values.title = data.title;
        }
        if (data.partnerId !== undefined) {
          values.partnerId = partnerId;
        }
        if (data.ownerUserId !== undefined) {
          values.ownerUserId = data.ownerUserId;
        }
        const companyName = text(data.companyName);
        if (companyName !== undefined) {
          values.companyName = companyName;
        }
        const contactName = text(data.contactName);
        if (contactName !== undefined) {
          values.contactName = contactName;
        }
        const email = text(data.email);
        if (email !== undefined) {
          values.email = email;
        }
        const phone = text(data.phone);
        if (phone !== undefined) {
          values.phone = phone;
        }
        const source = text(data.source);
        if (source !== undefined) {
          values.source = source;
        }
        const description = text(data.description);
        if (description !== undefined) {
          values.description = description;
        }
        if (expectedRevenue !== undefined) {
          values.expectedRevenue = expectedRevenue;
        }
        if (data.currency !== undefined) {
          values.currency = data.currency;
        }
        if (data.probability !== undefined) {
          values.probability = data.probability;
        }
        if (expectedCloseDate !== undefined) {
          values.expectedCloseDate = expectedCloseDate;
        }
        if (data.tags !== undefined) {
          values.tags = data.tags;
        }
        await tx
          .update(crmOpportunities)
          .set(values)
          .where(eq(crmOpportunities.id, opportunity.id));
        return undefined;
      },
    );
  }
}
