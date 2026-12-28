/**
 * CRM Opportunity Create Repository
 * New deals start in the chosen stage or the first open stage, with that
 * stage's probability unless one is given. The salesperson defaults to the
 * creator and must be a member of the company.
 */

import "server-only";

import { eq } from "drizzle-orm";
import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { customerPartnerIdFor } from "@/contacts/partner/shared/document-customer";

import { crmOpportunities } from "../../db";
import { OpportunityStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { isCompanyMember, resolveCrmCompany } from "../../shared/access";
import { crmDay } from "../../shared/endpoint-basics";
import { activeStages, ensureDefaultStages } from "../../stage/shared/stages";
import {
  companyStage,
  loadOpportunityRow,
  opportunitySummary,
} from "../shared/records";
import type {
  CrmOpportunityCreateRequestOutput,
  CrmOpportunityCreateResponseOutput,
} from "./definition";

function text(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export class CrmOpportunityCreateRepository {
  static async createOpportunity(
    userId: string,
    data: CrmOpportunityCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmOpportunityCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveCrmCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return fail({
          message: t("errors.noCompany"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { companyId } = access.data;
      await ensureDefaultStages(companyId);
      const stages = await activeStages(db, companyId);
      const stage = data.stageId
        ? await companyStage(db, companyId, data.stageId)
        : (stages.find((candidate) => !candidate.isWonStage) ?? stages[0]);
      const ownerUserId =
        data.ownerUserId === undefined ? userId : data.ownerUserId;
      // A picked platform account resolves to its linked contact record.
      const partnerId = data.partnerId
        ? await customerPartnerIdFor(db, companyId, data.partnerId)
        : null;
      if (
        !stage ||
        (data.partnerId && !partnerId) ||
        (ownerUserId && !(await isCompanyMember(db, companyId, ownerUserId)))
      ) {
        return fail({
          message: t("errors.invalidReference"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      }
      // Without a currency the deal is in the company's own currency.
      const [company] = data.currency
        ? []
        : await db
            .select({ currency: companies.currency })
            .from(companies)
            .where(eq(companies.id, companyId))
            .limit(1);
      const now = new Date();
      const [created] = await db
        .insert(crmOpportunities)
        .values({
          companyId,
          title: data.title,
          partnerId,
          contactName: text(data.contactName),
          companyName: text(data.companyName),
          email: text(data.email),
          phone: text(data.phone),
          stageId: stage.id,
          ownerUserId,
          status: stage.isWonStage
            ? OpportunityStatus.WON
            : OpportunityStatus.OPEN,
          expectedRevenue:
            data.expectedRevenue === null || data.expectedRevenue === undefined
              ? null
              : data.expectedRevenue.toFixed(2),
          currency:
            data.currency ??
            z.enum(CurrenciesArr).catch("EUR").parse(company?.currency),
          probability: stage.isWonStage
            ? 100
            : (data.probability ?? stage.probability),
          expectedCloseDate: data.expectedCloseDate
            ? crmDay(data.expectedCloseDate)
            : null,
          source: text(data.source),
          tags: data.tags ?? [],
          description: text(data.description),
          wonAt: stage.isWonStage ? now : null,
          createdByUserId: userId,
        })
        .returning({ id: crmOpportunities.id });
      const row = created
        ? await loadOpportunityRow(db, companyId, created.id, t)
        : undefined;
      if (!row) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return success({ opportunity: opportunitySummary(row) });
    } catch (error) {
      logger.error("Failed to create CRM opportunity", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
