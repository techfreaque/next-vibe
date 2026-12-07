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

import { haveCompanyAccounts } from "../../../shared/ledger-write";
import { lockJournalWriteCompany } from "../../create/authorization";
import { journalAccrualInstallments, journalAccrualSchedules } from "../db";
import { nextAccrualScheduleNumber } from "../engine";
import { YEAR_MONTH_REGEX } from "../enum";
import { scopedTranslation } from "../i18n";
import { buildInstallmentPlan, formatCents, parseAmountToCents } from "../math";
import type {
  AccrualsCreateRequest,
  AccrualsCreateResponse,
} from "./definition";

export class AccrualsCreateRepository {
  static async create(
    data: AccrualsCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AccrualsCreateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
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

      if (data.debitAccountId === data.creditAccountId) {
        return fail({
          message: t("errors.sameAccounts"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (!YEAR_MONTH_REGEX.test(data.startMonth)) {
        return fail({
          message: t("errors.invalidMonth"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const totalCents = parseAmountToCents(data.totalAmount);
      const plan = buildInstallmentPlan({
        totalAmount: data.totalAmount,
        startMonth: data.startMonth,
        installmentCount: data.installmentCount,
      });
      if (totalCents === null || !plan) {
        return fail({
          message: t("errors.invalidAmount"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      return await db.transaction(
        async (tx): Promise<ResponseType<AccrualsCreateResponse>> => {
          const company = await lockJournalWriteCompany(
            tx,
            data.companyId,
            userId,
          );
          if (!company) {
            return fail({
              message: t("errors.forbidden.description"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const accountsValid = await haveCompanyAccounts(tx, data.companyId, [
            data.debitAccountId,
            data.creditAccountId,
          ]);
          if (!accountsValid) {
            return fail({
              message: t("errors.invalidAccounts"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const currency = (company.currency ?? "EUR").toUpperCase();
          const startYear = Number(data.startMonth.slice(0, 4));
          const scheduleNumber = await nextAccrualScheduleNumber(
            tx,
            data.companyId,
            startYear,
          );
          const totalAmountStr = formatCents(totalCents);

          const [schedule] = await tx
            .insert(journalAccrualSchedules)
            .values({
              companyId: data.companyId,
              scheduleNumber,
              kind: data.kind,
              name: data.name.trim(),
              description: data.description.trim(),
              evidenceReference: data.evidenceReference.trim(),
              debitAccountId: data.debitAccountId,
              creditAccountId: data.creditAccountId,
              currency,
              totalAmount: totalAmountStr,
              startMonth: data.startMonth,
              installmentCount: data.installmentCount,
              autoPost: data.autoPost ?? false,
              status: "ACTIVE",
              createdByUserId: userId,
            })
            .returning();

          if (!schedule) {
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          const insertedInstallments = await tx
            .insert(journalAccrualInstallments)
            .values(
              plan.map((item) => ({
                scheduleId: schedule.id,
                companyId: data.companyId,
                installmentIndex: item.installmentIndex,
                periodMonth: item.periodMonth,
                postingDate: item.postingDate,
                amount: item.amount,
                status: "PENDING" as const,
              })),
            )
            .returning({
              id: journalAccrualInstallments.id,
              installmentIndex: journalAccrualInstallments.installmentIndex,
              periodMonth: journalAccrualInstallments.periodMonth,
              postingDate: journalAccrualInstallments.postingDate,
              amount: journalAccrualInstallments.amount,
              status: journalAccrualInstallments.status,
            });

          logger.info("Accrual schedule created", {
            scheduleId: schedule.id,
            scheduleNumber: schedule.scheduleNumber,
            companyId: data.companyId,
            installmentCount: insertedInstallments.length,
            autoPost: schedule.autoPost,
            userId,
          });

          return success({
            id: schedule.id,
            companyIdOut: schedule.companyId,
            scheduleNumber: schedule.scheduleNumber,
            kindOut: schedule.kind,
            nameOut: schedule.name,
            currency: schedule.currency,
            totalAmountOut: schedule.totalAmount,
            startMonthOut: schedule.startMonth,
            installmentCountOut: schedule.installmentCount,
            autoPostOut: schedule.autoPost,
            status: schedule.status,
            installments: insertedInstallments,
          });
        },
      );
    } catch (error) {
      logger.error("Error creating accrual schedule", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
