/**
 * Credit History Export Repository
 * Collects the caller's ledger page by page through the regular history read
 * (same pool rules, same labels in the caller's locale) and renders it as CSV.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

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
  utcDay,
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
    const { from, to, typeFilter } = data;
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
            targetUserId,
            targetLeadId,
            typeFilter: isAdmin ? typeFilter : undefined,
            from: isAdmin ? from : undefined,
            to: isAdmin ? to : undefined,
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
        for (const transaction of result.data.transactions) {
          const createdAt = new Date(transaction.createdAt);
          // Customer ledgers are newest first and unfiltered server-side:
          // stop once past the start of the range.
          if (from && utcDay(createdAt) < from && !isAdmin) {
            break collect;
          }
          if (!inDayRange(createdAt, from, to)) {
            continue;
          }
          if (
            typeFilter &&
            (transaction.typeKey ?? transaction.type) !== typeFilter
          ) {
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
          date: t("get.csv.date"),
          type: t("get.csv.type"),
          detail: t("get.csv.detail"),
          amount: t("get.csv.amount"),
          balanceAfter: t("get.csv.balanceAfter"),
          messageId: t("get.csv.messageId"),
        },
        rows,
      );
      logger.info("Credit history exported", {
        userId: user.isPublic ? null : user.id,
        targetUserId: targetUserId ?? null,
        targetLeadId: targetLeadId ?? null,
        rows: rows.length,
        truncated,
      });
      return success({
        fileName: creditExportFileName(new Date(), from, to),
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
