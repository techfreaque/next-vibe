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
import { CompanyAuthRepository } from "@/companies/repository";

import { scopedTranslation } from "../i18n";
import { allocateLandedCostInTx } from "../server";
import type {
  LandedCostAllocateRequest,
  LandedCostAllocateResponse,
} from "./definition";

export class LandedCostAllocateRepository {
  static async allocate(
    data: LandedCostAllocateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LandedCostAllocateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const member = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      data.preview ? CompanyMemberRole.VIEWER : CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!member.success) {
      return member;
    }
    let rollbackFailure: ErrorResponseType | null = null;
    try {
      return await db.transaction(async (tx) => {
        const result = await allocateLandedCostInTx(
          tx,
          { ...data, date: data.date?.toISOString().slice(0, 10) },
          userId,
          logger,
          locale,
        );
        if (!result.success) {
          if (data.preview) {
            return result;
          }
          rollbackFailure = result;
          return tx.rollback();
        }
        const { reference, amount, ...rest } = result.data;
        return success({ ...rest, referenceOut: reference, total: amount });
      });
    } catch (error) {
      if (rollbackFailure) {
        return rollbackFailure;
      }
      logger.error("Failed to allocate a landed cost", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
