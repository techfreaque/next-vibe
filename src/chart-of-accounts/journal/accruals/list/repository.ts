import "server-only";

import { and, asc, desc, eq, inArray } from "drizzle-orm";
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

import { accountNodes, journalEntries } from "../../../db";
import { canWriteJournal } from "../../templates/access";
import { journalAccrualInstallments, journalAccrualSchedules } from "../db";
import { scopedTranslation } from "../i18n";
import { formatCents } from "../math";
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
            data.scheduleId
              ? eq(journalAccrualSchedules.id, data.scheduleId)
              : undefined,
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

      if (schedules.length === 0) {
        return success({
          scopeCompanyId: data.companyId,
          canWrite: canWriteJournal(auth.data.role),
          total: 0,
          schedules: [],
        });
      }

      const scheduleIds = schedules.map((s) => s.id);
      const accountIds = [
        ...new Set(
          schedules.flatMap((s) => [s.debitAccountId, s.creditAccountId]),
        ),
      ];

      const [accounts, installments] = await Promise.all([
        db
          .select({
            id: accountNodes.id,
            code: accountNodes.code,
            name: accountNodes.name,
          })
          .from(accountNodes)
          .where(inArray(accountNodes.id, accountIds)),
        db
          .select({
            id: journalAccrualInstallments.id,
            scheduleId: journalAccrualInstallments.scheduleId,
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
          .where(inArray(journalAccrualInstallments.scheduleId, scheduleIds))
          .orderBy(asc(journalAccrualInstallments.installmentIndex)),
      ]);

      const accountMap = new Map(accounts.map((a) => [a.id, a]));
      const installmentsBySchedule = new Map<
        string,
        AccrualsListResponse["schedules"][number]["installments"]
      >();

      for (const inst of installments) {
        const bucket = installmentsBySchedule.get(inst.scheduleId) ?? [];
        bucket.push({
          id: inst.id,
          installmentIndex: inst.installmentIndex,
          periodMonth: inst.periodMonth,
          postingDate: inst.postingDate,
          amount: inst.amount,
          status: inst.status,
          journalEntryId: inst.journalEntryId,
          journalEntryNumber: inst.journalEntryNumber ?? null,
          lastError: inst.lastError,
          postedAt: inst.postedAt ? inst.postedAt.toISOString() : null,
        });
        installmentsBySchedule.set(inst.scheduleId, bucket);
      }

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteJournal(auth.data.role),
        total: schedules.length,
        schedules: schedules.map((s) => {
          const debitAcc = accountMap.get(s.debitAccountId);
          const creditAcc = accountMap.get(s.creditAccountId);
          const rows = installmentsBySchedule.get(s.id) ?? [];
          let postedCount = 0;
          let pendingCount = 0;
          let postedCents = 0;
          let remainingCents = 0;
          for (const row of rows) {
            const cents = Math.round(Number(row.amount) * 100);
            if (row.status === "POSTED") {
              postedCount += 1;
              postedCents += cents;
            } else if (row.status === "PENDING" || row.status === "FAILED") {
              pendingCount += 1;
              remainingCents += cents;
            }
          }
          return {
            id: s.id,
            companyId: s.companyId,
            scheduleNumber: s.scheduleNumber,
            kind: s.kind,
            name: s.name,
            description: s.description,
            evidenceReference: s.evidenceReference,
            debitAccountId: s.debitAccountId,
            debitAccountCode: debitAcc?.code ?? s.debitAccountId,
            debitAccountName: debitAcc?.name ?? "",
            creditAccountId: s.creditAccountId,
            creditAccountCode: creditAcc?.code ?? s.creditAccountId,
            creditAccountName: creditAcc?.name ?? "",
            currency: s.currency,
            totalAmount: s.totalAmount,
            startMonth: s.startMonth,
            installmentCount: s.installmentCount,
            autoPost: s.autoPost,
            status: s.status,
            postedCount,
            pendingCount,
            postedAmount: formatCents(postedCents),
            remainingAmount: formatCents(remainingCents),
            installments: rows,
            createdAt: s.createdAt.toISOString(),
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
