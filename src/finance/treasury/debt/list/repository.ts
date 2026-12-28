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

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { treasuryDebtFacilities, treasuryDebtInstalments } from "../db";
import { scopedTranslation } from "../i18n";
import {
  buildLeaseAccountingSummary,
  formatCents,
  parseDecimalStringToCents,
} from "../schedule";
import type { DebtListRequest, DebtListResponse } from "./definition";

function canWriteDebt(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

interface CurrencyAccumulator {
  currency: string;
  facilityCount: number;
  activeCount: number;
  totalPrincipalCents: number;
  remainingPrincipalCents: number;
  remainingInterestCents: number;
  totalScheduledOutflowCents: number;
}

export class DebtListRepository {
  static async list(
    data: DebtListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DebtListResponse>> {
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

      const facilities = await db
        .select()
        .from(treasuryDebtFacilities)
        .where(
          and(
            eq(treasuryDebtFacilities.companyId, data.companyId),
            data.facilityId
              ? eq(treasuryDebtFacilities.id, data.facilityId)
              : undefined,
            data.facilityType
              ? eq(treasuryDebtFacilities.facilityType, data.facilityType)
              : undefined,
            data.status
              ? eq(treasuryDebtFacilities.status, data.status)
              : undefined,
          ),
        )
        .orderBy(
          desc(treasuryDebtFacilities.createdAt),
          desc(treasuryDebtFacilities.id),
        );

      if (facilities.length === 0) {
        return success({
          scopeCompanyId: data.companyId,
          canWrite: canWriteDebt(auth.data.role),
          total: 0,
          currencyTotals: [],
          facilities: [],
        });
      }

      const facilityIds = facilities.map((item) => item.id);
      const accountIds = [
        ...new Set(
          facilities.flatMap((item) =>
            [
              item.liabilityAccountId,
              item.interestExpenseAccountId,
              item.cashAccountId,
            ].filter((id): id is string => id !== null),
          ),
        ),
      ];

      const [accounts, instalments] = await Promise.all([
        accountIds.length > 0
          ? db
              .select({
                id: accountNodes.id,
                code: accountNodes.code,
                name: accountNodes.name,
              })
              .from(accountNodes)
              .where(inArray(accountNodes.id, accountIds))
          : Promise.resolve([]),
        db
          .select({
            id: treasuryDebtInstalments.id,
            facilityId: treasuryDebtInstalments.facilityId,
            instalmentNumber: treasuryDebtInstalments.instalmentNumber,
            dueDate: treasuryDebtInstalments.dueDate,
            openingBalance: treasuryDebtInstalments.openingBalance,
            principalPayment: treasuryDebtInstalments.principalPayment,
            interestPayment: treasuryDebtInstalments.interestPayment,
            totalPayment: treasuryDebtInstalments.totalPayment,
            closingBalance: treasuryDebtInstalments.closingBalance,
            status: treasuryDebtInstalments.status,
            journalEntryId: treasuryDebtInstalments.journalEntryId,
            journalEntryNumber: journalEntries.entryNumber,
            postedAt: treasuryDebtInstalments.postedAt,
          })
          .from(treasuryDebtInstalments)
          .leftJoin(
            journalEntries,
            eq(journalEntries.id, treasuryDebtInstalments.journalEntryId),
          )
          .where(inArray(treasuryDebtInstalments.facilityId, facilityIds))
          .orderBy(asc(treasuryDebtInstalments.instalmentNumber)),
      ]);

      const accountMap = new Map(accounts.map((acc) => [acc.id, acc]));
      const instalmentsByFacility = new Map<
        string,
        DebtListResponse["facilities"][number]["instalments"]
      >();

      for (const row of instalments) {
        const bucket = instalmentsByFacility.get(row.facilityId) ?? [];
        bucket.push({
          id: row.id,
          instalmentNumber: row.instalmentNumber,
          dueDate: row.dueDate,
          openingBalance: row.openingBalance,
          principalPayment: row.principalPayment,
          interestPayment: row.interestPayment,
          totalPayment: row.totalPayment,
          closingBalance: row.closingBalance,
          status: row.status,
          journalEntryId: row.journalEntryId,
          journalEntryNumber: row.journalEntryNumber ?? null,
          postedAt: row.postedAt ? row.postedAt.toISOString() : null,
        });
        instalmentsByFacility.set(row.facilityId, bucket);
      }

      const currencyBuckets = new Map<string, CurrencyAccumulator>();

      const facilityItems: DebtListResponse["facilities"] = facilities.map(
        (facility) => {
          const active = facility.status === "ACTIVE";
          const rows = (instalmentsByFacility.get(facility.id) ?? []).map(
            (row): typeof row =>
              row.status === "SCHEDULED" && !active
                ? {
                    ...row,
                    status:
                      facility.status === "CANCELLED" ? "CANCELLED" : "SKIPPED",
                  }
                : row,
          );
          const principalCents = parseDecimalStringToCents(
            facility.principalAmount,
          );
          const residualCents = parseDecimalStringToCents(
            facility.residualValue,
          );

          let postedCount = 0;
          let scheduledCount = 0;
          let remainingPrincipalCents = 0;
          let remainingInterestCents = 0;
          let totalInterestCents = 0;
          let totalPaymentsCents = 0;
          let nextDueInstalment: DebtListResponse["facilities"][number]["nextDueInstalment"] =
            null;
          let lastPostedClosingCents: number | null = null;

          for (const row of rows) {
            const pCents = parseDecimalStringToCents(row.principalPayment);
            const iCents = parseDecimalStringToCents(row.interestPayment);
            const tCents = parseDecimalStringToCents(row.totalPayment);
            totalInterestCents += iCents;
            totalPaymentsCents += tCents;

            if (row.status === "POSTED") {
              postedCount += 1;
              lastPostedClosingCents = parseDecimalStringToCents(
                row.closingBalance,
              );
            } else if (row.status === "SCHEDULED") {
              scheduledCount += 1;
              remainingPrincipalCents += pCents;
              remainingInterestCents += iCents;
              if (!nextDueInstalment) {
                nextDueInstalment = {
                  id: row.id,
                  instalmentNumber: row.instalmentNumber,
                  dueDate: row.dueDate,
                  principalPayment: row.principalPayment,
                  interestPayment: row.interestPayment,
                  totalPayment: row.totalPayment,
                };
              }
            }
          }

          const remainingBalanceCents = !active
            ? 0
            : lastPostedClosingCents !== null
              ? lastPostedClosingCents
              : principalCents;

          const currency = facility.currency.toUpperCase();
          const bucket = currencyBuckets.get(currency) ?? {
            currency,
            facilityCount: 0,
            activeCount: 0,
            totalPrincipalCents: 0,
            remainingPrincipalCents: 0,
            remainingInterestCents: 0,
            totalScheduledOutflowCents: 0,
          };
          bucket.facilityCount += 1;
          if (facility.status === "ACTIVE") {
            bucket.activeCount += 1;
          }
          bucket.totalPrincipalCents += principalCents;
          bucket.remainingPrincipalCents += remainingPrincipalCents;
          bucket.remainingInterestCents += remainingInterestCents;
          bucket.totalScheduledOutflowCents +=
            remainingPrincipalCents + remainingInterestCents;
          currencyBuckets.set(currency, bucket);

          const rawLease = buildLeaseAccountingSummary({
            facilityType: facility.facilityType,
            principalCents,
            residualCents,
            termMonths: facility.termMonths,
            annualInterestRatePercent: Number(
              facility.annualInterestRatePercent,
            ),
            totalInterestCents,
            totalPaymentsCents,
          });

          const liabilityAcc = facility.liabilityAccountId
            ? accountMap.get(facility.liabilityAccountId)
            : undefined;
          const interestAcc = facility.interestExpenseAccountId
            ? accountMap.get(facility.interestExpenseAccountId)
            : undefined;
          const cashAcc = facility.cashAccountId
            ? accountMap.get(facility.cashAccountId)
            : undefined;

          return {
            id: facility.id,
            companyId: facility.companyId,
            facilityNumber: facility.facilityNumber,
            facilityType: facility.facilityType,
            amortizationMethod: facility.amortizationMethod,
            dayCountBasis: facility.dayCountBasis,
            name: facility.name,
            lenderName: facility.lenderName,
            currency,
            principalAmount: facility.principalAmount,
            annualInterestRatePercent: facility.annualInterestRatePercent,
            startDate: facility.startDate,
            termMonths: facility.termMonths,
            residualValue: facility.residualValue,
            liabilityAccountId: facility.liabilityAccountId,
            liabilityAccountCode: liabilityAcc?.code ?? null,
            liabilityAccountName: liabilityAcc?.name ?? null,
            interestExpenseAccountId: facility.interestExpenseAccountId,
            interestExpenseAccountCode: interestAcc?.code ?? null,
            interestExpenseAccountName: interestAcc?.name ?? null,
            cashAccountId: facility.cashAccountId,
            cashAccountCode: cashAcc?.code ?? null,
            cashAccountName: cashAcc?.name ?? null,
            status: facility.status,
            postedCount,
            scheduledCount,
            remainingPrincipal: formatCents(remainingPrincipalCents),
            remainingInterest: formatCents(remainingInterestCents),
            remainingBalance: formatCents(remainingBalanceCents),
            nextDueInstalment,
            leaseSummary: rawLease
              ? {
                  isDraftPolicyReview: rawLease.isDraftPolicyReview,
                  presentValue: rawLease.presentValue,
                  initialRouAsset: rawLease.initialRouAsset,
                  monthlyRouAmortization: rawLease.monthlyRouAmortization,
                  finalMonthRouAmortization: rawLease.finalMonthRouAmortization,
                  totalLeasePayments: rawLease.totalLeasePayments,
                  totalInterestUnwinding: rawLease.totalInterestUnwinding,
                  impliedMonthlyPayment: rawLease.impliedMonthlyPayment,
                }
              : null,
            instalments: rows,
            createdAt: facility.createdAt.toISOString(),
          };
        },
      );

      const currencyTotals = [...currencyBuckets.values()]
        .toSorted((a, b) => a.currency.localeCompare(b.currency))
        .map((bucket) => ({
          currency: bucket.currency,
          facilityCount: bucket.facilityCount,
          activeCount: bucket.activeCount,
          totalPrincipal: formatCents(bucket.totalPrincipalCents),
          remainingPrincipal: formatCents(bucket.remainingPrincipalCents),
          remainingInterest: formatCents(bucket.remainingInterestCents),
          totalScheduledOutflow: formatCents(bucket.totalScheduledOutflowCents),
        }));

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteDebt(auth.data.role),
        total: facilityItems.length,
        currencyTotals,
        facilities: facilityItems,
      });
    } catch (error) {
      logger.error("Error listing treasury debt facilities", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
