import "server-only";

import { and, asc, desc, eq, gte, isNull, lt, lte, ne, or } from "drizzle-orm";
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

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import { contactPartners } from "@/contacts/db";
import { bankStatementLines } from "@/finance/bank/db";
import { readBankBillOrigin } from "@/finance/bank/followup/bill-provenance";
import { readOriginal } from "@/finance/document-archive/bytes";
import { accountingOriginals } from "@/finance/document-archive/db";
import { ArchiveRepository } from "@/finance/document-archive/repository";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { scopedTranslation as financeTranslation } from "@/finance/i18n";
import { readPdfText } from "@/messenger/system-mailbox/bills/attachments";
import { extractSupplierDocument } from "@/messenger/system-mailbox/bills/parser";
import { supplierChargesNoTax } from "@/messenger/system-mailbox/bills/zero-tax";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";
import { purchasingVendorMailBindings } from "@/purchasing/db";

import { SupplierEvidenceRepository } from "../repository";
import { evidenceCurrencies, evidenceDay, parseEvidenceAmount } from "../rules";
import {
  type BankLineCandidate,
  type BankMatch,
  DAYS_AFTER_INVOICE,
  DAYS_BEFORE_INVOICE,
  rankBankMatches,
} from "./bank-match";
import type {
  SupplierInvoiceUploadInput,
  SupplierInvoiceUploadOutput,
} from "./definition";
import type {
  UploadIssueValue,
  UploadMissingFieldValue,
  UploadOutcomeValue,
} from "./enum";
import {
  BankMatchKind,
  UploadIssue,
  UploadMissingField,
  UploadOutcome,
} from "./enum";
import { scopedTranslation } from "./i18n";

interface Context {
  userId: string;
  platform: string;
  locale: CountryLanguage;
  logger: EndpointLogger;
}

type Extracted = SupplierInvoiceUploadOutput["extracted"];

const shiftDays = (day: string, days: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);

