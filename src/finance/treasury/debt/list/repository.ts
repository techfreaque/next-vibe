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

import { canWriteJournal } from "@/chart-of-accounts/journal/templates/access";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { treasuryDebtFacilities, treasuryDebtInstalments } from "../db";
import { facilityFigures } from "../figures";
import { scopedTranslation } from "../i18n";
import { formatCents, parseDecimalStringToCents } from "../schedule";
import type { DebtListRequest, DebtListResponse } from "./definition";

interface CurrencyAccumulator {
  currency: string;
  facilityCount: number;
  activeCount: number;
  totalPrincipalCents: number;
  remainingPrincipalCents: number;
  remainingInterestCents: number;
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
          canWrite: canWriteJournal(auth.data.role),
          total: 0,
          currencyTotals: [],
          facilities: [],
        });
      }

      const instalments = await db
        .select({
          facilityId: treasuryDebtInstalments.facilityId,
          dueDate: treasuryDebtInstalments.dueDate,
          principalPayment: treasuryDebtInstalments.principalPayment,
          interestPayment: treasuryDebtInstalments.interestPayment,
          totalPayment: treasuryDebtInstalments.totalPayment,
          status: treasuryDebtInstalments.status,
        })
        .from(treasuryDebtInstalments)
        .where(
          inArray(
            treasuryDebtInstalments.facilityId,
            facilities.map((item) => item.id),
          ),
        )
        .orderBy(asc(treasuryDebtInstalments.instalmentNumber));
      const byFacility = Map.groupBy(instalments, (row) => row.facilityId);
      const currencyBuckets = new Map<string, CurrencyAccumulator>();

      const facilityItems = facilities.map((facility) => {
        const { remainingPrincipalCents, remainingInterestCents, ...figures } =
          facilityFigures(facility.status, byFacility.get(facility.id) ?? []);
        const currency = facility.currency.toUpperCase();
        const bucket = currencyBuckets.get(currency) ?? {
          currency,
          facilityCount: 0,
          activeCount: 0,
          totalPrincipalCents: 0,
          remainingPrincipalCents: 0,
          remainingInterestCents: 0,
        };
        bucket.facilityCount += 1;
        if (facility.status === "ACTIVE") {
          bucket.activeCount += 1;
        }
        bucket.totalPrincipalCents += parseDecimalStringToCents(
          facility.principalAmount,
        );
        bucket.remainingPrincipalCents += remainingPrincipalCents;
        bucket.remainingInterestCents += remainingInterestCents;
        currencyBuckets.set(currency, bucket);

        return {
          id: facility.id,
          name: facility.name,
          facilityNumber: facility.facilityNumber,
          facilityType: facility.facilityType,
          lenderName: facility.lenderName,
          currency,
          principalAmount: facility.principalAmount,
          status: facility.status,
          ...figures,
        };
      });

      const currencyTotals = [...currencyBuckets.values()]
        .toSorted((a, b) => a.currency.localeCompare(b.currency))
        .map((bucket) => ({
          currency: bucket.currency,
          facilityCount: bucket.facilityCount,
          activeCount: bucket.activeCount,
          totalPrincipal: formatCents(bucket.totalPrincipalCents),
          remainingPrincipal: formatCents(bucket.remainingPrincipalCents),
          remainingInterest: formatCents(bucket.remainingInterestCents),
          totalScheduledOutflow: formatCents(
            bucket.remainingPrincipalCents + bucket.remainingInterestCents,
          ),
        }));

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteJournal(auth.data.role),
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
