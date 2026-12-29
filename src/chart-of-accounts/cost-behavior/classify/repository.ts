/**
 * Store an account's cost behaviour and cost class (accountant or above).
 * Revenue accounts can only be counted or left out and carry no cost class.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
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

import { templateAccountLabel } from "@/chart-of-accounts/templates/labels";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountNodes } from "../../db";
import { AccountType } from "../../enum";
import { accountCostProfiles } from "../db";
import {
  CostBehavior,
  CostBehaviorChoice,
  type CostBehaviorDB,
  CostClass,
  CostClassChoice,
  type CostClassDB,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { accountRole, suggestedCostClass } from "../model";
import type { CostClassifyRequest, CostClassifyResponse } from "./definition";

type StoredBehavior = (typeof CostBehaviorDB)[number] | null;
type StoredClass = (typeof CostClassDB)[number] | null;

function storedBehavior(
  choice: CostClassifyRequest["costBehavior"],
): StoredBehavior {
  switch (choice) {
    case CostBehaviorChoice.VARIABLE:
      return CostBehavior.VARIABLE;
    case CostBehaviorChoice.FIXED:
      return CostBehavior.FIXED;
    case CostBehaviorChoice.EXCLUDED:
      return CostBehavior.EXCLUDED;
    default:
      return null;
  }
}

function storedClass(choice: CostClassifyRequest["costClass"]): StoredClass {
  switch (choice) {
    case CostClassChoice.DIRECT:
      return CostClass.DIRECT;
    case CostClassChoice.INDIRECT:
      return CostClass.INDIRECT;
    default:
      return null;
  }
}

export class CostClassifyRepository {
  static async classify(
    data: CostClassifyRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CostClassifyResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }
    try {
      const [account] = await db
        .select({
          id: accountNodes.id,
          code: accountNodes.code,
          name: accountNodes.name,
          country: companies.country,
          type: accountNodes.type,
          subtype: accountNodes.subtype,
        })
        .from(accountNodes)
        .innerJoin(companies, eq(companies.id, accountNodes.companyId))
        .where(
          and(
            eq(accountNodes.id, data.accountId),
            eq(accountNodes.companyId, data.companyId),
            inArray(accountNodes.type, [
              AccountType.REVENUE,
              AccountType.EXPENSE,
            ]),
          ),
        )
        .limit(1);
      if (!account) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const costBehavior = storedBehavior(data.costBehavior);
      const costClass = storedClass(data.costClass);
      if (
        account.type === AccountType.REVENUE &&
        ((costBehavior !== null && costBehavior !== CostBehavior.EXCLUDED) ||
          costClass !== null)
      ) {
        return fail({
          message: t("classify.revenueRule"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (costBehavior === null && costClass === null) {
        await db
          .delete(accountCostProfiles)
          .where(eq(accountCostProfiles.accountId, account.id));
      } else {
        await db
          .insert(accountCostProfiles)
          .values({
            accountId: account.id,
            companyId: data.companyId,
            costBehavior,
            costClass,
            updatedByUserId: userId,
          })
          .onConflictDoUpdate({
            target: accountCostProfiles.accountId,
            set: {
              costBehavior,
              costClass,
              updatedByUserId: userId,
              updatedAt: new Date(),
            },
          });
      }

      const { role, suggested } = accountRole({ ...account, costBehavior });
      const isExpense = account.type === AccountType.EXPENSE;
      return success({
        code: account.code,
        name: templateAccountLabel(
          account.country,
          account.code,
          account.name,
          locale,
        ),
        role,
        roleSuggested: suggested,
        effectiveCostClass: isExpense
          ? (costClass ?? suggestedCostClass(account.type, account.subtype))
          : null,
        costClassSuggested: isExpense && costClass === null,
      });
    } catch (error) {
      logger.error("Cost classification failed", parseError(error), {
        companyId: data.companyId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
