/**
 * Commission plans: company admins set a rate and basis per salesperson (an
 * active company member) or the company default, or remove one.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { salesCommissionPlans } from "../db";
import { PlanAction } from "../enum";
import { scopedTranslation } from "../i18n";
import type {
  CommissionPlanRequest,
  CommissionPlanResponse,
} from "./definition";

export class CommissionPlanRepository {
  static async save(
    data: CommissionPlanRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CommissionPlanResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.ADMIN,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }
    const salespersonUserId = data.salespersonUserId ?? null;
    if (data.action === PlanAction.SAVE && data.ratePercent === undefined) {
      return fail({
        message: t("errors.rateRequired"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      const outcome = await db.transaction(async (tx) => {
        if (salespersonUserId) {
          const [member] = await tx
            .select({ id: companyMembers.id })
            .from(companyMembers)
            .where(
              and(
                eq(companyMembers.companyId, data.companyId),
                eq(companyMembers.userId, salespersonUserId),
                activeCompanyOperationsMembership(),
              ),
            )
            .limit(1);
          if (!member) {
            return "notMember" as const;
          }
        }
        const samePlan = and(
          eq(salesCommissionPlans.companyId, data.companyId),
          salespersonUserId
            ? eq(salesCommissionPlans.salespersonUserId, salespersonUserId)
            : isNull(salesCommissionPlans.salespersonUserId),
        );
        await tx.delete(salesCommissionPlans).where(samePlan);
        if (data.action === PlanAction.SAVE && data.ratePercent !== undefined) {
          await tx.insert(salesCommissionPlans).values({
            companyId: data.companyId,
            salespersonUserId,
            ratePercent: data.ratePercent.toFixed(4),
            basis: data.basis,
            updatedByUserId: userId,
          });
        }
        return tx
          .select({
            salespersonUserId: salesCommissionPlans.salespersonUserId,
            salespersonName: users.privateName,
            ratePercent: salesCommissionPlans.ratePercent,
            basis: salesCommissionPlans.basis,
            updatedAt: salesCommissionPlans.updatedAt,
          })
          .from(salesCommissionPlans)
          .leftJoin(users, eq(users.id, salesCommissionPlans.salespersonUserId))
          .where(eq(salesCommissionPlans.companyId, data.companyId))
          .orderBy(salesCommissionPlans.createdAt);
      });
      if (outcome === "notMember") {
        return fail({
          message: t("errors.notMember"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return success({
        plans: outcome.map((plan) => ({
          salespersonUserId: plan.salespersonUserId,
          salespersonName: plan.salespersonName,
          ratePercent: Number(plan.ratePercent),
          basis: plan.basis,
          updatedAt: plan.updatedAt.toISOString(),
        })),
      });
    } catch (error) {
      logger.error("Commission plan save failed", parseError(error), {
        companyId: data.companyId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
