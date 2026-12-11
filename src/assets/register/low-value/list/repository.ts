import "server-only";

import { and, eq, inArray, lte, ne, or, sql } from "drizzle-orm";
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

import { journalEntries } from "@/chart-of-accounts/db";
import { CompanyMemberRole } from "@/companies/enum";

import { fixedAssets } from "../../../db";
import { AssetStatus } from "../../../enum";
import { fixedAssetLifecycleEvents } from "../../../lifecycle/db";
import { fixedAssetPolicies } from "../../db";
import { LowValueState } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { getLowValueProfile } from "../../profile";
import { registerCompany } from "../../server";
import type { LowValueListRequest, LowValueListResponse } from "./definition";

export interface EffectiveLowValuePolicy {
  threshold: string | null;
  currency: string | null;
  source: "company" | "profile" | "none";
  legalBasis: string | null;
}

/** Company policy first, then the country default, else none. */
export async function effectiveLowValuePolicy(
  client: Pick<typeof db, "select">,
  companyId: string,
  country: string | null,
): Promise<EffectiveLowValuePolicy> {
  const [policy] = await client
    .select({
      threshold: fixedAssetPolicies.lowValueThreshold,
      currency: fixedAssetPolicies.currency,
    })
    .from(fixedAssetPolicies)
    .where(eq(fixedAssetPolicies.companyId, companyId))
    .limit(1);
  const profile = getLowValueProfile(country);
  if (policy) {
    return {
      threshold: policy.threshold,
      currency: policy.currency,
      source: "company",
      legalBasis: profile?.legalBasis ?? null,
    };
  }
  if (profile) {
    return {
      threshold: profile.threshold,
      currency: profile.currency,
      source: "profile",
      legalBasis: profile.legalBasis,
    };
  }
  return { threshold: null, currency: null, source: "none", legalBasis: null };
}

export class LowValueListRepository {
  static async list(
    data: LowValueListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LowValueListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await registerCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const policy = await effectiveLowValuePolicy(
        db,
        data.companyId,
        company.data.country,
      );

      const expensedRows = await db
        .select({
          assetId: fixedAssetLifecycleEvents.assetId,
          eventDate: fixedAssetLifecycleEvents.eventDate,
          entryNumber: journalEntries.entryNumber,
        })
        .from(fixedAssetLifecycleEvents)
        .innerJoin(
          journalEntries,
          eq(journalEntries.id, fixedAssetLifecycleEvents.journalEntryId),
        )
        .where(
          and(
            eq(fixedAssetLifecycleEvents.companyId, data.companyId),
            eq(fixedAssetLifecycleEvents.eventType, "LOW_VALUE_EXPENSE"),
          ),
        );
      const expensed = new Map(
        expensedRows.map((row) => [row.assetId, row] as const),
      );
      const capitalizedRows = await db
        .selectDistinct({ assetId: fixedAssetLifecycleEvents.assetId })
        .from(fixedAssetLifecycleEvents)
        .where(
          and(
            eq(fixedAssetLifecycleEvents.companyId, data.companyId),
            ne(fixedAssetLifecycleEvents.eventType, "LOW_VALUE_EXPENSE"),
          ),
        );
      const capitalized = new Set(capitalizedRows.map((row) => row.assetId));

      const belowLimit =
        policy.threshold !== null && policy.currency !== null
          ? and(
              eq(fixedAssets.currency, policy.currency),
              lte(fixedAssets.acquisitionCost, policy.threshold),
            )
          : undefined;
      const expensedIds = [...expensed.keys()];
      const inScope = or(
        belowLimit,
        expensedIds.length > 0
          ? inArray(fixedAssets.id, expensedIds)
          : undefined,
      );
      const assets =
        belowLimit || expensedIds.length > 0
          ? await db
              .select({
                id: fixedAssets.id,
                inventoryNumber: fixedAssets.inventoryNumber,
                name: fixedAssets.name,
                acquisitionCost: fixedAssets.acquisitionCost,
                currency: fixedAssets.currency,
                acquiredOn: fixedAssets.acquiredOn,
                location: fixedAssets.location,
                responsiblePerson: fixedAssets.responsiblePerson,
                status: fixedAssets.status,
              })
              .from(fixedAssets)
              .where(
                and(
                  eq(fixedAssets.companyId, data.companyId),
                  ne(fixedAssets.status, AssetStatus.RETIRED),
                  inScope,
                ),
              )
              .orderBy(fixedAssets.acquiredOn, fixedAssets.inventoryNumber)
          : [];

      const [other] =
        policy.currency !== null
          ? await db
              .select({ count: sql<number>`count(*)::int` })
              .from(fixedAssets)
              .where(
                and(
                  eq(fixedAssets.companyId, data.companyId),
                  ne(fixedAssets.status, AssetStatus.RETIRED),
                  ne(fixedAssets.currency, policy.currency),
                ),
              )
          : [{ count: 0 }];

      return success({
        threshold: policy.threshold,
        thresholdCurrency: policy.currency,
        thresholdSource: policy.source,
        legalBasis: policy.legalBasis,
        otherCurrencyCount: other?.count ?? 0,
        canManage: company.data.canManage,
        items: assets.map((asset) => {
          const event = expensed.get(asset.id);
          const state = event
            ? LowValueState.EXPENSED
            : asset.status !== AssetStatus.ACQUIRED || capitalized.has(asset.id)
              ? LowValueState.CAPITALIZED
              : LowValueState.CANDIDATE;
          return {
            assetId: asset.id,
            inventoryNumber: asset.inventoryNumber,
            name: asset.name,
            acquisitionCost: asset.acquisitionCost,
            currency: asset.currency,
            acquiredOn: asset.acquiredOn,
            location: asset.location,
            responsiblePerson: asset.responsiblePerson,
            state,
            expensedOn: event?.eventDate ?? null,
            journalEntryNumber: event?.entryNumber ?? null,
          };
        }),
      });
    } catch (error) {
      logger.error("Failed to list low-value assets", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
