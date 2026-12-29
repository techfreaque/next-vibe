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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { PaymentBatchCreateRepository } from "../../payment-batch/create/repository";
import { PlanStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { loadPaymentPlan, todayIso } from "../shared/load-plan";
import type {
  PaymentPlanReleaseRequest,
  PaymentPlanReleaseResponse,
} from "./definition";

type Skipped = PaymentPlanReleaseResponse["skipped"][number];

export class PaymentPlanReleaseRepository {
  static async release(
    data: PaymentPlanReleaseRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentPlanReleaseResponse>> {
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
      const today = todayIso();
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(eq(companies.id, data.companyId))
        .limit(1);
      const currency = (
        data.currency ??
        company?.currency ??
        "EUR"
      ).toUpperCase();

      const rows = await db.transaction((tx) =>
        loadPaymentPlan(tx, data.companyId, today),
      );
      const due = rows.filter(
        (row) =>
          row.currency === currency &&
          row.plannedDate <= data.payDate &&
          row.status !== PlanStatus.IN_BATCH,
      );
      const skipped: Skipped[] = [];
      const items: Array<{ billId: string; amount: number }> = [];
      for (const row of due) {
        const reason: Skipped["reason"] | null =
          row.status === PlanStatus.HELD
            ? "held"
            : !row.approved
              ? "notApproved"
              : !row.hasIban
                ? "noIban"
                : null;
        if (reason) {
          skipped.push({
            billId: row.billId,
            billNumber: row.billNumber,
            supplierName: row.supplierName,
            reason,
          });
          continue;
        }
        items.push({ billId: row.billId, amount: row.plannedCents / 100 });
      }
      if (items.length === 0) {
        return fail({
          message: t("errors.nothingToPay", {
            date: data.payDate,
            currency,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const executionDate = data.payDate < today ? today : data.payDate;
      const batch = await PaymentBatchCreateRepository.createBatch(
        userId,
        {
          companyId: data.companyId,
          requestedExecutionDate: executionDate,
          items,
        },
        logger,
        locale,
      );
      if (!batch.success) {
        return batch;
      }
      if (!batch.data.id) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      logger.info("Payment plan released into a batch", {
        companyId: data.companyId,
        batchNumber: batch.data.batchNumber,
        items: items.length,
        skipped: skipped.length,
      });
      return success({
        batchId: batch.data.id,
        batchNumber: batch.data.batchNumber,
        currencyOut: batch.data.currency,
        itemCount: batch.data.itemCount,
        controlSum: batch.data.controlSum,
        executionDate,
        skipped,
      });
    } catch (error) {
      logger.error("Failed to release the payment plan", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
