/**
 * Chart of Accounts — Financial Statement Notes & Profit Disposition Repository
 * Assembles live GL, fixed assets, equity roll-forward, tax regime, and governance data
 * alongside persisted accountant narratives and profit/loss disposition drafts.
 */

import "server-only";

import { and, desc, eq, gte, inArray, lt, lte, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { fixedAssets } from "@/assets/db";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getCountryProfile } from "@/tax/compliance/profiles";
import { companyTaxRegimes } from "@/tax/regime/db";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "../../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  ledgerEntryStatuses,
  PeriodStatus,
} from "../../enum";
import { isAccumulatedDepreciationAccount } from "../../reports/cash-flow/model";
import { computeEquityChangesInTx } from "../../reports/equity-changes/repository";
import { nextAccountingDay } from "../../shared/journal-validation";
import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "../../shared/ledger-write";
import {
  findLedgerReportCompany,
  ledgerNetDebitUnits,
  type LedgerReportCurrencyScope,
} from "../../shared/report-currency";
import {
  annualOpeningBoundary,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "../../year-end/report-ledger";
import { fiscalRange } from "../ledger";
import { financialStatementNotes } from "./db";
import type {
  StatementNotesGetRequestOutput,
  StatementNotesGetResponseOutput,
  StatementNotesPostRequestOutput,
  StatementNotesPostResponseOutput,
} from "./definition";
import { StatementNoteStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import {
  buildStatementNotesMarkdown,
  type EntityMetadataSummary,
  type KeyBalanceSummary,
  type PeriodGovernanceSummary,
  STATUTORY_DRAFT_DISCLAIMER,
  summarizeFixedAssets,
  validateProfitDisposition,
} from "./model";

const UNITS_PER_MAJOR = 10_000;
const ZERO = BigInt(0);

function unitsToNumber(units: bigint): number {
  return Number(units) / UNITS_PER_MAJOR;
}

function buildAddressSummary(company: {
  addressLine1: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
}): string | null {
  const parts = [
    company.addressLine1?.trim(),
    [company.postalCode?.trim(), company.city?.trim()]
      .filter(Boolean)
      .join(" "),
    company.country?.trim(),
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : null;
}

async function aggregateClosingBalances(
  tx: LedgerTransaction,
  companyId: string,
  toDate: Date,
  scope: LedgerReportCurrencyScope,
): Promise<{
  keyBalances: KeyBalanceSummary;
  glFixedAssetsGrossUnits: bigint;
  glAccumulatedDepreciationUnits: bigint;
}> {
  const nextToDay = nextAccountingDay(toDate);
  const conditions = [
    eq(journalEntries.companyId, companyId),
    eq(accountNodes.companyId, companyId),
    inArray(journalEntries.status, ledgerEntryStatuses),
    excludeAnnualClosingJournals(),
    excludeAnnualOpeningBridgeLines(),
    annualOpeningBoundary(companyId, toDate),
    lt(journalEntries.date, nextToDay),
    ...(scope.filterCurrency
      ? [eq(journalEntryLines.currency, scope.filterCurrency)]
      : []),
  ];

  const rows = await tx
    .select({
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      subtype: accountNodes.subtype,
      debitUnits: ledgerNetDebitUnits(scope),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(journalEntryLines.accountId, accountNodes.id))
    .where(and(...conditions))
    .groupBy(
      accountNodes.id,
      accountNodes.code,
      accountNodes.name,
      accountNodes.type,
      accountNodes.subtype,
    );

  let cashAndBankUnits = ZERO;
  let arUnits = ZERO;
  let inventoryUnits = ZERO;
  let fixedGrossUnits = ZERO;
  let accumDeprUnits = ZERO;
  let apUnits = ZERO;
  let debtUnits = ZERO;
  let totalAssetUnits = ZERO;
  let totalLiabilityUnits = ZERO;
  let equityUnits = ZERO;
  let unclosedUnits = ZERO;

  for (const row of rows) {
    const units = BigInt(row.debitUnits);
    if (row.type === AccountType.ASSET) {
      totalAssetUnits += units;
      if (
        row.subtype === AccountSubtype.CASH ||
        row.subtype === AccountSubtype.BANK
      ) {
        cashAndBankUnits += units;
      } else if (row.subtype === AccountSubtype.ACCOUNTS_RECEIVABLE) {
        arUnits += units;
      } else if (row.subtype === AccountSubtype.INVENTORY) {
        inventoryUnits += units;
      } else if (row.subtype === AccountSubtype.FIXED_ASSET) {
        if (
          isAccumulatedDepreciationAccount({
            code: row.code,
            name: row.name,
            type: row.type,
            subtype: row.subtype,
            openingUnits: ZERO,
            closingUnits: units,
          })
        ) {
          accumDeprUnits += -units;
        } else {
          fixedGrossUnits += units;
        }
      }
    } else if (row.type === AccountType.LIABILITY) {
      const creditBal = -units;
      totalLiabilityUnits += creditBal;
      if (row.subtype === AccountSubtype.ACCOUNTS_PAYABLE) {
        apUnits += creditBal;
      } else if (
        row.subtype === AccountSubtype.SHORT_TERM_DEBT ||
        row.subtype === AccountSubtype.LONG_TERM_DEBT
      ) {
        debtUnits += creditBal;
      }
    } else if (row.type === AccountType.EQUITY) {
      equityUnits += -units;
    } else if (
      row.type === AccountType.REVENUE ||
      row.type === AccountType.EXPENSE
    ) {
      unclosedUnits += -units;
    }
  }

  const totalEquityUnits = equityUnits + unclosedUnits;
  const fixedNetUnits = fixedGrossUnits - accumDeprUnits;

  return {
    keyBalances: {
      cashAndBank: unitsToNumber(cashAndBankUnits),
      accountsReceivable: unitsToNumber(arUnits),
      inventory: unitsToNumber(inventoryUnits),
      fixedAssetsNet: unitsToNumber(fixedNetUnits),
      accountsPayable: unitsToNumber(apUnits),
      totalDebt: unitsToNumber(debtUnits),
      totalAssets: unitsToNumber(totalAssetUnits),
      totalLiabilities: unitsToNumber(totalLiabilityUnits),
      totalEquity: unitsToNumber(totalEquityUnits),
      totalRevenue: 0,
      totalExpenses: 0,
      netIncome: 0,
      isBalanced: totalAssetUnits === totalLiabilityUnits + totalEquityUnits,
    },
    glFixedAssetsGrossUnits: fixedGrossUnits,
    glAccumulatedDepreciationUnits: accumDeprUnits,
  };
}

export class StatementNotesRepository {
  static async getNotes(
    data: StatementNotesGetRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<StatementNotesGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (data.companyId) {
      const authResult = await CompanyAuthRepository.requireMember(
        user.id,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }
    }

    try {
      const baseCompany = await findLedgerReportCompany(
        user.id,
        data.companyId,
      );
      if (!baseCompany) {
        return fail({
          message: t("widget.selectCompany"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (!data.companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          user.id,
          baseCompany.id,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
      }

      const fiscalYear = data.fiscalYear ?? new Date().getUTCFullYear();

      const snapshot = await db.transaction(
        async (tx) => {
          const [company] = await tx
            .select({
              id: companies.id,
              name: companies.name,
              type: companies.type,
              country: companies.country,
              currency: companies.currency,
              fiscalYearStart: companies.fiscalYearStart,
              taxId: companies.taxId,
              registrationNumber: companies.registrationNumber,
              vatNumber: companies.vatNumber,
              addressLine1: companies.addressLine1,
              city: companies.city,
              postalCode: companies.postalCode,
            })
            .from(companies)
            .where(eq(companies.id, baseCompany.id))
            .limit(1);

          if (!company) {
            return { kind: "not_found" as const };
          }

          const startMonth =
            company.fiscalYearStart &&
            company.fiscalYearStart >= 1 &&
            company.fiscalYearStart <= 12
              ? company.fiscalYearStart
              : 1;
          const range = fiscalRange(fiscalYear, startMonth);
          const fromDate = new Date(`${range.from}T00:00:00.000Z`);
          const toDate = new Date(`${range.through}T00:00:00.000Z`);
          const nextToDay = nextAccountingDay(toDate);

          const equityResult = await computeEquityChangesInTx(tx, {
            companyId: company.id,
            companyCurrency: company.currency,
            country: company.country,
            locale,
            fromDate,
            toDate,
            requestedCurrency: data.currency,
          });
          if (!equityResult) {
            return { kind: "conflict" as const };
          }

          const {
            keyBalances,
            glFixedAssetsGrossUnits,
            glAccumulatedDepreciationUnits,
          } = await aggregateClosingBalances(
            tx,
            company.id,
            toDate,
            equityResult.scope,
          );

          keyBalances.totalRevenue = equityResult.computation.totalRevenue;
          keyBalances.totalExpenses = equityResult.computation.totalExpenses;
          keyBalances.netIncome = equityResult.computation.netIncome;

          const [regimeRow] = await tx
            .select({ regime: companyTaxRegimes.regime })
            .from(companyTaxRegimes)
            .where(
              and(
                eq(companyTaxRegimes.companyId, company.id),
                lte(companyTaxRegimes.effectiveFrom, range.through),
              ),
            )
            .orderBy(desc(companyTaxRegimes.effectiveFrom))
            .limit(1);

          const periods = await tx
            .select({ status: accountingPeriods.status })
            .from(accountingPeriods)
            .where(
              and(
                eq(accountingPeriods.companyId, company.id),
                gte(accountingPeriods.endDate, fromDate),
                lt(accountingPeriods.startDate, nextToDay),
              ),
            );

          const [draftCountRow] = await tx
            .select({
              count: sql<string>`count(*)::text`,
            })
            .from(journalEntries)
            .where(
              and(
                eq(journalEntries.companyId, company.id),
                eq(journalEntries.status, JournalEntryStatus.DRAFT),
                gte(journalEntries.date, fromDate),
                lt(journalEntries.date, nextToDay),
              ),
            );

          const assetRows = await tx
            .select({
              status: fixedAssets.status,
              acquisitionCost: fixedAssets.acquisitionCost,
              currency: fixedAssets.currency,
              acquiredOn: fixedAssets.acquiredOn,
              depreciationStartOn: fixedAssets.depreciationStartOn,
              usefulLifeMonths: fixedAssets.usefulLifeMonths,
              residualValue: fixedAssets.residualValue,
              fiscalStartMonth: fixedAssets.fiscalStartMonth,
              retiredOn: fixedAssets.retiredOn,
            })
            .from(fixedAssets)
            .where(eq(fixedAssets.companyId, company.id));

          const [savedNote] = await tx
            .select({
              id: financialStatementNotes.id,
              status: financialStatementNotes.status,
              accountingPoliciesSummary:
                financialStatementNotes.accountingPoliciesSummary,
              goingConcernNote: financialStatementNotes.goingConcernNote,
              subsequentEventsNote:
                financialStatementNotes.subsequentEventsNote,
              contingentLiabilitiesNote:
                financialStatementNotes.contingentLiabilitiesNote,
              profitDispositionResolution:
                financialStatementNotes.profitDispositionResolution,
              revision: financialStatementNotes.revision,
              updatedAt: financialStatementNotes.updatedAt,
            })
            .from(financialStatementNotes)
            .where(
              and(
                eq(financialStatementNotes.companyId, company.id),
                eq(financialStatementNotes.fiscalYear, fiscalYear),
              ),
            )
            .limit(1);

          const profile = getCountryProfile(company.country);
          const openPeriods = periods.filter(
            (p) => p.status === PeriodStatus.OPEN,
          ).length;
          const closedPeriods = periods.filter(
            (p) => p.status === PeriodStatus.CLOSED,
          ).length;
          const lockedPeriods = periods.filter(
            (p) => p.status === PeriodStatus.LOCKED,
          ).length;
          const draftEntryCount = Number(draftCountRow?.count ?? "0");

          const entity: EntityMetadataSummary = {
            companyId: company.id,
            companyName: company.name,
            companyType: company.type,
            country: company.country ?? null,
            countryProfile: profile.country,
            statementFramework: profile.statements,
            currency: equityResult.reportCurrency,
            fiscalYear,
            fiscalYearStartMonth: startMonth,
            periodFrom: range.from,
            periodThrough: range.through,
            taxRegime: regimeRow?.regime ?? null,
            taxId: company.taxId ?? null,
            registrationNumber: company.registrationNumber ?? null,
            vatNumber: company.vatNumber ?? null,
            addressSummary: buildAddressSummary(company),
          };

          const governance: PeriodGovernanceSummary = {
            totalPeriods: periods.length,
            openPeriods,
            closedPeriods,
            lockedPeriods,
            draftEntryCount,
            hasUnclosedPeriods: openPeriods > 0 || periods.length === 0,
            hasOpenDrafts: draftEntryCount > 0,
          };

          const fixedAssetSummary = summarizeFixedAssets({
            assets: assetRows,
            fiscalYearEnd: range.through,
            reportCurrency: equityResult.reportCurrency,
            glGrossUnits: glFixedAssetsGrossUnits,
            glAccumulatedDepreciationUnits,
          });

          const equitySummary = {
            openingEquity: equityResult.computation.openingEquity,
            netIncome: equityResult.computation.netIncome,
            capitalMovements: equityResult.computation.capitalMovements,
            dividendsDistributions:
              equityResult.computation.dividendsDistributions,
            reserveMovements: equityResult.computation.reserveMovements,
            priorPeriodAndReserveAdjustments:
              equityResult.computation.priorPeriodAndReserveAdjustments,
            closingEquity: equityResult.computation.closingEquity,
            difference: equityResult.computation.difference,
            reconciles: equityResult.computation.reconciles,
          };

          const persistedNote = savedNote
            ? {
                id: savedNote.id,
                status: savedNote.status,
                accountingPoliciesSummary: savedNote.accountingPoliciesSummary,
                goingConcernNote: savedNote.goingConcernNote,
                subsequentEventsNote: savedNote.subsequentEventsNote,
                contingentLiabilitiesNote: savedNote.contingentLiabilitiesNote,
                profitDispositionResolution:
                  savedNote.profitDispositionResolution ?? null,
                revision: savedNote.revision,
                updatedAt: savedNote.updatedAt.toISOString(),
              }
            : null;

          const markdownExport = buildStatementNotesMarkdown({
            disclaimer: STATUTORY_DRAFT_DISCLAIMER,
            entity,
            governance,
            keyBalances,
            fixedAssets: fixedAssetSummary,
            equitySummary,
            noteStatus: persistedNote?.status ?? StatementNoteStatus.DRAFT,
            revision: persistedNote?.revision ?? null,
            accountingPoliciesSummary:
              persistedNote?.accountingPoliciesSummary ?? "",
            goingConcernNote: persistedNote?.goingConcernNote ?? "",
            subsequentEventsNote: persistedNote?.subsequentEventsNote ?? null,
            contingentLiabilitiesNote:
              persistedNote?.contingentLiabilitiesNote ?? null,
            profitDispositionResolution:
              persistedNote?.profitDispositionResolution ?? null,
          });

          const jsonExport = JSON.stringify(
            {
              disclaimer: STATUTORY_DRAFT_DISCLAIMER,
              entity,
              governance,
              keyBalances,
              fixedAssets: fixedAssetSummary,
              equitySummary,
              persistedNote,
            },
            null,
            2,
          );

          return {
            kind: "ok" as const,
            data: {
              disclaimer: STATUTORY_DRAFT_DISCLAIMER,
              entity,
              governance,
              keyBalances,
              fixedAssets: fixedAssetSummary,
              equitySummary,
              persistedNote,
              markdownExport,
              jsonExport,
            },
          };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );

      if (snapshot.kind === "not_found") {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (snapshot.kind === "conflict") {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      return success(snapshot.data);
    } catch (error) {
      logger.error(
        "Error assembling financial statement notes",
        parseError(error),
      );
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async saveNotes(
    data: StatementNotesPostRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<StatementNotesPostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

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

    const resolution = data.profitDispositionResolution ?? null;
    if (resolution) {
      const check = validateProfitDisposition(resolution);
      if (!check.valid) {
        return fail({
          message: t("errors.dispositionUnbalanced"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
    }

    try {
      const result = await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        if (!company) {
          return { kind: "not_found" as const };
        }

        const [existing] = await tx
          .select({
            id: financialStatementNotes.id,
            revision: financialStatementNotes.revision,
          })
          .from(financialStatementNotes)
          .where(
            and(
              eq(financialStatementNotes.companyId, data.companyId),
              eq(financialStatementNotes.fiscalYear, data.fiscalYear),
            ),
          )
          .limit(1);

        const status = data.status ?? StatementNoteStatus.DRAFT;
        const accountingPoliciesSummary = data.accountingPoliciesSummary ?? "";
        const goingConcernNote = data.goingConcernNote ?? "";
        const subsequentEventsNote = data.subsequentEventsNote ?? null;
        const contingentLiabilitiesNote =
          data.contingentLiabilitiesNote ?? null;

        if (existing) {
          if (
            data.expectedRevision !== undefined &&
            existing.revision !== data.expectedRevision
          ) {
            return { kind: "stale_revision" as const };
          }

          const [updated] = await tx
            .update(financialStatementNotes)
            .set({
              status,
              accountingPoliciesSummary,
              goingConcernNote,
              subsequentEventsNote,
              contingentLiabilitiesNote,
              profitDispositionResolution: resolution,
              revision: existing.revision + 1,
              updatedByUserId: user.id,
              updatedAt: new Date(),
            })
            .where(eq(financialStatementNotes.id, existing.id))
            .returning();

          if (!updated) {
            return { kind: "not_found" as const };
          }
          return { kind: "ok" as const, row: updated };
        }

        if (
          data.expectedRevision !== undefined &&
          data.expectedRevision !== 0
        ) {
          return { kind: "stale_revision" as const };
        }

        const [inserted] = await tx
          .insert(financialStatementNotes)
          .values({
            companyId: data.companyId,
            fiscalYear: data.fiscalYear,
            status,
            accountingPoliciesSummary,
            goingConcernNote,
            subsequentEventsNote,
            contingentLiabilitiesNote,
            profitDispositionResolution: resolution,
            revision: 1,
            updatedByUserId: user.id,
          })
          .returning();

        if (!inserted) {
          return { kind: "not_found" as const };
        }
        return { kind: "ok" as const, row: inserted };
      });

      if (result.kind === "not_found") {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (result.kind === "stale_revision") {
        return fail({
          message: t("errors.staleRevision"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const saved = result.row;
      return success({
        id: saved.id,
        savedCompanyId: saved.companyId,
        savedFiscalYear: saved.fiscalYear,
        savedStatus: saved.status,
        revision: saved.revision,
        savedAccountingPoliciesSummary: saved.accountingPoliciesSummary,
        savedGoingConcernNote: saved.goingConcernNote,
        savedSubsequentEventsNote: saved.subsequentEventsNote,
        savedContingentLiabilitiesNote: saved.contingentLiabilitiesNote,
        savedProfitDispositionResolution:
          saved.profitDispositionResolution ?? null,
        updatedAt: saved.updatedAt.toISOString(),
        disclaimer: STATUTORY_DRAFT_DISCLAIMER,
      });
    } catch (error) {
      logger.error("Error saving financial statement notes", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
