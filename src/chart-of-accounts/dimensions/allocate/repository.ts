import "server-only";

import { and, asc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { journalEntries, journalEntryLines } from "../../db";
import { JournalEntryStatus, ledgerEntryStatuses } from "../../enum";
import {
  accountingDay,
  nextAccountingDay,
} from "../../shared/journal-validation";
import { lockLedgerCompany } from "../../shared/ledger-write";
import {
  accountingDimensionRules,
  accountingDimensions,
  journalLineDimensions,
} from "../db";
import { type DimensionsTranslationKey, scopedTranslation } from "../i18n";
import {
  type AllocationValidationErrorCode,
  matchesDimensionRule,
  resolveLineAllocations,
} from "../model";
import type {
  DimensionsAllocateRequest,
  DimensionsAllocateResponse,
} from "./definition";

const VALIDATION_KEY_BY_CODE: Record<
  AllocationValidationErrorCode,
  DimensionsTranslationKey
> = {
  empty: "validation.allocationsEmpty",
  duplicateDimension: "validation.duplicateDimension",
  invalidLineAmount: "validation.invalidAmount",
  invalidAmount: "validation.invalidAmount",
  invalidPercentage: "validation.invalidPercentage",
  mixedInputMode: "validation.mixedInputMode",
  amountMismatch: "validation.amountMismatch",
  percentageMismatch: "validation.percentageMismatch",
  amountPercentageInconsistent: "validation.amountPercentageInconsistent",
};

export class DimensionsAllocateRepository {
  static async allocate(
    data: DimensionsAllocateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DimensionsAllocateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);

    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    try {
      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        if (!company) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        if (data.mode === "ALLOCATE") {
          if (!data.journalEntryLineId) {
            return fail({
              message: t("validation.missingRequiredFields"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const [lineRow] = await tx
            .select({
              id: journalEntryLines.id,
              amount: journalEntryLines.amount,
              companyId: journalEntries.companyId,
            })
            .from(journalEntryLines)
            .innerJoin(
              journalEntries,
              eq(journalEntryLines.journalEntryId, journalEntries.id),
            )
            .where(eq(journalEntryLines.id, data.journalEntryLineId))
            .limit(1);

          if (!lineRow) {
            return fail({
              message: t("validation.lineNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          if (lineRow.companyId !== data.companyId) {
            return fail({
              message: t("validation.foreignResource"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const inputs = data.allocations ?? [];
          const resolved = resolveLineAllocations(lineRow.amount, inputs);
          if (!resolved.ok) {
            return fail({
              message: t(VALIDATION_KEY_BY_CODE[resolved.code]),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const requestedDimIds = resolved.rows.map((row) => row.dimensionId);
          const foundDims = await tx
            .select()
            .from(accountingDimensions)
            .where(inArray(accountingDimensions.id, requestedDimIds));

          const dimById = new Map(foundDims.map((dim) => [dim.id, dim]));
          for (const dimId of requestedDimIds) {
            const dim = dimById.get(dimId);
            if (!dim) {
              return fail({
                message: t("validation.dimensionNotFound"),
                errorType: ErrorResponseTypes.NOT_FOUND,
              });
            }
            if (dim.companyId !== data.companyId) {
              return fail({
                message: t("validation.foreignResource"),
                errorType: ErrorResponseTypes.FORBIDDEN,
              });
            }
            if (!dim.isActive) {
              return fail({
                message: t("validation.dimensionInactive"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
          }

          // Replace existing allocations atomically
          await tx
            .delete(journalLineDimensions)
            .where(
              and(
                eq(journalLineDimensions.companyId, data.companyId),
                eq(journalLineDimensions.journalEntryLineId, lineRow.id),
              ),
            );

          const inserted = await tx
            .insert(journalLineDimensions)
            .values(
              resolved.rows.map((row) => ({
                companyId: data.companyId,
                journalEntryLineId: lineRow.id,
                dimensionId: row.dimensionId,
                amount: row.amount,
                percentage: row.percentage,
                assignedBy: "MANUAL" as const,
                assignedByUserId: userId,
              })),
            )
            .returning();

          const savedAllocations = inserted
            .map((row) => {
              const dim = dimById.get(row.dimensionId);
              if (!dim) {
                return null;
              }
              return {
                id: row.id,
                journalEntryLineId: row.journalEntryLineId,
                dimensionId: row.dimensionId,
                dimensionCode: dim.code,
                dimensionName: dim.name,
                dimensionType: dim.dimensionType,
                amount: row.amount,
                percentage: row.percentage,
                assignedBy: row.assignedBy,
              };
            })
            .filter((item) => item !== null);

          return success({
            scopeCompanyId: data.companyId,
            modeOut: data.mode,
            lineIdOut: lineRow.id,
            lineAmount: lineRow.amount,
            allocatedCount: savedAllocations.length,
            skippedCount: 0,
            savedAllocations,
          });
        }

        // AUTO_ASSIGN mode: evaluate active rules against unallocated lines
        const ruleConditions = [
          eq(accountingDimensionRules.companyId, data.companyId),
          eq(accountingDimensionRules.isActive, true),
          eq(accountingDimensions.companyId, data.companyId),
          eq(accountingDimensions.isActive, true),
        ];
        if (data.dimensionType) {
          ruleConditions.push(
            eq(accountingDimensions.dimensionType, data.dimensionType),
          );
        }

        const activeRules = await tx
          .select({
            id: accountingDimensionRules.id,
            dimensionId: accountingDimensionRules.dimensionId,
            dimensionCode: accountingDimensions.code,
            dimensionName: accountingDimensions.name,
            dimensionType: accountingDimensions.dimensionType,
            accountId: accountingDimensionRules.accountId,
            keywordPattern: accountingDimensionRules.keywordPattern,
            priority: accountingDimensionRules.priority,
          })
          .from(accountingDimensionRules)
          .innerJoin(
            accountingDimensions,
            eq(accountingDimensionRules.dimensionId, accountingDimensions.id),
          )
          .where(and(...ruleConditions))
          .orderBy(
            asc(accountingDimensionRules.priority),
            asc(accountingDimensionRules.createdAt),
            asc(accountingDimensionRules.id),
          );

        const statuses = data.includeDrafts
          ? [...ledgerEntryStatuses, JournalEntryStatus.DRAFT]
          : ledgerEntryStatuses;

        const lineConditions = [
          eq(journalEntries.companyId, data.companyId),
          inArray(journalEntries.status, statuses),
          sql`not exists (
            select 1 from ${journalLineDimensions}
            where ${journalLineDimensions.journalEntryLineId} = ${journalEntryLines.id}
          )`,
        ];
        if (data.journalEntryId) {
          lineConditions.push(eq(journalEntries.id, data.journalEntryId));
        }
        if (data.from) {
          lineConditions.push(
            gte(journalEntries.date, accountingDay(new Date(data.from))),
          );
        }
        if (data.to) {
          lineConditions.push(
            lt(journalEntries.date, nextAccountingDay(new Date(data.to))),
          );
        }

        const unallocatedLines = await tx
          .select({
            lineId: journalEntryLines.id,
            accountId: journalEntryLines.accountId,
            amount: journalEntryLines.amount,
            lineDescription: journalEntryLines.description,
            entryDescription: journalEntries.description,
            entryMemo: journalEntries.memo,
          })
          .from(journalEntryLines)
          .innerJoin(
            journalEntries,
            eq(journalEntryLines.journalEntryId, journalEntries.id),
          )
          .where(and(...lineConditions))
          .orderBy(asc(journalEntries.date), asc(journalEntryLines.sortOrder));

        let skippedCount = 0;
        const toInsert: Array<{
          companyId: string;
          journalEntryLineId: string;
          dimensionId: string;
          dimensionCode: string;
          dimensionName: string;
          dimensionType: (typeof activeRules)[number]["dimensionType"];
          amount: number;
          percentage: number;
        }> = [];

        for (const line of unallocatedLines) {
          const matchedRule = activeRules.find((rule) =>
            matchesDimensionRule(
              {
                accountId: rule.accountId,
                keywordPattern: rule.keywordPattern,
              },
              {
                accountId: line.accountId,
                entryDescription: line.entryDescription,
                entryMemo: line.entryMemo,
                lineDescription: line.lineDescription,
              },
            ),
          );
          if (!matchedRule) {
            skippedCount += 1;
            continue;
          }
          toInsert.push({
            companyId: data.companyId,
            journalEntryLineId: line.lineId,
            dimensionId: matchedRule.dimensionId,
            dimensionCode: matchedRule.dimensionCode,
            dimensionName: matchedRule.dimensionName,
            dimensionType: matchedRule.dimensionType,
            amount: line.amount,
            percentage: 100,
          });
        }

        if (toInsert.length === 0) {
          return success({
            scopeCompanyId: data.companyId,
            modeOut: data.mode,
            lineIdOut: null,
            lineAmount: null,
            allocatedCount: 0,
            skippedCount,
            savedAllocations: [],
          });
        }

        const inserted = await tx
          .insert(journalLineDimensions)
          .values(
            toInsert.map((item) => ({
              companyId: item.companyId,
              journalEntryLineId: item.journalEntryLineId,
              dimensionId: item.dimensionId,
              amount: item.amount,
              percentage: item.percentage,
              assignedBy: "RULE" as const,
              assignedByUserId: userId,
            })),
          )
          .returning();

        const metaByLine = new Map(
          toInsert.map((item) => [item.journalEntryLineId, item]),
        );
        const savedAllocations = inserted
          .map((row) => {
            const meta = metaByLine.get(row.journalEntryLineId);
            if (!meta) {
              return null;
            }
            return {
              id: row.id,
              journalEntryLineId: row.journalEntryLineId,
              dimensionId: row.dimensionId,
              dimensionCode: meta.dimensionCode,
              dimensionName: meta.dimensionName,
              dimensionType: meta.dimensionType,
              amount: row.amount,
              percentage: row.percentage,
              assignedBy: row.assignedBy,
            };
          })
          .filter((item) => item !== null);

        return success({
          scopeCompanyId: data.companyId,
          modeOut: data.mode,
          lineIdOut: null,
          lineAmount: null,
          allocatedCount: savedAllocations.length,
          skippedCount,
          savedAllocations,
        });
      });
    } catch (error) {
      logger.error(
        "Error allocating dimensions to journal lines",
        parseError(error),
      );
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
