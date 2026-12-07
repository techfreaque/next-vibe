/**
 * Server helper for every opportunity action: check the caller may work the
 * pipeline in the opportunity's company, lock the row, run the change and
 * answer with the updated summary.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import type { CrmOpportunity } from "../db";
import { type CrmT, scopedTranslation } from "../i18n";
import { authorizeCrmRecord, type CrmTransaction } from "../shared/access";
import {
  loadOpportunityRow,
  lockOpportunity,
  opportunitySummary,
} from "../shared/opportunity";

type Summary = ReturnType<typeof opportunitySummary>;

/** Context handed to an action. */
export interface OpportunityActionContext {
  tx: CrmTransaction;
  opportunity: CrmOpportunity;
  companyId: string;
  t: CrmT;
}

/**
 * Run `operate` on the locked opportunity. `operate` returns a failure, or
 * nothing to answer with the updated summary.
 */
export async function runOpportunityAction(
  opportunityId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  action: string,
  operate: (
    context: OpportunityActionContext,
  ) => Promise<ErrorResponseType | undefined>,
): Promise<ResponseType<{ opportunity: Summary }>> {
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
    return await db.transaction(async (tx) => {
      const opportunity = await lockOpportunity(tx, companyId, opportunityId);
      if (!opportunity) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const refused = await operate({ tx, opportunity, companyId, t });
      if (refused) {
        return refused;
      }
      const row = await loadOpportunityRow(tx, companyId, opportunityId, t);
      return row
        ? success({ opportunity: opportunitySummary(row) })
        : fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
    });
  } catch (error) {
    logger.error(`Failed to ${action} CRM opportunity`, parseError(error));
    return fail({
      message: t("errors.server.description"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
