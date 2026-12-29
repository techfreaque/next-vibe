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

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import { canWriteJournal } from "@/chart-of-accounts/journal/templates/access";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { treasuryDebtFacilities, treasuryDebtInstalments } from "../db";
import { facilityFigures, shownInstalmentStatus } from "../figures";
import { scopedTranslation } from "../i18n";
import {
  buildLeaseAccountingSummary,
  parseDecimalStringToCents,
} from "../schedule";
import type { DebtFacilityResponse } from "./definition";

export class DebtFacilityRepository {
  static async get(
    facilityId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DebtFacilityResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const notFound = fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [found] = await db
        .select({ facility: treasuryDebtFacilities })
        .from(treasuryDebtFacilities)
        .innerJoin(
          companies,
          and(
            eq(companies.id, treasuryDebtFacilities.companyId),
            eq(companies.isActive, true),
          ),
        )
        .where(eq(treasuryDebtFacilities.id, facilityId));
      if (!found) {
        return notFound;
      }
      const { facility } = found;
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        facility.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        // Outsiders learn nothing, not even that the record exists.
        return notFound;
      }

      const accountIds = [
        facility.liabilityAccountId,
        facility.interestExpenseAccountId,
        facility.cashAccountId,
      ].filter((id): id is string => id !== null);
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
          : [],
        db
          .select({
            id: treasuryDebtInstalments.id,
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
          })
          .from(treasuryDebtInstalments)
          .leftJoin(
            journalEntries,
            eq(journalEntries.id, treasuryDebtInstalments.journalEntryId),
          )
          .where(eq(treasuryDebtInstalments.facilityId, facilityId))
          .orderBy(asc(treasuryDebtInstalments.instalmentNumber)),
      ]);
      const accountLabel = (id: string | null): string | null => {
        const account = accounts.find((row) => row.id === id);
        return account ? `${account.code} ${account.name}` : null;
      };
      const sum = (field: "interestPayment" | "totalPayment"): number =>
        instalments.reduce(
          (cents, row) => cents + parseDecimalStringToCents(row[field]),
          0,
        );
      const lease = buildLeaseAccountingSummary({
        facilityType: facility.facilityType,
        principalCents: parseDecimalStringToCents(facility.principalAmount),
        residualCents: parseDecimalStringToCents(facility.residualValue),
        termMonths: facility.termMonths,
        annualInterestRatePercent: Number(facility.annualInterestRatePercent),
        totalInterestCents: sum("interestPayment"),
        totalPaymentsCents: sum("totalPayment"),
      });
      const figures = facilityFigures(facility.status, instalments);

      return success({
        id: facility.id,
        companyId: facility.companyId,
        canWrite: canWriteJournal(auth.data.role),
        facilityNumber: facility.facilityNumber,
        name: facility.name,
        facilityType: facility.facilityType,
        status: facility.status,
        lenderName: facility.lenderName,
        amortizationMethod: facility.amortizationMethod,
        dayCountBasis: facility.dayCountBasis,
        currency: facility.currency.toUpperCase(),
        principalAmount: facility.principalAmount,
        annualInterestRatePercent: facility.annualInterestRatePercent,
        startDate: facility.startDate,
        termMonths: facility.termMonths,
        residualValue: facility.residualValue,
        liabilityAccountId: facility.liabilityAccountId,
        liabilityAccount: accountLabel(facility.liabilityAccountId),
        interestExpenseAccountId: facility.interestExpenseAccountId,
        interestExpenseAccount: accountLabel(facility.interestExpenseAccountId),
        cashAccountId: facility.cashAccountId,
        cashAccount: accountLabel(facility.cashAccountId),
        postedCount: figures.postedCount,
        remainingPrincipal: figures.remainingPrincipal,
        remainingInterest: figures.remainingInterest,
        remainingPayments: figures.remainingPayments,
        leaseSummary: lease
          ? {
              presentValue: lease.presentValue,
              initialRouAsset: lease.initialRouAsset,
              monthlyRouAmortization: lease.monthlyRouAmortization,
              finalMonthRouAmortization: lease.finalMonthRouAmortization,
              totalLeasePayments: lease.totalLeasePayments,
              totalInterestUnwinding: lease.totalInterestUnwinding,
              impliedMonthlyPayment: lease.impliedMonthlyPayment,
            }
          : null,
        instalments: instalments.map((row) => ({
          ...row,
          status: shownInstalmentStatus(row.status, facility.status),
        })),
      });
    } catch (error) {
      logger.error("Error reading a loan", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
