/**
 * Chart of Accounts — Journal List Repository
 */

import "server-only";

import { and, asc, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  collectionSummaryResult,
  openCollectionSummary,
} from "next-vibe/dataflow/dashboard/collection-summary";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies, companyMembers } from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";

import { journalEntries, journalEntryLines } from "../../db";
import { JournalEntryStatus, LineType } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { readableEntryText } from "../shared/entry-text";
import {
  isCorrectedEntry,
  journalAmountSign,
  journalListSelection,
} from "./corrections";
import type {
  CoaJournalListRequestOutput,
  CoaJournalListResponseOutput,
} from "./definition";
import definition, { JOURNAL_LIST_ALIAS } from "./definition";

export class CoaJournalListRepository {
  /** The list and the summary people can arrange above it. */
  static async open(
    data: CoaJournalListRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CoaJournalListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    return await openCollectionSummary({
      read: () => this.listEntries(data, user.id, logger, locale),
      responseSchema: definition.GET.responseSchema,
      request: data,
      alias: JOURNAL_LIST_ALIAS,
      title: t("journalList.title"),
      actor: { user, locale },
      companyId: (list) => list.selectedCompanyId ?? null,
      canShare: ({ selectedCompanyId: companyId }) =>
        CompanyAuthRepository.managesCompany(
          user.id,
          companyId,
          logger,
          locale,
        ),
      sourceParams: {
        ...(data.search === undefined ? {} : { search: data.search }),
        ...(data.status === undefined ? {} : { status: data.status }),
        ...(data.sourceType === undefined
          ? {}
          : { sourceType: data.sourceType }),
        ...(data.sourceTypes === undefined
          ? {}
          : { sourceTypes: data.sourceTypes }),
        ...(data.periodId === undefined ? {} : { periodId: data.periodId }),
        ...(data.dateFrom === undefined ? {} : { dateFrom: data.dateFrom }),
        ...(data.dateTo === undefined ? {} : { dateTo: data.dateTo }),
      },
      logger,
      result: ({ totalsByCurrency = [] }) =>
        collectionSummaryResult({
          locale,
          labels: { amount: t("journalList.response.debitTotal") },
          amounts: {
            scope: "all",
            cells: { amount: { scope: "all", sums: totalsByCurrency } },
          },
        }),
    });
  }

