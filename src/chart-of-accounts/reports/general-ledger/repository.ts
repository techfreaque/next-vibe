/**
 * Chart of Accounts — General Ledger Repository
 *
 * Uses the trial balance's ledger scope (annual opening boundary, closing
 * journals, opening bridge lines, report currency) for the period end, so each
 * account's closing balance equals the trial balance on `dateTo`. The opening
 * balance is the closing balance minus the period's movements.
 */

import "server-only";

import {
  and,
  asc,
  eq,
  gte,
  inArray,
  lt,
  lte,
  type SQL,
  sql,
} from "drizzle-orm";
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

import { CompanyAuthRepository } from "@/companies/repository";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import { AccountType, ledgerEntryStatuses, LineType } from "../../enum";
import { scopedTranslation as chartTranslation } from "../../i18n";
import { readableEntryText } from "../../journal/shared/entry-text";
import {
  accountingDay,
  isAccountingRangeReversed,
  nextAccountingDay,
} from "../../shared/journal-validation";
import {
  findLedgerReportCompany,
  resolveLedgerReportScope,
} from "../../shared/report-currency";
import { templateAccountLabel } from "../../templates/labels";
import {
  annualOpeningBoundary,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "../../year-end/report-ledger";
import {
  journalSourceKey,
  resolveJournalSources,
} from "../source-link-resolve";
import type {
  GeneralLedgerRequestOutput,
  GeneralLedgerResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

const DEBIT_NORMAL_TYPES: ReadonlySet<string> = new Set([
  AccountType.ASSET,
  AccountType.EXPENSE,
]);

const ZERO = BigInt(0);
const units = (value: bigint): number => Number(value) / 10_000;
const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

export class GeneralLedgerRepository {
  static async getGeneralLedger(
    data: GeneralLedgerRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<GeneralLedgerResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (data.companyId) {
      const authResult = await CompanyAuthRepository.requireMember(
        user.id,
        data.companyId,
        null,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }
    }

    try {
      const company = await findLedgerReportCompany(user.id, data.companyId);
      if (!company) {
        return fail({
          message: t("widget.selectCompany"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const from = accountingDay(data.dateFrom);
      const to = accountingDay(data.dateTo);
      if (isAccountingRangeReversed(from, to)) {
        const { t: chartT } = chartTranslation.scopedT(locale);
        return fail({
          message: chartT("reports.invalidDateRange"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const page = data.page ?? 1;
      const pageSize = data.pageSize ?? 20;

      // Same scope as the trial balance on `to`.
      const entryConditions: SQL[] = [
        eq(journalEntries.companyId, company.id),
        eq(accountNodes.companyId, company.id),
        inArray(journalEntries.status, ledgerEntryStatuses),
        lt(journalEntries.date, nextAccountingDay(to)),
        excludeAnnualClosingJournals(),
        annualOpeningBoundary(company.id, to),
        excludeAnnualOpeningBridgeLines(),
      ];
      const accountConditions: SQL[] = [];
      if (data.accountCodeFrom) {
        accountConditions.push(gte(accountNodes.code, data.accountCodeFrom));
      }
      if (data.accountCodeTo) {
        accountConditions.push(lte(accountNodes.code, data.accountCodeTo));
      }
      if (data.accountType) {
        accountConditions.push(eq(accountNodes.type, data.accountType));
      }

      const result = await db.transaction(
        async (tx) => {
          const scope = await resolveLedgerReportScope(
            company.currency,
            entryConditions,
            data.currency,
            tx,
          );
          if (!scope) {
            return null;
          }
          const currencyCondition = scope.filterCurrency
            ? eq(journalEntryLines.currency, scope.filterCurrency)
            : undefined;
          const amount = scope.useFunctionalAmount
            ? sql`coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`
            : sql`${journalEntryLines.amount}`;
          const inPeriod = sql`${journalEntries.date} >= ${isoDay(from)}::timestamp`;

          const accounts = await tx
            .select({
              accountId: accountNodes.id,
              code: accountNodes.code,
              name: accountNodes.name,
              type: accountNodes.type,
              netUnits: sql<string>`(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${amount} else -${amount} end) * 10000)::numeric(30, 0)`,
              periodDebitUnits: sql<string>`(coalesce(sum(case when ${inPeriod} and ${journalEntryLines.type} = ${LineType.DEBIT} then ${amount} end), 0) * 10000)::numeric(30, 0)`,
              periodCreditUnits: sql<string>`(coalesce(sum(case when ${inPeriod} and ${journalEntryLines.type} = ${LineType.CREDIT} then ${amount} end), 0) * 10000)::numeric(30, 0)`,
              periodLines:
                sql<number>`count(*) filter (where ${inPeriod})`.mapWith(
                  Number,
                ),
            })
            .from(journalEntryLines)
            .innerJoin(
              journalEntries,
              eq(journalEntryLines.journalEntryId, journalEntries.id),
            )
            .innerJoin(
              accountNodes,
              eq(journalEntryLines.accountId, accountNodes.id),
            )
            .where(
              and(...entryConditions, ...accountConditions, currencyCondition),
            )
            .groupBy(
              accountNodes.id,
              accountNodes.code,
              accountNodes.name,
              accountNodes.type,
            )
            .orderBy(asc(accountNodes.code), asc(accountNodes.id));

          const active = accounts.filter(
            (row) => row.periodLines > 0 || BigInt(row.netUnits) !== ZERO,
          );
          const pageAccounts = active.slice(
            (page - 1) * pageSize,
            page * pageSize,
          );
          const pageIds = pageAccounts.map((row) => row.accountId);
          const lines = pageIds.length
            ? await tx
                .select({
                  lineId: journalEntryLines.id,
                  accountId: journalEntryLines.accountId,
                  entryId: journalEntries.id,
                  entryNumber: journalEntries.entryNumber,
                  date: journalEntries.date,
                  sourceType: journalEntries.sourceType,
                  sourceId: journalEntries.sourceId,
                  lineDescription: journalEntryLines.description,
                  entryDescription: journalEntries.description,
                  type: journalEntryLines.type,
                  units: sql<string>`(${amount} * 10000)::numeric(30, 0)`,
                })
                .from(journalEntryLines)
                .innerJoin(
                  journalEntries,
                  eq(journalEntryLines.journalEntryId, journalEntries.id),
                )
                .innerJoin(
                  accountNodes,
                  eq(journalEntryLines.accountId, accountNodes.id),
                )
                .where(
                  and(
                    ...entryConditions,
                    currencyCondition,
                    inArray(journalEntryLines.accountId, pageIds),
                    gte(journalEntries.date, from),
                  ),
                )
                .orderBy(
                  asc(journalEntries.date),
                  asc(journalEntries.entryNumber),
                  asc(journalEntries.id),
                  asc(journalEntryLines.sortOrder),
                  asc(journalEntryLines.id),
                )
            : [];
          const sources = await resolveJournalSources(tx, company.id, lines);
          return {
            reportCurrency: scope.reportCurrency,
            active,
            pageAccounts,
            lines,
            sources,
          };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );

      if (!result) {
        return fail({
          message: t("widget.mixedCurrency"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      let totalDebitUnits = ZERO;
      let totalCreditUnits = ZERO;
      for (const row of result.active) {
        totalDebitUnits += BigInt(row.periodDebitUnits);
        totalCreditUnits += BigInt(row.periodCreditUnits);
      }

      const linesByAccount = new Map<string, typeof result.lines>();
      for (const line of result.lines) {
        const list = linesByAccount.get(line.accountId) ?? [];
        list.push(line);
        linesByAccount.set(line.accountId, list);
      }

      const accounts: GeneralLedgerResponseOutput["accounts"] =
        result.pageAccounts.map((row) => {
          const sign = DEBIT_NORMAL_TYPES.has(row.type) ? 1 : -1;
          const natural = (netDebit: bigint): bigint =>
            sign === 1 ? netDebit : -netDebit;
          const debitUnits = BigInt(row.periodDebitUnits);
          const creditUnits = BigInt(row.periodCreditUnits);
          const closing = natural(BigInt(row.netUnits));
          const opening = closing - natural(debitUnits - creditUnits);
          let running = opening;
          const accountLines = (linesByAccount.get(row.accountId) ?? []).map(
            (line) => {
              const lineUnits = BigInt(line.units);
              const isDebit = line.type === LineType.DEBIT;
              running += natural(isDebit ? lineUnits : -lineUnits);
              const source = result.sources.get(journalSourceKey(line));
              return {
                lineId: line.lineId,
                entryId: line.entryId,
                date: isoDay(line.date),
                entryNumber: line.entryNumber,
                sourceType: line.sourceType,
                sourceId: line.sourceId,
                sourceLink: source?.link ?? null,
                partner: source?.partner ?? null,
                description: readableEntryText(
                  line.lineDescription ?? line.entryDescription,
                  locale,
                ),
                debit: isDebit ? units(lineUnits) : 0,
                credit: isDebit ? 0 : units(lineUnits),
                runningBalance: units(running),
              };
            },
          );
          return {
            accountId: row.accountId,
            code: row.code,
            name: templateAccountLabel(
              company.country,
              row.code,
              row.name,
              locale,
            ),
            type: row.type,
            openingBalance: units(opening),
            debitTotal: units(debitUnits),
            creditTotal: units(creditUnits),
            closingBalance: units(closing),
            lines: accountLines,
          };
        });

      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        reportCurrency: result.reportCurrency,
        fromResponse: isoDay(from),
        toResponse: isoDay(to),
        accounts,
        totalAccounts: result.active.length,
        totalDebits: units(totalDebitUnits),
        totalCredits: units(totalCreditUnits),
        isBalanced: totalDebitUnits === totalCreditUnits,
        isPartialLedger: Boolean(
          data.accountCodeFrom ||
          data.accountCodeTo ||
          data.accountType ||
          data.currency,
        ),
      });
    } catch (error) {
      logger.error("Error computing general ledger", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
