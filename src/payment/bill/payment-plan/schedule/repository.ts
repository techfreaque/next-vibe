import "server-only";

import { and, eq } from "drizzle-orm";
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
import { paymentBills } from "@/payment/db";

import { acceptPaymentWarning } from "../../payment-batch/check-payments";
import { paymentBillSchedules } from "../db";
import { PlanStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  centsToAmount,
  loadPaymentPlan,
  planRowOut,
  todayIso,
} from "../shared/load-plan";
import type {
  PaymentPlanScheduleRequest,
  PaymentPlanScheduleResponse,
} from "./definition";

export class PaymentPlanScheduleRepository {
  static async schedule(
    data: PaymentPlanScheduleRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentPlanScheduleResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [owner] = await db
        .select({ companyId: paymentBills.companyId })
        .from(paymentBills)
        .where(eq(paymentBills.id, data.billId))
        .limit(1);
      if (!owner) {
        return fail({
          message: t("errors.billNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const member = await CompanyAuthRepository.requireMember(
        userId,
        owner.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const companyId = owner.companyId;
      const today = todayIso();

      return await db.transaction(async (tx) => {
        // Lock the bill so a concurrent batch or payment sees this change.
        await tx
          .select({ id: paymentBills.id })
          .from(paymentBills)
          .where(eq(paymentBills.id, data.billId))
          .for("update");
        const before = (await loadPaymentPlan(tx, companyId, today)).find(
          (row) => row.billId === data.billId,
        );
        if (!before) {
          return fail({
            message: t("errors.billNotOpen"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        // Saying a warning is right changes no plan, so a run is not in the way.
        if (data.acceptWarning) {
          await acceptPaymentWarning(
            tx,
            { billId: data.billId, companyId, iban: before.iban },
            data.acceptWarning,
            userId,
          );
          return success({ row: planRowOut(before) });
        }
        if (before.status === PlanStatus.IN_BATCH) {
          return fail({
            message: t("errors.billInBatch", {
              batchNumber: before.batchNumber ?? "",
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        if (data.reset) {
          await tx
            .delete(paymentBillSchedules)
            .where(
              and(
                eq(paymentBillSchedules.companyId, companyId),
                eq(paymentBillSchedules.billId, data.billId),
              ),
            );
        } else {
          if (data.plannedDate !== undefined && data.plannedDate < today) {
            return fail({
              message: t("errors.dateInPast"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (
            data.amount !== undefined &&
            Math.round(data.amount * 100) > before.openCents
          ) {
            return fail({
              message: t("errors.amountAboveOpen", {
                open: centsToAmount(before.openCents),
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const onHold = data.onHold ?? before.onHold;
          const values = {
            ...(data.plannedDate !== undefined
              ? { plannedDate: data.plannedDate }
              : {}),
            ...(data.amount !== undefined
              ? { plannedAmount: data.amount.toFixed(2) }
              : {}),
            ...(data.note !== undefined ? { note: data.note || null } : {}),
            onHold,
            holdReason: onHold
              ? (data.holdReason ?? before.holdReason ?? null) || null
              : null,
            updatedByUserId: userId,
            updatedAt: new Date(),
          };
          await tx
            .insert(paymentBillSchedules)
            .values({ companyId, billId: data.billId, ...values })
            .onConflictDoUpdate({
              target: paymentBillSchedules.billId,
              set: values,
            });
        }

        const after = (await loadPaymentPlan(tx, companyId, today)).find(
          (row) => row.billId === data.billId,
        );
        if (!after) {
          tx.rollback();
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        logger.info("Payment plan changed", {
          billId: data.billId,
          plannedDate: after.plannedDate,
          status: after.status,
        });
        return success({ row: planRowOut(after) });
      });
    } catch (error) {
      logger.error("Failed to change the payment plan", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
