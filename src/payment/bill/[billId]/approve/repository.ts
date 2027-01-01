/**
 * Receives supplier bills and posts approved bills to accounts payable.
 */

import "server-only";

import { and, eq, inArray, isNull, sql } from "drizzle-orm";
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
import { z } from "zod";

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  convertToFunctional,
  lookupExchangeRate,
} from "@/chart-of-accounts/exchange-rates/ecb";
import {
  type AutoPostLine,
  postJournalEntry,
} from "@/chart-of-accounts/shared/auto-post";
import {
  ledgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import {
  loadTaxAccounts,
  splitTax,
} from "@/chart-of-accounts/shared/tax-accounts";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import {
  findBankBillStatement,
  hasSupplierBillCandidate,
  readBankBillOrigin,
} from "@/finance/bank/followup/bill-provenance";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { isConfirmedPrepaidSupplierBill } from "@/finance/supplier-evidence/prepaid-bill";
import { mailboxTaxPending } from "@/finance/supplier-evidence/tax-pending";
import { roundMoney } from "@/inventory/stock/valuation-posting";
import { scopedTranslation as billDetailTranslation } from "@/payment/bill/[billId]/get/i18n";
import { scopedTranslation as lineAccountingTranslation } from "@/payment/invoice/line/i18n";
import {
  activeDimensionIds,
  type DimensionShare,
  tagPostedLines,
} from "@/payment/invoice/line/shared/accounting";
import {
  type GrniCleared,
  matchBillLines,
  revalueStock,
  stockValue,
} from "@/purchasing/order/three-way-match";
import { TaxCalculator } from "@/tax/calculator";
import { CompanyTaxRegime } from "@/tax/regime/enum";
import { getCompanyTaxRegime } from "@/tax/regime/policy";
import { reverseChargeDecision } from "@/tax/regime/reverse-charge";

import { paymentBillLines, paymentBills } from "../../../db";
import { BillStatus } from "../../../enum";
import { scopedTranslation as duplicateCopy } from "../../list/i18n";
import { hasPostedBillDuplicate } from "../../shared/duplicates";
import { findExistingBankBookings } from "../../shared/existing-booking";
import { attachBillToExistingBooking } from "../../shared/existing-booking-link";
import {
  pickExistingBooking,
  readExistingBookingLink,
} from "../../shared/existing-booking-match";
import { getBillReverseChargeSupplier } from "../../shared/reverse-charge";
import type {
  BillApprovalTaxInputs,
  BillApproveResponseOutput,
  BillApproveUrlPathParams,
} from "./definition";
import { BillSettlement } from "./enum";
import { scopedTranslation } from "./i18n";

export class BillApproveRepository {
  static async approveBill(
    userId: string,
    urlPathParams: BillApproveUrlPathParams,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    taxInputs: BillApprovalTaxInputs = {},
  ): Promise<ResponseType<BillApproveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [observedBill] = await db
        .select({
          companyId: paymentBills.companyId,
        })
        .from(paymentBills)
        .where(eq(paymentBills.id, urlPathParams.billId))
        .limit(1);

      if (!observedBill) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        observedBill.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      // A failure after any write (stock revaluation, journal entry) rolls
      // the whole approval back: no partial stock or ledger changes.
      return await ledgerTransaction<BillApproveResponseOutput>(async (tx) => {
        const ledgerCompany = await lockLedgerCompany(
          tx,
          observedBill.companyId,
        );
        const functionalCurrency = (
          ledgerCompany?.currency ?? "EUR"
        ).toUpperCase();
        const [bill] = await tx
          .select()
          .from(paymentBills)
          .where(
            and(
              eq(paymentBills.id, urlPathParams.billId),
              eq(paymentBills.companyId, observedBill.companyId),
            ),
          )
          .limit(1)
          .for("update");

        if (!bill) {
          return fail({
            message: t("post.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        if (!(await getDocumentAccess(userId, bill, tx))?.canManage) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        if (mailboxTaxPending(bill.metadata)) {
          return fail({
            message: billDetailTranslation
              .scopedT(locale)
              .t("widget.taxPending"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const expectedStatus = taxInputs.expectedStatus ?? BillStatus.RECEIVED;
        if (bill.status !== expectedStatus || bill.journalEntryId) {
          return fail({
            message: t("statusChanged"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (expectedStatus === BillStatus.PAID) {
          const reason = taxInputs.vatReviewReason?.trim();
          const useSupplierVat = taxInputs.useSupplierVat;
          if (
            useSupplierVat === undefined ||
            !reason ||
            reason.length < 3 ||
            reason.length > 500
          ) {
            return fail({
              message: t("vatReview.reasonRequired"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const link = readExistingBookingLink(bill.metadata);
          const reverseChargeSnapshot = z
            .object({ reverseCharge: z.json() })
            .safeParse(bill.metadata).data?.reverseCharge;
          const [booking] = link
            ? await findExistingBankBookings(tx, bill, link.bankStatementLineId)
            : [];
          if (
            !link ||
            !booking ||
            !bill.billNumber?.trim() ||
            bill.taxAmount <= 0 ||
            (reverseChargeSnapshot !== undefined &&
              reverseChargeSnapshot !== null) ||
            booking.journalEntries.length !== link.journalEntryIds.length ||
            booking.journalEntries.some(
              ({ id }) => !link.journalEntryIds.includes(id),
            )
          ) {
            return fail({
              message: t("vatReview.unavailable"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          const reviews = link.vatReviews ?? [];
          const previous = reviews.at(-1);
          if (
            !previous ||
            previous.useSupplierVat !== useSupplierVat ||
            previous.reason !== reason
          ) {
            const now = new Date();
            const review = {
              useSupplierVat,
              reason,
              reviewedAt: now.toISOString(),
              reviewedBy: userId,
            };
            await tx
              .update(paymentBills)
              .set({
                metadata: sql`jsonb_set(${paymentBills.metadata}, '{settledByExistingBooking,vatReviews}', ${JSON.stringify(
                  [...reviews, review],
                )}::jsonb)`,
                updatedAt: now,
              })
              .where(eq(paymentBills.id, bill.id));
            logger.info("VAT treatment reviewed for a booked supplier bill", {
              billId: bill.id,
              bankStatementLineId: link.bankStatementLineId,
              userId,
              useSupplierVat,
            });
          }
          return success({
            status: BillStatus.PAID,
            journalEntryId: null,
            settlement: BillSettlement.EXISTING_BOOKING,
            usesSupplierVat: useSupplierVat,
          });
        }

        if (bill.total <= 0) {
          return fail({
            message: t("post.errors.billLines"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const status =
          bill.status === BillStatus.DRAFT && !taxInputs.approveNow
            ? BillStatus.RECEIVED
            : BillStatus.APPROVED;
        if (
          status === BillStatus.APPROVED &&
          (await hasPostedBillDuplicate(tx, bill.companyId, bill.id))
        ) {
          return fail({
            message: duplicateCopy
              .scopedT(locale)
              .t("duplicates.postedConflict"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        let reverseCharge = reverseChargeDecision(
          taxInputs.reverseChargeBase,
          taxInputs.reverseChargeRatePercent,
          bill.total,
        );
        if (
          reverseCharge === false ||
          (taxInputs.reverseChargeTaxDate &&
            !Number.isFinite(taxInputs.reverseChargeTaxDate.getTime())) ||
          (reverseCharge && status !== BillStatus.APPROVED)
        ) {
          return fail({
            message: t("reverseCharge.invalid"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const bankOrigin = readBankBillOrigin(bill);
        const missingDocument =
          bankOrigin?.originalSupplierInvoicePending === true;
        // Evidence mode: the bank payment of this invoice is already booked
        // straight to an expense or prepaid account. The invoice becomes the
        // evidence of that booking; nothing is posted a second time. Reverse
        // charge keeps coming from the bank booking of a flagged vendor.
        if (status === BillStatus.APPROVED && !bankOrigin) {
          const pick = pickExistingBooking(
            await findExistingBankBookings(tx, bill),
            taxInputs.existingBankLineId,
          );
          if (pick.kind === "choose") {
            return fail({
              message: t("existingBooking.chooseRequired"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (pick.kind === "unknownChoice") {
            return fail({
              message: t("existingBooking.choiceUnavailable"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (pick.kind === "one") {
            const { candidate } = pick;
            await attachBillToExistingBooking(tx, bill.id, candidate, userId);
            logger.info("AP bill attached to its existing bank booking", {
              billId: bill.id,
              bankStatementLineId: candidate.lineId,
            });
            return success({
              status: BillStatus.PAID,
              journalEntryId: null,
              settlement: BillSettlement.EXISTING_BOOKING,
              existingBooking: {
                bankStatementLineId: candidate.lineId,
                bookedDate: candidate.bookedDate,
                amount: candidate.amount,
                currency: candidate.currency,
                journalNumbers: candidate.journalEntries.flatMap(({ number }) =>
                  number ? [number] : [],
                ),
              },
            });
          }
        }
        if (
          status === BillStatus.APPROVED &&
          missingDocument &&
          (!taxInputs.confirmNoSupplierDocument ||
            bill.billNumber ||
            bill.taxAmount !== 0 ||
            reverseCharge ||
            !(await findBankBillStatement(tx, bill, bankOrigin)))
        ) {
          return fail({
            message: t("supplierDocument.required"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (
          status === BillStatus.APPROVED &&
          !taxInputs.confirmSeparateBankBill &&
          (missingDocument || (!bankOrigin && Boolean(bill.billNumber?.trim())))
        ) {
          const vendor = z
            .object({ vendorId: z.uuid() })
            .safeParse(bill.metadata);
          const possibleDuplicate = await hasSupplierBillCandidate(
            tx,
            {
              companyId: bill.companyId,
              vendorId: vendor.success ? vendor.data.vendorId : null,
              supplierName: bill.supplierName,
              currency: bill.currency,
              total: bill.total,
              date: bill.billDate,
              excludedBillId: bill.id,
            },
            missingDocument ? "numbered-document" : "bank-pending",
          );
          if (possibleDuplicate) {
            return fail({
              message: t("supplierDocument.possibleDuplicate"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
        }
        let deductible = !missingDocument;
        let reverseChargeFiling: {
          eurBase: number;
          eurAmount: number;
          scope: "eu" | "thirdCountry";
          taxDate: string;
        } | null = null;
        let journalEntryId: string | null = null;
        const grniCleared: GrniCleared = [];
        if (status === BillStatus.APPROVED) {
          const [existingPosting] = await tx
            .select({ id: journalEntries.id })
            .from(journalEntries)
            .where(
              and(
                eq(journalEntries.companyId, bill.companyId),
                eq(journalEntries.sourceType, JournalSourceType.AP_BILL),
                eq(journalEntries.sourceId, bill.id),
                inArray(journalEntries.status, [
                  JournalEntryStatus.DRAFT,
                  JournalEntryStatus.POSTED,
                ]),
                isNull(journalEntries.reversalOfId),
              ),
            )
            .limit(1);
          if (existingPosting) {
            return fail({
              message: t("post.errors.existingPosting"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const regime = await getCompanyTaxRegime(
            tx,
            bill.companyId,
            bill.billDate,
          );
          deductible = !regime.exempt && !missingDocument;
          if (regime.code === CompanyTaxRegime.DE_SMALL_BUSINESS) {
            const supplier = await getBillReverseChargeSupplier(tx, bill);
            if (supplier.automatic && !reverseCharge && bill.taxAmount === 0) {
              reverseCharge = reverseChargeDecision(
                Math.round(bill.subtotal * 100) / 100,
                19,
                Math.round(bill.total * 100) / 100,
              );
            }
            if (
              (supplier.automatic &&
                (!supplier.scope || missingDocument || !reverseCharge)) ||
              reverseCharge === false
            ) {
              return fail({
                message: t("reverseCharge.review"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            if (reverseCharge) {
              if (
                !supplier.scope ||
                (bill.currency === "EUR" &&
                  taxInputs.reverseChargeEurBase !== undefined &&
                  taxInputs.reverseChargeEurBase !== reverseCharge.base)
              ) {
                return fail({
                  message: t("reverseCharge.review"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              const eurBase =
                bill.currency === "EUR"
                  ? reverseCharge.base
                  : taxInputs.reverseChargeEurBase;
              if (eurBase === undefined) {
                return fail({
                  message: t("reverseCharge.eurBase"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              const eur = reverseChargeDecision(
                eurBase,
                reverseCharge.ratePercent,
                eurBase,
              );
              if (!eur) {
                return fail({
                  message: t("reverseCharge.invalid"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              reverseChargeFiling = {
                eurBase: eur.base,
                eurAmount: eur.amount,
                scope: supplier.scope,
                taxDate: (taxInputs.reverseChargeTaxDate ?? bill.billDate)
                  .toISOString()
                  .slice(0, 10),
              };
            }
          } else if (reverseCharge) {
            return fail({
              message: t("reverseCharge.invalid"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const billLines = await tx
            .select()
            .from(paymentBillLines)
            .where(eq(paymentBillLines.billId, bill.id))
            .orderBy(paymentBillLines.sortOrder, paymentBillLines.id);
          const lineTaxUnits = billLines.reduce(
            (total, line) => total + Math.round(line.taxAmount * 10_000),
            0,
          );
          const lineGrossUnits = billLines.reduce(
            (total, line) => total + Math.round(line.lineTotal * 10_000),
            0,
          );
          if (
            billLines.length > 0 &&
            (lineTaxUnits !== Math.round(bill.taxAmount * 10_000) ||
              lineGrossUnits !== Math.round(bill.total * 10_000) ||
              lineGrossUnits - lineTaxUnits !==
                Math.round(bill.subtotal * 10_000))
          ) {
            return fail({
              message: t("post.errors.lineTotalsReview"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          const explicitAccountIds = billLines.flatMap(({ expenseAccountId }) =>
            expenseAccountId ? [expenseAccountId] : [],
          );
          const expenseAccounts = explicitAccountIds.length
            ? await tx
                .select({
                  id: accountNodes.id,
                  type: accountNodes.type,
                  subtype: accountNodes.subtype,
                })
                .from(accountNodes)
                .where(
                  and(
                    inArray(accountNodes.id, explicitAccountIds),
                    eq(accountNodes.companyId, bill.companyId),
                    eq(accountNodes.isActive, true),
                    eq(accountNodes.isPostable, true),
                  ),
                )
                .orderBy(accountNodes.id)
                .for("share")
            : [];
          const expenseAccountIds = new Set<string>();
          for (const account of expenseAccounts) {
            if (
              account.type === AccountType.EXPENSE ||
              (account.type === AccountType.ASSET &&
                account.subtype === AccountSubtype.PREPAID &&
                (await isConfirmedPrepaidSupplierBill(tx, bill, account.id)))
            ) {
              expenseAccountIds.add(account.id);
            }
          }
          if (
            billLines.length === 0 ||
            (missingDocument &&
              (billLines.length !== 1 ||
                billLines[0]?.expenseAccountId !==
                  bankOrigin.expenseAccountId ||
                billLines[0]?.lineTotal !== bill.total)) ||
            billLines.some(
              ({ expenseAccountId, lineTotal, taxAmount }) =>
                (expenseAccountId !== null &&
                  !expenseAccountIds.has(expenseAccountId)) ||
                taxAmount < 0 ||
                lineTotal < taxAmount,
            )
          ) {
            return fail({
              message: t("post.errors.billLines"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          // Three-way match: PO-linked lines clear GRNI at receipt cost.
          const match = await matchBillLines(tx, {
            companyId: bill.companyId,
            billId: bill.id,
            currency: bill.currency,
            lines: billLines,
            acceptPriceDifference: taxInputs.acceptPriceDifference === true,
          });
          if ("issue" in match) {
            return fail({
              message: t(`threeWayMatch.${match.issue.kind}`, {
                line: match.issue.description,
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const matchedByLine = new Map(
            match.matched.map((matched) => [matched.billLineId, matched]),
          );
          let rate: number | null = null;
          if (
            matchedByLine.size > 0 &&
            bill.currency.toUpperCase() !== functionalCurrency
          ) {
            rate =
              (
                await lookupExchangeRate(
                  tx,
                  bill.currency,
                  functionalCurrency,
                  bill.billDate,
                  bill.companyId,
                )
              )?.rate ?? null;
            if (!rate || !Number.isFinite(rate) || rate <= 0) {
              return fail({
                message: t("threeWayMatch.missingRate"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
          }
          const toFunctional = (amount: number): number =>
            rate === null ? amount : convertToFunctional(amount, rate);

          const lineDimensionIds = billLines.flatMap(({ dimensionId }) =>
            dimensionId ? [dimensionId] : [],
          );
          const activeDimensions = await activeDimensionIds(
            tx,
            bill.companyId,
            lineDimensionIds,
          );
          if (lineDimensionIds.some((id) => !activeDimensions.has(id))) {
            return fail({
              message: lineAccountingTranslation
                .scopedT(locale)
                .t("errors.dimension"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          // Each bill line keeps its own expense debit, so lines on the same
          // account with different dimensions stay apart.
          const dimensionTags = new Map<number, DimensionShare[]>();
          const lines: AutoPostLine[] = [];
          for (const line of billLines) {
            const net = TaxCalculator.roundToFour(
              deductible ? line.lineTotal - line.taxAmount : line.lineTotal,
            );
            const matched = matchedByLine.get(line.id);
            const matchedNet = matched
              ? TaxCalculator.roundToFour(net * matched.grniShare)
              : 0;
            const expenseNet = TaxCalculator.roundToFour(net - matchedNet);
            if (expenseNet > 0) {
              if (line.dimensionId) {
                dimensionTags.set(lines.length, [
                  { dimensionId: line.dimensionId, percentage: 100 },
                ]);
              }
              lines.push({
                subtype: AccountSubtype.OPEX,
                accountNodeId: line.expenseAccountId ?? undefined,
                type: LineType.DEBIT,
                amount: expenseNet,
                currency: bill.currency,
                description: line.description,
              });
            }
            if (!matched) {
              continue;
            }
            lines.push({
              subtype: AccountSubtype.GOODS_RECEIVED_NOT_INVOICED,
              type: LineType.DEBIT,
              amount: matched.grniAmount,
              currency: functionalCurrency,
              description: line.description,
            });
            // Price difference: on-hand share revalues Inventory, the rest is
            // COGS. A decrease never takes more than the stock is worth.
            const difference = TaxCalculator.roundToFour(
              toFunctional(matchedNet) - matched.grniAmount,
            );
            const onHandDifference = roundMoney(
              difference * matched.inventoryShare,
            );
            const inventoryDifference =
              onHandDifference < 0
                ? Math.max(
                    onHandDifference,
                    -(await stockValue(tx, matched.stock)),
                  )
                : onHandDifference;
            const cogsDifference = TaxCalculator.roundToFour(
              difference - inventoryDifference,
            );
            for (const [subtype, amount] of [
              [AccountSubtype.INVENTORY, inventoryDifference],
              [AccountSubtype.COGS, cogsDifference],
            ] as const) {
              if (amount !== 0) {
                lines.push({
                  subtype,
                  type: amount > 0 ? LineType.DEBIT : LineType.CREDIT,
                  amount: Math.abs(amount),
                  currency: functionalCurrency,
                  description: t("threeWayMatch.priceDifferenceLine", {
                    line: line.description,
                  }),
                });
              }
            }
            await revalueStock(tx, matched.stock, inventoryDifference);
            grniCleared.push({
              poLineId: matched.poLineId,
              quantity: matched.grniQuantity,
              amount: matched.grniAmount,
              inventoryQuantity: matched.inventoryQuantity,
            });
          }
          const taxAccounts = await loadTaxAccounts(tx, bill.companyId);
          if (deductible && bill.taxAmount > 0) {
            for (const { accountNodeId, part } of splitTax(
              billLines.map((line) => ({
                accountNodeId: taxAccounts?.purchaseTax(line.taxRate),
                weight: Math.round(line.taxAmount * 10_000),
              })),
              Math.round(bill.taxAmount * 10_000),
            )) {
              lines.push({
                subtype: AccountSubtype.VAT_RECEIVABLE,
                accountNodeId,
                type: LineType.DEBIT,
                amount: part / 10_000,
                currency: bill.currency,
                description: "VAT receivable",
              });
            }
          }
          if (reverseChargeFiling) {
            lines.push(
              {
                subtype: AccountSubtype.OPEX,
                type: LineType.DEBIT,
                amount: reverseChargeFiling.eurAmount,
                currency: "EUR",
                description: t("reverseCharge.cost"),
              },
              {
                subtype: AccountSubtype.VAT_PAYABLE,
                accountNodeId: taxAccounts?.reverseChargeTax,
                type: LineType.CREDIT,
                amount: reverseChargeFiling.eurAmount,
                currency: "EUR",
                description: t("reverseCharge.title"),
              },
            );
          }
          lines.push({
            subtype: AccountSubtype.ACCOUNTS_PAYABLE,
            type: LineType.CREDIT,
            amount: bill.total,
            currency: bill.currency,
            description: bill.supplierName,
          });
          if (rate !== null) {
            // Foreign bill with GRNI in functional currency: translate every
            // line explicitly; the payable takes the rounding so it balances.
            let balanceUnits = 0;
            for (const line of lines.slice(0, -1)) {
              const functionalAmount =
                line.currency.toUpperCase() === functionalCurrency
                  ? line.amount
                  : toFunctional(line.amount);
              line.functionalAmount = functionalAmount;
              line.functionalCurrency = functionalCurrency;
              line.exchangeRate =
                line.currency.toUpperCase() === functionalCurrency ? 1 : rate;
              balanceUnits +=
                (line.type === LineType.DEBIT ? 1 : -1) *
                Math.round(functionalAmount * 10_000);
            }
            const payable = lines.at(-1);
            if (payable) {
              payable.functionalAmount = balanceUnits / 10_000;
              payable.functionalCurrency = functionalCurrency;
              payable.exchangeRate = rate;
            }
          }

          journalEntryId = await postJournalEntry(
            {
              companyId: bill.companyId,
              date: bill.billDate,
              description: `AP bill: ${bill.supplierName}`,
              sourceType: JournalSourceType.AP_BILL,
              sourceId: bill.id,
              postedByUserId: userId,
              lines,
              logger,
            },
            tx,
          );
          if (!journalEntryId) {
            return fail({
              message: t("post.errors.posting"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          await tagPostedLines(tx, {
            companyId: bill.companyId,
            journalEntryId,
            userId,
            tags: dimensionTags,
          });
        }

        await tx
          .update(paymentBills)
          .set({
            status,
            journalEntryId,
            updatedAt: new Date(),
            ...(status === BillStatus.APPROVED
              ? {
                  metadata: sql`coalesce(${paymentBills.metadata}, '{}'::jsonb) || ${JSON.stringify(
                    {
                      inputVatDeductible: deductible,
                      ...(grniCleared.length > 0
                        ? {
                            grniCleared,
                            priceDifferenceAccepted:
                              taxInputs.acceptPriceDifference === true,
                          }
                        : {}),
                      reverseCharge: reverseCharge
                        ? { ...reverseCharge, ...reverseChargeFiling }
                        : null,
                      ...(taxInputs.confirmSeparateBankBill
                        ? {
                            separateBankChargeConfirmedAt:
                              new Date().toISOString(),
                            separateBankChargeConfirmedBy: userId,
                          }
                        : {}),
                      ...(missingDocument
                        ? {
                            noSupplierDocumentConfirmedAt:
                              new Date().toISOString(),
                            noSupplierDocumentConfirmedBy: userId,
                          }
                        : {}),
                    },
                  )}::jsonb`,
                }
              : {}),
          })
          .where(eq(paymentBills.id, bill.id));

        logger.info("AP bill status advanced", {
          billId: bill.id,
          from: bill.status,
          to: status,
          journalEntryId,
        });

        return success({
          status,
          journalEntryId,
          settlement:
            status === BillStatus.APPROVED ? BillSettlement.LEDGER : undefined,
          existingBooking: null,
        });
      });
    } catch (error) {
      logger.error("Failed to approve AP bill", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
