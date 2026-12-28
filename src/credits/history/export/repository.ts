/**
 * Credit History Export Repository
 * Collects the caller's ledger page by page through the regular history read
 * (same pool rules, same labels in the caller's locale) and renders it as CSV.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  dayInTimeZone,
  normalizeTimeZone,
} from "next-vibe/core/utils/time-zone";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditTransactions } from "../../db";
import { CreditTransactionTypeDB } from "../../enum";
import { type CreditsT, scopedTranslation as creditsScoped } from "../../i18n";
import { CreditRepository } from "../../repository";
import {
  buildCreditHistoryCsv,
  CREDIT_EXPORT_MAX_ROWS,
  CREDIT_EXPORT_PAGE_SIZE,
  type CreditCsvRow,
  creditExportFileName,
  inDayRange,
} from "./csv";
import type {
  CreditsExportGetRequestOutput,
  CreditsExportGetResponseOutput,
} from "./definition";
import type { CreditsExportT } from "./i18n";

const BONUS_GRANT_KEY = "history.get.bonusGrant";

/** Type label in the caller's locale, whatever shape the ledger row has. */
function typeLabel(
  row: { label?: string; type?: string },
  creditsT: CreditsT,
): string {
  const raw = row.label ?? row.type ?? "";
  if (raw === BONUS_GRANT_KEY) {
    return creditsT(BONUS_GRANT_KEY);
  }
  const key = CreditTransactionTypeDB.find((value) => value === raw);
  return key ? creditsT(key) : raw;
}

export class CreditHistoryExportRepository {
  static async exportCsv(
    data: CreditsExportGetRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: CreditsExportT,
  ): Promise<ResponseType<CreditsExportGetResponseOutput>> {
    const { from, to, typeFilter, packId } = data;
    const timeZone = normalizeTimeZone(data.timeZone);
    if (from && to && from > to) {
      return fail({
        message: t("get.errors.rangeInverted", { from, to }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const { t: creditsT } = creditsScoped.scopedT(locale);
    const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
    // Admins read ledgers by target; without one they export their own.
    const targetUserId = isAdmin
      ? (data.targetUserId ?? (data.targetLeadId ? undefined : user.id))
      : undefined;
    const targetLeadId = isAdmin ? data.targetLeadId : undefined;

    try {
      const rows: CreditCsvRow[] = [];
      let truncated = false;
      let page = 1;
      let pageCount = 1;
      collect: while (page <= pageCount) {
        const result = await CreditRepository.getTransactionHistory(
          {
            ...data,
            targetUserId,
            targetLeadId,
            paginationInfo: { page, limit: CREDIT_EXPORT_PAGE_SIZE },
          },
          user,
          logger,
          creditsT,
          locale,
        );
        if (!result.success) {
          return result;
        }
        pageCount = result.data.paginationInfo.pageCount;
        const transactions = result.data.transactions;
        // Own history does not expose pack IDs. Restrict the lookup to real
        // rows from this authorized page, so a supplied pack never expands it.
        let ownPackMatches: Set<string> | undefined;
        if (!isAdmin && packId) {
          const transactionIds = transactions
            .filter((row) => row.typeKey)
            .map((row) => row.id);
          const matchingRows =
            transactionIds.length > 0
              ? await db
                  .select({ id: creditTransactions.id })
                  .from(creditTransactions)
                  .where(
                    and(
                      eq(creditTransactions.packId, packId),
                      inArray(creditTransactions.id, transactionIds),
                    ),
                  )
              : [];
          ownPackMatches = new Set(matchingRows.map(({ id }) => id));
        }
        for (const transaction of transactions) {
          const createdAt = new Date(transaction.createdAt);
          // Newest first, so nothing after this one can be in range.
          if (!isAdmin && from && dayInTimeZone(createdAt, timeZone) < from) {
            break collect;
          }
          if (!inDayRange(createdAt, from, to, timeZone)) {
            continue;
          }
          if (
            typeFilter &&
            (transaction.typeKey ?? transaction.type) !== typeFilter
          ) {
            continue;
          }
          if (ownPackMatches && !ownPackMatches.has(transaction.id)) {
            continue;
          }
          if (rows.length >= CREDIT_EXPORT_MAX_ROWS) {
            truncated = true;
            break collect;
          }
          rows.push({
            createdAt,
            type: typeLabel(transaction, creditsT),
            detail: transaction.detail ?? null,
            amount: transaction.amount,
            balanceAfter: transaction.balanceAfter,
            messageId: transaction.messageId,
          });
        }
        page += 1;
      }

      const csv = buildCreditHistoryCsv(
        {
          date: t("get.csv.date", { zone: timeZone }),
          type: t("get.csv.type"),
          detail: t("get.csv.detail"),
          amount: t("get.csv.amount"),
          balanceAfter: t("get.csv.balanceAfter"),
          messageId: t("get.csv.messageId"),
        },
        rows,
        timeZone,
      );
      logger.info("Credit history exported", {
        userId: user.isPublic ? null : user.id,
        targetUserId: targetUserId ?? null,
        targetLeadId: targetLeadId ?? null,
        rows: rows.length,
        truncated,
      });
      return success({
        fileName: creditExportFileName(new Date(), from, to, timeZone),
        rowCount: rows.length,
        truncated,
        csv,
      });
    } catch (error) {
      logger.error("Credit history export failed", parseError(error));
      return fail({
        message: t("get.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
