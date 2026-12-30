/**
 * Supplier Credit Note Refund Repository
 * The supplier pays remaining credit back: Dr bank / Cr payables
 * (AP_CREDIT_REFUND, source = note id). Foreign notes clear payables at the
 * note's rate and book the realized FX difference.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes, journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import { buildSettlementLines, toUnits } from "@/payment/settlement";

import { vendorCreditAllocations } from "../../db";
import { VendorCreditAllocationKind, VendorCreditStatus } from "../../enum";
import {
  failWith,
  noteRemainingUnits,
  readNoteState,
  withNoteForWrite,
} from "../../shared";
import type {
  VendorCreditRefundRequestOutput,
  VendorCreditRefundResponseOutput,
} from "./definition";

export class VendorCreditRefundRepository {
  static async run(
    creditNoteId: string,
    userId: string,
    data: VendorCreditRefundRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditRefundResponseOutput>> {
    try {
      const requested =
        data.amount === undefined ? undefined : toUnits(data.amount);
      if (
        requested === null ||
        requested === 0 ||
        (requested ?? 0) % 100 !== 0
      ) {
        return failWith(
          locale,
          "errors.amountInvalid",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      return await withNoteForWrite(
        creditNoteId,
        userId,
        logger,
        locale,
        async (tx, note, functionalCurrency) => {
          if (
            note.status !== VendorCreditStatus.POSTED ||
            !note.journalEntryId
          ) {
            return failWith(
              locale,
              "errors.notPosted",
              ErrorResponseTypes.CONFLICT,
            );
          }
          const remainingUnits = await noteRemainingUnits(tx, note);
          const units = requested ?? remainingUnits;
          if (units <= 0 || units > remainingUnits) {
            return failWith(
              locale,
              "errors.amountTooHigh",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          if (data.accountNodeId) {
            const [account] = await tx
              .select({ id: accountNodes.id })
              .from(accountNodes)
              .where(
                and(
                  eq(accountNodes.id, data.accountNodeId),
                  eq(accountNodes.companyId, note.companyId),
                  eq(accountNodes.isActive, true),
                  eq(accountNodes.isPostable, true),
                  inArray(accountNodes.subtype, [
                    AccountSubtype.BANK,
                    AccountSubtype.CASH,
                  ]),
                ),
              )
              .limit(1);
            if (!account) {
              return failWith(
                locale,
                "errors.refundAccount",
                ErrorResponseTypes.VALIDATION_ERROR,
              );
            }
          }

          const [payable] = await tx
            .select({
              accountId: journalEntryLines.accountId,
              amount: journalEntryLines.amount,
              functionalAmount: journalEntryLines.functionalAmount,
              exchangeRate: journalEntryLines.exchangeRate,
            })
            .from(journalEntryLines)
            .innerJoin(
              accountNodes,
              eq(accountNodes.id, journalEntryLines.accountId),
            )
            .where(
              and(
                eq(journalEntryLines.journalEntryId, note.journalEntryId),
                eq(journalEntryLines.type, LineType.DEBIT),
                eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_PAYABLE),
                eq(accountNodes.companyId, note.companyId),
              ),
            )
            .limit(1);
          if (!payable) {
            return failWith(
              locale,
              "errors.originalPosting",
              ErrorResponseTypes.CONFLICT,
            );
          }

          const refundDate = data.refundDate ?? new Date();
          let historicalRate: number | undefined;
          let settlementRate: number | undefined;
          if (note.currency.toUpperCase() !== functionalCurrency) {
            // The booked functional amount, not the rounded input rate, is
            // what the payable carries; a multi-line note drifts otherwise.
            historicalRate =
              payable.functionalAmount !== null && payable.amount > 0
                ? payable.functionalAmount / payable.amount
                : (payable.exchangeRate ?? undefined);
            settlementRate = (
              await lookupExchangeRate(
                tx,
                note.currency,
                functionalCurrency,
                refundDate,
                note.companyId,
              )
            )?.rate;
            if (historicalRate === undefined || settlementRate === undefined) {
              return failWith(
                locale,
                "errors.missingRate",
                ErrorResponseTypes.VALIDATION_ERROR,
              );
            }
          }

          // Side "AR" = money comes in: debit bank, credit the control account.
          const lines = buildSettlementLines({
            side: "AR",
            currency: note.currency,
            functionalCurrency,
            controlAccountId: payable.accountId,
            bankOrCashSubtype: AccountSubtype.BANK,
            bankOrCashFallbackSubtype: AccountSubtype.CASH,
            bankOrCashAccountId: data.accountNodeId,
            cashUnits: units,
            controlUnits: units,
            historicalRate,
            settlementRate,
          });
          const journalEntryId = lines
            ? await postJournalEntry(
                {
                  companyId: note.companyId,
                  date: refundDate,
                  description: [
                    `AP credit refund: ${note.supplierName} ${note.creditNoteNumber}`,
                    data.reference,
                  ]
                    .filter(Boolean)
                    .join(" · "),
                  sourceType: JournalSourceType.AP_CREDIT_REFUND,
                  sourceId: note.id,
                  postedByUserId: userId,
                  lines,
                  logger,
                },
                tx,
              )
            : null;
          if (!journalEntryId) {
            return failWith(
              locale,
              "errors.posting",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          await tx.insert(vendorCreditAllocations).values({
            companyId: note.companyId,
            creditNoteId: note.id,
            kind: VendorCreditAllocationKind.REFUND,
            amount: units / 10_000,
            journalEntryId,
            allocatedAt: refundDate,
            createdByUserId: userId,
          });
          logger.info("Supplier credit refunded", {
            creditNoteId: note.id,
            journalEntryId,
            amount: units / 10_000,
          });
          return success({ note: await readNoteState(tx, note.id) });
        },
      );
    } catch (error) {
      logger.error("Failed to book supplier credit refund", parseError(error));
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
