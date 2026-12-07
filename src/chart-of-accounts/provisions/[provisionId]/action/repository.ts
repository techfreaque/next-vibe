import "server-only";

import { and, desc, eq, lte } from "drizzle-orm";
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
import { CompanyAuthRepository } from "@/companies/repository";

import { exchangeRates, journalEntries, journalEntryLines } from "../../../db";
import { JournalEntryStatus, JournalSourceType, LineType } from "../../../enum";
import { lockJournalWriteCompany } from "../../../journal/create/authorization";
import { validateJournalLines } from "../../../shared/journal-validation";
import {
  findOpenPeriod,
  haveCompanyAccounts,
  nextJournalEntryNumber,
} from "../../../shared/ledger-write";
import { accountingProvisionEvents, accountingProvisions } from "../../db";
import { scopedTranslation } from "../../i18n";
import {
  centsToMajorAmount,
  computeRemainingProvisionCents,
  deriveProvisionStatus,
  parseIsoCalendarDate,
} from "../../model";
import type {
  ProvisionActionRequest,
  ProvisionActionResponse,
} from "./definition";

export class ProvisionActionRepository {
  static async execute(
    provisionId: string,
    data: ProvisionActionRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProvisionActionResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const eventDateObj = parseIsoCalendarDate(data.eventDate);
      if (!eventDateObj) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const idempotencyKey = data.idempotencyKey.trim();
      if (idempotencyKey.length < 1 || idempotencyKey.length > 160) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // Resolve target company before acquiring locks so RBAC rejects non-members cleanly.
      let targetCompanyId: string;
      if (data.companyId) {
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
        targetCompanyId = data.companyId;
      } else {
        const [provisionRef] = await db
          .select({ companyId: accountingProvisions.companyId })
          .from(accountingProvisions)
          .where(eq(accountingProvisions.id, provisionId));
        if (!provisionRef) {
          return fail({
            message: t("errors.provisionNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const auth = await CompanyAuthRepository.requireMember(
          userId,
          provisionRef.companyId,
          CompanyMemberRole.ACCOUNTANT,
          logger,
          locale,
        );
        if (!auth.success) {
          return auth;
        }
        targetCompanyId = provisionRef.companyId;
      }

      return await db.transaction(
        async (tx): Promise<ResponseType<ProvisionActionResponse>> => {
          const company = await lockJournalWriteCompany(
            tx,
            targetCompanyId,
            userId,
          );
          if (!company) {
            return fail({
              message: t("errors.forbidden.description"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const [provision] = await tx
            .select()
            .from(accountingProvisions)
            .where(
              and(
                eq(accountingProvisions.id, provisionId),
                eq(accountingProvisions.companyId, targetCompanyId),
              ),
            )
            .for("update");

          if (!provision) {
            return fail({
              message: t("errors.provisionNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          // Idempotency check: repeating the same (companyId, idempotencyKey) returns the existing event
          const [existingEvent] = await tx
            .select({
              id: accountingProvisionEvents.id,
              provisionId: accountingProvisionEvents.provisionId,
              companyId: accountingProvisionEvents.companyId,
              eventType: accountingProvisionEvents.eventType,
              eventDate: accountingProvisionEvents.eventDate,
              amountCents: accountingProvisionEvents.amountCents,
              counterAccountId: accountingProvisionEvents.counterAccountId,
              journalEntryId: accountingProvisionEvents.journalEntryId,
              createdAt: accountingProvisionEvents.createdAt,
              journalEntryNumber: journalEntries.entryNumber,
              periodId: journalEntries.periodId,
            })
            .from(accountingProvisionEvents)
            .innerJoin(
              journalEntries,
              eq(journalEntries.id, accountingProvisionEvents.journalEntryId),
            )
            .where(
              and(
                eq(accountingProvisionEvents.companyId, targetCompanyId),
                eq(accountingProvisionEvents.idempotencyKey, idempotencyKey),
              ),
            );

          if (existingEvent) {
            if (
              existingEvent.provisionId !== provision.id ||
              existingEvent.eventType !== data.eventType
            ) {
              return fail({
                message: t("errors.idempotencyConflict"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }

            const remaining = computeRemainingProvisionCents(
              provision.originalAmountCents,
              provision.releasedAmountCents,
              provision.utilizedAmountCents,
            );

            return success({
              eventId: existingEvent.id,
              provisionIdOut: provision.id,
              companyIdOut: provision.companyId,
              provisionNumber: provision.provisionNumber,
              eventTypeOut: existingEvent.eventType,
              eventDateOut: existingEvent.eventDate,
              amountCentsOut: existingEvent.amountCents,
              currency: provision.currency,
              counterAccountIdOut: existingEvent.counterAccountId,
              journalEntryId: existingEvent.journalEntryId,
              journalEntryNumber: existingEvent.journalEntryNumber,
              periodId: existingEvent.periodId,
              status: provision.status,
              originalAmountCents: provision.originalAmountCents,
              releasedAmountCents: provision.releasedAmountCents,
              utilizedAmountCents: provision.utilizedAmountCents,
              remainingAmountCents: remaining,
              idempotentReplay: true,
              createdAt: existingEvent.createdAt.toISOString(),
            });
          }

          // Determine debit/credit accounts, amount, and next balances per lifecycle transition
          const currentRemaining = computeRemainingProvisionCents(
            provision.originalAmountCents,
            provision.releasedAmountCents,
            provision.utilizedAmountCents,
          );

          let effectiveAmountCents: number;
          let debitAccountId: string;
          let creditAccountId: string;
          let storedCounterAccountId: string | null = null;
          let nextOriginalCents = provision.originalAmountCents;
          let nextReleasedCents = provision.releasedAmountCents;
          let nextUtilizedCents = provision.utilizedAmountCents;

          switch (data.eventType) {
            case "POST": {
              if (provision.status !== "DRAFT") {
                return fail({
                  message: t("errors.invalidTransition"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
              if (
                data.amountCents !== undefined &&
                data.amountCents !== provision.originalAmountCents
              ) {
                return fail({
                  message: t("errors.postAmountMismatch"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              effectiveAmountCents = provision.originalAmountCents;
              debitAccountId = provision.expenseAccountId;
              creditAccountId = provision.provisionAccountId;
              break;
            }
            case "INCREASE": {
              if (
                provision.status !== "POSTED" &&
                provision.status !== "PARTIALLY_RELEASED"
              ) {
                return fail({
                  message: t("errors.invalidTransition"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
              if (
                data.amountCents === undefined ||
                !Number.isSafeInteger(data.amountCents) ||
                data.amountCents <= 0
              ) {
                return fail({
                  message: t("errors.amountRequired"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              effectiveAmountCents = data.amountCents;
              debitAccountId = provision.expenseAccountId;
              creditAccountId = provision.provisionAccountId;
              nextOriginalCents =
                provision.originalAmountCents + effectiveAmountCents;
              break;
            }
            case "RELEASE": {
              if (
                provision.status !== "POSTED" &&
                provision.status !== "PARTIALLY_RELEASED"
              ) {
                return fail({
                  message: t("errors.invalidTransition"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
              if (
                data.amountCents === undefined ||
                !Number.isSafeInteger(data.amountCents) ||
                data.amountCents <= 0
              ) {
                return fail({
                  message: t("errors.amountRequired"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              if (data.amountCents > currentRemaining) {
                return fail({
                  message: t("errors.exceedsRemaining"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              const releaseCreditAccount =
                data.counterAccountId ?? provision.expenseAccountId;
              if (releaseCreditAccount === provision.provisionAccountId) {
                return fail({
                  message: t("errors.counterAccountSameAsProvision"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              effectiveAmountCents = data.amountCents;
              debitAccountId = provision.provisionAccountId;
              creditAccountId = releaseCreditAccount;
              storedCounterAccountId = releaseCreditAccount;
              nextReleasedCents =
                provision.releasedAmountCents + effectiveAmountCents;
              break;
            }
            case "UTILIZE": {
              if (
                provision.status !== "POSTED" &&
                provision.status !== "PARTIALLY_RELEASED"
              ) {
                return fail({
                  message: t("errors.invalidTransition"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
              if (
                data.amountCents === undefined ||
                !Number.isSafeInteger(data.amountCents) ||
                data.amountCents <= 0
              ) {
                return fail({
                  message: t("errors.amountRequired"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              if (data.amountCents > currentRemaining) {
                return fail({
                  message: t("errors.exceedsRemaining"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              if (!data.counterAccountId) {
                return fail({
                  message: t("errors.counterAccountRequired"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              if (data.counterAccountId === provision.provisionAccountId) {
                return fail({
                  message: t("errors.counterAccountSameAsProvision"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              effectiveAmountCents = data.amountCents;
              debitAccountId = provision.provisionAccountId;
              creditAccountId = data.counterAccountId;
              storedCounterAccountId = data.counterAccountId;
              nextUtilizedCents =
                provision.utilizedAmountCents + effectiveAmountCents;
              break;
            }
          }

          const accountsValid = await haveCompanyAccounts(tx, targetCompanyId, [
            debitAccountId,
            creditAccountId,
          ]);
          if (!accountsValid) {
            return fail({
              message: t("errors.invalidAccounts"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const openPeriod = await findOpenPeriod(
            tx,
            targetCompanyId,
            eventDateObj,
          );
          if (!openPeriod) {
            return fail({
              message: t("errors.periodClosed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const numericAmount = centsToMajorAmount(effectiveAmountCents);
          const provisionCurrency = provision.currency.toUpperCase();
          const companyCurrency = (company.currency ?? "EUR").toUpperCase();

          let exchangeRate = 1;
          let functionalAmount = numericAmount;
          if (provisionCurrency !== companyCurrency) {
            const [fxRow] = await tx
              .select({ rate: exchangeRates.rate })
              .from(exchangeRates)
              .where(
                and(
                  eq(exchangeRates.baseCurrency, provisionCurrency),
                  eq(exchangeRates.quoteCurrency, companyCurrency),
                  lte(exchangeRates.rateDate, data.eventDate),
                ),
              )
              .orderBy(desc(exchangeRates.rateDate))
              .limit(1);

            if (!fxRow || !Number.isFinite(fxRow.rate) || fxRow.rate <= 0) {
              return fail({
                message: t("errors.currencyMismatch"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            exchangeRate = fxRow.rate;
            functionalAmount =
              Math.round(numericAmount * exchangeRate * 100) / 100;
          }

          const lineValidation = validateJournalLines(
            [
              {
                type: LineType.DEBIT,
                amount: numericAmount,
                currency: provisionCurrency,
                functionalAmount:
                  provisionCurrency !== companyCurrency
                    ? functionalAmount
                    : undefined,
              },
              {
                type: LineType.CREDIT,
                amount: numericAmount,
                currency: provisionCurrency,
                functionalAmount:
                  provisionCurrency !== companyCurrency
                    ? functionalAmount
                    : undefined,
              },
            ],
            companyCurrency,
          );
          if (lineValidation) {
            return fail({
              message:
                lineValidation === "currency"
                  ? t("errors.currencyMismatch")
                  : t("errors.invalidAmount"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const eventId = crypto.randomUUID();
          const entryNumber = await nextJournalEntryNumber(
            tx,
            targetCompanyId,
            eventDateObj,
          );
          const now = new Date();
          const notesTrimmed = data.notes?.trim() || null;
          const journalDescription = `${provision.provisionNumber} [${data.eventType}]: ${provision.title}`;
          const journalMemo = notesTrimmed
            ? `${provision.basisSummary} — ${notesTrimmed}`
            : provision.basisSummary;

          const [journalEntry] = await tx
            .insert(journalEntries)
            .values({
              companyId: targetCompanyId,
              periodId: openPeriod.id,
              entryNumber,
              date: eventDateObj,
              description: journalDescription,
              memo: journalMemo,
              status: JournalEntryStatus.POSTED,
              postedAt: now,
              postedByUserId: userId,
              sourceType: JournalSourceType.MANUAL,
              sourceId: eventId,
              updatedAt: now,
            })
            .returning({
              id: journalEntries.id,
              entryNumber: journalEntries.entryNumber,
            });

          if (!journalEntry) {
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          await tx.insert(journalEntryLines).values([
            {
              journalEntryId: journalEntry.id,
              accountId: debitAccountId,
              type: LineType.DEBIT,
              amount: numericAmount,
              currency: provisionCurrency,
              functionalAmount,
              functionalCurrency: companyCurrency,
              exchangeRate,
              description: `${provision.provisionNumber} ${data.eventType}`,
              sortOrder: 0,
            },
            {
              journalEntryId: journalEntry.id,
              accountId: creditAccountId,
              type: LineType.CREDIT,
              amount: numericAmount,
              currency: provisionCurrency,
              functionalAmount,
              functionalCurrency: companyCurrency,
              exchangeRate,
              description: `${provision.provisionNumber} ${data.eventType}`,
              sortOrder: 1,
            },
          ]);

          const [createdEvent] = await tx
            .insert(accountingProvisionEvents)
            .values({
              id: eventId,
              provisionId: provision.id,
              companyId: targetCompanyId,
              eventType: data.eventType,
              eventDate: data.eventDate,
              amountCents: effectiveAmountCents,
              counterAccountId: storedCounterAccountId,
              journalEntryId: journalEntry.id,
              notes: notesTrimmed,
              idempotencyKey,
              createdByUserId: userId,
            })
            .returning();

          if (!createdEvent) {
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          const nextStatus = deriveProvisionStatus(
            nextOriginalCents,
            nextReleasedCents,
            nextUtilizedCents,
            true,
            data.eventType,
          );
          const nextRemainingCents = computeRemainingProvisionCents(
            nextOriginalCents,
            nextReleasedCents,
            nextUtilizedCents,
          );

          await tx
            .update(accountingProvisions)
            .set({
              originalAmountCents: nextOriginalCents,
              releasedAmountCents: nextReleasedCents,
              utilizedAmountCents: nextUtilizedCents,
              status: nextStatus,
              updatedAt: now,
            })
            .where(eq(accountingProvisions.id, provision.id));

          logger.info("Provision lifecycle event posted", {
            eventId: createdEvent.id,
            provisionId: provision.id,
            provisionNumber: provision.provisionNumber,
            eventType: data.eventType,
            amountCents: effectiveAmountCents,
            journalEntryId: journalEntry.id,
            journalEntryNumber: journalEntry.entryNumber,
            nextStatus,
            companyId: targetCompanyId,
            userId,
          });

          return success({
            eventId: createdEvent.id,
            provisionIdOut: provision.id,
            companyIdOut: provision.companyId,
            provisionNumber: provision.provisionNumber,
            eventTypeOut: createdEvent.eventType,
            eventDateOut: createdEvent.eventDate,
            amountCentsOut: createdEvent.amountCents,
            currency: provisionCurrency,
            counterAccountIdOut: createdEvent.counterAccountId,
            journalEntryId: journalEntry.id,
            journalEntryNumber: journalEntry.entryNumber,
            periodId: openPeriod.id,
            status: nextStatus,
            originalAmountCents: nextOriginalCents,
            releasedAmountCents: nextReleasedCents,
            utilizedAmountCents: nextUtilizedCents,
            remainingAmountCents: nextRemainingCents,
            idempotentReplay: false,
            createdAt: createdEvent.createdAt.toISOString(),
          });
        },
      );
    } catch (error) {
      logger.error("Error executing provision action", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