  static async listEntries(
    data: CoaJournalListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CoaJournalListResponseOutput>> {
    try {
      let companyIds: string[];

      if (data.companyId) {
        // Verify VIEWER+ company membership for the specific company
        const authResult = await CompanyAuthRepository.requireBooksReader(
          userId,
          data.companyId,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
        companyIds = [data.companyId];
      } else {
        // No companyId — return data across all companies user is member of
        const memberRows = await db
          .select({ companyId: companyMembers.companyId })
          .from(companyMembers)
          .innerJoin(companies, eq(companies.id, companyMembers.companyId))
          .where(
            and(
              eq(companyMembers.userId, userId),
              eq(companyMembers.isActive, true),
              // Deactivated companies stay out of "all my companies" lists.
              eq(companies.isActive, true),
            ),
          );
        companyIds = memberRows.map((r) => r.companyId);
        if (companyIds.length === 0) {
          return success({
            entries: [],
            selectedCompanyId: null,
            totalCount: 0,
            totalsByCurrency: [],
            countsBySource: [],
          });
        }
      }

      const where = and(
        companyIds.length === 1
          ? eq(journalEntries.companyId, companyIds[0])
          : inArray(journalEntries.companyId, companyIds),
        journalListSelection(data),
      );

      return await db.transaction(
        async (tx) => {
          const countsBySource = await tx
            .select({
              sourceType: journalEntries.sourceType,
              status: journalEntries.status,
              count: count(),
            })
            .from(journalEntries)
            .where(where)
            .groupBy(journalEntries.sourceType, journalEntries.status);

          const page = data.page ?? 1;
          const pageSize = data.pageSize ?? 20;
          const offset = (page - 1) * pageSize;

          const rows = await tx
            .select({
              entry: journalEntries,
              companyName: companies.name,
              companyCurrency: companies.currency,
              sign: journalAmountSign,
              corrected: isCorrectedEntry,
            })
            .from(journalEntries)
            .leftJoin(companies, eq(companies.id, journalEntries.companyId))
            .where(where)
            .orderBy(
              desc(journalEntries.date),
              desc(journalEntries.entryNumber),
              desc(journalEntries.id),
            )
            .limit(pageSize)
            .offset(offset);

          const amountEntryIds = rows.flatMap(({ entry, corrected }) =>
            corrected && entry.sourceId
              ? [entry.id, entry.sourceId]
              : [entry.id],
          );
          const amounts =
            amountEntryIds.length > 0
              ? await tx
                  .select({
                    entryId: journalEntryLines.journalEntryId,
                    currency: journalEntryLines.currency,
                    amount: sql<number>`sum(${journalEntryLines.amount})::float8`,
                  })
                  .from(journalEntryLines)
                  .where(
                    and(
                      inArray(journalEntryLines.journalEntryId, amountEntryIds),
                      eq(journalEntryLines.type, LineType.DEBIT),
                    ),
                  )
                  .groupBy(
                    journalEntryLines.journalEntryId,
                    journalEntryLines.currency,
                  )
                  .orderBy(asc(journalEntryLines.currency))
              : [];
          const totalsByEntry = new Map<
            string,
            { currency: string; amount: number }[]
          >();
          for (const { entryId, currency, amount } of amounts) {
            const totals = totalsByEntry.get(entryId) ?? [];
            totals.push({ currency, amount });
            totalsByEntry.set(entryId, totals);
          }

          const totalsByCurrency = await tx
            .select({
              currency: journalEntryLines.currency,
              amount: sql<string>`sum(${journalEntryLines.amount} * ${journalAmountSign})::text`,
            })
            .from(journalEntryLines)
            .innerJoin(
              journalEntries,
              eq(journalEntryLines.journalEntryId, journalEntries.id),
            )
            .where(
              and(
                where,
                eq(journalEntryLines.type, LineType.DEBIT),
                ne(journalEntries.status, JournalEntryStatus.DRAFT),
              ),
            )
            .groupBy(journalEntryLines.currency)
            .orderBy(asc(journalEntryLines.currency));

          return success({
            selectedCompanyId: data.companyId ?? null,
            entries: rows.map(
              ({ entry: r, companyName, companyCurrency, sign, corrected }) => {
                const debitTotals = totalsByEntry.get(r.id) ?? [];
                // One amount per row for the list: the entry's largest currency
                // total (entries are almost always single-currency).
                const main = debitTotals.reduce<{
                  currency: string;
                  amount: number;
                } | null>(
                  (best, total) =>
                    !best || total.amount > best.amount ? total : best,
                  null,
                );
                const previousAmount =
                  corrected && r.sourceId && main
                    ? totalsByEntry
                        .get(r.sourceId)
                        ?.find(({ currency }) => currency === main.currency)
                        ?.amount
                    : undefined;
                return {
                  id: r.id,
                  entryNumber: r.entryNumber,
                  date: r.date,
                  description: readableEntryText(r.description, locale),
                  status: r.status,
                  sourceType: r.sourceType,
                  postedAt: r.postedAt ?? null,
                  companyId: r.companyId,
                  companyName: companyName ?? null,
                  amount: (main?.amount ?? 0) * sign,
                  currency: main?.currency ?? companyCurrency ?? "EUR",
                  debitTotals,
                  corrected,
                  previousAmount,
                };
              },
            ),
            totalCount: countsBySource.reduce(
              (sum, group) => sum + group.count,
              0,
            ),
            countsBySource,
            totalsByCurrency,
          });
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
    } catch (error) {
      logger.error("Error listing journal entries", parseError(error));
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
