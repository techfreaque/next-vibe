import "server-only";

import { and, desc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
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

import { warehouses } from "../../db";
import { inventoryStocktakeLines, inventoryStocktakeSessions } from "../db";
import { scopedTranslation } from "../i18n";
import type {
  InventoryStocktakeListRequest,
  InventoryStocktakeListResponse,
} from "./definition";

function canWriteStocktakeRole(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

export class InventoryStocktakeListRepository {
  static async listSessions(
    data: InventoryStocktakeListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryStocktakeListResponse>> {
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

      const rows = await db
        .select({
          id: inventoryStocktakeSessions.id,
          companyId: inventoryStocktakeSessions.companyId,
          warehouseId: inventoryStocktakeSessions.warehouseId,
          warehouseName: warehouses.name,
          warehouseCode: warehouses.code,
          sessionNumber: inventoryStocktakeSessions.sessionNumber,
          asOfDate: inventoryStocktakeSessions.asOfDate,
          currency: inventoryStocktakeSessions.currency,
          status: inventoryStocktakeSessions.status,
          inventoryAssetAccountId:
            inventoryStocktakeSessions.inventoryAssetAccountId,
          varianceAccountId: inventoryStocktakeSessions.varianceAccountId,
          varianceJournalEntryId:
            inventoryStocktakeSessions.varianceJournalEntryId,
          varianceJournalEntryNumber: journalEntries.entryNumber,
          notes: inventoryStocktakeSessions.notes,
          postedAt: inventoryStocktakeSessions.postedAt,
          createdAt: inventoryStocktakeSessions.createdAt,
        })
        .from(inventoryStocktakeSessions)
        .innerJoin(
          warehouses,
          eq(warehouses.id, inventoryStocktakeSessions.warehouseId),
        )
        .leftJoin(
          journalEntries,
          eq(
            journalEntries.id,
            inventoryStocktakeSessions.varianceJournalEntryId,
          ),
        )
        .where(
          and(
            eq(inventoryStocktakeSessions.companyId, data.companyId),
            data.warehouseId
              ? eq(inventoryStocktakeSessions.warehouseId, data.warehouseId)
              : undefined,
            data.status
              ? eq(inventoryStocktakeSessions.status, data.status)
              : undefined,
          ),
        )
        .orderBy(
          desc(inventoryStocktakeSessions.asOfDate),
          desc(inventoryStocktakeSessions.createdAt),
          desc(inventoryStocktakeSessions.id),
        );

      const sessionIds = rows.map((row) => row.id);
      const statsBySession = new Map<
        string,
        {
          lineCount: number;
          varianceLineCount: number;
          netVarianceValueCents: number;
        }
      >();

      if (sessionIds.length > 0) {
        const lineRows = await db
          .select({
            sessionId: inventoryStocktakeLines.sessionId,
            varianceQty: inventoryStocktakeLines.varianceQty,
            varianceValueCents: inventoryStocktakeLines.varianceValueCents,
          })
          .from(inventoryStocktakeLines)
          .where(inArray(inventoryStocktakeLines.sessionId, sessionIds));

        for (const line of lineRows) {
          const stat = statsBySession.get(line.sessionId) ?? {
            lineCount: 0,
            varianceLineCount: 0,
            netVarianceValueCents: 0,
          };
          stat.lineCount += 1;
          if (line.varianceQty !== 0) {
            stat.varianceLineCount += 1;
          }
          stat.netVarianceValueCents += line.varianceValueCents;
          statsBySession.set(line.sessionId, stat);
        }
      }

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteStocktakeRole(auth.data.role),
        total: rows.length,
        sessions: rows.map((row) => {
          const stats = statsBySession.get(row.id) ?? {
            lineCount: 0,
            varianceLineCount: 0,
            netVarianceValueCents: 0,
          };
          return {
            id: row.id,
            companyId: row.companyId,
            warehouseId: row.warehouseId,
            warehouseName: row.warehouseName,
            warehouseCode: row.warehouseCode,
            sessionNumber: row.sessionNumber,
            asOfDate: row.asOfDate,
            currency: row.currency,
            status: row.status,
            inventoryAssetAccountId: row.inventoryAssetAccountId,
            varianceAccountId: row.varianceAccountId,
            varianceJournalEntryId: row.varianceJournalEntryId,
            varianceJournalEntryNumber: row.varianceJournalEntryNumber ?? null,
            lineCount: stats.lineCount,
            varianceLineCount: stats.varianceLineCount,
            netVarianceValueCents: stats.netVarianceValueCents,
            notes: row.notes,
            postedAt: row.postedAt ? row.postedAt.toISOString() : null,
            createdAt: row.createdAt.toISOString(),
          };
        }),
      });
    } catch (error) {
      logger.error("Error listing stocktaking sessions", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
