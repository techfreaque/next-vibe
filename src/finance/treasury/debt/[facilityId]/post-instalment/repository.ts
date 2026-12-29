import "server-only";

import { and, count, eq, notInArray } from "drizzle-orm";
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

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { validateJournalLines } from "@/chart-of-accounts/shared/journal-validation";
import {
  findOpenPeriod,
  haveCompanyAccounts,
  lockLedgerCompany,
  nextJournalEntryNumber,
} from "@/chart-of-accounts/shared/ledger-write";
import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { treasuryDebtFacilities, treasuryDebtInstalments } from "../../db";
import { scopedTranslation } from "../../i18n";
import {
  parseDecimalStringToCents,
  parseIsoCalendarDate,
} from "../../schedule";
import type {
  DebtPostInstalmentRequest,
  DebtPostInstalmentResponse,
} from "./definition";

function hasAccountantWriteRole(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

interface PreparedJournalLine {
  accountId: string;
  type: typeof LineType.DEBIT | typeof LineType.CREDIT;
  amount: number;
  currency: string;
  functionalAmount: number;
  functionalCurrency: string;
  exchangeRate: number;
  description: string;
  sortOrder: number;
}

export class DebtPostInstalmentRepository {
  static async postInstalment(
    data: DebtPostInstalmentRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DebtPostInstalmentResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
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

      if (!data.instalmentId && data.instalmentNumber === undefined) {
        return fail({
          message: t("errors.missingInstalmentTarget"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      return await db.transaction(
        async (tx): Promise<ResponseType<DebtPostInstalmentResponse>> => {
          const lockedCompany = await lockLedgerCompany(tx, data.companyId);
          if (!lockedCompany) {
            return fail({
              message: t("errors.forbidden.description"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const [member] = await tx
            .select({ role: companyMembers.role })
            .from(companyMembers)
            .innerJoin(companies, eq(companies.id, companyMembers.companyId))
            .where(
              and(
                eq(companyMembers.companyId, data.companyId),
                eq(companyMembers.userId, userId),
                activeCompanyOperationsMembership(),
                eq(companies.isActive, true),
              ),
            )
            .for("share", { of: companyMembers });

          if (!member || !hasAccountantWriteRole(member.role)) {
            return fail({
              message: t("errors.forbidden.description"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const [facility] = await tx
            .select()
            .from(treasuryDebtFacilities)
            .where(
              and(
                eq(treasuryDebtFacilities.id, data.facilityId),
                eq(treasuryDebtFacilities.companyId, data.companyId),
              ),
            )
            .for("update");

          if (!facility) {
            return fail({
              message: t("errors.facilityNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          if (facility.status !== "ACTIVE") {
            return fail({
              message: t(
                facility.status === "CANCELLED"
                  ? "errors.facilityCancelled"
                  : "errors.conflict.description",
              ),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const [instalment] = await tx
            .select()
            .from(treasuryDebtInstalments)
            .where(
              and(
                eq(treasuryDebtInstalments.facilityId, facility.id),
                eq(treasuryDebtInstalments.companyId, data.companyId),
                data.instalmentId
                  ? eq(treasuryDebtInstalments.id, data.instalmentId)
                  : undefined,
                data.instalmentNumber !== undefined
                  ? eq(
                      treasuryDebtInstalments.instalmentNumber,
                      data.instalmentNumber,
                    )
                  : undefined,
              ),
            )
            .for("update");

          if (!instalment) {
            return fail({
              message: t("errors.instalmentNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          if (
            instalment.status === "POSTED" ||
            instalment.journalEntryId !== null
          ) {
            return fail({
              message: t("errors.alreadyPosted"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          if (instalment.status !== "SCHEDULED") {
            return fail({
              message: t("errors.instalmentNotScheduled"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const postingDateStr = data.postingDate ?? instalment.dueDate;
          const postingDateObj = parseIsoCalendarDate(postingDateStr);
          if (!postingDateObj) {
            return fail({
              message: t("errors.invalidPostingDate"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const openPeriod = await findOpenPeriod(
            tx,
            data.companyId,
            postingDateObj,
          );
          if (!openPeriod) {
            return fail({
              message: t("errors.periodClosed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const principalCents = parseDecimalStringToCents(
            instalment.principalPayment,
          );
          const interestCents = parseDecimalStringToCents(
            instalment.interestPayment,
          );
          const totalCents = parseDecimalStringToCents(instalment.totalPayment);

          if (
            totalCents <= 0 ||
            principalCents < 0 ||
            interestCents < 0 ||
            principalCents + interestCents !== totalCents
          ) {
            return fail({
              message: t("errors.invalidJournalEntry"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const liabilityAccountId =
            data.liabilityAccountId ?? facility.liabilityAccountId;
          const interestExpenseAccountId =
            data.interestExpenseAccountId ?? facility.interestExpenseAccountId;
          const cashAccountId = data.cashAccountId ?? facility.cashAccountId;

          if (
            !cashAccountId ||
            (principalCents > 0 && !liabilityAccountId) ||
            (interestCents > 0 && !interestExpenseAccountId)
          ) {
            return fail({
              message: t("errors.missingAccounts"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          if (
            (principalCents > 0 && liabilityAccountId === cashAccountId) ||
            (interestCents > 0 && interestExpenseAccountId === cashAccountId) ||
            (principalCents > 0 &&
              interestCents > 0 &&
              liabilityAccountId === interestExpenseAccountId)
          ) {
            return fail({
              message: t("errors.invalidAccounts"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const requiredAccountIds: string[] = [cashAccountId];
          if (principalCents > 0 && liabilityAccountId) {
            requiredAccountIds.push(liabilityAccountId);
          }
          if (interestCents > 0 && interestExpenseAccountId) {
            requiredAccountIds.push(interestExpenseAccountId);
          }

          const accountsValid = await haveCompanyAccounts(
            tx,
            data.companyId,
            requiredAccountIds,
          );
          if (!accountsValid) {
            return fail({
              message: t("errors.invalidAccounts"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const currency = facility.currency.toUpperCase();
          const companyCurrency = (
            lockedCompany.currency ?? "EUR"
          ).toUpperCase();
          const sameCurrency = currency === companyCurrency;

          if (!sameCurrency && (!data.exchangeRate || data.exchangeRate <= 0)) {
            return fail({
              message: t("errors.exchangeRateRequired"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const exchangeRate = sameCurrency ? 1 : (data.exchangeRate ?? 1);
          const principalFuncCents = sameCurrency
            ? principalCents
            : Math.round(principalCents * exchangeRate);
          const interestFuncCents = sameCurrency
            ? interestCents
            : Math.round(interestCents * exchangeRate);
          const totalFuncCents = principalFuncCents + interestFuncCents;

          const lines: PreparedJournalLine[] = [];
          let sortOrder = 0;

          if (principalCents > 0 && liabilityAccountId) {
            lines.push({
              accountId: liabilityAccountId,
              type: LineType.DEBIT,
              amount: principalCents / 100,
              currency,
              functionalAmount: principalFuncCents / 100,
              functionalCurrency: companyCurrency,
              exchangeRate,
              description: `${facility.facilityNumber} #${instalment.instalmentNumber} principal`,
              sortOrder,
            });
            sortOrder += 1;
          }

          if (interestCents > 0 && interestExpenseAccountId) {
            lines.push({
              accountId: interestExpenseAccountId,
              type: LineType.DEBIT,
              amount: interestCents / 100,
              currency,
              functionalAmount: interestFuncCents / 100,
              functionalCurrency: companyCurrency,
              exchangeRate,
              description: `${facility.facilityNumber} #${instalment.instalmentNumber} interest`,
              sortOrder,
            });
            sortOrder += 1;
          }

          lines.push({
            accountId: cashAccountId,
            type: LineType.CREDIT,
            amount: totalCents / 100,
            currency,
            functionalAmount: totalFuncCents / 100,
            functionalCurrency: companyCurrency,
            exchangeRate,
            description: `${facility.facilityNumber} #${instalment.instalmentNumber} payment`,
            sortOrder,
          });

          const validationIssue = validateJournalLines(lines, companyCurrency);
          if (validationIssue) {
            return fail({
              message: t("errors.invalidJournalEntry"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const entryNumber = await nextJournalEntryNumber(
            tx,
            data.companyId,
            postingDateObj,
          );
          const now = new Date();

          const [entry] = await tx
            .insert(journalEntries)
            .values({
              companyId: data.companyId,
              periodId: openPeriod.id,
              entryNumber,
              date: postingDateObj,
              description: `${facility.facilityNumber} (${instalment.instalmentNumber}/${facility.termMonths}): ${facility.name}`,
              memo: `${facility.lenderName} · ${instalment.dueDate}`,
              status: JournalEntryStatus.POSTED,
              postedAt: now,
              postedByUserId: userId,
              sourceType: JournalSourceType.MANUAL,
              sourceId: instalment.id,
              updatedAt: now,
            })
            .returning({
              id: journalEntries.id,
              entryNumber: journalEntries.entryNumber,
            });

          if (!entry) {
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          await tx.insert(journalEntryLines).values(
            lines.map((line) => ({
              journalEntryId: entry.id,
              accountId: line.accountId,
              type: line.type,
              amount: line.amount,
              currency: line.currency,
              functionalAmount: line.functionalAmount,
              functionalCurrency: line.functionalCurrency,
              exchangeRate: line.exchangeRate,
              description: line.description,
              sortOrder: line.sortOrder,
            })),
          );

          await tx
            .update(treasuryDebtInstalments)
            .set({
              status: "POSTED",
              journalEntryId: entry.id,
              postedByUserId: userId,
              postedAt: now,
            })
            .where(eq(treasuryDebtInstalments.id, instalment.id));

          const [remainingRow] = await tx
            .select({ count: count() })
            .from(treasuryDebtInstalments)
            .where(
              and(
                eq(treasuryDebtInstalments.facilityId, facility.id),
                notInArray(treasuryDebtInstalments.status, [
                  "POSTED",
                  "SKIPPED",
                ]),
              ),
            );
          const remainingInstalments = remainingRow?.count ?? 0;

          const nextFacilityStatus =
            remainingInstalments === 0 ? "PAID_OFF" : "ACTIVE";
          if (nextFacilityStatus === "PAID_OFF") {
            await tx
              .update(treasuryDebtFacilities)
              .set({ status: "PAID_OFF", updatedAt: now })
              .where(eq(treasuryDebtFacilities.id, facility.id));
          }

          logger.info("Treasury debt instalment posted to GL", {
            companyId: data.companyId,
            facilityId: facility.id,
            facilityNumber: facility.facilityNumber,
            instalmentId: instalment.id,
            instalmentNumber: instalment.instalmentNumber,
            journalEntryId: entry.id,
            journalEntryNumber: entry.entryNumber,
            facilityStatus: nextFacilityStatus,
            userId,
          });

          return success({
            facilityIdOut: facility.id,
            facilityNumber: facility.facilityNumber,
            facilityStatus: nextFacilityStatus,
            instalmentIdOut: instalment.id,
            instalmentNumberOut: instalment.instalmentNumber,
            dueDate: instalment.dueDate,
            postingDateOut: postingDateStr,
            currency,
            principalPayment: instalment.principalPayment,
            interestPayment: instalment.interestPayment,
            totalPayment: instalment.totalPayment,
            journalEntryId: entry.id,
            journalEntryNumber: entry.entryNumber,
            postedAt: now.toISOString(),
            remainingInstalments,
          });
        },
      );
    } catch (error) {
      logger.error(
        "Error posting treasury debt instalment to GL",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
