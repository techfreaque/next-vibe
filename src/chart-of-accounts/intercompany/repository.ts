/**
 * Intercompany accounting: partner mapping, mirrored postings, reversal and
 * the elimination report. Every company touched is permission-checked for
 * the acting user.
 */

import "server-only";

import { and, asc, desc, eq, gte, inArray, isNull, lte, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { templateAccountLabel } from "@/chart-of-accounts/templates/labels";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { journalEntries, journalEntryLines } from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "../enum";
import { postJournalEntry } from "../shared/auto-post";
import { writeJournalReversal } from "../shared/ledger-reversal";
import {
  companyBookingDay,
  findOpenPeriod,
  ledgerTransaction,
  lockLedgerCompany,
} from "../shared/ledger-write";
import { intercompanyLinks, intercompanyTransactions } from "./db";
import type {
  IntercompanyEliminationRequest,
  IntercompanyEliminationResponse,
} from "./elimination/definition";
import { scopedTranslation } from "./i18n";
import type {
  IntercompanyLinkSaveRequest,
  IntercompanyLinkSaveResponse,
  IntercompanyLinksRequest,
  IntercompanyLinksResponse,
  IntercompanyPartner,
} from "./links/definition";
import type {
  IntercompanyListRequest,
  IntercompanyListResponse,
} from "./list/definition";
import { balanceEliminations, formatCents, pairPositions } from "./model";
import type {
  IntercompanyPostRequest,
  IntercompanyPostResponse,
} from "./post/definition";
import type {
  IntercompanyReverseRequest,
  IntercompanyReverseResponse,
} from "./reverse/definition";
import {
  accountBalancesCents,
  accountMovementsCents,
  type AccountRef,
  canBook,
  type GroupCompany,
  loadAccounts,
  loadGroup,
  loadLinks,
} from "./server";

type T = ReturnType<typeof scopedTranslation.scopedT>["t"];

function day(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function forbidden(t: T): ResponseType<never> {
  return fail({
    message: t("errors.forbidden.title"),
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
}

function invalid(message: TranslatedKeyType): ResponseType<never> {
  return fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
}

function serverError(
  t: T,
  logger: EndpointLogger,
  what: string,
  error: Error,
): ResponseType<never> {
  logger.error(`Intercompany ${what} failed`, error);
  return fail({
    message: t("errors.server.title"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}

function ref(
  account: AccountRef | undefined,
  country: string | null,
  locale: CountryLanguage,
): IntercompanyPartner["receivableAccount"] {
  return account
    ? {
        id: account.id,
        code: account.code,
        name: templateAccountLabel(country, account.code, account.name, locale),
      }
    : null;
}

/** The viewer's group around `companyId`, or a failure when they are not in it. */
async function requireGroup(
  userId: string,
  companyId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<
  ResponseType<{ self: GroupCompany; members: GroupCompany[]; hidden: number }>
> {
  const member = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    CompanyMemberRole.VIEWER,
    logger,
    locale,
  );
  if (!member.success) {
    return member;
  }
  const group = await loadGroup(userId, companyId);
  const self = group?.members.find((row) => row.id === companyId);
  if (!group || !self) {
    return forbidden(scopedTranslation.scopedT(locale).t);
  }
  return success({ self, members: group.members, hidden: group.hidden });
}

async function partnerRows(
  self: GroupCompany,
  members: readonly GroupCompany[],
  locale: CountryLanguage,
): Promise<IntercompanyPartner[]> {
  const partners = members.filter((row) => row.id !== self.id);
  const links = await loadLinks(members.map((row) => row.id));
  const own = links.filter((link) => link.companyId === self.id);
  const accounts = await loadAccounts(
    own.flatMap((link) => [link.receivableAccountId, link.payableAccountId]),
  );
  return partners.map((partner) => {
    const link = own.find((row) => row.partnerCompanyId === partner.id);
    return {
      partnerCompanyId: partner.id,
      partnerName: partner.name,
      partnerCurrency: partner.currency,
      receivableAccount: ref(
        link ? accounts.get(link.receivableAccountId) : undefined,
        self.country,
        locale,
      ),
      payableAccount: ref(
        link ? accounts.get(link.payableAccountId) : undefined,
        self.country,
        locale,
      ),
      partnerLinked: links.some(
        (row) =>
          row.companyId === partner.id && row.partnerCompanyId === self.id,
      ),
    };
  });
}

export class IntercompanyRepository {
  static async links(
    data: IntercompanyLinksRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<IntercompanyLinksResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const group = await requireGroup(userId, data.companyId, logger, locale);
      if (!group.success) {
        return group;
      }
      const { self, members } = group.data;
      return success({
        companyCurrency: self.currency,
        canManage: canBook(self.role),
        partners: await partnerRows(self, members, locale),
      });
    } catch (error) {
      return serverError(t, logger, "links", parseError(error));
    }
  }

  static async saveLink(
    data: IntercompanyLinkSaveRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<IntercompanyLinkSaveResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const group = await requireGroup(userId, data.companyId, logger, locale);
      if (!group.success) {
        return group;
      }
      const { self, members } = group.data;
      if (!canBook(self.role)) {
        return forbidden(t);
      }
      if (
        data.partnerCompanyId === self.id ||
        !members.some((row) => row.id === data.partnerCompanyId)
      ) {
        return invalid(t("errors.partnerNotInGroup"));
      }
      const accounts = await loadAccounts([
        data.receivableAccountId,
        data.payableAccountId,
      ]);
      const receivable = accounts.get(data.receivableAccountId);
      const payable = accounts.get(data.payableAccountId);
      if (
        !receivable ||
        !payable ||
        receivable.companyId !== self.id ||
        payable.companyId !== self.id
      ) {
        return invalid(t("errors.accountNotInCompany"));
      }
      if (receivable.type !== AccountType.ASSET) {
        return invalid(t("errors.receivableNotAsset"));
      }
      if (
        payable.type !== AccountType.LIABILITY &&
        payable.type !== AccountType.ASSET
      ) {
        return invalid(t("errors.payableNotBalance"));
      }
      const now = new Date();
      await db
        .insert(intercompanyLinks)
        .values({
          companyId: self.id,
          partnerCompanyId: data.partnerCompanyId,
          receivableAccountId: receivable.id,
          payableAccountId: payable.id,
          updatedByUserId: userId,
        })
        .onConflictDoUpdate({
          target: [
            intercompanyLinks.companyId,
            intercompanyLinks.partnerCompanyId,
          ],
          set: {
            receivableAccountId: receivable.id,
            payableAccountId: payable.id,
            updatedByUserId: userId,
            updatedAt: now,
          },
        });
      logger.info("Intercompany link saved", {
        companyId: self.id,
        partnerCompanyId: data.partnerCompanyId,
      });
      const partners = await partnerRows(self, members, locale);
      const partner = partners.find(
        (row) => row.partnerCompanyId === data.partnerCompanyId,
      );
      if (!partner) {
        return invalid(t("errors.partnerNotInGroup"));
      }
      return success({ partner });
    } catch (error) {
      return serverError(t, logger, "link save", parseError(error));
    }
  }

  static async post(
    data: IntercompanyPostRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<IntercompanyPostResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const group = await requireGroup(userId, data.companyId, logger, locale);
      if (!group.success) {
        return group;
      }
      const { self, members } = group.data;
      const partner = members.find((row) => row.id === data.partnerCompanyId);
      if (!partner || partner.id === self.id) {
        return invalid(t("errors.partnerNotInGroup"));
      }
      if (!canBook(self.role) || !canBook(partner.role)) {
        return fail({
          message: t("errors.bookBoth"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const links = await loadLinks([self.id, partner.id]);
      const ownLink = links.find(
        (row) =>
          row.companyId === self.id && row.partnerCompanyId === partner.id,
      );
      const partnerLink = links.find(
        (row) =>
          row.companyId === partner.id && row.partnerCompanyId === self.id,
      );
      if (!ownLink || !partnerLink) {
        return invalid(
          t("errors.linkMissing", {
            company: ownLink ? partner.name : self.name,
          }),
        );
      }
      const accounts = await loadAccounts([
        data.offsetAccountId,
        data.partnerOffsetAccountId,
      ]);
      const offset = accounts.get(data.offsetAccountId);
      const partnerOffset = accounts.get(data.partnerOffsetAccountId);
      if (!offset || offset.companyId !== self.id) {
        return invalid(t("errors.offsetNotInCompany", { company: self.name }));
      }
      if (!partnerOffset || partnerOffset.companyId !== partner.id) {
        return invalid(
          t("errors.offsetNotInCompany", { company: partner.name }),
        );
      }
      const currency = data.currency ?? self.currency;
      const date = day(data.date);
      const amount = Math.round(data.amount * 100) / 100;

      const result = await ledgerTransaction(async (tx) => {
        // Lock both ledgers in a fixed order so opposite postings never deadlock.
        for (const id of [self.id, partner.id].toSorted()) {
          await lockLedgerCompany(tx, id);
        }
        for (const company of [self, partner]) {
          if (!(await findOpenPeriod(tx, company.id, date))) {
            return invalid(
              t("errors.noOpenPeriod", {
                company: company.name,
                date: data.date,
              }),
            );
          }
        }
        const [row] = await tx
          .insert(intercompanyTransactions)
          .values({
            fromCompanyId: self.id,
            toCompanyId: partner.id,
            date: data.date,
            amount: amount.toFixed(2),
            currency,
            description: data.description,
            fromOffsetAccountId: offset.id,
            toOffsetAccountId: partnerOffset.id,
            createdByUserId: userId,
          })
          .returning({ id: intercompanyTransactions.id });
        if (!row) {
          return serverError(t, logger, "post insert", new Error("no row"));
        }
        const common = {
          date,
          sourceType: JournalSourceType.INTERCOMPANY,
          sourceId: row.id,
          logger,
          postedByUserId: userId,
        };
        const fromEntryId = await postJournalEntry(
          {
            ...common,
            companyId: self.id,
            description: t("post.entryDescription", {
              partner: partner.name,
              text: data.description,
            }),
            lines: [
              {
                subtype: AccountSubtype.OTHER,
                accountNodeId: ownLink.receivableAccountId,
                type: LineType.DEBIT,
                amount,
                currency,
              },
              {
                subtype: AccountSubtype.OTHER,
                accountNodeId: offset.id,
                type: LineType.CREDIT,
                amount,
                currency,
              },
            ],
          },
          tx,
        );
        const toEntryId = await postJournalEntry(
          {
            ...common,
            companyId: partner.id,
            description: t("post.entryDescription", {
              partner: self.name,
              text: data.description,
            }),
            lines: [
              {
                subtype: AccountSubtype.OTHER,
                accountNodeId: partnerOffset.id,
                type: LineType.DEBIT,
                amount,
                currency,
              },
              {
                subtype: AccountSubtype.OTHER,
                accountNodeId: partnerLink.payableAccountId,
                type: LineType.CREDIT,
                amount,
                currency,
              },
            ],
          },
          tx,
        );
        if (!fromEntryId || !toEntryId) {
          return invalid(t("errors.postFailed"));
        }
        await tx
          .update(intercompanyTransactions)
          .set({ fromJournalEntryId: fromEntryId, toJournalEntryId: toEntryId })
          .where(eq(intercompanyTransactions.id, row.id));
        const numbers = await tx
          .select({
            id: journalEntries.id,
            entryNumber: journalEntries.entryNumber,
          })
          .from(journalEntries)
          .where(inArray(journalEntries.id, [fromEntryId, toEntryId]));
        return success({
          transactionId: row.id,
          companyEntryNumber:
            numbers.find((entry) => entry.id === fromEntryId)?.entryNumber ??
            "",
          partnerEntryNumber:
            numbers.find((entry) => entry.id === toEntryId)?.entryNumber ?? "",
        });
      });
      if (result.success) {
        logger.info("Intercompany posting booked", {
          transactionId: result.data.transactionId,
          fromCompanyId: self.id,
          toCompanyId: partner.id,
        });
      }
      return result;
    } catch (error) {
      return serverError(t, logger, "post", parseError(error));
    }
  }

  static async list(
    data: IntercompanyListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<IntercompanyListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const group = await requireGroup(userId, data.companyId, logger, locale);
      if (!group.success) {
        return group;
      }
      const { self, members } = group.data;
      const rows = await db
        .select()
        .from(intercompanyTransactions)
        .where(
          or(
            eq(intercompanyTransactions.fromCompanyId, self.id),
            eq(intercompanyTransactions.toCompanyId, self.id),
          ),
        )
        .orderBy(
          desc(intercompanyTransactions.date),
          desc(intercompanyTransactions.createdAt),
        )
        .limit(500);
      const entryIds = rows.flatMap((row) => {
        const id =
          row.fromCompanyId === self.id
            ? row.fromJournalEntryId
            : row.toJournalEntryId;
        return id ? [id] : [];
      });
      const entries =
        entryIds.length === 0
          ? []
          : await db
              .select({
                id: journalEntries.id,
                entryNumber: journalEntries.entryNumber,
              })
              .from(journalEntries)
              .where(inArray(journalEntries.id, entryIds));
      const names = new Map(members.map((row) => [row.id, row.name]));
      return success({
        canManage: canBook(self.role),
        transactions: rows.map((row) => {
          const outgoing = row.fromCompanyId === self.id;
          const partnerId = outgoing ? row.toCompanyId : row.fromCompanyId;
          const entryId = outgoing
            ? row.fromJournalEntryId
            : row.toJournalEntryId;
          return {
            id: row.id,
            date: row.date,
            direction: outgoing
              ? ("receivable" as const)
              : ("payable" as const),
            partnerCompanyId: partnerId,
            partnerName: names.get(partnerId) ?? t("list.otherCompany"),
            amount: row.amount,
            currency: row.currency,
            description: row.description,
            entryNumber:
              entries.find((entry) => entry.id === entryId)?.entryNumber ??
              null,
            reversed: row.reversedAt !== null,
          };
        }),
      });
    } catch (error) {
      return serverError(t, logger, "list", parseError(error));
    }
  }

  static async reverse(
    data: IntercompanyReverseRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<IntercompanyReverseResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [row] = await db
        .select()
        .from(intercompanyTransactions)
        .where(eq(intercompanyTransactions.id, data.transactionId))
        .limit(1);
      if (!row) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      for (const companyId of [row.fromCompanyId, row.toCompanyId]) {
        const member = await CompanyAuthRepository.requireMember(
          userId,
          companyId,
          CompanyMemberRole.ACCOUNTANT,
          logger,
          locale,
        );
        if (!member.success) {
          return fail({
            message: t("errors.bookBoth"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
      }
      if (row.reversedAt) {
        return fail({
          message: t("errors.alreadyReversed"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const date = day(
        data.date ??
          (await companyBookingDay(db, row.fromCompanyId))
            .toISOString()
            .slice(0, 10),
      );
      const entryIds = [row.fromJournalEntryId, row.toJournalEntryId].filter(
        (id): id is string => id !== null,
      );
      if (entryIds.length !== 2) {
        return invalid(t("errors.postFailed"));
      }
      return await ledgerTransaction(async (tx) => {
        for (const id of [row.fromCompanyId, row.toCompanyId].toSorted()) {
          await lockLedgerCompany(tx, id);
        }
        const [claimed] = await tx
          .update(intercompanyTransactions)
          .set({ reversedAt: new Date() })
          .where(
            and(
              eq(intercompanyTransactions.id, row.id),
              isNull(intercompanyTransactions.reversedAt),
            ),
          )
          .returning({ id: intercompanyTransactions.id });
        if (!claimed) {
          return fail({
            message: t("errors.alreadyReversed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const numbers: string[] = [];
        for (const entryId of entryIds) {
          const [original] = await tx
            .select()
            .from(journalEntries)
            .where(eq(journalEntries.id, entryId))
            .for("update");
          if (!original || original.status !== JournalEntryStatus.POSTED) {
            return invalid(t("errors.postFailed"));
          }
          const period = await findOpenPeriod(tx, original.companyId, date);
          if (!period) {
            return invalid(
              t("errors.noOpenPeriodPlain", {
                date: date.toISOString().slice(0, 10),
              }),
            );
          }
          const lines = await tx
            .select()
            .from(journalEntryLines)
            .where(eq(journalEntryLines.journalEntryId, original.id))
            .orderBy(asc(journalEntryLines.sortOrder));
          const reversal = await writeJournalReversal(tx, original, lines, {
            periodId: period.id,
            date,
            userId,
            memo: null,
            description: t("reverse.entryDescription", {
              text: original.description,
            }),
          });
          if (!reversal) {
            return invalid(t("errors.postFailed"));
          }
          numbers.push(reversal.entryNumber);
        }
        logger.info("Intercompany posting reversed", { transactionId: row.id });
        return success({
          companyEntryNumber: numbers[0] ?? "",
          partnerEntryNumber: numbers[1] ?? "",
        });
      });
    } catch (error) {
      return serverError(t, logger, "reverse", parseError(error));
    }
  }

  static async elimination(
    data: IntercompanyEliminationRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<IntercompanyEliminationResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const group = await requireGroup(userId, data.companyId, logger, locale);
      if (!group.success) {
        return group;
      }
      const { members, hidden } = group.data;
      // Up to the company's day: postings carry it, not the server's.
      const asOfText =
        data.asOf ??
        (await companyBookingDay(db, data.companyId))
          .toISOString()
          .slice(0, 10);
      const fromText = data.from ?? `${asOfText.slice(0, 4)}-01-01`;
      if (fromText > asOfText) {
        return invalid(t("errors.fromAfterAsOf"));
      }
      const asOf = day(asOfText);
      const from = day(fromText);
      const memberIds = new Set(members.map((row) => row.id));
      const byId = new Map(members.map((row) => [row.id, row]));

      // Only links between companies the viewer can open.
      const links = (await loadLinks([...memberIds])).filter((link) =>
        memberIds.has(link.partnerCompanyId),
      );
      const accountIds = links.flatMap((link) => [
        link.receivableAccountId,
        link.payableAccountId,
      ]);
      const balanceByCompany = new Map<string, Map<string, number>>();
      for (const company of members) {
        const ids = links.flatMap((link) =>
          link.companyId === company.id
            ? [link.receivableAccountId, link.payableAccountId]
            : [],
        );
        balanceByCompany.set(
          company.id,
          await accountBalancesCents(company.id, [...new Set(ids)], asOf),
        );
      }

      const positions = links.map((link) => {
        const balances = balanceByCompany.get(link.companyId);
        const ids = [
          ...new Set([link.receivableAccountId, link.payableAccountId]),
        ];
        return {
          companyId: link.companyId,
          partnerCompanyId: link.partnerCompanyId,
          currency: byId.get(link.companyId)?.currency ?? "EUR",
          netCents: ids.reduce((sum, id) => sum + (balances?.get(id) ?? 0), 0),
        };
      });
      const pairs = pairPositions(positions);

      const accountBalances = links.flatMap((link) =>
        [...new Set([link.receivableAccountId, link.payableAccountId])].map(
          (accountId) => ({
            companyId: link.companyId,
            accountId,
            balanceCents:
              balanceByCompany.get(link.companyId)?.get(accountId) ?? 0,
          }),
        ),
      );
      const uniqueBalances = [
        ...new Map(
          accountBalances.map((row) => [
            `${row.companyId}|${row.accountId}`,
            row,
          ]),
        ).values(),
      ];

      // Intercompany revenue and expense of the period: the counter accounts
      // of non-reversed mirrored postings between visible companies.
      const transactions = await db
        .select()
        .from(intercompanyTransactions)
        .where(
          and(
            inArray(intercompanyTransactions.fromCompanyId, [...memberIds]),
            inArray(intercompanyTransactions.toCompanyId, [...memberIds]),
            isNull(intercompanyTransactions.reversedAt),
            gte(intercompanyTransactions.date, fromText),
            lte(intercompanyTransactions.date, asOfText),
          ),
        );
      const offsetIds = transactions.flatMap((row) => [
        row.fromOffsetAccountId,
        row.toOffsetAccountId,
      ]);
      const accounts = await loadAccounts([...accountIds, ...offsetIds]);
      const resultAccounts = [...accounts.values()].filter(
        (account) =>
          offsetIds.includes(account.id) &&
          (account.type === AccountType.REVENUE ||
            account.type === AccountType.EXPENSE),
      );
      const resultBalances: {
        companyId: string;
        accountId: string;
        balanceCents: number;
      }[] = [];
      for (const company of members) {
        const ids = resultAccounts
          .filter((account) => account.companyId === company.id)
          .map((account) => account.id);
        const sources = transactions
          .filter(
            (row) =>
              row.fromCompanyId === company.id ||
              row.toCompanyId === company.id,
          )
          .map((row) => row.id);
        const movements = await accountMovementsCents(
          company.id,
          ids,
          from,
          asOf,
          sources,
        );
        for (const [accountId, cents] of movements) {
          resultBalances.push({
            companyId: company.id,
            accountId,
            balanceCents: cents,
          });
        }
      }

      const line = (row: {
        companyId: string;
        accountId: string;
        debitCents: number;
        creditCents: number;
      }): IntercompanyEliminationResponse["balanceLines"][number] => {
        const account = accounts.get(row.accountId);
        const company = byId.get(row.companyId);
        return {
          companyId: row.companyId,
          companyName: company?.name ?? "",
          accountId: row.accountId,
          accountCode: account?.code ?? "",
          accountName: account
            ? templateAccountLabel(
                company?.country,
                account.code,
                account.name,
                locale,
              )
            : "",
          currency: company?.currency ?? "EUR",
          debit: formatCents(row.debitCents),
          credit: formatCents(row.creditCents),
        };
      };

      return success({
        period: { from: fromText, asOf: asOfText },
        companies: members.map((row) => ({
          id: row.id,
          name: row.name,
          currency: row.currency,
        })),
        hiddenCompanies: hidden,
        pairs: pairs.map((pair) => ({
          companyId: pair.companyId,
          companyName: byId.get(pair.companyId)?.name ?? "",
          partnerCompanyId: pair.partnerCompanyId,
          partnerName: byId.get(pair.partnerCompanyId)?.name ?? "",
          currency: pair.currency,
          companyNet: formatCents(pair.companyNetCents),
          partnerNet:
            pair.partnerNetCents === null
              ? null
              : formatCents(pair.partnerNetCents),
          difference:
            pair.differenceCents === null
              ? null
              : formatCents(pair.differenceCents),
          status: pair.status,
        })),
        balanceLines: balanceEliminations(uniqueBalances).map(line),
        resultLines: balanceEliminations(resultBalances).map(line),
        openDifferences: pairs.filter((pair) => pair.status !== "matched")
          .length,
      });
    } catch (error) {
      return serverError(t, logger, "elimination", parseError(error));
    }
  }
}
