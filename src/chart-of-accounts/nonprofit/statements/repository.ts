/**
 * Non-profit statements from the posted ledger. Income and expenses come
 * from the period's P&L movements (closing journals left out); each line's
 * share tagged with a configured sphere dimension goes to that sphere, the
 * rest to the profile's first sphere. Assets and liabilities are the
 * balances at the period end, own funds include the result not yet closed.
 */

import "server-only";

import { and, eq, inArray, lt, type SQL, sql } from "drizzle-orm";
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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import {
  accountingDimensions,
  journalLineDimensions,
} from "../../dimensions/db";
import { ledgerEntryStatuses, LineType } from "../../enum";
import { formatAccountingDateInput } from "../../shared/calendar-date";
import {
  accountingDay,
  nextAccountingDay,
} from "../../shared/journal-validation";
import {
  ledgerProfitLossConditions,
  resolveLedgerReportScope,
} from "../../shared/report-currency";
import {
  annualOpeningBoundary,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "../../year-end/report-ledger";
import { nonprofitSettings } from "../db";
import type { NonprofitSphereType } from "../enum";
import { scopedTranslation } from "../i18n";
import { buildNonprofitStatements, type SphereMovement } from "../model";
import { getNonprofitProfile } from "../profile";
import type {
  NonprofitStatementsRequest,
  NonprofitStatementsResponse,
} from "./definition";

/** Net debit in 1/10,000 units, optionally weighted by the dimension share. */
function units(useFunctional: boolean, weighted: boolean): SQL<string> {
  const amount = useFunctional
    ? sql`coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`
    : sql`${journalEntryLines.amount}`;
  const value = weighted
    ? sql`(${amount} * ${journalLineDimensions.percentage} / 100.0)`
    : amount;
  return sql<string>`(sum(case
    when ${journalEntryLines.type} = ${LineType.DEBIT} then ${value}
    else -${value} end) * 10000)::numeric(30, 0)`;
}

export class NonprofitStatementsRepository {
  static async calculate(
    data: NonprofitStatementsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    today: Date = new Date(),
  ): Promise<ResponseType<NonprofitStatementsResponse>> {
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

    const fromDate = accountingDay(
      data.from
        ? new Date(data.from)
        : new Date(Date.UTC(today.getUTCFullYear(), 0, 1)),
    );
    const toDate = accountingDay(data.to ? new Date(data.to) : today);
    if (toDate.getTime() < fromDate.getTime()) {
      return fail({
        message: t("errors.invalidRange"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      const loaded = await db.transaction(
        async (tx) => {
          const [company] = await tx
            .select({
              id: companies.id,
              name: companies.name,
              country: companies.country,
              currency: companies.currency,
            })
            .from(companies)
            .where(eq(companies.id, data.companyId))
            .limit(1);
          if (!company) {
            return "company" as const;
          }
          const profile = getNonprofitProfile(company.country);
          const [settings] = await tx
            .select({
              isNonprofit: nonprofitSettings.isNonprofit,
              sphereDimensions: nonprofitSettings.sphereDimensions,
            })
            .from(nonprofitSettings)
            .where(eq(nonprofitSettings.companyId, company.id))
            .limit(1);
          // Only spheres of the current profile count (the country may change).
          const mapping = new Map<string, NonprofitSphereType>();
          for (const sphere of profile.spheres) {
            const dimensionId = settings?.sphereDimensions[sphere];
            if (dimensionId) {
              mapping.set(dimensionId, sphere);
            }
          }
          const dimensionIds = [...mapping.keys()];
          const dimensions = dimensionIds.length
            ? await tx
                .select({
                  id: accountingDimensions.id,
                  name: accountingDimensions.name,
                })
                .from(accountingDimensions)
                .where(
                  and(
                    eq(accountingDimensions.companyId, company.id),
                    inArray(accountingDimensions.id, dimensionIds),
                  ),
                )
            : [];

          const plConditions = [
            ...ledgerProfitLossConditions(
              company.id,
              fromDate,
              nextAccountingDay(toDate),
            ),
            excludeAnnualClosingJournals(),
            excludeAnnualOpeningBridgeLines(),
          ];
          const balanceConditions = [
            eq(journalEntries.companyId, company.id),
            eq(accountNodes.companyId, company.id),
            inArray(journalEntries.status, ledgerEntryStatuses),
            lt(journalEntries.date, nextAccountingDay(toDate)),
            annualOpeningBoundary(company.id, toDate),
            excludeAnnualClosingJournals(),
            excludeAnnualOpeningBridgeLines(),
          ];
          const plScope = await resolveLedgerReportScope(
            company.currency,
            plConditions,
            data.currency,
            tx,
          );
          const balanceScope = await resolveLedgerReportScope(
            company.currency,
            balanceConditions,
            data.currency,
            tx,
          );
          if (
            !plScope ||
            !balanceScope ||
            plScope.reportCurrency !== balanceScope.reportCurrency
          ) {
            return "currency" as const;
          }
          if (plScope.filterCurrency) {
            plConditions.push(
              eq(journalEntryLines.currency, plScope.filterCurrency),
            );
          }
          if (balanceScope.filterCurrency) {
            balanceConditions.push(
              eq(journalEntryLines.currency, balanceScope.filterCurrency),
            );
          }
          const accountColumns = {
            accountId: accountNodes.id,
            code: accountNodes.code,
            name: accountNodes.name,
            type: accountNodes.type,
          };
          const accountGroup = [
            accountNodes.id,
            accountNodes.code,
            accountNodes.name,
            accountNodes.type,
          ] as const;

          const totals = await tx
            .select({
              ...accountColumns,
              units: units(plScope.useFunctionalAmount, false),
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
            .where(and(...plConditions))
            .groupBy(...accountGroup);
          const tagged = dimensionIds.length
            ? await tx
                .select({
                  accountId: accountNodes.id,
                  dimensionId: journalLineDimensions.dimensionId,
                  units: units(plScope.useFunctionalAmount, true),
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
                .innerJoin(
                  journalLineDimensions,
                  and(
                    eq(
                      journalLineDimensions.journalEntryLineId,
                      journalEntryLines.id,
                    ),
                    eq(journalLineDimensions.companyId, company.id),
                    inArray(journalLineDimensions.dimensionId, dimensionIds),
                  ),
                )
                .where(and(...plConditions))
                .groupBy(accountNodes.id, journalLineDimensions.dimensionId)
            : [];
          const balances = await tx
            .select({
              ...accountColumns,
              units: units(balanceScope.useFunctionalAmount, false),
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
            .where(and(...balanceConditions))
            .groupBy(...accountGroup)
            .orderBy(accountNodes.code);

          return {
            company,
            profile,
            settings,
            mapping,
            dimensions,
            totals,
            tagged,
            balances,
            reportCurrency: plScope.reportCurrency,
          };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
      if (loaded === "company") {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (loaded === "currency") {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const movements: SphereMovement[] = [];
      for (const account of loaded.totals) {
        let remaining = BigInt(account.units);
        for (const row of loaded.tagged) {
          const sphere = loaded.mapping.get(row.dimensionId);
          if (row.accountId !== account.accountId || !sphere) {
            continue;
          }
          const share = BigInt(row.units);
          remaining -= share;
          movements.push({
            accountId: account.accountId,
            code: account.code,
            name: account.name,
            type: account.type,
            sphere,
            debitUnits: share,
          });
        }
        movements.push({
          accountId: account.accountId,
          code: account.code,
          name: account.name,
          type: account.type,
          sphere: null,
          debitUnits: remaining,
        });
      }

      const statements = buildNonprofitStatements({
        profile: loaded.profile,
        isNonprofit: loaded.settings?.isNonprofit ?? false,
        configuredSpheres: new Set(loaded.mapping.values()),
        movements,
        balances: loaded.balances.map((row) => ({
          accountId: row.accountId,
          code: row.code,
          name: row.name,
          type: row.type,
          balanceUnits: BigInt(row.units),
        })),
      });
      const dimensionNames = new Map(
        loaded.dimensions.map((dimension) => [dimension.id, dimension.name]),
      );
      const bySphere = new Map(
        [...loaded.mapping.entries()].map(([dimensionId, sphere]) => [
          sphere,
          dimensionId,
        ]),
      );

      return success({
        reportCompanyName: loaded.company.name,
        reportCurrency: loaded.reportCurrency,
        country: loaded.profile.country,
        fromResponse: formatAccountingDateInput(fromDate) ?? "",
        toResponse: formatAccountingDateInput(toDate) ?? "",
        draft: true,
        legalBasis: [...loaded.profile.legalBasis],
        isNonprofit: loaded.settings?.isNonprofit ?? false,
        sphereDimensions: loaded.profile.spheres.map((sphere, i) => {
          const dimensionId = bySphere.get(sphere) ?? null;
          return {
            sphere,
            dimensionId,
            dimensionName: dimensionId
              ? (dimensionNames.get(dimensionId) ?? null)
              : null,
            isDefault: i === 0,
          };
        }),
        ...statements,
      });
    } catch (error) {
      logger.error("Non-profit statements failed", parseError(error), {
        companyId: data.companyId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
