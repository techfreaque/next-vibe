import "server-only";

import { and, asc, eq, gte, isNull, lte } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { journalEntries } from "@/chart-of-accounts/db";
import { JournalEntryStatus } from "@/chart-of-accounts/enum";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { profileCountry } from "@/tax/compliance/profiles";

import { fixedAssets } from "../../db";
import { fixedAssetLifecycleEvents } from "../../lifecycle/db";
import { assetDepreciationPostings } from "../../post-depreciation/db";
import {
  computePlannedAnnualBookDepreciationCents,
  computeTaxDepreciationSchedule,
  decimalStringToCents,
  reconcileAssetBookVsTax,
  summarizeCompanyReconciliation,
  type TechnicalImprovementEvent,
} from "../calculator";
import { fixedAssetTaxProfiles } from "../db";
import { TAX_DEPRECIATION_DISCLAIMER } from "../enum";
import { scopedTranslation } from "../i18n";
import type {
  AssetTaxPlanListRequest,
  AssetTaxPlanListResponse,
} from "./definition";
import { taxPlanFigures } from "./figures";
import { taxPlanDashboard } from "./layout";

function canWriteTaxPlan(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

export class AssetTaxPlanListRepository {
  /** The plan under its numbers, or as their source the numbers of one read. */
  static async open(
    data: AssetTaxPlanListRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AssetTaxPlanListResponse>> {
    const plan = await this.list(
      {
        ...data,
        fiscalYear: data.fiscalYear ?? data.range?.from.getUTCFullYear(),
      },
      user.id,
      logger,
      locale,
    );
    if (!plan.success) {
      return plan;
    }
    if (data.figures?.length) {
      return success({ ...plan.data, ...taxPlanFigures(plan.data, locale) });
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: taxPlanDashboard,
      title: scopedTranslation.scopedT(locale).t("list.title"),
      actor: { user, locale },
      companyId: data.companyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        data.companyId,
        logger,
        locale,
      ),
      period: data.period,
      editing: data.editing,
      sourceParams: {
        fiscalYear: plan.data.resolvedFiscalYear,
        ...(data.assetId ? { assetId: data.assetId } : {}),
      },
      logger,
    });
    return dashboard.success
      ? success({ ...plan.data, ...dashboard.data })
      : dashboard;
  }

  static async list(
    data: AssetTaxPlanListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AssetTaxPlanListResponse>> {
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
        .select({
          id: companies.id,
          country: companies.country,
          currency: companies.currency,
        })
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

      const fiscalYear = data.fiscalYear ?? new Date().getUTCFullYear();
      const companyCountryProfile = profileCountry(company.country);
      const currency = (company.currency ?? "EUR").toUpperCase();

      const [assets, profiles, improvementRows, postedBookRows] =
        await Promise.all([
          db
            .select()
            .from(fixedAssets)
            .where(
              and(
                eq(fixedAssets.companyId, data.companyId),
                data.assetId ? eq(fixedAssets.id, data.assetId) : undefined,
              ),
            )
            .orderBy(asc(fixedAssets.inventoryNumber), asc(fixedAssets.id)),
          db
            .select()
            .from(fixedAssetTaxProfiles)
            .where(
              and(
                eq(fixedAssetTaxProfiles.companyId, data.companyId),
                data.assetId
                  ? eq(fixedAssetTaxProfiles.assetId, data.assetId)
                  : undefined,
              ),
            ),
          db
            .select({
              assetId: fixedAssetLifecycleEvents.assetId,
              eventDate: fixedAssetLifecycleEvents.eventDate,
              amountCents: fixedAssetLifecycleEvents.amountCents,
            })
            .from(fixedAssetLifecycleEvents)
            .where(
              and(
                eq(fixedAssetLifecycleEvents.companyId, data.companyId),
                eq(
                  fixedAssetLifecycleEvents.eventType,
                  "TECHNICAL_IMPROVEMENT",
                ),
                data.assetId
                  ? eq(fixedAssetLifecycleEvents.assetId, data.assetId)
                  : undefined,
              ),
            ),
          db
            .select({
              assetId: assetDepreciationPostings.assetId,
              amount: assetDepreciationPostings.amount,
            })
            .from(assetDepreciationPostings)
            .innerJoin(
              journalEntries,
              eq(journalEntries.id, assetDepreciationPostings.journalEntryId),
            )
            .where(
              and(
                eq(assetDepreciationPostings.companyId, data.companyId),
                gte(assetDepreciationPostings.bookMonth, `${fiscalYear}-01-01`),
                lte(assetDepreciationPostings.bookMonth, `${fiscalYear}-12-31`),
                eq(journalEntries.status, JournalEntryStatus.POSTED),
                isNull(journalEntries.reversedById),
                data.assetId
                  ? eq(assetDepreciationPostings.assetId, data.assetId)
                  : undefined,
              ),
            ),
        ]);

      const profileByAssetId = new Map(
        profiles.map((profile) => [profile.assetId, profile]),
      );

      const improvementsByAssetId = new Map<
        string,
        TechnicalImprovementEvent[]
      >();
      for (const row of improvementRows) {
        const year = Number(row.eventDate.slice(0, 4));
        if (!Number.isSafeInteger(year)) {
          continue;
        }
        const list = improvementsByAssetId.get(row.assetId) ?? [];
        list.push({ year, amountCents: row.amountCents });
        improvementsByAssetId.set(row.assetId, list);
      }

      const postedBookByAssetId = new Map<string, number>();
      for (const row of postedBookRows) {
        const cents = decimalStringToCents(row.amount);
        postedBookByAssetId.set(
          row.assetId,
          (postedBookByAssetId.get(row.assetId) ?? 0) + cents,
        );
      }

      const assetItems: AssetTaxPlanListResponse["assets"] = assets.map(
        (asset) => {
          const profile = profileByAssetId.get(asset.id) ?? null;
          const improvements = improvementsByAssetId.get(asset.id) ?? [];
          const postedBookDepreciationCents =
            postedBookByAssetId.get(asset.id) ?? 0;

          const plannedBook = computePlannedAnnualBookDepreciationCents({
            acquisitionCost: asset.acquisitionCost,
            residualValue: asset.residualValue,
            depreciationStartOn: asset.depreciationStartOn,
            usefulLifeMonths: asset.usefulLifeMonths,
            fiscalStartMonth: asset.fiscalStartMonth,
            retiredOn: asset.retiredOn,
            fiscalYear,
          });

          const scheduleResult = profile
            ? computeTaxDepreciationSchedule({
                countryProfile: profile.countryProfile,
                taxGroup: profile.taxGroup,
                usefulLifeYears: profile.usefulLifeYears,
                taxMethod: profile.taxMethod,
                taxCostBasisCents: profile.taxCostBasisCents,
                taxStartYear: profile.taxStartYear,
                taxStartMonth: profile.taxStartMonth,
                interruptedYears: profile.interruptedYears,
                improvements,
              })
            : null;

          const reconciliation = reconcileAssetBookVsTax({
            fiscalYear,
            postedBookDepreciationCents,
            hasBookPlan: plannedBook.hasPlan,
            plannedBookDepreciationCents: plannedBook.amountCents,
            scheduleRows: scheduleResult?.rows ?? [],
          });

          const improvementsTotalCents = improvements.reduce(
            (sum, item) => sum + item.amountCents,
            0,
          );

          return {
            assetId: asset.id,
            inventoryNumber: asset.inventoryNumber,
            assetName: asset.name,
            currency: asset.currency,
            acquiredOn: asset.acquiredOn,
            acquisitionCostCents: decimalStringToCents(asset.acquisitionCost),
            assetStatus: asset.status,
            profile: profile
              ? {
                  id: profile.id,
                  countryProfile: profile.countryProfile,
                  taxGroup: profile.taxGroup,
                  usefulLifeYears: profile.usefulLifeYears,
                  taxMethod: profile.taxMethod,
                  taxCostBasisCents: profile.taxCostBasisCents,
                  taxStartYear: profile.taxStartYear,
                  taxStartMonth: profile.taxStartMonth,
                  interruptedYears: [...profile.interruptedYears],
                  notes: profile.notes,
                  updatedAt: profile.updatedAt.toISOString(),
                }
              : null,
            improvementsTotalCents,
            totalDepreciableBasisCents:
              scheduleResult?.totalDepreciableBasisCents ?? 0,
            totalTaxDepreciationCents:
              scheduleResult?.totalTaxDepreciationCents ?? 0,
            schedule: scheduleResult?.rows ?? [],
            reconciliation,
          };
        },
      );

      const reconciliationSummary = summarizeCompanyReconciliation(
        fiscalYear,
        assetItems.map((item) => ({
          hasProfile: item.profile !== null,
          currency: item.currency,
          reconciliation: item.reconciliation,
        })),
      );

      return success({
        scopeCompanyId: data.companyId,
        companyCountryProfile,
        currency,
        resolvedFiscalYear: fiscalYear,
        canWrite: canWriteTaxPlan(auth.data.role),
        verificationStatus: "DRAFT_NEEDS_ACCOUNTANT_REVIEW",
        disclaimer: TAX_DEPRECIATION_DISCLAIMER,
        reconciliationSummary,
        assets: assetItems,
      });
    } catch (error) {
      logger.error(
        "Failed to compute fixed asset tax depreciation plans",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
