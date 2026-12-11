import "server-only";

import { asc, eq } from "drizzle-orm";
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
import {
  ledgerDecimalUnits,
  ledgerUnitsDecimal,
} from "@/finance/monthly-profit/amount";

import { fixedAssetCountLines } from "../../db";
import { AssetCountResult, AssetCountStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { registerCompany } from "../../server";
import { findCount, loadCountHeaders } from "../server";
import type { AssetCountDetailResponse } from "./definition";

export class AssetCountDetailRepository {
  static async get(
    countId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AssetCountDetailResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const count = await findCount(db, countId, false);
      const notFound = fail({
        message: t("errors.notFound.description"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
      if (!count) {
        return notFound;
      }
      const company = await registerCompany(
        userId,
        count.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        // Do not reveal counts of companies the caller is not a member of.
        return notFound;
      }
      const [header] = await loadCountHeaders(db, count.companyId, [count.id]);
      if (!header) {
        return notFound;
      }
      const lines = await db
        .select()
        .from(fixedAssetCountLines)
        .where(eq(fixedAssetCountLines.countId, count.id))
        .orderBy(
          asc(fixedAssetCountLines.expectedLocation),
          asc(fixedAssetCountLines.inventoryNumber),
          asc(fixedAssetCountLines.createdAt),
        );
      const missing = new Map<string, bigint>();
      for (const line of lines) {
        if (
          line.result === AssetCountResult.MISSING &&
          line.bookCost !== null &&
          line.currency !== null
        ) {
          missing.set(
            line.currency,
            (missing.get(line.currency) ?? BigInt(0)) +
              ledgerDecimalUnits(line.bookCost),
          );
        }
      }
      const open = count.status === AssetCountStatus.OPEN;
      return success({
        count: {
          ...header,
          companyId: count.companyId,
          notes: count.notes,
          approvedAt: count.approvedAt?.toISOString() ?? null,
          approvalNote: count.approvalNote,
        },
        lines: lines.map((line) => ({
          id: line.id,
          assetId: line.assetId,
          inventoryNumber: line.inventoryNumber,
          description: line.description,
          expectedLocation: line.expectedLocation,
          expectedResponsible: line.expectedResponsible,
          bookCost: line.bookCost,
          currency: line.currency,
          result: line.result,
          observedLocation: line.observedLocation,
          note: line.note,
          countedAt: line.countedAt?.toISOString() ?? null,
        })),
        missingCost: [...missing.entries()]
          .toSorted(([a], [b]) => a.localeCompare(b))
          .map(([currency, units]) => ({
            currency,
            amount: ledgerUnitsDecimal(units),
          })),
        canManage: open && company.data.canManage,
        canRecord:
          open &&
          (company.data.canManage ||
            company.data.role === CompanyMemberRole.MEMBER),
      });
    } catch (error) {
      logger.error("Failed to load an asset count", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
