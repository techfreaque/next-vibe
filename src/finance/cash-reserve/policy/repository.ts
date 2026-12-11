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
import { CompanyAuthRepository } from "@/companies/repository";

import { cashReservePolicies } from "../db";
import { scopedTranslation } from "../i18n";
import type {
  CashReservePolicyRequest,
  CashReservePolicyResponse,
} from "./definition";

export class CashReservePolicyRepository {
  static async save(
    data: CashReservePolicyRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashReservePolicyResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const values = {
        reserveMonths: data.reserveMonths.toFixed(2),
        minimumAmount: data.minimumAmount.toFixed(2),
        horizonDays: data.horizonDays,
        outflowBufferPercent: data.outflowBufferPercent.toFixed(2),
        receivablesPercent: data.receivablesPercent.toFixed(2),
        averageMonths: data.averageMonths,
        updatedByUserId: userId,
        updatedAt: new Date(),
      };
      await db
        .insert(cashReservePolicies)
        .values({ companyId: data.companyId, ...values })
        .onConflictDoUpdate({
          target: cashReservePolicies.companyId,
          set: values,
        });
      return success({
        policy: {
          reserveMonths: Number(values.reserveMonths),
          minimumAmount: values.minimumAmount,
          horizonDays: data.horizonDays,
          outflowBufferPercent: Number(values.outflowBufferPercent),
          receivablesPercent: Number(values.receivablesPercent),
          averageMonths: data.averageMonths,
          saved: true,
        },
      });
    } catch (error) {
      logger.error("Failed to save the cash reserve policy", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
