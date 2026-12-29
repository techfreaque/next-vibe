import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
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

import { accountNodes, journalEntries } from "../../../db";
import { canWriteJournal } from "../../templates/access";
import { journalAccrualInstallments, journalAccrualSchedules } from "../db";
import { scopedTranslation } from "../i18n";
import { scheduleProgress } from "../math";
import type { AccrualScheduleResponse } from "./definition";

export class AccrualScheduleRepository {
  static async get(
    scheduleId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AccrualScheduleResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const notFound = fail({
      message: t("errors.scheduleNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [found] = await db
        .select({
          schedule: journalAccrualSchedules,
          country: companies.country,
        })
        .from(journalAccrualSchedules)
        .innerJoin(
          companies,
          and(
            eq(companies.id, journalAccrualSchedules.companyId),
            eq(companies.isActive, true),
          ),
        )
        .where(eq(journalAccrualSchedules.id, scheduleId));
      if (!found) {
        return notFound;
      }
      const { schedule, country } = found;
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        schedule.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        // Outsiders learn nothing, not even that the record exists.
        return notFound;
      }

      const [accounts, rows] = await Promise.all([
        db
          .select({
            id: accountNodes.id,
            code: accountNodes.code,
            name: accountNodes.name,
          })
          .from(accountNodes)
          .where(
            inArray(accountNodes.id, [
              schedule.debitAccountId,
              schedule.creditAccountId,
            ]),
          ),
        db
          .select({
            id: journalAccrualInstallments.id,
            installmentIndex: journalAccrualInstallments.installmentIndex,
            periodMonth: journalAccrualInstallments.periodMonth,
            postingDate: journalAccrualInstallments.postingDate,
            amount: journalAccrualInstallments.amount,
            status: journalAccrualInstallments.status,
            journalEntryId: journalAccrualInstallments.journalEntryId,
            journalEntryNumber: journalEntries.entryNumber,
            lastError: journalAccrualInstallments.lastError,
            postedAt: journalAccrualInstallments.postedAt,
          })
          .from(journalAccrualInstallments)
          .leftJoin(
            journalEntries,
            eq(journalEntries.id, journalAccrualInstallments.journalEntryId),
          )
          .where(eq(journalAccrualInstallments.scheduleId, scheduleId))
          .orderBy(asc(journalAccrualInstallments.installmentIndex)),
      ]);
      const accountLabel = (id: string): string => {
        const account = accounts.find((row) => row.id === id);
        return account
          ? `${account.code} ${templateAccountLabel(country, account.code, account.name, locale)}`
          : "";
      };

      return success({
        id: schedule.id,
        companyId: schedule.companyId,
        canWrite: canWriteJournal(auth.data.role),
        scheduleNumber: schedule.scheduleNumber,
        name: schedule.name,
        description: schedule.description,
        kind: schedule.kind,
        status: schedule.status,
        evidenceReference: schedule.evidenceReference,
        debitAccountId: schedule.debitAccountId,
        debitAccount: accountLabel(schedule.debitAccountId),
        creditAccountId: schedule.creditAccountId,
        creditAccount: accountLabel(schedule.creditAccountId),
        currency: schedule.currency,
        totalAmount: schedule.totalAmount,
        startMonth: schedule.startMonth,
        installmentCount: schedule.installmentCount,
        autoPost: schedule.autoPost,
        createdAt: schedule.createdAt.toISOString(),
        ...scheduleProgress(rows),
        installments: rows.map((row) => ({
          ...row,
          postedAt: row.postedAt?.toISOString() ?? null,
        })),
      });
    } catch (error) {
      logger.error("Error reading an accrual schedule", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
