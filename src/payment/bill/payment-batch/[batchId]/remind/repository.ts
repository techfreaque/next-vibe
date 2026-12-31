import "server-only";

import { eq } from "drizzle-orm";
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

import { paymentBatches } from "../../db";
import { scopedTranslation } from "../../i18n";
import {
  loadPaymentRunApprovers,
  notifyPaymentRunApprovers,
} from "../shared/approvers";
import type { PaymentBatchRemindResponse } from "./definition";

export class PaymentBatchRemindRepository {
  static async remind(
    userId: string,
    batchId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentBatchRemindResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [batch] = await db
        .select()
        .from(paymentBatches)
        .where(eq(paymentBatches.id, batchId))
        .limit(1);
      if (!batch) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const member = await CompanyAuthRepository.requireMember(
        userId,
        batch.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      if (batch.status !== "PENDING_APPROVAL") {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const { others } = await loadPaymentRunApprovers(
        db,
        batch.companyId,
        batch.preparedByUserId,
      );
      const today = new Date().toISOString().slice(0, 10);
      return success({
        reminded: await notifyPaymentRunApprovers(batch, others, today, logger),
      });
    } catch (error) {
      logger.error("Failed to remind payment run approvers", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
