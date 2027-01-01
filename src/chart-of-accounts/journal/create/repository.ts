/**
 * Chart of Accounts — Journal Create Repository
 * Validates double-entry balance, generates entry number, inserts entry + lines
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { bookingDay } from "@/chart-of-accounts/shared/booking-day";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountingPeriods, journalEntries, journalEntryLines } from "../../db";
import { JournalEntryStatus, LineType, PeriodStatus } from "../../enum";
import {
  convertToFunctional,
  lookupExchangeRate,
} from "../../exchange-rates/ecb";
import { scopedTranslation } from "../../i18n";
import {
  accountingDay,
  journalLineType,
  validateJournalLines,
} from "../../shared/journal-validation";
import {
  haveCompanyAccounts,
  journalValidationMessages,
  ledgerTransaction,
  nextJournalEntryNumber,
} from "../../shared/ledger-write";
import { withdrawForCorrection } from "../correction/correction";
import { lockJournalWriteCompany } from "./authorization";
import type { CoaJournalCreateRequestOutput } from "./definition";

export class CoaJournalCreateRepository {
  static async createEntry(
    data: CoaJournalCreateRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<
    ResponseType<{ id: string; entryNumber: string; posted: boolean }>
  > {
    try {
      const { t } = scopedTranslation.scopedT(locale);

      // Verify ACCOUNTANT+ company membership
      const authResult = await CompanyAuthRepository.requireMember(
        user.id,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const entered = new Date(data.date);
      if (!Number.isFinite(entered.getTime())) {
        return fail({
          message: t("journalCreate.errorDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const result = await ledgerTransaction(async (tx) => {
        const company = await lockJournalWriteCompany(
          tx,
          data.companyId,
          user.id,
        );
        if (!company) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const date = bookingDay(entered, company.country);
        const [period] = await tx
          .select()
          .from(accountingPeriods)
          .where(
            and(
              eq(accountingPeriods.id, data.periodId),
              eq(accountingPeriods.companyId, data.companyId),
            ),
          );

        if (!period) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        if (period.status !== PeriodStatus.OPEN) {
          return fail({
            message: t("journalCreate.errorPeriodClosed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const day = accountingDay(date);
        if (
          day < accountingDay(period.startDate) ||
          day > accountingDay(period.endDate)
        ) {
          return fail({
            message: t("journalCreate.errorDate"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const currency = (company.currency ?? "EUR").toUpperCase();
        const rawLines = data.lines.map((line) => ({
          ...line,
          currency: (line.currency ?? currency).toUpperCase(),
        }));
        const hasForeign = rawLines.some((l) => l.currency !== currency);

        const lines: Array<
          (typeof rawLines)[number] & {
            functionalAmount: number;
            functionalCurrency: string;
            exchangeRate: number;
          }
        > = [];
        for (const line of rawLines) {
          if (line.currency === currency) {
            lines.push({
              ...line,
              functionalAmount: line.amount,
              functionalCurrency: currency,
              exchangeRate: 1,
            });
          } else {
            const resolved = await lookupExchangeRate(
              tx,
              line.currency,
              currency,
              date,
              data.companyId,
            );
            if (!resolved) {
              return fail({
                message: t(journalValidationMessages.currency),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            lines.push({
              ...line,
              functionalAmount: convertToFunctional(line.amount, resolved.rate),
              functionalCurrency: currency,
              exchangeRate: resolved.rate,
            });
          }
        }

        const issue = validateJournalLines(
          lines.map((l) => ({
            type: l.type,
            amount: l.amount,
            currency: l.currency,
            functionalAmount: hasForeign ? l.functionalAmount : undefined,
          })),
          currency,
        );
        if (issue) {
          return fail({
            message: t(journalValidationMessages[issue]),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        if (
          !(await haveCompanyAccounts(
            tx,
            data.companyId,
            lines.map((line) => line.accountId),
          ))
        ) {
          return fail({
            message: t("journalCreate.errorAccount"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        // A correction replaces a booked entry, so it cannot stay a draft.
        const posted = Boolean(data.post || data.correctsEntryId);
        if (data.correctsEntryId) {
          const withdrawn = await withdrawForCorrection(tx, {
            entryId: data.correctsEntryId,
            companyId: data.companyId,
            userId: user.id,
            locale,
          });
          if (!withdrawn.success) {
            return withdrawn;
          }
        }

        const entryNumber = await nextJournalEntryNumber(
          tx,
          data.companyId,
          date,
        );
        const [entry] = await tx
          .insert(journalEntries)
          .values({
            companyId: data.companyId,
            periodId: data.periodId,
            entryNumber,
            date,
            description: data.description,
            memo: data.memo ?? null,
            sourceId: data.correctsEntryId,
            ...(posted
              ? {
                  status: JournalEntryStatus.POSTED,
                  postedAt: new Date(),
                  postedByUserId: user.id,
                }
              : {}),
          })
          .returning({
            id: journalEntries.id,
            entryNumber: journalEntries.entryNumber,
          });

        if (!entry) {
          return fail({
            message: t("errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        await tx.insert(journalEntryLines).values(
          lines.map((line, sortOrder) => ({
            journalEntryId: entry.id,
            accountId: line.accountId,
            type: journalLineType(line.type) ?? LineType.CREDIT,
            amount: line.amount,
            currency: line.currency,
            functionalAmount: line.functionalAmount,
            functionalCurrency: line.functionalCurrency,
            exchangeRate: line.exchangeRate,
            description: line.description ?? null,
            sortOrder,
          })),
        );

        return success({ ...entry, posted });
      });

      if (result.success) {
        logger.info("Journal entry created", {
          entryId: result.data.id,
          entryNumber: result.data.entryNumber,
          userId: user.id,
        });
      }

      return result;
    } catch (error) {
      logger.error("Error creating journal entry", parseError(error));
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
