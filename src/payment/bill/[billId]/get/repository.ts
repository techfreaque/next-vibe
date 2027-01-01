/**
 * AP Bill Get Repository
 * Retrieves a single bill with all line items
 */

import "server-only";

import {
  and,
  desc,
  eq,
  getTableColumns,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { everydayCosts } from "@/chart-of-accounts/account/everyday-costs/everyday-costs";
import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { scopedTranslation as accountingTranslation } from "@/chart-of-accounts/i18n";
import { templateAccountLabel } from "@/chart-of-accounts/templates/labels";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import {
  findBankBillStatement,
  hasSupplierBillCandidate,
  readBankBillOrigin,
} from "@/finance/bank/followup/bill-provenance";
import { accountingOriginals } from "@/finance/document-archive/db";
import { getBillPaymentsSubquery } from "@/finance/document-balance";
import {
  canManageCompanyDocuments,
  getDocumentCompanies,
} from "@/finance/document-company-scope";
import {
  awaitingSupplierBankPayment,
  supplierPaymentReceipt,
} from "@/finance/supplier-evidence/awaiting-bank";
import { mailboxTaxPending } from "@/finance/supplier-evidence/tax-pending";
import { BillStatus } from "@/payment/enum";
import { lastDiscountDay } from "@/payment/payment-terms/early-discount";
import {
  decimalToUnits,
  isResidualLine,
  unitsToAmount,
} from "@/payment/settlement";
import { readBillCreditHeadroom } from "@/payment/vendor-credit/shared";
import { purchaseOrderLines, purchaseOrders } from "@/purchasing/db";
import { reviewVendorTierPrices } from "@/purchasing/vendor-price/shared";
import { getLineSettlementPolicy } from "@/tax/line-settlement";
import { CompanyTaxRegime } from "@/tax/regime/enum";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import { paymentBillLines, paymentBills } from "../../../db";
import {
  billLinesMatchHeader,
  hasBillSourceEvidence,
} from "../../create/amounts";
import { findPayingRuns } from "../../payment-batch/check-payments";
import {
  billActualCost,
  billCreditAmounts,
  readBillCreditNotes,
  readBillWriteOffUnits,
} from "../../shared/credit-cost";
import { loadBillDiscount, readMissedDiscount } from "../../shared/discount";
import { readBillDuplicates } from "../../shared/duplicates";
import { findExistingBankBookings } from "../../shared/existing-booking";
import {
  pickExistingBooking,
  readExistingBookingLink,
} from "../../shared/existing-booking-match";
import { owedBill } from "../../shared/overdue";
import { getBillReverseChargeSupplier } from "../../shared/reverse-charge";
import { readVatCorrection } from "../../shared/vat-correction";
import type { BillGetResponseOutput, BillGetUrlPathParams } from "./definition";
import { ExistingBookingState } from "./enum";
import { scopedTranslation } from "./i18n";

export class BillGetRepository {
  /**
   * The already booked bank payment this bill is (or will be) attached to as
   * evidence, so the bill page can say that nothing is booked twice.
   */
  private static async existingBooking(
    bill: typeof paymentBills.$inferSelect,
    canPreview: boolean,
  ): Promise<BillGetResponseOutput["existingBooking"]> {
    const link = readExistingBookingLink(bill.metadata);
    if (link) {
      const numbers = await db
        .select({ number: journalEntries.entryNumber })
        .from(journalEntries)
        .where(
          and(
            eq(journalEntries.companyId, bill.companyId),
            inArray(journalEntries.id, link.journalEntryIds),
          ),
        );
      return {
        state: ExistingBookingState.LINKED,
        bookedDate: link.bookedDate,
        amount: link.amount,
        currency: link.currency,
        journalNumbers: numbers.map(({ number }) => number),
        usesSupplierVat: link.vatReviews?.at(-1)?.useSupplierVat,
        candidates: [],
      };
    }
    if (
      !canPreview ||
      (bill.status !== BillStatus.DRAFT && bill.status !== BillStatus.RECEIVED)
    ) {
      return null;
    }
    const pick = pickExistingBooking(await findExistingBankBookings(db, bill));
    if (pick.kind === "one") {
      const { candidate } = pick;
      return {
        state: ExistingBookingState.ON_APPROVAL,
        bookedDate: candidate.bookedDate,
        amount: candidate.amount,
        currency: candidate.currency,
        journalNumbers: candidate.journalEntries.flatMap(({ number }) =>
          number ? [number] : [],
        ),
        candidates: [],
      };
    }
    if (pick.kind !== "choose") {
      return null;
    }
    const [first] = pick.candidates;
    return first
      ? {
          state: ExistingBookingState.CHOOSE,
          bookedDate: first.bookedDate,
          amount: first.amount,
          currency: first.currency,
          journalNumbers: [],
          candidates: pick.candidates.map((candidate) => ({
            lineId: candidate.lineId,
            bookedDate: candidate.bookedDate,
            amount: candidate.amount,
            currency: candidate.currency,
            counterparty: candidate.counterparty,
          })),
        }
      : null;
  }

  private static async reviewTierPrices(
    bill: typeof paymentBills.$inferSelect,
    lines: (typeof paymentBillLines.$inferSelect)[],
    vendorId: string,
  ): Promise<Map<string, number>> {
    const linkedIds = lines.flatMap(({ purchaseOrderLineId }) =>
      purchaseOrderLineId ? [purchaseOrderLineId] : [],
    );
    const orderLines =
      bill.purchaseOrderId && linkedIds.length > 0
        ? await db
            .select({
              id: purchaseOrderLines.id,
              productId: purchaseOrderLines.productId,
              quantity: purchaseOrderLines.quantity,
            })
            .from(purchaseOrderLines)
            .innerJoin(
              purchaseOrders,
              eq(purchaseOrders.id, purchaseOrderLines.poId),
            )
            .where(
              and(
                inArray(purchaseOrderLines.id, linkedIds),
                eq(purchaseOrders.id, bill.purchaseOrderId),
                eq(purchaseOrders.companyId, bill.companyId),
                eq(purchaseOrders.vendorId, vendorId),
                eq(purchaseOrders.currency, bill.currency),
              ),
            )
        : [];
    const orderByLine = new Map(orderLines.map((line) => [line.id, line]));

    return await reviewVendorTierPrices(
      db,
      { companyId: bill.companyId, vendorId, currency: bill.currency },
      lines.flatMap((line) => {
        if (!line.purchaseOrderLineId) {
          return [line];
        }
        // A partial bill inherits the tier of the original ordered quantity.
        const orderLine = orderByLine.get(line.purchaseOrderLineId);
        return orderLine &&
          (!line.productId || line.productId === orderLine.productId)
          ? [
              {
                ...line,
                productId: orderLine.productId,
                quantity: orderLine.quantity,
              },
            ]
          : [];
      }),
    );
  }

  static async getBill(
    userId: string,
    urlPathParams: BillGetUrlPathParams,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<BillGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [bill] = await db
        .select({
          ...getTableColumns(paymentBills),
          supplierPaid: supplierPaymentReceipt(),
          awaitingBank: awaitingSupplierBankPayment(),
        })
        .from(paymentBills)
        .where(eq(paymentBills.id, urlPathParams.billId))
        .limit(1);

      if (!bill) {
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Verify company membership
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        bill.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const [company] = await getDocumentCompanies(userId, bill.companyId);
      if (!company) {
        return fail({
          message: t("get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const lineRows = await db
        .select({
          line: paymentBillLines,
          account: {
            id: accountNodes.id,
            name: accountNodes.name,
            code: accountNodes.code,
            type: accountNodes.type,
            subtype: accountNodes.subtype,
          },
        })
        .from(paymentBillLines)
        .leftJoin(
          accountNodes,
          and(
            eq(accountNodes.id, paymentBillLines.expenseAccountId),
            eq(accountNodes.companyId, bill.companyId),
          ),
        )
        .where(eq(paymentBillLines.billId, bill.id))
        .orderBy(paymentBillLines.sortOrder);
      const lines = lineRows.map(({ line, account }) => {
        if (!account) {
          return { ...line, expenseCategory: undefined };
        }
        const name = templateAccountLabel(
          company.country,
          account.code,
          account.name,
          locale,
        );
        // A broad expense account can cover several everyday kinds of cost.
        const examples = everydayCosts(
          [{ ...account, name }],
          locale,
        ).describedExamples(account.id, line.description);
        return {
          ...line,
          expenseCategory:
            examples && examples !== name ? `${examples} · ${name}` : name,
        };
      });

      const journalReferences =
        bill.journalEntryId || bill.status === BillStatus.PAID
          ? await db
              .select({
                id: journalEntries.id,
                number: journalEntries.entryNumber,
                sourceType: journalEntries.sourceType,
              })
              .from(journalEntries)
              .where(
                and(
                  eq(journalEntries.companyId, bill.companyId),
                  eq(journalEntries.sourceId, bill.id),
                  isNull(journalEntries.reversalOfId),
                  inArray(journalEntries.status, [
                    JournalEntryStatus.POSTED,
                    JournalEntryStatus.REVERSED,
                  ]),
                  or(
                    bill.journalEntryId
                      ? and(
                          eq(journalEntries.id, bill.journalEntryId),
                          eq(
                            journalEntries.sourceType,
                            JournalSourceType.AP_BILL,
                          ),
                        )
                      : undefined,
                    bill.status === BillStatus.PAID
                      ? eq(
                          journalEntries.sourceType,
                          JournalSourceType.AP_PAYMENT,
                        )
                      : undefined,
                  ),
                ),
              )
              .orderBy(
                sql`CASE WHEN ${journalEntries.sourceType} = ${JournalSourceType.AP_BILL} THEN 0 ELSE 1 END`,
              )
              .limit(3)
          : [];
      const approval = journalReferences.find(
        ({ sourceType }) => sourceType === JournalSourceType.AP_BILL,
      );
      const payments = journalReferences.filter(
        ({ sourceType }) => sourceType === JournalSourceType.AP_PAYMENT,
      );
      const payment = payments.length === 1 ? payments[0] : undefined;
      // Every payment posting (cash, write-off, advance use) with its
      // reversal state, so each one can be undone on its own.
      const paymentJournals =
        bill.status === BillStatus.APPROVED || bill.status === BillStatus.PAID
          ? await db
              .select({
                id: journalEntries.id,
                number: journalEntries.entryNumber,
                date: journalEntries.date,
                reversedById: journalEntries.reversedById,
              })
              .from(journalEntries)
              .where(
                and(
                  eq(journalEntries.companyId, bill.companyId),
                  eq(journalEntries.sourceId, bill.id),
                  eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
                  isNull(journalEntries.reversalOfId),
                  inArray(journalEntries.status, [
                    JournalEntryStatus.POSTED,
                    JournalEntryStatus.REVERSED,
                  ]),
                ),
              )
              .orderBy(journalEntries.date, journalEntries.entryNumber)
          : [];

      const paymentLines = paymentJournals.length
        ? await db
            .select({
              entryId: journalEntryLines.journalEntryId,
              amount: journalEntryLines.amount,
              currency: journalEntryLines.currency,
              type: journalEntryLines.type,
              description: journalEntryLines.description,
              accountType: accountNodes.type,
              subtype: accountNodes.subtype,
              accountName: accountNodes.name,
              accountCode: accountNodes.code,
            })
            .from(journalEntryLines)
            .innerJoin(
              accountNodes,
              and(
                eq(accountNodes.id, journalEntryLines.accountId),
                eq(accountNodes.companyId, bill.companyId),
              ),
            )
            .where(
              inArray(
                journalEntryLines.journalEntryId,
                paymentJournals.map(({ id }) => id),
              ),
            )
        : [];
      const linesByPayment = Map.groupBy(paymentLines, (line) => line.entryId);

      // Partial payments, write-offs and bank splits all count here.
      const settles =
        bill.status === BillStatus.APPROVED || bill.status === BillStatus.PAID;
      const billPayments = getBillPaymentsSubquery(
        db,
        bill.companyId,
        bill.currency,
      );
      const [paidRow] = settles
        ? await db
            .select({ paid: billPayments.paid })
            .from(billPayments)
            .where(sql`${billPayments.billId} = ${bill.id}`)
        : [];
      const paidUnits = decimalToUnits(paidRow?.paid ?? null);
      // Supplier credit notes for this bill: the note it corrects and every
      // note with credit set against it (live allocations count as settled).
      const creditRows = await readBillCreditNotes([bill.id]);
      const creditedUnits = settles
        ? creditRows.reduce(
            (sum, row) => sum + decimalToUnits(row.allocated),
            0,
          )
        : 0;
      const totalUnits = decimalToUnits(bill.total);
      const { costCreditUnits, refundedUnits } = billCreditAmounts(
        bill,
        creditRows,
      );
      const showCostSummary =
        settles && (costCreditUnits > 0 || creditedUnits > 0);
      const writtenOffUnits = showCostSummary
        ? ((await readBillWriteOffUnits([bill.id])).get(bill.id) ?? 0)
        : 0;

      const discountUnits = settles
        ? ((await readBillWriteOffUnits([bill.id], db, ["discount"])).get(
            bill.id,
          ) ?? 0)
        : 0;
      const missedDiscount =
        bill.status === BillStatus.APPROVED && paidUnits > creditedUnits
          ? await readMissedDiscount(db, bill, Math.round(creditedUnits / 100))
          : undefined;

      const taxSnapshot = z
        .object({
          inputVatDeductible: z.boolean().optional(),
          reverseCharge: z
            .object({
              base: z.number(),
              ratePercent: z.number(),
              amount: z.number(),
              eurBase: z.number().optional(),
              eurAmount: z.number().optional(),
            })
            .nullish(),
        })
        .safeParse(bill.metadata);
      const canManage = canManageCompanyDocuments(authResult.data.role);
      const archivedOriginals = canManage
        ? await db
            .select({
              id: accountingOriginals.id,
              filename: accountingOriginals.filename,
              mimeType: accountingOriginals.mimeType,
            })
            .from(accountingOriginals)
            .where(
              and(
                eq(accountingOriginals.companyId, bill.companyId),
                eq(accountingOriginals.billId, bill.id),
              ),
            )
            .orderBy(desc(accountingOriginals.sequence))
            .limit(1)
        : [];
      const duplicates = canManage
        ? await readBillDuplicates(db, {
            companyId: bill.companyId,
            billIds: [bill.id],
            limit: 5,
          })
        : undefined;
      const bankOrigin = readBankBillOrigin(bill);
      const bankStatement =
        canManage && bankOrigin
          ? await findBankBillStatement(db, bill, bankOrigin)
          : undefined;
      const bankSupplierDocument = bankOrigin?.originalSupplierInvoicePending
        ? "missing"
        : bankOrigin?.supplierDocumentLinkedAfterPosting
          ? "linkedAfterPosting"
          : undefined;
      const vendor = z.object({ vendorId: z.uuid() }).safeParse(bill.metadata);
      const tierVendorId =
        bill.vendorId ?? (vendor.success ? vendor.data.vendorId : undefined);
      const supplierBalance = bill.supplierName
        ? (
            await db
              .select({
                open: sql<string>`coalesce(sum(greatest(0, ${paymentBills.total} - coalesce(${billPayments.paid}, 0))), 0)`,
              })
              .from(paymentBills)
              .leftJoin(
                billPayments,
                sql`${billPayments.billId} = ${paymentBills.id}`,
              )
              .where(
                and(
                  eq(paymentBills.companyId, bill.companyId),
                  eq(paymentBills.currency, bill.currency),
                  owedBill(),
                  // Without a contact the name is all there is.
                  tierVendorId
                    ? eq(paymentBills.vendorId, tierVendorId)
                    : eq(paymentBills.supplierName, bill.supplierName),
                ),
              )
          )[0]
        : undefined;
      const openCents = Math.round(Math.max(0, totalUnits - paidUnits) / 100);
      const discountOffer =
        bill.status === BillStatus.APPROVED && openCents > 0
          ? await loadBillDiscount(db, bill, openCents)
          : null;
      const run =
        bill.status === BillStatus.APPROVED && openCents > 0
          ? (
              await db.transaction((tx) =>
                findPayingRuns(
                  tx,
                  bill.companyId,
                  new Map([[bill.id, openCents]]),
                ),
              )
            ).get(bill.id)
          : undefined;
      const tierDifferences = tierVendorId
        ? await BillGetRepository.reviewTierPrices(bill, lines, tierVendorId)
        : undefined;
      // A draft can be approved in one step, so it needs the same checks.
      const awaitsApproval =
        bill.status === BillStatus.DRAFT || bill.status === BillStatus.RECEIVED;
      const possibleBankDuplicate =
        canManage &&
        awaitsApproval &&
        (bankSupplierDocument === "missing" ||
          (!bankOrigin && Boolean(bill.billNumber?.trim()))) &&
        (await hasSupplierBillCandidate(
          db,
          {
            companyId: bill.companyId,
            vendorId: vendor.success ? vendor.data.vendorId : null,
            supplierName: bill.supplierName,
            currency: bill.currency,
            total: bill.total,
            date: bill.billDate,
            excludedBillId: bill.id,
          },
          bankSupplierDocument === "missing"
            ? "numbered-document"
            : "bank-pending",
        ));
      const canRecordReverseCharge =
        canManage &&
        bankSupplierDocument !== "missing" &&
        awaitsApproval &&
        (await getCompanyTaxRegime(db, bill.companyId, bill.billDate)).code ===
          CompanyTaxRegime.DE_SMALL_BUSINESS;
      const pendingTax = mailboxTaxPending(bill.metadata);
      const existingBooking = await BillGetRepository.existingBooking(
        bill,
        canManage && !bankOrigin,
      );
      const reviewLineTotals =
        canManage &&
        bill.status === BillStatus.DRAFT &&
        !pendingTax &&
        !hasBillSourceEvidence(bill.metadata) &&
        !billLinesMatchHeader(bill, lines);
      return success({
        id: bill.id,
        original: archivedOriginals[0],
        taxPending: Boolean(pendingTax),
        existingBooking,
        lineReviewRequired: reviewLineTotals,
        taxReviewId: canManage ? pendingTax?.reviewId : undefined,
        companyName: company.name,
        canManage,
        duplicateCandidates: duplicates?.pairs,
        hasMoreDuplicates: duplicates?.hasMore,
        canRecordReverseCharge,
        automaticReverseCharge:
          canRecordReverseCharge &&
          (await getBillReverseChargeSupplier(db, bill)).automatic,
        bankSupplierDocument,
        bankBookedDate: bankStatement?.bookedDate,
        possibleBankDuplicate,
        purchaseOrderId: bill.purchaseOrderId,
        bankVendorId: canManage ? bankOrigin?.vendorId : undefined,
        bankExpenseAccountId: canManage
          ? bankOrigin?.expenseAccountId
          : undefined,
        inputVatDeductible: taxSnapshot.success
          ? (taxSnapshot.data.inputVatDeductible ?? null)
          : null,
        reverseCharge: taxSnapshot.success
          ? (taxSnapshot.data.reverseCharge ?? null)
          : null,
        companyId: bill.companyId,
        supplierName: bill.supplierName,
        supplierVatNumber: bill.supplierVatNumber,
        billNumber: bill.billNumber,
        billDate: bill.billDate,
        dueDate:
          bill.supplierPaid || bill.status === BillStatus.PAID
            ? null
            : bill.dueDate,
        awaitingBank: bill.awaitingBank,
        currency: bill.currency,
        lineSettlement: getLineSettlementPolicy(bill.currency, bill.metadata),
        canEditLines:
          canManage &&
          bill.status === BillStatus.DRAFT &&
          !bill.journalEntryId &&
          !hasBillSourceEvidence(bill.metadata) &&
          !reviewLineTotals,
        subtotal: pendingTax ? null : bill.subtotal,
        taxAmount: pendingTax ? null : bill.taxAmount,
        total: bill.total,
        status: bill.status,
        notes: bill.notes,
        journalEntryId: approval?.id ?? null,
        approvalJournal: approval && {
          id: approval.id,
          number: approval.number,
        },
        settlementJournal: payment && {
          id: payment.id,
          number: payment.number,
        },
        paymentJournals: paymentJournals.map((entry) => {
          const entryLines = linesByPayment.get(entry.id) ?? [];
          const sumUnits = (
            counts: (line: (typeof entryLines)[number]) => boolean,
          ): number =>
            entryLines.reduce(
              (units, line) =>
                line.currency === bill.currency && counts(line)
                  ? units + decimalToUnits(line.amount)
                  : units,
              0,
            );
          const settledUnits = sumUnits(
            (line) =>
              line.subtype === AccountSubtype.ACCOUNTS_PAYABLE &&
              line.type === LineType.DEBIT,
          );
          const moneyUnits =
            settledUnits -
            sumUnits(
              (line) =>
                line.type === LineType.CREDIT &&
                isResidualLine(line.description),
            );
          // An entry that only closes a rest moves no money: it shows the rest.
          const amount = unitsToAmount(moneyUnits || settledUnits);
          const accounts = [
            ...new Set(
              entryLines.flatMap((line) =>
                line.type === LineType.CREDIT &&
                line.accountType === AccountType.EQUITY
                  ? [
                      accountingTranslation
                        .scopedT(locale)
                        .t("accountField.ownerPrivate"),
                    ]
                  : line.type === LineType.CREDIT &&
                      (line.subtype === AccountSubtype.BANK ||
                        line.subtype === AccountSubtype.CASH)
                    ? [
                        templateAccountLabel(
                          company.country,
                          line.accountCode,
                          line.accountName,
                          locale,
                        ),
                      ]
                    : [],
              ),
            ),
          ];
          return {
            id: entry.id,
            number: entry.number,
            date: entry.date,
            reversed: entry.reversedById !== null,
            amount: amount > 0 ? amount : undefined,
            accounts,
          };
        }),
        paidAt: bill.paidAt,
        amountPaid: unitsToAmount(paidUnits - creditedUnits - discountUnits),
        discount: {
          taken: unitsToAmount(discountUnits),
          missed: missedDiscount?.reason,
          until: missedDiscount?.until,
          offer: discountOffer && {
            amount: (openCents - discountOffer.cents) / 100,
            discount: discountOffer.cents / 100,
            until: lastDiscountDay(discountOffer.until),
          },
        },
        vatCorrection:
          bill.status === BillStatus.PAID
            ? await readVatCorrection(db, bill)
            : undefined,
        openAmount: settles
          ? unitsToAmount(Math.max(0, totalUnits - paidUnits))
          : null,
        supplierOpen: supplierBalance && Number(supplierBalance.open),
        paymentRun: run && {
          batchId: run.batchId,
          batchNumber: run.batchNumber,
          status: run.status,
        },
        amountCredited: unitsToAmount(creditedUnits),
        costSummary: showCostSummary
          ? {
              paid: unitsToAmount(
                existingBooking?.state === ExistingBookingState.LINKED
                  ? totalUnits
                  : Math.max(0, paidUnits - creditedUnits - writtenOffUnits),
              ),
              refunded: unitsToAmount(refundedUnits),
              realCost: billActualCost(
                totalUnits,
                costCreditUnits,
                writtenOffUnits,
              ),
            }
          : undefined,
        creditNotes: creditRows,
        creditableAmount:
          canManage && settles
            ? unitsToAmount(
                Math.max(
                  0,
                  await readBillCreditHeadroom(db, bill.companyId, bill.id),
                ),
              )
            : undefined,
        createdAt: bill.createdAt,
        updatedAt: bill.updatedAt,
        lines: lines.map((l) => ({
          id: l.id,
          description: l.description,
          expenseCategory: l.expenseCategory,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          expectedVendorTierUnitPrice: tierDifferences?.get(l.id),
          taxRate: l.taxRate,
          taxAmount: l.taxAmount,
          lineTotal: l.lineTotal,
        })),
      });
    } catch (error) {
      logger.error("Failed to get AP bill", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
