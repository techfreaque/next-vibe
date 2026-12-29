/**
 * CRM Opportunity Quote Repository
 * An empty draft quote for a deal, for callers without the quote form (CLI,
 * AI). Contact, numbering and the link to the deal are the estimate create's.
 */

import "server-only";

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
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { EstimateCreateRepository } from "@/payment/estimate/create/repository";

import { scopedTranslation } from "../../../i18n";
import { authorizeCrmRecord } from "../../../shared/access";
import { ensureDealCustomer } from "../../shared/quote";
import { loadOpportunityRow, opportunitySummary } from "../../shared/records";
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
      const customer = await ensureDealCustomer(
        companyId,
        opportunityId,
        userId,
        logger,
        locale,
      );
      if (!customer.success) {
        return customer;
      }
      const estimate = await EstimateCreateRepository.createEstimate(
        userId,
        {
          companyId,
          opportunityId,
          partnerId: customer.data.partnerId,
          lines: [],
        },
        logger,
        locale,
      );
      if (!estimate.success) {
        return estimate;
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
        partnerCreated: customer.data.created,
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