export class SupplierInvoiceUploadRepository {
  static async upload(
    data: SupplierInvoiceUploadInput,
    ctx: Context,
  ): Promise<ResponseType<SupplierInvoiceUploadOutput>> {
    const { t } = scopedTranslation.scopedT(ctx.locale);
    try {
      const access = await getDocumentAccess(ctx.userId, {
        companyId: data.companyId,
      });
      if (!access?.canManage) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const [vendor] = await db
        .select({
          id: contactPartners.id,
          name: contactPartners.name,
          bankCounterpartyNames: contactPartners.bankCounterpartyNames,
        })
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.id, data.vendorId),
            eq(contactPartners.companyId, data.companyId),
            eq(contactPartners.isVendor, true),
            eq(contactPartners.isActive, true),
          ),
        );
      if (!vendor) {
        return fail({
          message: t("errors.vendorNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const filename = data.filename ?? "invoice.pdf";
      const original = readOriginal(data.file, filename);
      if (!original) {
        const bytes = Buffer.from(data.file, "base64");
        return fail({
          message: t(
            bytes.length > 0 &&
              bytes.subarray(0, 5).toString("latin1") === "%PDF-"
              ? "errors.tooLarge"
              : "errors.notPdf",
          ),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (original.extension !== "pdf") {
        return fail({
          message: t("errors.notPdf"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const pdf = await readPdfText(original.bytes);
      const extraction = pdf ? extractSupplierDocument([pdf.text]) : null;
      const read = extraction?.document ?? extraction?.receipt ?? null;
      const issue: typeof UploadIssueValue | null = !pdf
        ? UploadIssue.UNREADABLE
        : extraction?.issue === "conflictingDocuments"
          ? UploadIssue.CONFLICTING_DOCUMENTS
          : extraction?.issue === "missingFields"
            ? UploadIssue.MISSING_FIELDS
            : pdf.incomplete
              ? UploadIssue.INCOMPLETE
              : null;
      const debitAccountId =
        data.debitAccountId ??
        (await SupplierInvoiceUploadRepository.bindingAccount(
          data.companyId,
          vendor.id,
        ));
      const extracted: Extracted = {
        reference: data.reference ?? read?.reference ?? null,
        date: data.date ?? read?.date ?? null,
        currency: data.currency ?? read?.currency ?? null,
        grossAmount: data.grossAmount ?? read?.grossAmount ?? null,
        taxAmount:
          data.taxAmount ??
          extraction?.document?.taxAmount ??
          (extraction?.document === null &&
          (extraction.taxUndisclosed ||
            (extraction.noTaxShown &&
              (await supplierChargesNoTax(db, data.companyId, vendor.id))))
            ? "0"
            : null),
        debitAccountId,
      };
      const missing = SupplierInvoiceUploadRepository.missing(extracted);

      const bankMatches = await SupplierInvoiceUploadRepository.bankMatches(
        data.companyId,
        vendor,
        extracted,
      );
      const base = {
        extracted,
        issue,
        missing,
        billId: null,
        archivedOriginalId: null,
        bankMatches,
      };
      const existingOriginal =
        await SupplierInvoiceUploadRepository.findArchivedBySha256(
          data.companyId,
          original.sha256,
        );
      if (existingOriginal) {
        return success({
          ...base,
          outcome: UploadOutcome.EXISTING,
          billId: existingOriginal.billId,
          archivedOriginalId: existingOriginal.id,
        });
      }
      if (missing.length > 0) {
        return success({ ...base, outcome: UploadOutcome.NEEDS_FIELDS });
      }
      if (data.dryRun) {
        return success({ ...base, outcome: UploadOutcome.PREVIEW });
      }
      return await SupplierInvoiceUploadRepository.book(
        data,
        extracted,
        { ...base, filename },
        ctx,
      );
    } catch (error) {
      ctx.logger.error("Supplier invoice upload failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Dedupe by archived PDF SHA-256 on any non-voided bill in this company. */
  private static async findArchivedBySha256(
    companyId: string,
    digest: string,
  ): Promise<{ id: string; billId: string } | null> {
    const [row] = await db
      .select({
        id: accountingOriginals.id,
        billId: accountingOriginals.billId,
      })
      .from(accountingOriginals)
      .innerJoin(
        paymentBills,
        and(
          eq(paymentBills.id, accountingOriginals.billId),
          eq(paymentBills.companyId, accountingOriginals.companyId),
        ),
      )
      .where(
        and(
          eq(accountingOriginals.companyId, companyId),
          eq(accountingOriginals.sha256, digest),
          ne(paymentBills.status, BillStatus.VOIDED),
        ),
      )
      .orderBy(desc(accountingOriginals.sequence))
      .limit(1);
    return row ?? null;
  }

  /** The account of the vendor's first active mail sender, if any. */
  private static async bindingAccount(
    companyId: string,
    vendorId: string,
  ): Promise<string | null> {
    const [binding] = await db
      .select({ debitAccountId: purchasingVendorMailBindings.debitAccountId })
      .from(purchasingVendorMailBindings)
      .where(
        and(
          eq(purchasingVendorMailBindings.companyId, companyId),
          eq(purchasingVendorMailBindings.vendorId, vendorId),
          eq(purchasingVendorMailBindings.isActive, true),
        ),
      )
      .orderBy(asc(purchasingVendorMailBindings.createdAt))
      .limit(1);
    return binding?.debitAccountId ?? null;
  }

  static missing(extracted: Extracted): (typeof UploadMissingFieldValue)[] {
    const gross = extracted.grossAmount
      ? parseEvidenceAmount(extracted.grossAmount)
      : null;
    const tax = extracted.taxAmount
      ? parseEvidenceAmount(extracted.taxAmount)
      : null;
    return [
      ...(extracted.reference ? [] : [UploadMissingField.REFERENCE]),
      ...(extracted.date && evidenceDay(extracted.date)
        ? []
        : [UploadMissingField.DATE]),
      ...(evidenceCurrencies.safeParse(extracted.currency).success
        ? []
        : [UploadMissingField.CURRENCY]),
      ...(gross !== null && gross > 0 ? [] : [UploadMissingField.GROSS_AMOUNT]),
      ...(tax !== null && (gross === null || tax <= gross)
        ? []
        : [UploadMissingField.TAX_AMOUNT]),
      ...(extracted.debitAccountId ? [] : [UploadMissingField.DEBIT_ACCOUNT]),
    ];
  }

  private static async bankMatches(
    companyId: string,
    vendor: { name: string; bankCounterpartyNames: string[] },
    extracted: Extracted,
  ): Promise<BankMatch[]> {
    const gross = extracted.grossAmount
      ? parseEvidenceAmount(extracted.grossAmount)
      : null;
    const date =
      extracted.date && evidenceDay(extracted.date) ? extracted.date : null;
    if (!date || !extracted.currency || gross === null || gross <= 0) {
      return [];
    }
    const rows = await db
      .select({
        id: bankStatementLines.id,
        bookedDate: bankStatementLines.bookedDate,
        amount: bankStatementLines.amount,
        currency: bankStatementLines.currency,
        nativeAmount: bankStatementLines.nativeAmount,
        nativeCurrency: bankStatementLines.nativeCurrency,
        counterparty: bankStatementLines.counterparty,
        description: bankStatementLines.description,
        matchedJournalLineId: bankStatementLines.matchedJournalLineId,
        billId: paymentBills.id,
        billNumber: paymentBills.billNumber,
        billMetadata: paymentBills.metadata,
      })
      .from(bankStatementLines)
      .leftJoin(
        paymentBills,
        and(
          eq(paymentBills.id, bankStatementLines.supplierBillId),
          eq(paymentBills.companyId, bankStatementLines.companyId),
        ),
      )
      .where(
        and(
          eq(bankStatementLines.companyId, companyId),
          lt(bankStatementLines.amount, "0"),
          gte(
            bankStatementLines.bookedDate,
            shiftDays(date, -DAYS_BEFORE_INVOICE),
          ),
          lte(
            bankStatementLines.bookedDate,
            shiftDays(date, DAYS_AFTER_INVOICE),
          ),
          or(
            isNull(bankStatementLines.matchedJournalLineId),
            isNull(paymentBills.billNumber),
          ),
        ),
      )
      .orderBy(asc(bankStatementLines.bookedDate))
      .limit(500);
    const lines: BankLineCandidate[] = rows.flatMap((row) => {
      const origin = row.billId
        ? readBankBillOrigin({ metadata: row.billMetadata })
        : null;
      const pendingBillId =
        row.billId && !row.billNumber && origin?.originalSupplierInvoicePending
          ? row.billId
          : null;
      // Matched lines are only offered when they wait for this invoice.
      if (row.matchedJournalLineId && !pendingBillId) {
        return [];
      }
      return [
        {
          id: row.id,
          bookedDate: row.bookedDate,
          amount: row.amount,
          currency: row.currency,
          nativeAmount: row.nativeAmount,
          nativeCurrency: row.nativeCurrency,
          counterparty: row.counterparty,
          description: row.description,
          pendingBillId,
        },
      ];
    });
    const rates = new Map<string, number>();
    for (const currency of new Set(lines.map((line) => line.currency))) {
      if (currency === extracted.currency) {
        continue;
      }
      const rate = await lookupExchangeRate(
        db,
        extracted.currency,
        currency,
        date,
        companyId,
      );
      if (rate) {
        rates.set(currency, rate.rate);
      }
    }
    const names = vendor.bankCounterpartyNames.length
      ? vendor.bankCounterpartyNames
      : [vendor.name];
    return rankBankMatches(
      lines,
      { date, currency: extracted.currency, gross: gross / 10_000 },
      names,
      rates,
    );
  }

  private static async book(
    data: SupplierInvoiceUploadInput,
    extracted: Extracted,
    base: Omit<SupplierInvoiceUploadOutput, "outcome"> & { filename: string },
    ctx: Context,
  ): Promise<ResponseType<SupplierInvoiceUploadOutput>> {
    const { t } = scopedTranslation.scopedT(ctx.locale);
    const { t: financeT } = financeTranslation.scopedT(ctx.locale);
    const currency = evidenceCurrencies.safeParse(extracted.currency);
    const { reference, date, grossAmount, taxAmount, debitAccountId } =
      extracted;
    if (
      !currency.success ||
      !reference ||
      !date ||
      !grossAmount ||
      !taxAmount ||
      !debitAccountId
    ) {
      return success({
        extracted: base.extracted,
        issue: base.issue,
        missing: base.missing,
        billId: base.billId,
        archivedOriginalId: base.archivedOriginalId,
        bankMatches: base.bankMatches,
        outcome: UploadOutcome.NEEDS_FIELDS,
      });
    }
    const [account] = await db
      .select({ type: accountNodes.type, subtype: accountNodes.subtype })
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.id, debitAccountId),
          eq(accountNodes.companyId, data.companyId),
          eq(accountNodes.isActive, true),
          eq(accountNodes.isPostable, true),
        ),
      );
    const prepaid =
      account?.type === AccountType.ASSET &&
      account.subtype === AccountSubtype.PREPAID;
    if (!account || (!prepaid && account.type !== AccountType.EXPENSE)) {
      return fail({
        message: t("errors.accountUnusable"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const drafts = base.bankMatches.filter(
      (match) => match.kind === BankMatchKind.BANK_DRAFT && match.billId,
    );
    const bankDraftBillId =
      data.bankDraftBillId ??
      (drafts.length === 1 ? (drafts[0]?.billId ?? undefined) : undefined);
    const recorded = await db.transaction((tx) =>
      SupplierEvidenceRepository.recordInTransaction(
        tx,
        {
          operation: prepaid ? "fundBill" : "bill",
          companyId: data.companyId,
          vendorId: data.vendorId,
          externalReference: reference,
          date,
          grossAmount,
          taxAmount,
          currency: currency.data,
          debitAccountId,
          description: t("billDescription"),
          bankDraftBillId,
          dryRun: false,
        },
        ctx.userId,
        financeT,
        ctx.logger,
      ),
    );
    if (!recorded.success) {
      return recorded;
    }
    const { outcome, billId } = recorded.data.result;
    const mapped: typeof UploadOutcomeValue =
      outcome === "linked"
        ? UploadOutcome.LINKED
        : outcome === "replayed"
          ? UploadOutcome.EXISTING
          : outcome === "review"
            ? UploadOutcome.NEEDS_FIELDS
            : UploadOutcome.CREATED;
    const { filename, ...result } = base;
    if (!billId) {
      return success({ ...result, outcome: mapped });
    }
    const archived = await ArchiveRepository.register(
      {
        companyId: data.companyId,
        billId,
        filename,
        file: data.file,
        accountingDocument: true,
      },
      {
        actor: ctx.userId,
        platform: ctx.platform,
        locale: ctx.locale,
        logger: ctx.logger,
      },
    );
    if (!archived.success) {
      ctx.logger.error("Supplier invoice saved without its original", {
        billId,
        errorType: archived.errorType.errorKey,
      });
    }
    return success({
      extracted: base.extracted,
      issue: base.issue,
      missing: base.missing,
      bankMatches: base.bankMatches,
      outcome: mapped,
      billId,
      archivedOriginalId: archived.success ? archived.data.id : null,
    });
  }
}
