/**
 * CRM Opportunity Quote Repository
 * Creates the customer contact (when missing) through the contacts create
 * repository and the draft quote through the estimate create repository, so
 * numbering, access rules and document defaults stay in one place. Then it
 * links both to the opportunity.
 */

import "server-only";

import { and, eq, isNull, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { PartnerKind } from "@/contacts/enum";
import { PartnerCreateRepository } from "@/contacts/partner/create/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { paymentEstimates } from "@/payment/db";
import { EstimateCreateRepository } from "@/payment/estimate/create/repository";

import { crmOpportunities } from "../../../db";
import { OpportunityStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { authorizeCrmRecord } from "../../../shared/access";
import {
  companyPartnerExists,
  loadOpportunityRow,
  opportunitySummary,
} from "../../../shared/opportunity";
import type { CrmOpportunityQuoteResponseOutput } from "./definition";

export class CrmOpportunityQuoteRepository {
  static async quoteOpportunity(
    opportunityId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmOpportunityQuoteResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizeCrmRecord(
        "opportunity",
        opportunityId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { companyId } = access.data;
      // Creating the quote needs document rights: check them before the
      // customer contact is created and linked, so a refused call writes
      // nothing.
      if (!canManageCompanyDocuments(access.data.role)) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const [opportunity] = await db
        .select()
        .from(crmOpportunities)
        .where(
          and(
            eq(crmOpportunities.id, opportunityId),
            eq(crmOpportunities.companyId, companyId),
          ),
        );
      if (!opportunity) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (opportunity.estimateId) {
        return fail({
          message: t("errors.quoteExists"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (opportunity.status === OpportunityStatus.LOST) {
        return fail({
          message: t("errors.notOpen"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      let partnerId =
        opportunity.partnerId &&
        (await companyPartnerExists(db, companyId, opportunity.partnerId))
          ? opportunity.partnerId
          : null;
      let partnerCreated = partnerId === null;
      if (!partnerId) {
        const name =
          opportunity.companyName ??
          opportunity.contactName ??
          opportunity.email;
        if (!name) {
          return fail({
            message: t("errors.quoteNeedsCustomer"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          });
        }
        const partner = await PartnerCreateRepository.createPartner(
          userId,
          {
            companyId,
            name,
            kind: opportunity.companyName
              ? PartnerKind.COMPANY
              : PartnerKind.PERSON,
            email: opportunity.email ?? undefined,
            phone: opportunity.phone ?? undefined,
            isCustomer: true,
          },
          logger,
          locale,
        );
        if (!partner.success) {
          return partner;
        }
        // Link only if no concurrent quote linked a contact first; the loser
        // removes its own new contact and uses the winner's.
        const claimed = await db
          .update(crmOpportunities)
          .set({ partnerId: partner.data.partner.id, updatedAt: new Date() })
          .where(
            and(
              eq(crmOpportunities.id, opportunityId),
              sql`${crmOpportunities.partnerId} is not distinct from ${opportunity.partnerId}`,
            ),
          )
          .returning({ id: crmOpportunities.id });
        if (claimed.length) {
          partnerId = partner.data.partner.id;
        } else {
          await db
            .delete(contactPartners)
            .where(eq(contactPartners.id, partner.data.partner.id));
          const [current] = await db
            .select({ partnerId: crmOpportunities.partnerId })
            .from(crmOpportunities)
            .where(eq(crmOpportunities.id, opportunityId));
          if (!current?.partnerId) {
            return fail({
              message: t("errors.quoteExists"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          partnerId = current.partnerId;
          partnerCreated = false;
        }
      }

      const estimate = await EstimateCreateRepository.createEstimate(
        userId,
        {
          companyId,
          partnerId,
          currency: opportunity.currency,
          title: opportunity.title,
          lines: [],
        },
        logger,
        locale,
      );
      if (!estimate.success) {
        return estimate;
      }
      const linked = await db
        .update(crmOpportunities)
        .set({ estimateId: estimate.data.estimate.id, updatedAt: new Date() })
        .where(
          and(
            eq(crmOpportunities.id, opportunityId),
            isNull(crmOpportunities.estimateId),
          ),
        )
        .returning({ id: crmOpportunities.id });
      if (!linked.length) {
        // Drop the empty draft again: its number goes back to the sequence.
        await db
          .delete(paymentEstimates)
          .where(eq(paymentEstimates.id, estimate.data.estimate.id));
        logger.warn(
          "CRM quote created but the opportunity got another quote first",
          {
            opportunityId,
            estimateId: estimate.data.estimate.id,
          },
        );
        return fail({
          message: t("errors.quoteExists"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const row = await loadOpportunityRow(db, companyId, opportunityId, t);
      if (!row) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success({
        opportunity: opportunitySummary(row),
        estimate: {
          id: estimate.data.estimate.id,
          estimateNumber: estimate.data.estimate.estimateNumber,
          status: estimate.data.estimate.status,
        },
        partnerCreated,
      });
    } catch (error) {
      logger.error(
        "Failed to create a quote for a CRM opportunity",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
