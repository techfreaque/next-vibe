import "server-only";

import { and, desc, eq } from "drizzle-orm";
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
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { fixedAssets } from "../../db";
import { fixedAssetLifecycleEvents } from "../db";
import { scopedTranslation } from "../i18n";
import type {
  AssetLifecycleListRequest,
  AssetLifecycleListResponse,
} from "./definition";

function canWriteAssetLifecycle(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

export class AssetLifecycleListRepository {
  static async list(
    data: AssetLifecycleListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AssetLifecycleListResponse>> {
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
        .select({ id: companies.id, currency: companies.currency })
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

      const rows = await db
        .select({
          id: fixedAssetLifecycleEvents.id,
          assetId: fixedAssetLifecycleEvents.assetId,
          inventoryNumber: fixedAssets.inventoryNumber,
          assetName: fixedAssets.name,
          eventType: fixedAssetLifecycleEvents.eventType,
          eventDate: fixedAssetLifecycleEvents.eventDate,
          currency: fixedAssetLifecycleEvents.currency,
          amountCents: fixedAssetLifecycleEvents.amountCents,
          netBookValueCents: fixedAssetLifecycleEvents.netBookValueCents,
          gainOrLossCents: fixedAssetLifecycleEvents.gainOrLossCents,
          journalEntryId: fixedAssetLifecycleEvents.journalEntryId,
          journalEntryNumber: journalEntries.entryNumber,
          notes: fixedAssetLifecycleEvents.notes,
        })
        .from(fixedAssetLifecycleEvents)
        .innerJoin(
          fixedAssets,
          eq(fixedAssets.id, fixedAssetLifecycleEvents.assetId),
        )
        .innerJoin(
          journalEntries,
          eq(journalEntries.id, fixedAssetLifecycleEvents.journalEntryId),
        )
        .where(
          and(
            eq(fixedAssetLifecycleEvents.companyId, data.companyId),
            data.assetId
              ? eq(fixedAssetLifecycleEvents.assetId, data.assetId)
              : undefined,
            data.eventType
              ? eq(fixedAssetLifecycleEvents.eventType, data.eventType)
              : undefined,
          ),
        )
        .orderBy(
          desc(fixedAssetLifecycleEvents.eventDate),
          desc(fixedAssetLifecycleEvents.createdAt),
          desc(fixedAssetLifecycleEvents.id),
        );

      return success({
        scopeCompanyId: data.companyId,
        currency: (company.currency ?? "EUR").toUpperCase(),
        canWrite: canWriteAssetLifecycle(auth.data.role),
        total: rows.length,
        events: rows.map((row) => ({
          id: row.id,
          assetId: row.assetId,
          journalEntryId: row.journalEntryId,
          assetName: row.assetName,
          inventoryNumber: row.inventoryNumber,
          eventType: row.eventType,
          eventDate: row.eventDate,
          currency: row.currency,
          amount: row.amountCents / 100,
          netBookValue: row.netBookValueCents / 100,
          gainOrLoss: row.gainOrLossCents / 100,
          journalEntryNumber: row.journalEntryNumber,
          notes: row.notes,
        })),
      });
    } catch (error) {
      logger.error(
        "Failed to list fixed asset lifecycle events",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
