/**
 * Chart of Accounts — Account List Repository
 */

import "server-only";

import { and, count, eq, inArray, lt, notInArray, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies, companyMembers } from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";
import { bankFeedMappings } from "@/finance/bank-connections/db";
import {
  enableBankingConsentAccounts,
  enableBankingConsents,
} from "@/finance/bank-connections/enable-banking/consent/db";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import {
  AccountSubtype,
  AccountType,
  ledgerEntryStatuses,
  LineType,
} from "../../enum";
import { nextAccountingDay } from "../../shared/journal-validation";
import { loadCompanyOwnerEquityAccounts } from "../../shared/owner-equity-db";
import { templateAccountLabel } from "../../templates/labels";
import { TECHNICAL_ACCOUNT_CODES } from "../technical-accounts";
import type {
  CoaAccountListRequestOutput,
  CoaAccountListResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { orderedAccounts } from "./shared/tree";

export class CoaAccountListRepository {
  private static async bankNames(
    accountIds: string[],
    userId: string,
    companyIds: string[],
  ): Promise<Map<string, string>> {
    if (accountIds.length === 0) {
      return new Map();
    }
    // Bank connection descriptors are visible only to the person who linked them.
    const linked = await db
      .select({
        accountId: bankFeedMappings.accountId,
        bank: enableBankingConsents.bankName,
        tail: enableBankingConsentAccounts.ibanTail,
      })
      .from(bankFeedMappings)
      .innerJoin(
        enableBankingConsentAccounts,
        eq(enableBankingConsentAccounts.id, bankFeedMappings.consentAccountId),
      )
      .innerJoin(
        enableBankingConsents,
        and(
          eq(enableBankingConsents.id, enableBankingConsentAccounts.consentId),
          eq(enableBankingConsents.companyId, bankFeedMappings.companyId),
          eq(enableBankingConsents.actorId, bankFeedMappings.actorId),
        ),
      )
      .where(
        and(
          inArray(bankFeedMappings.accountId, accountIds),
          inArray(bankFeedMappings.companyId, companyIds),
          eq(bankFeedMappings.actorId, userId),
        ),
      )
      .orderBy(
        enableBankingConsents.bankName,
        enableBankingConsentAccounts.ibanTail,
      );
    const names = new Map<string, Set<string>>();
    for (const { accountId, bank, tail } of linked) {
      const labels = names.get(accountId) ?? new Set<string>();
      labels.add(tail ? `${bank} · •• ${tail}` : bank);
      names.set(accountId, labels);
    }
    return new Map(
      Array.from(names, ([id, labels]) => [id, [...labels].join(" / ")]),
    );
  }

  static async listAccounts(
    data: CoaAccountListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CoaAccountListResponseOutput>> {
    try {
      let companyIds: string[];

      if (data.companyId) {
        // Verify VIEWER+ company membership for the specific company
        const authResult = await CompanyAuthRepository.requireBooksReader(
          userId,
          data.companyId,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
        companyIds = [data.companyId];
      } else {
        // No companyId — return data across all companies user is member of
        const memberRows = await db
          .select({ companyId: companyMembers.companyId })
          .from(companyMembers)
          .innerJoin(companies, eq(companies.id, companyMembers.companyId))
          .where(
            and(
              eq(companyMembers.userId, userId),
              eq(companyMembers.isActive, true),
              // Deactivated companies stay out of "all my companies" lists.
              eq(companies.isActive, true),
            ),
          );
        companyIds = memberRows.map((r) => r.companyId);
        if (companyIds.length === 0) {
          return success({ total: 0, accounts: [] });
        }
      }

      const ownerAccount =
        data.includeOwnerAccount && data.companyId
          ? (await loadCompanyOwnerEquityAccounts(db, data.companyId))
              .contribution
          : undefined;
      const where = and(
        inArray(accountNodes.companyId, companyIds),
        data.postableOnly ? eq(accountNodes.isPostable, true) : undefined,
        data.postableOnly ? eq(accountNodes.isActive, true) : undefined,
        data.postableOnly
          ? notInArray(accountNodes.code, TECHNICAL_ACCOUNT_CODES)
          : undefined,
        data.subtypes?.length
          ? or(
              inArray(accountNodes.subtype, data.subtypes),
              ownerAccount && eq(accountNodes.id, ownerAccount.id),
            )
          : undefined,
      );

      const [{ value: total }] = await db
        .select({ value: count() })
        .from(accountNodes)
        .where(where);

      const page = data.page ?? 1;
      const pageSize = data.pageSize ?? 100;
      const offset = (page - 1) * pageSize;

      const rows = await db
        .select()
        .from(accountNodes)
        .where(where)
        .orderBy(accountNodes.sortOrder)
        .limit(pageSize)
        .offset(offset);

      const balances = new Map<
        string,
        { currency: string; amount: number }[]
      >();
      if (!data.postableOnly && rows.length) {
        const amounts = await db
          .select({
            accountId: journalEntryLines.accountId,
            currency: journalEntryLines.currency,
            debitNet: sql`sum(case
              when ${journalEntryLines.type} in (${LineType.DEBIT}, 'DEBIT') then ${journalEntryLines.amount}
              when ${journalEntryLines.type} in (${LineType.CREDIT}, 'CREDIT') then -${journalEntryLines.amount}
              else 0 end)`.mapWith(Number),
          })
          .from(journalEntryLines)
          .innerJoin(
            journalEntries,
            eq(journalEntries.id, journalEntryLines.journalEntryId),
          )
          .innerJoin(
            accountNodes,
            and(
              eq(accountNodes.id, journalEntryLines.accountId),
              eq(accountNodes.companyId, journalEntries.companyId),
            ),
          )
          .where(
            and(
              inArray(
                journalEntryLines.accountId,
                rows.map(({ id }) => id),
              ),
              inArray(journalEntries.status, ledgerEntryStatuses),
              lt(journalEntries.date, nextAccountingDay(new Date())),
            ),
          )
          .groupBy(journalEntryLines.accountId, journalEntryLines.currency)
          .orderBy(journalEntryLines.currency);
        const types = new Map(rows.map(({ id, type }) => [id, type]));
        for (const row of amounts) {
          const type = types.get(row.accountId);
          const debitNormal =
            type === AccountType.ASSET || type === AccountType.EXPENSE;
          const existing = balances.get(row.accountId) ?? [];
          existing.push({
            currency: row.currency,
            amount: debitNormal ? row.debitNet : -row.debitNet,
          });
          balances.set(row.accountId, existing);
        }
      }

      const companyIdsOnPage = [...new Set(rows.map((r) => r.companyId))];
      const countries = new Map(
        companyIdsOnPage.length
          ? (
              await db
                .select({ id: companies.id, country: companies.country })
                .from(companies)
                .where(inArray(companies.id, companyIdsOnPage))
            ).map(({ id, country }) => [id, country])
          : [],
      );

      const bankNames = data.subtypes?.includes(AccountSubtype.BANK)
        ? await CoaAccountListRepository.bankNames(
            rows
              .filter(({ subtype }) => subtype === AccountSubtype.BANK)
              .map(({ id }) => id),
            userId,
            companyIds,
          )
        : undefined;
      const accounts = rows.map((r) => {
        const name =
          bankNames?.get(r.id) ??
          templateAccountLabel(
            countries.get(r.companyId),
            r.code,
            r.name,
            locale,
          );
        return {
          id: r.id,
          code: r.code,
          name,
          officialName: name === r.name ? null : r.name,
          type: r.type,
          subtype: r.subtype,
          parentId: r.parentId ?? null,
          isPostable: r.isPostable,
          isActive: r.isActive,
          isSystem: r.isSystem,
          description: r.description ?? null,
          sortOrder: r.sortOrder,
          companyId: r.companyId,
          balances: data.postableOnly ? undefined : (balances.get(r.id) ?? []),
        };
      });
      return success({
        total,
        accounts: orderedAccounts(accounts, data.search ?? "", locale).map(
          (account) => ({
            ...account,
            balance:
              account.balances?.length === 1
                ? String(account.balances[0]?.amount)
                : undefined,
            balanceCurrency:
              account.balances?.length === 1
                ? account.balances[0]?.currency
                : undefined,
          }),
        ),
      });
    } catch (error) {
      logger.error("Error listing accounts", parseError(error));
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
