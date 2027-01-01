import "server-only";

import {
  and,
  asc,
  count,
  eq,
  getTableColumns,
  gte,
  ilike,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { readableEntryText } from "@/chart-of-accounts/journal/shared/entry-text";
import {
  type LedgerTransaction,
  ledgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import {
  labelTemplateAccounts,
  templateAccountLabel,
} from "@/chart-of-accounts/templates/labels";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { screenBankFileRows } from "@/finance/bank-connections/privacy/repository";
import {
  canManageCompanyDocuments,
  getDocumentAccess,
} from "@/finance/document-company-scope";
import {
  documentAmountMatch,
  documentPage,
  documentSearchPattern,
} from "@/finance/document-list";
import { followSettledBills } from "@/payment/bill/payment-batch/[batchId]/shared/run-lines";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import type {
  BankAutoMatchRequest,
  BankAutoMatchResponse,
} from "./auto-match/definition";
import { undoAcceptedMatches } from "./auto-match/undo";
import type {
  BankCandidatesPath,
  BankCandidatesRequest,
  BankCandidatesResponse,
} from "./candidates/definition";
import {
  bankAccountReconciliationSettings,
  bankStatementLines,
  bankStatementLineSplits,
  bankStatements,
} from "./db";
import { scopedTranslation } from "./i18n";
import type {
  BankImportRequest,
  BankImportResponse,
} from "./import/definition";
import type { BankListRequest, BankListResponse } from "./list/definition";
import { bankDashboard } from "./list/layout";
import type {
  BankMatchPath,
  BankMatchRequest,
  BankMatchResponse,
} from "./match/definition";
import { postBankAdjustment } from "./matching/adjustment";
import {
  findLineCandidates,
  firstCandidate,
  matchingCriteria,
} from "./matching/candidates";
import {
  canAcceptBankSuggestion,
  getCompanyBankAccountStatuses,
  runBankAutoMatch,
} from "./matching/engine";
import { bookLearnedCounterparties } from "./matching/learned-booking";
import { getBankPaymentBasis } from "./matching/payment-basis";
import { bankUnits, planBankMatch } from "./matching/plan";
import { BankSplitRepository } from "./matching/split-repository";
import { openBankLine } from "./shared/open-line";
import { parseStatementFile } from "./statement/file";
import {
  type NormalizedBankImport,
  normalizedStatementRowsSchema,
  type PreparedBankImport,
} from "./statement/format";
import { keyStatementRows } from "./statement/identity";
import { parsePdfStatementBase64 } from "./statement/pdf";
import { BankStatementRepository } from "./statement/repository";

export class BankReconciliationRepository {
  private static readonly pageSize = 25;
  static applySplit(
    ...args: Parameters<typeof BankSplitRepository.applySplit>
  ): ReturnType<typeof BankSplitRepository.applySplit> {
    return BankSplitRepository.applySplit(...args);
  }

  static async importStatement(
    userId: string,
    data: BankImportRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BankImportResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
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
    try {
      const account = await BankReconciliationRepository.getBankAccount(
        db,
        data.companyId,
        data.accountId,
        false,
      );
      if (!account) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const format = data.format ?? (data.pdfBase64 ? "pdf" : "normalized");
      let parsed: ReturnType<typeof parseStatementFile>;
      if (format === "pdf") {
        if (!data.pdfBase64?.trim()) {
          return fail({
            message: t("check.pdfFormat"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        parsed = await parsePdfStatementBase64(
          data.pdfBase64,
          account.currency ?? "EUR",
        );
      } else {
        if (typeof data.csv !== "string") {
          return fail({
            message: t("check.empty"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        parsed = parseStatementFile(
          data.csv,
          format,
          data.fileOptions,
          account.currency ?? "EUR",
        );
      }
      if (!parsed.success) {
        return fail({
          message: t(`check.${parsed.error}`, { row: parsed.row ?? 0 }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (
        parsed.rows.length > 0 &&
        !normalizedStatementRowsSchema.safeParse(parsed.rows).success
      ) {
        return fail({
          message: t("check.row", { row: 0 }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (
        parsed.statements?.some(
          ({ currency }) => currency !== (account.currency ?? "EUR"),
        ) ||
        parsed.rows.some(
          ({ currency }) => currency !== (account.currency ?? "EUR"),
        )
      ) {
        return fail({
          message: t("check.currency"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const screened = await screenBankFileRows(
        {
          companyId: data.companyId,
          accountId: data.accountId,
          actorId: userId,
          rows: parsed.rows,
          dryRun: data.dryRun ?? false,
        },
        logger,
        locale,
      );
      if (!screened.success) {
        return screened;
      }
      // Feed privacy can withhold movements or expose a personal running balance.
      const statements =
        screened.data.feedIdentifier === null ? parsed.statements : undefined;
      if (screened.data.rows.length === 0 && !statements?.length) {
        return success({
          imported: 0,
          autoMatched: data.autoMatch ? 0 : undefined,
          skipped: parsed.skippedDuplicateRows ?? 0,
          screenedOut: screened.data.rejectedOrUnknownCount ?? 0,
          preview: data.dryRun ?? false,
          selectedCompanyId: data.companyId,
          selectedAccountId: data.accountId,
          pdfMetadata: parsed.pdfMetadata,
        });
      }
      return BankReconciliationRepository.persistStatement(
        userId,
        {
          companyId: data.companyId,
          accountId: data.accountId,
          format,
          feedIdentifier: screened.data.feedIdentifier,
          rows: screened.data.rows,
          statements,
          pdfMetadata: parsed.pdfMetadata,
          screenedOut: screened.data.rejectedOrUnknownCount,
          skipped: parsed.skippedDuplicateRows ?? 0,
          dryRun: data.dryRun ?? false,
          autoMatch: data.autoMatch,
        },
        logger,
        locale,
      );
    } catch {
      logger.error("Bank statement preparation failed");
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async importNormalizedStatement(
    userId: string,
    data: NormalizedBankImport,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BankImportResponse>> {
    return BankReconciliationRepository.persistStatement(
      userId,
      { ...data, format: "api", skipped: 0 },
      logger,
      locale,
    );
  }

  private static async persistStatement(
    userId: string,
    data: PreparedBankImport,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BankImportResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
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

    try {
      const persisted = await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        const access = await getDocumentAccess(
          userId,
          { companyId: data.companyId },
          tx,
        );
        if (!access?.canManage) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const account = await BankReconciliationRepository.getBankAccount(
          tx,
          data.companyId,
          data.accountId,
          true,
        );
        if (!company || !account) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const { format, feedIdentifier } = data;
        const normalized = normalizedStatementRowsSchema.safeParse(data.rows);
        const structuredFormat =
          format === "camt053" || format === "mt940" || format === "pdf"
            ? format
            : undefined;
        if (
          (!normalized.success &&
            !(data.statements?.length && data.rows.length === 0)) ||
          (data.statements?.length && !structuredFormat) ||
          (feedIdentifier && !/^[A-Za-z0-9._:-]{1,128}$/u.test(feedIdentifier))
        ) {
          return fail({
            message: t("check.row", { row: 0 }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const rows = normalized.success ? normalized.data : [];
        const keyed = keyStatementRows(rows);
        if (!keyed.success) {
          return fail({
            message: t("check.duplicate", { row: keyed.index + 1 }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (
          data.statements?.some(
            ({ currency }) => currency !== (account.currency ?? "EUR"),
          ) ||
          rows.some(({ currency }) => currency !== (account.currency ?? "EUR"))
        ) {
          return fail({
            message: t("check.currency"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (data.statements?.length && keyed.skipped > 0) {
          return fail({
            message: t("check.duplicateStatementLines"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const statementPlan = data.statements?.length
          ? await BankStatementRepository.prepare(
              tx,
              data.companyId,
              data.accountId,
              data.statements,
              keyed.rows,
            )
          : undefined;
        if (statementPlan && "error" in statementPlan) {
          return fail({
            message: t(`check.${statementPlan.error}`),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const storedRows =
          keyed.rows.length > 0
            ? await tx
                .select({
                  transactionId: bankStatementLines.transactionId,
                  bookedDate: bankStatementLines.bookedDate,
                  amount: bankStatementLines.amount,
                  nativeAmount: bankStatementLines.nativeAmount,
                  nativeCurrency: bankStatementLines.nativeCurrency,
                  feeAmount: bankStatementLines.feeAmount,
                  feeCurrency: bankStatementLines.feeCurrency,
                  sourceFeed: bankStatementLines.sourceFeed,
                  sourceFormat: bankStatementLines.sourceFormat,
                  sourceReference: bankStatementLines.sourceReference,
                  currency: bankStatementLines.currency,
                  statementId: bankStatementLines.statementId,
                })
                .from(bankStatementLines)
                .where(
                  and(
                    eq(bankStatementLines.companyId, data.companyId),
                    eq(bankStatementLines.accountId, data.accountId),
                    or(
                      inArray(
                        bankStatementLines.transactionId,
                        keyed.rows.map(({ transactionId }) => transactionId),
                      ),
                      and(
                        inArray(bankStatementLines.bookedDate, [
                          ...new Set(
                            keyed.rows.map(({ bookedDate }) => bookedDate),
                          ),
                        ]),
                        inArray(bankStatementLines.amount, [
                          ...new Set(keyed.rows.map(({ amount }) => amount)),
                        ]),
                      ),
                    ),
                  ),
                )
            : [];
        const storedByTransaction = new Map(
          storedRows.map((row) => [row.transactionId, row]),
        );
        const newRows: typeof keyed.rows = [];
        for (const row of keyed.rows) {
          const stored = storedByTransaction.get(row.transactionId);
          if (!stored) {
            const feed = data.feedIdentifier;
            const overlap = storedRows.some(
              (candidate) =>
                candidate.bookedDate === row.bookedDate &&
                candidate.amount === row.amount &&
                candidate.currency === row.currency &&
                (!candidate.sourceReference ||
                  !row.sourceReference ||
                  candidate.sourceFeed !== feed ||
                  (candidate.sourceFormat ?? "normalized") !== format),
            );
            if (overlap) {
              return fail({
                message: t("statement.overlap"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
            newRows.push(row);
            continue;
          }
          if (
            (statementPlan &&
              stored.statementId &&
              stored.statementId !==
                statementPlan.lineStatementIds.get(row.transactionId)) ||
            stored.bookedDate !== row.bookedDate ||
            stored.amount !== row.amount ||
            stored.currency !== row.currency ||
            (stored.nativeAmount !== null &&
              row.nativeAmount &&
              stored.nativeAmount !== row.nativeAmount) ||
            (stored.nativeCurrency !== null &&
              row.nativeCurrency &&
              stored.nativeCurrency !== row.nativeCurrency) ||
            (stored.feeAmount !== null &&
              row.feeAmount &&
              stored.feeAmount !== row.feeAmount) ||
            (stored.feeCurrency !== null &&
              row.feeCurrency &&
              stored.feeCurrency !== row.feeCurrency)
          ) {
            return fail({
              message: t("check.storedDuplicate"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
        }
        if (!data.dryRun && statementPlan && structuredFormat) {
          for (const { id, isNew, ...balance } of statementPlan.periods) {
            if (!isNew) {
              continue;
            }
            if (structuredFormat === "pdf") {
              await tx.execute(
                sql`insert into ${bankStatements} (id, company_id, account_id, start_date, end_date, currency, opening_balance, closing_balance, source_format)
                  values (${id}, ${data.companyId}, ${data.accountId}, ${balance.startDate}, ${balance.endDate}, ${balance.currency}, ${balance.openingBalance}, ${balance.closingBalance}, ${structuredFormat})`,
              );
            } else {
              await tx.insert(bankStatements).values({
                ...balance,
                id,
                companyId: data.companyId,
                accountId: data.accountId,
                sourceFormat: structuredFormat,
              });
            }
            const existing = storedRows.filter(
              (row) =>
                row.statementId === null &&
                statementPlan.lineStatementIds.get(row.transactionId) === id,
            );
            if (existing.length > 0) {
              await tx
                .update(bankStatementLines)
                .set({ statementId: id })
                .where(
                  and(
                    eq(bankStatementLines.companyId, data.companyId),
                    eq(bankStatementLines.accountId, data.accountId),
                    inArray(
                      bankStatementLines.transactionId,
                      existing.map(({ transactionId }) => transactionId),
                    ),
                  ),
                );
            }
          }
        }
        if (!data.dryRun && newRows.length > 0) {
          await tx.insert(bankStatementLines).values(
            newRows.map((row) => ({
              ...row,
              sourceFormat: format,
              sourceFeed: feedIdentifier,
              companyId: data.companyId,
              accountId: data.accountId,
              statementId: statementPlan?.lineStatementIds.get(
                row.transactionId,
              ),
              importedByUserId: userId,
            })),
          );
        }

        const supplierMatched =
          data.autoMatch && !data.dryRun && keyed.rows.length > 0
            ? await BankReconciliationRepository.matchSupplierPayments(tx, {
                companyId: data.companyId,
                accountId: data.accountId,
                userId,
                transactionIds: keyed.rows.map(
                  ({ transactionId }) => transactionId,
                ),
                supplierByTransaction: data.supplierByTransaction,
              })
            : 0;
        const engineSummary =
          data.autoMatch && !data.dryRun && keyed.rows.length > 0
            ? await runBankAutoMatch(tx, {
                companyId: data.companyId,
                accountId: data.accountId,
                userId,
                transactionIds: keyed.rows.map(
                  ({ transactionId }) => transactionId,
                ),
                dryRun: false,
                locale,
                adjustmentDescription: (reference) =>
                  t("adjustment.description", { reference }),
                logger,
              })
            : null;
        const learnedBooked =
          data.autoMatch && !data.dryRun && keyed.rows.length > 0
            ? await bookLearnedCounterparties(tx, {
                companyId: data.companyId,
                accountId: data.accountId,
                userId,
                transactionIds: keyed.rows.map(
                  ({ transactionId }) => transactionId,
                ),
                logger,
              })
            : 0;
        const autoMatched = data.autoMatch
          ? supplierMatched + (engineSummary?.matchedCount ?? 0) + learnedBooked
          : undefined;

        return success({
          imported: newRows.length,
          autoMatched,
          skipped:
            keyed.rows.length - newRows.length + keyed.skipped + data.skipped,
          preview: data.dryRun,
          screenedOut: data.screenedOut,
          selectedCompanyId: data.companyId,
          selectedAccountId: data.accountId,
          pdfMetadata: data.pdfMetadata,
          previewRows: data.dryRun
            ? keyed.rows.slice(0, 50).map((row) => ({
                bookedDate: row.bookedDate,
                valueDate: row.valueDate,
                amount: row.amount,
                currency: row.currency,
                description: row.description,
                counterparty: row.counterparty,
                counterpartyIban: row.counterpartyIban,
                transactionId: row.sourceReference ?? undefined,
              }))
            : undefined,
          statementBalances: statementPlan?.periods.map(
            ({ id, isNew, ...balance }) => ({
              ...balance,
              id: data.dryRun ? undefined : id,
              isNew,
            }),
          ),
        });
      });
      if (persisted.success && !data.dryRun) {
        await followSettledBills(data.companyId, logger);
      }
      if (!persisted.success) {
        return persisted;
      }
      const latestPeriod = persisted.data.statementBalances?.at(-1);
      if (!latestPeriod) {
        return persisted;
      }
      const comparison = await BankStatementRepository.ledgerComparison({
        id: latestPeriod.id ?? crypto.randomUUID(),
        companyId: data.companyId,
        accountId: data.accountId,
        startDate: latestPeriod.startDate,
        endDate: latestPeriod.endDate,
        currency: latestPeriod.currency,
        openingBalance: latestPeriod.openingBalance,
        closingBalance: latestPeriod.closingBalance,
        sourceFormat: data.format === "camt053" ? "camt053" : "mt940",
      });
      return success({
        ...persisted.data,
        statementComparison: {
          id: latestPeriod.id,
          startDate: latestPeriod.startDate,
          endDate: latestPeriod.endDate,
          currency: latestPeriod.currency,
          openingBalance: latestPeriod.openingBalance,
          closingBalance: latestPeriod.closingBalance,
          ...comparison,
        },
      });
    } catch {
      logger.error("Bank statement import failed");
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async autoMatchAccount(
    userId: string,
    data: BankAutoMatchRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BankAutoMatchResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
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
    try {
      const result = await ledgerTransaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        const access = await getDocumentAccess(
          userId,
          { companyId: data.companyId },
          tx,
        );
        if (!company || !access?.canManage) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const account = await BankReconciliationRepository.getBankAccount(
          tx,
          data.companyId,
          data.accountId,
          true,
        );
        if (!account) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (data.undo) {
          return await undoAcceptedMatches(tx, {
            companyId: data.companyId,
            accountId: data.accountId,
            matches: data.undo,
            userId,
            locale,
          });
        }
        const summary = await runBankAutoMatch(tx, {
          companyId: data.companyId,
          accountId: data.accountId,
          userId,
          dryRun: data.dryRun,
          selected: data.selected,
          locale,
          adjustmentDescription: (reference) =>
            t("adjustment.description", { reference }),
          logger,
        });
        return success({
          preview: data.dryRun,
          matchedCount: summary.matchedCount,
          invoiceMatches: summary.invoiceMatches,
          billMatches: summary.billMatches,
          journalMatches: summary.journalMatches,
          skippedAmbiguous: summary.skippedAmbiguous,
          items: summary.items,
          selectedAccountId: data.accountId,
        });
      });
      if (result.success && !data.dryRun) {
        await followSettledBills(data.companyId, logger);
      }
      return result;
    } catch (error) {
      logger.error("Bank auto-match failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async openDashboard(
    user: JwtPrivatePayloadType,
    data: BankListRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BankListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const report = await BankReconciliationRepository.listOpen(
      user.id,
      data,
      logger,
      locale,
      { selectDefaultAccount: true },
    );
    if (!report.success) {
      return report;
    }
    const { selectedCompanyId, canManage } = report.data;
    const defaultRange = sensePeriodRange("this-month");
    const { bookedFrom, bookedThrough, statementId, status, search } = data;
    const accountId = report.data.selectedAccountId ?? undefined;
    const opened = await SenseDashboardRepository.open({
      shipped: bankDashboard,
      title: t("list.title"),
      actor: { user, locale },
      companyId: selectedCompanyId,
      canShare: canManage === true,
      period: data.period,
      editing: data.editing,
      defaultRange,
      defaultSourceParams: { inheritBookingRange: true },
      sourceParams: {
        ...(accountId ? { accountId } : {}),
        ...(bookedFrom ? { bookedFrom } : {}),
        ...(bookedThrough ? { bookedThrough } : {}),
        ...(statementId ? { statementId } : {}),
        ...(status ? { status } : {}),
        ...(search ? { search } : {}),
      },
      logger,
    });
    return opened.success
      ? success({ ...report.data, ...opened.data })
      : opened;
  }

  static async listOpen(
    userId: string,
    data: BankListRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
    { figuresOnly = false, selectDefaultAccount = false } = {},
  ): Promise<ResponseType<Omit<BankListResponse, "view">>> {
    const { t } = scopedTranslation.scopedT(locale);
    const { companyId, bookedFrom, bookedThrough, search } = data;
    const bookingRange =
      bookedFrom || bookedThrough
        ? { from: bookedFrom, through: bookedThrough }
        : undefined;
    const empty = {
      lines: [],
      total: 0,
      currentPage: 1,
      pageCount: 1,
      selectedCompanyId: companyId ?? null,
      selectedAccountId: null,
      selectedAccountName: null,
      selectedCompanyName: null,
      accountStatuses: [],
    };
    if (
      bookingRange &&
      (!companyId ||
        (bookedFrom && bookedThrough && bookedFrom > bookedThrough) ||
        (!data.accountId && data.statementId && data.statementId !== "all"))
    ) {
      return fail({
        message: t("errors.validation.description"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (!companyId) {
      return success(empty);
    }
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      companyId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    try {
      const dateCondition = and(
        bookedFrom ? gte(bankStatementLines.bookedDate, bookedFrom) : undefined,
        bookedThrough
          ? lte(bankStatementLines.bookedDate, bookedThrough)
          : undefined,
      );
      const statusFilter = data.status ?? "open";
      const matched = or(
        isNotNull(bankStatementLines.matchedJournalLineId),
        isNotNull(bankStatementLines.matchedAt),
      );
      const statusCondition =
        statusFilter === "matched"
          ? matched
          : statusFilter === "all"
            ? undefined
            : openBankLine;
      const companyScope = eq(bankStatementLines.companyId, companyId);
      const pattern = search ? documentSearchPattern(search) : undefined;
      const searchCondition = pattern
        ? or(
            ilike(bankStatementLines.counterparty, pattern),
            ilike(bankStatementLines.description, pattern),
            ilike(bankStatementLines.sourceReference, pattern),
            ilike(bankStatementLines.transactionId, pattern),
            documentAmountMatch(bankStatementLines.amount, search, locale),
            documentAmountMatch(
              sql`abs(${bankStatementLines.amount})`,
              search,
              locale,
            ),
          )
        : undefined;
      if (bookingRange && !data.accountId) {
        const [company] = await db
          .select({ name: companies.name })
          .from(companies)
          .where(eq(companies.id, companyId));
        const scope = and(
          companyScope,
          dateCondition,
          statusCondition,
          searchCondition,
        );
        const page = figuresOnly
          ? { total: await this.countLines(scope) }
          : await this.listLines(scope, data.page, locale);
        return success({
          ...empty,
          ...page,
          bookingRange,
          appliedSearch: search,
          selectedCompanyName: company?.name ?? null,
          canManage: false,
        });
      }

      const accountStatuses = await getCompanyBankAccountStatuses(
        db,
        companyId,
        locale,
      );
      const canManage = canManageCompanyDocuments(auth.data.role);
      const defaultAccount = selectDefaultAccount
        ? accountStatuses.toSorted(
            (left, right) =>
              right.unmatchedLines - left.unmatchedLines ||
              right.totalLines - left.totalLines,
          )[0]
        : accountStatuses.length === 1
          ? accountStatuses[0]
          : undefined;
      const accountId = data.accountId ?? defaultAccount?.accountId;
      if (!accountId) {
        const [company] = await db
          .select({ name: companies.name })
          .from(companies)
          .where(eq(companies.id, companyId));
        return success({
          ...empty,
          selectedCompanyName: company?.name ?? null,
          canManage,
          accountStatuses,
        });
      }
      const account = await BankReconciliationRepository.getBankAccount(
        db,
        companyId,
        accountId,
        false,
      );
      if (!account) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const periods = await BankStatementRepository.list(
        db,
        companyId,
        accountId,
      );
      // The newest statement opens by itself only while nothing waits outside
      // it: open transactions of other imports must not drop out of sight.
      const [newest] = periods;
      const [openElsewhere] =
        newest && !data.statementId && !bookingRange
          ? await db
              .select({ id: bankStatementLines.id })
              .from(bankStatementLines)
              .where(
                and(
                  eq(bankStatementLines.companyId, companyId),
                  eq(bankStatementLines.accountId, accountId),
                  openBankLine,
                  or(
                    isNull(bankStatementLines.statementId),
                    ne(bankStatementLines.statementId, newest.id),
                  ),
                ),
              )
              .limit(1)
          : [];
      const statement =
        data.statementId && data.statementId !== "all"
          ? periods.find(({ id }) => id === data.statementId)
          : data.statementId === "all" || bookingRange
            ? undefined
            : openElsewhere
              ? undefined
              : newest;
      if (data.statementId && data.statementId !== "all" && !statement) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const accountScope = and(
        companyScope,
        eq(bankStatementLines.accountId, accountId),
        statement
          ? eq(bankStatementLines.statementId, statement.id)
          : undefined,
      );
      const reconciliationStatus = accountStatuses.find(
        (s) => s.accountId === accountId,
      );
      const [statementCounts] =
        statement || bookingRange
          ? await db
              .select({
                total: count(),
                matched: sql<number>`count(*) filter (where ${bankStatementLines.matchedAt} is not null or ${bankStatementLines.matchedJournalLineId} is not null)::int`,
              })
              .from(bankStatementLines)
              .where(and(accountScope, dateCondition))
          : [];
      const statementComparison = statement
        ? {
            id: statement.id,
            startDate: statement.startDate,
            endDate: statement.endDate,
            currency: statement.currency,
            openingBalance: statement.openingBalance,
            closingBalance: statement.closingBalance,
            ...(await BankStatementRepository.ledgerComparison(statement)),
          }
        : undefined;
      const lineScope = and(
        accountScope,
        dateCondition,
        statusCondition,
        searchCondition,
      );
      if (figuresOnly) {
        return success({
          ...empty,
          total: bookingRange ? await this.countLines(lineScope) : 0,
          bookingRange,
          selectedAccountId: accountId,
          accountStatuses,
          reconciliationStatus,
          statementCounts,
          statementComparison,
        });
      }
      const page = await this.listLines(lineScope, data.page, locale);
      const openLineIds = page.lines
        .filter((line) => !line.isMatched)
        .map((line) => line.id);
      const suggestions =
        canManage && openLineIds.length
          ? await db.transaction(
              (tx) =>
                runBankAutoMatch(tx, {
                  companyId,
                  accountId,
                  userId,
                  previewLineIds: openLineIds,
                  dryRun: true,
                  locale,
                  adjustmentDescription: (reference) =>
                    t("adjustment.description", { reference }),
                  logger,
                }),
              { isolationLevel: "repeatable read", accessMode: "read only" },
            )
          : undefined;
      const suggestionsByLine = new Map(
        suggestions?.items.map((item) => [
          item.lineId,
          {
            ...item,
            canAccept:
              !item.blockedAccount &&
              canAcceptBankSuggestion(item.matchKind, item.basis),
          },
        ]),
      );
      // No sure match is not the same as none: the page of the line shows it.
      const unsureIds = canManage
        ? openLineIds.filter((id) => !suggestionsByLine.has(id))
        : [];
      const hints = unsureIds.length
        ? await findLineCandidates(
            db,
            await db
              .select()
              .from(bankStatementLines)
              .where(inArray(bankStatementLines.id, unsureIds)),
            locale,
          )
        : undefined;
      const [settings] = canManage
        ? await db
            .select({
              bookedCurrency: bankAccountReconciliationSettings.bookedCurrency,
              foreignCurrency:
                bankAccountReconciliationSettings.foreignCurrency,
              maxFxDifference:
                bankAccountReconciliationSettings.maxFxDifference,
              maxFxBps: bankAccountReconciliationSettings.maxFxBps,
              maxDateDistanceDays:
                bankAccountReconciliationSettings.maxDateDistanceDays,
              gainAccountId: bankAccountReconciliationSettings.gainAccountId,
              lossAccountId: bankAccountReconciliationSettings.lossAccountId,
              feeAccountId: bankAccountReconciliationSettings.feeAccountId,
            })
            .from(bankAccountReconciliationSettings)
            .where(
              and(
                eq(bankAccountReconciliationSettings.companyId, companyId),
                eq(bankAccountReconciliationSettings.accountId, accountId),
              ),
            )
        : [];
      return success({
        ...page,
        lines: page.lines.map((line) => {
          const candidates = hints?.get(line.id);
          return {
            ...line,
            suggestion: suggestionsByLine.get(line.id),
            hint: candidates && firstCandidate(candidates),
          };
        }),
        bookingRange,
        appliedSearch: search,
        selectedCompanyId: companyId,
        selectedAccountId: accountId,
        selectedAccountName: templateAccountLabel(
          account.country,
          account.code,
          account.name,
          locale,
        ),
        selectedCurrency: account.currency ?? "EUR",
        selectedCompanyName: account.companyName,
        canManage,
        settings,
        reconciliationStatus,
        accountStatuses,
        statementPeriods: periods.map(
          ({
            id,
            startDate,
            endDate,
            currency,
            openingBalance,
            closingBalance,
          }) => ({
            id,
            startDate,
            endDate,
            currency,
            openingBalance,
            closingBalance,
          }),
        ),
        statementComparison,
        statementCounts,
      });
    } catch (error) {
      logger.error("Bank line listing failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  // Bank evidence remains in the close collection after its account is archived.
  private static readonly lineAccount = and(
    eq(accountNodes.id, bankStatementLines.accountId),
    eq(accountNodes.companyId, bankStatementLines.companyId),
  );

  private static async countLines(where: SQL | undefined): Promise<number> {
    const [{ total }] = await db
      .select({ total: count() })
      .from(bankStatementLines)
      .innerJoin(accountNodes, this.lineAccount)
      .where(where);
    return total;
  }

  private static async listLines(
    where: SQL | undefined,
    page: number,
    locale: CountryLanguage,
  ): Promise<
    Pick<BankListResponse, "lines" | "total" | "currentPage" | "pageCount">
  > {
    const total = await this.countLines(where);
    const pageSize = BankReconciliationRepository.pageSize;
    const { currentPage, pageCount } = documentPage(total, page, pageSize);
    const rows = await db
      .select({
        id: bankStatementLines.id,
        transactionId: bankStatementLines.transactionId,
        sourceReference: bankStatementLines.sourceReference,
        bookedDate: bankStatementLines.bookedDate,
        accountCode: accountNodes.code,
        accountName: accountNodes.name,
        country: companies.country,
        amount: bankStatementLines.amount,
        currency: bankStatementLines.currency,
        statementId: bankStatementLines.statementId,
        counterparty: bankStatementLines.counterparty,
        description: bankStatementLines.description,
        matchKind: bankStatementLines.matchKind,
        splitCount: sql<number>`(select count(*)::int from ${bankStatementLineSplits} where ${bankStatementLineSplits.bankStatementLineId} = ${bankStatementLines.id})`,
        matchedAt: bankStatementLines.matchedAt,
        isMatched: sql<boolean>`(${bankStatementLines.matchedJournalLineId} is not null or ${bankStatementLines.matchedAt} is not null)`,
      })
      .from(bankStatementLines)
      .innerJoin(accountNodes, this.lineAccount)
      .innerJoin(companies, eq(companies.id, accountNodes.companyId))
      .where(where)
      .orderBy(asc(bankStatementLines.bookedDate), asc(bankStatementLines.id))
      .limit(pageSize)
      .offset((currentPage - 1) * pageSize);
    return {
      lines: rows.map(({ accountCode, country, ...row }) => ({
        ...row,
        accountName: templateAccountLabel(
          country,
          accountCode,
          row.accountName,
          locale,
        ),
        matchedAt: row.matchedAt?.toISOString() ?? null,
      })),
      total,
      currentPage,
      pageCount,
    };
  }

  static async findCandidates(
    userId: string,
    data: BankCandidatesRequest,
    path: BankCandidatesPath,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BankCandidatesResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    try {
      const [line] = await db
        .select()
        .from(bankStatementLines)
        .where(
          and(
            eq(bankStatementLines.id, path.lineId),
            eq(bankStatementLines.companyId, data.companyId),
          ),
        )
        .limit(1);
      if (
        !line ||
        !(await BankReconciliationRepository.getBankAccount(
          db,
          data.companyId,
          line.accountId,
          false,
        ))
      ) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const [company] = await db
        .select({ country: companies.country })
        .from(companies)
        .where(eq(companies.id, line.companyId));
      const { matches, documentCandidates } = (
        await findLineCandidates(db, [line], locale)
      ).get(line.id) ?? { matches: [], documentCandidates: [] };

      const splitsRows = await db
        .select({
          ...getTableColumns(bankStatementLineSplits),
          accountCode: accountNodes.code,
          accountName: accountNodes.name,
          documentNumber: sql<
            string | null
          >`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.providerInvoiceId}, ${paymentBills.billNumber})`,
        })
        .from(bankStatementLineSplits)
        .leftJoin(
          accountNodes,
          eq(accountNodes.id, bankStatementLineSplits.accountId),
        )
        .leftJoin(
          paymentInvoices,
          eq(paymentInvoices.id, bankStatementLineSplits.invoiceId),
        )
        .leftJoin(
          paymentBills,
          eq(paymentBills.id, bankStatementLineSplits.billId),
        )
        .where(eq(bankStatementLineSplits.bankStatementLineId, line.id))
        .orderBy(asc(bankStatementLineSplits.createdAt));
      const splits = splitsRows.map((row) => ({
        id: row.id,
        targetType: row.targetType,
        targetId:
          row.journalLineId ??
          row.invoiceId ??
          row.billId ??
          row.accountId ??
          row.id,
        amount: row.amount,
        documentNumber: row.documentNumber,
        description:
          row.description && readableEntryText(row.description, locale),
        accountName:
          row.accountCode && row.accountName
            ? templateAccountLabel(
                company?.country,
                row.accountCode,
                row.accountName,
                locale,
              )
            : null,
        createdJournalEntryId: row.createdJournalEntryId,
      }));
      const [linkedEntry] = line.matchedJournalLineId
        ? await db
            .select({
              id: journalEntries.id,
              entryNumber: journalEntries.entryNumber,
              description: sql<
                string | null
              >`coalesce(${journalEntryLines.description}, ${journalEntries.description})`,
              journalDate: journalEntries.date,
            })
            .from(journalEntryLines)
            .innerJoin(
              journalEntries,
              eq(journalEntries.id, journalEntryLines.journalEntryId),
            )
            .where(eq(journalEntryLines.id, line.matchedJournalLineId))
        : [];

      const canMatch = canManageCompanyDocuments(auth.data.role);
      const accounts =
        data.includeAccounts &&
        canMatch &&
        !line.matchedAt &&
        !line.matchedJournalLineId
          ? await db
              .select({
                id: accountNodes.id,
                code: accountNodes.code,
                name: accountNodes.name,
              })
              .from(accountNodes)
              .where(
                and(
                  eq(accountNodes.companyId, line.companyId),
                  eq(accountNodes.isActive, true),
                  eq(accountNodes.isPostable, true),
                  ne(accountNodes.id, line.accountId),
                ),
              )
              .orderBy(asc(accountNodes.code))
          : undefined;
      return success({
        statementLine: {
          id: line.id,
          accountId: line.accountId,
          transactionId: line.transactionId,
          bookedDate: line.bookedDate,
          amount: line.amount,
          currency: line.currency,
          statementId: line.statementId,
          valueDate: line.valueDate,
          nativeAmount: line.nativeAmount,
          nativeCurrency: line.nativeCurrency,
          feeAmount: line.feeAmount,
          feeCurrency: line.feeCurrency,
          description: line.description,
          counterparty: line.counterparty,
          supplierBillId: line.supplierBillId,
          adjustmentJournalEntryId: line.adjustmentJournalEntryId,
          matchKind: line.matchKind,
          matchedAt: line.matchedAt?.toISOString() ?? null,
        },
        matches,
        documentCandidates,
        accounts:
          accounts &&
          labelTemplateAccounts(
            { country: company?.country ?? null },
            accounts,
            locale,
          ),
        splits,
        linkedEntry: linkedEntry
          ? {
              ...linkedEntry,
              description:
                linkedEntry.description &&
                readableEntryText(linkedEntry.description, locale),
            }
          : null,
        selectedCompanyId: line.companyId,
        matchedJournalLineId: line.matchedJournalLineId,
        matchedAt: line.matchedAt?.toISOString() ?? null,
        canMatch,
      });
    } catch (error) {
      logger.error("Bank match candidates failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async match(
    userId: string,
    data: BankMatchRequest,
    path: BankMatchPath,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BankMatchResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (!data.confirm) {
      return fail({
        message: t("check.confirmation"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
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

    try {
      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        const access = await getDocumentAccess(
          userId,
          { companyId: data.companyId },
          tx,
        );
        if (!access?.canManage) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const [line] = await tx
          .select()
          .from(bankStatementLines)
          .where(
            and(
              eq(bankStatementLines.id, path.lineId),
              eq(bankStatementLines.companyId, data.companyId),
            ),
          )
          .limit(1)
          .for("update");
        if (
          !company ||
          !line ||
          !(await BankReconciliationRepository.getBankAccount(
            tx,
            data.companyId,
            line.accountId,
            true,
          ))
        ) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (
          line.matchedJournalLineId === data.journalLineId &&
          line.matchedAt
        ) {
          return success({
            matchedJournalLineId: line.matchedJournalLineId,
            adjustmentJournalEntryId: line.adjustmentJournalEntryId,
            matchKind: line.matchKind ?? "exact",
            selectedAccountId: line.accountId,
            matchedAt: line.matchedAt,
          });
        }
        if (line.matchedJournalLineId) {
          return fail({
            message: t("ui.alreadyMatched"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const [settings] = await tx
          .select()
          .from(bankAccountReconciliationSettings)
          .where(
            and(
              eq(bankAccountReconciliationSettings.accountId, line.accountId),
              eq(bankAccountReconciliationSettings.companyId, line.companyId),
            ),
          )
          .for("share");
        const [candidate] = await tx
          .select({
            id: journalEntryLines.id,
            sign: journalEntryLines.type,
            amount: journalEntryLines.amount,
            date: journalEntries.date,
            sourceId: journalEntries.sourceId,
            sourceType: journalEntries.sourceType,
          })
          .from(journalEntryLines)
          .innerJoin(
            journalEntries,
            eq(journalEntries.id, journalEntryLines.journalEntryId),
          )
          .where(
            and(
              eq(journalEntryLines.id, data.journalLineId),
              matchingCriteria(line, false),
            ),
          )
          .limit(1)
          .for("share");

        const carrying = candidate
          ? `${candidate.sign === LineType.CREDIT ? "-" : ""}${candidate.amount.toFixed(4)}`
          : "";
        const document =
          candidate &&
          carrying !== line.amount &&
          company.currency === line.currency
            ? await getBankPaymentBasis(tx, line.companyId, candidate)
            : undefined;
        const plan = candidate
          ? planBankMatch({
              ...line,
              booked: line.amount,
              carrying,
              carryingDate: candidate.date,
              settings,
              document,
            })
          : null;
        if (!candidate || !plan) {
          return fail({
            message: t("check.journalMatch"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const [alreadyMatched] = await tx
          .select({ id: bankStatementLines.id })
          .from(bankStatementLines)
          .where(
            eq(bankStatementLines.matchedJournalLineId, data.journalLineId),
          )
          .limit(1);
        if (alreadyMatched) {
          return fail({
            message: t("check.journalTaken"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const adjustmentJournalEntryId =
          plan.kind !== "exact" && settings
            ? await postBankAdjustment(
                tx,
                line,
                settings,
                plan,
                userId,
                t("adjustment.description", { reference: line.transactionId }),
                logger,
              )
            : null;
        if (plan.kind !== "exact" && !adjustmentJournalEntryId) {
          return fail({
            message: t("adjustment.unavailable"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const matchedAt = new Date();
        await tx
          .update(bankStatementLines)
          .set({
            matchedAt,
            matchedByUserId: userId,
            matchedJournalLineId: candidate.id,
            adjustmentJournalEntryId,
            matchKind: plan.kind,
          })
          .where(eq(bankStatementLines.id, line.id));
        return success({
          matchedJournalLineId: candidate.id,
          adjustmentJournalEntryId,
          matchKind: plan.kind,
          selectedAccountId: line.accountId,
          matchedAt,
        });
      });
    } catch (error) {
      logger.error("Bank match confirmation failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async matchSupplierPayments(
    tx: LedgerTransaction,
    scope: {
      companyId: string;
      accountId: string;
      userId: string;
      transactionIds: string[];
      supplierByTransaction?: ReadonlyMap<string, string>;
    },
  ): Promise<number> {
    const lines = await tx
      .select()
      .from(bankStatementLines)
      .where(
        and(
          eq(bankStatementLines.companyId, scope.companyId),
          eq(bankStatementLines.accountId, scope.accountId),
          inArray(bankStatementLines.transactionId, scope.transactionIds),
          isNull(bankStatementLines.matchedJournalLineId),
          lt(bankStatementLines.amount, "0"),
        ),
      )
      .orderBy(bankStatementLines.id)
      .for("update");
    let confirmed = 0;
    for (const line of lines) {
      const name = line.counterparty?.trim().toLowerCase();
      // A rule the owner saved for this descriptor (e.g. "UAI") names the supplier directly.
      const assigned = scope.supplierByTransaction?.get(line.transactionId);
      const booked = bankUnits(line.amount);
      const native = line.nativeAmount && bankUnits(line.nativeAmount);
      if (
        (!name && !assigned) ||
        !booked ||
        line.feeAmount !== null ||
        (line.nativeAmount && (!native || !line.nativeCurrency))
      ) {
        continue;
      }
      const [otherStatement] = await tx
        .select({ id: bankStatementLines.id })
        .from(bankStatementLines)
        .where(
          and(
            ne(bankStatementLines.id, line.id),
            eq(bankStatementLines.companyId, scope.companyId),
            eq(bankStatementLines.accountId, scope.accountId),
            eq(bankStatementLines.bookedDate, line.bookedDate),
            eq(bankStatementLines.amount, line.amount),
            eq(bankStatementLines.currency, line.currency),
            isNull(bankStatementLines.matchedJournalLineId),
            name
              ? sql`lower(btrim(${bankStatementLines.counterparty})) = ${name}`
              : isNull(bankStatementLines.counterparty),
          ),
        )
        .limit(1);
      if (otherStatement) {
        continue;
      }
      const [vendor, ambiguous] = await tx
        .select({ id: contactPartners.id })
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.companyId, scope.companyId),
            eq(contactPartners.isVendor, true),
            eq(contactPartners.isActive, true),
            assigned
              ? eq(contactPartners.id, assigned)
              : sql`lower(btrim(${contactPartners.name})) = ${name}`,
          ),
        )
        .limit(2);
      if (!vendor || ambiguous) {
        continue;
      }

      const documentedCurrency = line.nativeCurrency ?? line.currency;
      const documentedAmount = Math.abs(Number(native || booked)) / 10_000;
      const [candidate, multiple] = await tx
        .select({ id: journalEntryLines.id })
        .from(journalEntryLines)
        .innerJoin(
          journalEntries,
          eq(journalEntries.id, journalEntryLines.journalEntryId),
        )
        .innerJoin(
          paymentBills,
          and(
            eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
            eq(paymentBills.id, journalEntries.sourceId),
            eq(paymentBills.companyId, scope.companyId),
            eq(paymentBills.status, BillStatus.PAID),
          ),
        )
        .leftJoin(
          bankStatementLines,
          eq(bankStatementLines.matchedJournalLineId, journalEntryLines.id),
        )
        .where(
          and(
            matchingCriteria(line),
            isNull(bankStatementLines.id),
            sql`${paymentBills.currency} = ${documentedCurrency}`,
            eq(paymentBills.total, documentedAmount),
            sql`${paymentBills.metadata}->>'vendorId' = ${vendor.id}`,
            sql`${journalEntries.date}::date = ${line.bookedDate}::date`,
          ),
        )
        .limit(2);

      if (candidate && !multiple) {
        await tx
          .update(bankStatementLines)
          .set({
            matchedJournalLineId: candidate.id,
            matchedByUserId: scope.userId,
            matchedAt: new Date(),
            matchKind: "exact",
          })
          .where(eq(bankStatementLines.id, line.id));
        confirmed++;
      }
    }
    return confirmed;
  }

  private static async getBankAccount(
    client: Pick<typeof db, "select">,
    companyId: string,
    accountId: string,
    lock: boolean,
  ): Promise<
    | {
        code: string;
        name: string;
        country: string | null;
        companyName: string;
        currency: string | null;
      }
    | undefined
  > {
    const query = client
      .select({
        code: accountNodes.code,
        name: accountNodes.name,
        country: companies.country,
        companyName: companies.name,
        currency: sql<
          string | null
        >`coalesce(${bankAccountReconciliationSettings.bookedCurrency}, ${companies.currency})`,
      })
      .from(accountNodes)
      .innerJoin(companies, eq(companies.id, accountNodes.companyId))
      .leftJoin(
        bankAccountReconciliationSettings,
        and(
          eq(bankAccountReconciliationSettings.accountId, accountNodes.id),
          eq(bankAccountReconciliationSettings.companyId, companyId),
        ),
      )
      .where(
        and(
          eq(companies.isActive, true),
          eq(accountNodes.companyId, companyId),
          eq(accountNodes.id, accountId),
          eq(accountNodes.subtype, AccountSubtype.BANK),
          eq(accountNodes.isActive, true),
          eq(accountNodes.isPostable, true),
        ),
      )
      .limit(1);
    const [account] = lock
      ? await query.for("share", { of: accountNodes })
      : await query;
    return account;
  }
}
