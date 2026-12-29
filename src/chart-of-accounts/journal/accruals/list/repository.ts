import "server-only";

import { and, count, desc, eq, inArray } from "drizzle-orm";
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

import { canWriteJournal } from "../../templates/access";
import { journalAccrualInstallments, journalAccrualSchedules } from "../db";
import type { AccrualScheduleStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { scheduleProgress } from "../math";
import type { AccrualsListRequest, AccrualsListResponse } from "./definition";

export class AccrualsListRepository {
  static async list(
    data: AccrualsListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AccrualsListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const [company] = await db
        .select({ id: companies.id })
        .from(companies)
        .where(
          and(eq(companies.id, data.companyId), eq(companies.isActive, true)),
        );
      if (!company) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const schedules = await db
        .select()
        .from(journalAccrualSchedules)
        .where(
          and(
            eq(journalAccrualSchedules.companyId, data.companyId),
            data.kind ? eq(journalAccrualSchedules.kind, data.kind) : undefined,
            data.status
              ? eq(journalAccrualSchedules.status, data.status)
              : undefined,
          ),
        )
        .orderBy(
          desc(journalAccrualSchedules.createdAt),
          desc(journalAccrualSchedules.id),
        );

      const [installments, tabs] = await Promise.all([
        db
          .select({
            scheduleId: journalAccrualInstallments.scheduleId,
            amount: journalAccrualInstallments.amount,
            status: journalAccrualInstallments.status,
          })
          .from(journalAccrualInstallments)
          .where(
            inArray(
              journalAccrualInstallments.scheduleId,
              schedules.map((schedule) => schedule.id),
            ),
          ),
        db
          .select({ status: journalAccrualSchedules.status, rows: count() })
          .from(journalAccrualSchedules)
          .where(
            and(
              eq(journalAccrualSchedules.companyId, data.companyId),
              data.kind
                ? eq(journalAccrualSchedules.kind, data.kind)
                : undefined,
            ),
          )
          .groupBy(journalAccrualSchedules.status),
      ]);
      const bySchedule = Map.groupBy(installments, (row) => row.scheduleId);
      const tabCount = (status: AccrualScheduleStatus): number =>
        tabs.find((tab) => tab.status === status)?.rows ?? 0;

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteJournal(auth.data.role),
        total: schedules.length,
        activeCount: tabCount("ACTIVE"),
        completedCount: tabCount("COMPLETED"),
        schedules: schedules.map((schedule) => {
          const progress = scheduleProgress(bySchedule.get(schedule.id) ?? []);
          return {
            id: schedule.id,
            name: schedule.name,
            scheduleNumber: schedule.scheduleNumber,
            kind: schedule.kind,
            startMonth: schedule.startMonth,
            installmentCount: schedule.installmentCount,
            postedCount: progress.postedCount,
            pendingCount: progress.pendingCount,
            autoPost: schedule.autoPost,
            currency: schedule.currency,
            totalAmount: schedule.totalAmount,
            remainingAmount: progress.remainingAmount,
            status: schedule.status,
          };
        }),
      });
    } catch (error) {
      logger.error("Error listing accrual schedules", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
