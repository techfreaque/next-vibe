import "server-only";

import { createHash, randomUUID } from "node:crypto";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  inArray,
  lt,
  ne,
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
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { personNames } from "next-vibe/identity/user/names";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, Platform } from "next-vibe/platforms/platforms";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  ledgerEntryStatuses,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import {
  accountingDay,
  nextAccountingDay,
} from "@/chart-of-accounts/shared/journal-validation";
import {
  companyBookingDay,
  findOpenPeriod,
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { templateAccountLabel } from "@/chart-of-accounts/templates/labels";
import { accountingYearClosings } from "@/chart-of-accounts/year-end/db";
import { companies } from "@/companies/db";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { refuseBillInRun } from "@/payment/bill/payment-batch/check-payments";
import { getCountryProfile } from "@/tax/compliance/profiles";

import { cashBookDesks, cashBookVouchers } from "./db";
import type {
  CashBookRead,
  CashBookReceipt,
  CashBookRecord,
  CashBookView,
  CashDeskView,
  CashVoucherView,
} from "./definition";
import { CashAction } from "./enum";
import { scopedTranslation } from "./i18n";
import { cashBookDashboard } from "./layout";
import { cashDecimal, cashUnits, isCashAmount } from "./model";
import { recordCashSettlement, resolveCashPayment } from "./payments";
import { passesCompanyCashLimit, resolveCashRestriction } from "./statutory";

interface CashNames {
  accounts: Map<string, string>;
  people: Map<string, string>;
}

export class CashBookRepository {
  private static readonly pageSize = 30;

  static async openDashboard(
    data: CashBookRead,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashBookView>> {
    const report = await this.read(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const { selectedDeskId, scopeCompanyId } = report.data;
    const dashboard = await SenseDashboardRepository.open({
      shipped: cashBookDashboard,
      title: scopedTranslation.scopedT(locale).t("title"),
      actor: { user, locale },
      companyId: scopeCompanyId,
      canShare: true,
      sourceParams: selectedDeskId ? { cashDeskId: selectedDeskId } : undefined,
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  /** Every till of a company with what is in it now. */
  static async desks(
    reader: Pick<typeof db, "select">,
    companyId: string,
  ): Promise<{ desk: typeof cashBookDesks.$inferSelect; balance: string }[]> {
    return reader
      .select({
        desk: cashBookDesks,
        balance: sql<string>`coalesce((
          select v.balance_after from cash_book_vouchers v
          where v.desk_id = cash_book_desks.id order by v.position desc limit 1
        ), cash_book_desks.opening_amount)::text`,
      })
      .from(cashBookDesks)
      .where(eq(cashBookDesks.companyId, companyId))
      .orderBy(asc(cashBookDesks.code), asc(cashBookDesks.currency));
  }

  static async read(
    data: CashBookRead,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashBookView>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await db.transaction(
        async (tx) => {
          if (!(await getDocumentAccess(userId, data, tx))?.canManage) {
            return fail({
              message: t("errors.forbidden"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }
          const desks = await this.desks(tx, data.companyId);
          const active = data.deskId
            ? desks.find(({ desk }) => desk.id === data.deskId)
            : desks[0];
          if (!active && data.deskId) {
            return fail({
              message: t("errors.notFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          const accounts = await tx
            .select({
              id: accountNodes.id,
              code: accountNodes.code,
              name: accountNodes.name,
              subtype: accountNodes.subtype,
              country: companies.country,
              currency: companies.currency,
            })
            .from(accountNodes)
            .innerJoin(companies, eq(companies.id, accountNodes.companyId))
            .where(
              and(
                eq(accountNodes.companyId, data.companyId),
                eq(accountNodes.isActive, true),
                eq(accountNodes.isPostable, true),
              ),
            )
            .orderBy(asc(accountNodes.code));
          const profile = getCountryProfile(accounts[0]?.country);
          const page = data.page ?? 1;
          const selectedDeskId = active?.desk.id ?? null;
          const filter = selectedDeskId
            ? and(
                eq(cashBookVouchers.companyId, data.companyId),
                eq(cashBookVouchers.deskId, selectedDeskId),
              )
            : undefined;
          const [summary] = filter
            ? await tx
                .select({ total: count() })
                .from(cashBookVouchers)
                .where(filter)
            : [];
          const entries =
            filter && summary?.total
              ? await tx
                  .select()
                  .from(cashBookVouchers)
                  .where(filter)
                  .orderBy(desc(cashBookVouchers.position))
                  .limit(this.pageSize)
                  .offset((page - 1) * this.pageSize)
              : [];
          const names = await this.loadNames(
            tx,
            data.companyId,
            desks.map(({ desk }) => desk),
            entries,
            locale,
          );
          return success({
            scopeCompanyId: data.companyId,
            selectedDeskId,
            desks: desks.map(({ desk, balance }) =>
              this.presentDesk(desk, balance, names),
            ),
            accounts: accounts.map(({ id, code, name, subtype, country }) => ({
              id,
              code,
              name: templateAccountLabel(country, code, name, locale),
              cash: subtype === AccountSubtype.CASH,
              settles:
                subtype === AccountSubtype.ACCOUNTS_PAYABLE
                  ? CashAction.OUT
                  : subtype === AccountSubtype.ACCOUNTS_RECEIVABLE
                    ? CashAction.IN
                    : null,
            })),
            cashLimits: profile.cashLimits.map(
              ({ amountEur, validFrom, validTo }) => ({
                amountEur,
                validFrom,
                validTo,
              }),
            ),
            currency: accounts[0]?.currency?.toUpperCase() ?? null,
            fiscalReceipts: profile.fiscalReceipts !== null,
            vouchers: active
              ? entries.map((entry) =>
                  this.presentVoucher(active.desk, entry, names),
                )
              : [],
            total: summary?.total ?? 0,
            pageSize: this.pageSize,
          });
        },
        { isolationLevel: "repeatable read" },
      );
    } catch (error) {
      logger.error("Could not read the cash book", parseError(error));
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async record(
    data: CashBookRecord,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    platform: Platform = Platform.NEXT_API,
  ): Promise<ResponseType<CashBookReceipt>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (isAgentPlatform(platform) || platform === Platform.REMOTE_SKILL) {
      return fail({
        message: t("errors.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      if (!(await getDocumentAccess(userId, data))?.canManage) {
        return fail({
          message: t("errors.forbidden"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const day = data.day.toISOString().slice(0, 10);
      const today = (await companyBookingDay(db, data.companyId))
        .toISOString()
        .slice(0, 10);
      if (
        !data.confirmed ||
        day > today ||
        !isCashAmount(data.amount, data.currency)
      ) {
        return fail({
          message: t("errors.validation"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        const access = await getDocumentAccess(userId, data, tx);
        if (!company || !access?.canManage || !access.companyName) {
          return fail({
            message: t("errors.forbidden"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const [desk] = await tx
          .select()
          .from(cashBookDesks)
          .where(
            and(
              eq(cashBookDesks.companyId, data.companyId),
              eq(cashBookDesks.code, data.code),
              eq(cashBookDesks.currency, data.currency),
            ),
          );
        if (data.action === CashAction.OPEN) {
          return await this.openDesk(
            tx,
            data,
            day,
            today,
            desk,
            userId,
            locale,
          );
        }
        if (!desk) {
          return fail({
            message: t("errors.notFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        const { reason, counterparty } = data;
        const relationship = data.relationship || data.evidence;
        const relationshipTotalEur = data.relationshipTotalEur ?? null;
        if (
          !reason ||
          !counterparty ||
          cashUnits(data.amount) <= BigInt(0) ||
          (relationshipTotalEur !== null &&
            !isCashAmount(relationshipTotalEur, "EUR"))
        ) {
          return fail({
            message: t("errors.validation"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const digest = this.digest([
          "voucher-v1",
          desk.id,
          data.action,
          day,
          data.amount,
          data.accountCode,
          data.evidence,
          reason,
          counterparty,
          relationship,
          relationshipTotalEur,
          data.billId ?? data.invoiceId ?? (data.documentNumber || null),
          data.fiscalReceipt ?? null,
        ]);
        const [prior] = await tx
          .select()
          .from(cashBookVouchers)
          .where(
            and(
              eq(cashBookVouchers.companyId, data.companyId),
              eq(cashBookVouchers.evidence, data.evidence),
            ),
          );
        if (prior) {
          return prior.requestDigest === digest
            ? success(await this.presentReceipt(tx, desk, prior, true, locale))
            : fail({
                message: t("errors.duplicate"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
        }

        const [previous] = await tx
          .select()
          .from(cashBookVouchers)
          .where(eq(cashBookVouchers.deskId, desk.id))
          .orderBy(desc(cashBookVouchers.position))
          .limit(1);
        if (day < (previous?.bookedOn ?? desk.openedOn)) {
          return fail({
            message: t("errors.chronology"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const postingDay = new Date(day);
        if (!(await this.canWriteOn(tx, data.companyId, day))) {
          return fail({
            message: t("errors.period"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const amount = cashUnits(data.amount);
        const currentBalance = cashUnits(
          previous?.balanceAfter ?? desk.openingAmount,
        );
        const balanceAfter =
          currentBalance + (data.action === CashAction.IN ? amount : -amount);
        const restriction = await resolveCashRestriction(
          tx,
          company,
          day,
          desk.currency,
          data.amount,
        );
        if (!restriction) {
          return fail({
            message: t("errors.rule"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const { limit } = restriction;
        if (limit && relationshipTotalEur === null) {
          return fail({
            message: t("errors.wholeAmount"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const [related] = await tx
          .select({
            priorEur: sql<string>`coalesce(sum(${cashBookVouchers.statutoryAmountEur}), 0)::text`,
            reported: sql<
              string | null
            >`min(${cashBookVouchers.relationshipTotalEur})::text`,
          })
          .from(cashBookVouchers)
          .where(
            and(
              eq(cashBookVouchers.companyId, data.companyId),
              eq(cashBookVouchers.relationship, relationship),
            ),
          );
        if (
          limit &&
          !passesCompanyCashLimit(
            limit,
            cashUnits(relationshipTotalEur ?? "0"),
            cashUnits(related?.priorEur ?? "0"),
            related?.reported ?? null,
          )
        ) {
          return fail({
            message: t("errors.limit", {
              amount: formatMoney(
                Number(cashDecimal(limit.units)),
                "EUR",
                locale,
              ),
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const cash = await this.findAccount(
          tx,
          data.companyId,
          desk.accountCode,
        );
        const counter = await this.findAccount(
          tx,
          data.companyId,
          data.accountCode,
        );
        if (
          !this.isCashAccount(cash) ||
          cash?.id !== desk.accountId ||
          !counter ||
          counter.subtype === AccountSubtype.CASH ||
          counter.subtype === AccountSubtype.VAT_PAYABLE ||
          counter.subtype === AccountSubtype.VAT_RECEIVABLE
        ) {
          return fail({
            message: t("errors.account"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const payment = await resolveCashPayment(
          tx,
          data,
          counter,
          company.currency?.toUpperCase() ?? "",
          limit !== null,
        );
        if (!payment) {
          return fail({
            message: t("errors.document"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (payment.kind === "bill") {
          const inRun = await refuseBillInRun(
            tx,
            {
              id: payment.id,
              companyId: data.companyId,
              // A cash voucher settles exactly what is open.
              openCents: Math.round(Number(data.amount) * 100),
            },
            locale,
          );
          if (inRun) {
            return inRun;
          }
        }
        // After the bill: with an empty till its own reason is the one to solve.
        if (balanceAfter < BigInt(0)) {
          return fail({
            message: t("errors.balance", {
              amount: formatMoney(
                Number(cashDecimal(currentBalance)),
                desk.currency,
                locale,
              ),
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (
          getCountryProfile(company.country).fiscalReceipts !== null &&
          data.action === CashAction.IN &&
          (payment.kind === "invoice" ||
            counter.type === AccountType.REVENUE) &&
          !data.fiscalReceipt
        ) {
          return fail({
            message: t("errors.fiscal"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (data.fiscalReceipt) {
          const [used] = await tx
            .select({ id: cashBookVouchers.id })
            .from(cashBookVouchers)
            .where(
              and(
                eq(cashBookVouchers.companyId, data.companyId),
                eq(cashBookVouchers.fiscalReceipt, data.fiscalReceipt),
              ),
            );
          if (used) {
            return fail({
              message: t("errors.duplicate"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
        }

        const [series] = await tx
          .select({ sequence: cashBookVouchers.sequence })
          .from(cashBookVouchers)
          .where(
            and(
              eq(cashBookVouchers.deskId, desk.id),
              eq(cashBookVouchers.direction, data.action),
            ),
          )
          .orderBy(desc(cashBookVouchers.sequence))
          .limit(1);
        const sequence = (series?.sequence ?? 0) + 1;
        const id = randomUUID();
        const number = this.voucherNumber(desk, data.action, sequence);
        const journalEntryId = await postJournalEntry(
          {
            companyId: data.companyId,
            date: postingDay,
            description: `${number}: ${reason}`,
            sourceType:
              payment.kind === "invoice"
                ? JournalSourceType.AR_PAYMENT
                : payment.kind === "bill"
                  ? JournalSourceType.AP_PAYMENT
                  : JournalSourceType.MANUAL,
            sourceId: payment.kind === "standalone" ? id : payment.id,
            postedByUserId: userId,
            logger,
            lines: [
              {
                accountNodeId: cash.id,
                subtype: cash.subtype,
                type:
                  data.action === CashAction.IN
                    ? LineType.DEBIT
                    : LineType.CREDIT,
                amount: Number(data.amount),
                currency: desk.currency,
                ...restriction.journalFx,
              },
              {
                accountNodeId: counter.id,
                subtype: counter.subtype,
                type:
                  data.action === CashAction.IN
                    ? LineType.CREDIT
                    : LineType.DEBIT,
                amount: Number(data.amount),
                currency: desk.currency,
                ...restriction.journalFx,
              },
            ],
          },
          tx,
        );
        if (!journalEntryId) {
          return fail({
            message: t("errors.posting"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const [journal] = await tx
          .select({ entryNumber: journalEntries.entryNumber })
          .from(journalEntries)
          .where(eq(journalEntries.id, journalEntryId));
        if (!journal) {
          return tx.rollback();
        }

        const [voucher] = await tx
          .insert(cashBookVouchers)
          .values({
            id,
            deskId: desk.id,
            direction: data.action,
            sequence,
            position: (previous?.position ?? 0) + 1,
            companyId: data.companyId,
            companyName: access.companyName,
            bookedOn: day,
            amount: data.amount,
            balanceAfter: cashDecimal(balanceAfter),
            counterAccountId: counter.id,
            counterAccountCode: counter.code,
            reason,
            counterparty,
            evidence: data.evidence,
            relationship,
            relationshipTotalEur,
            fiscalReceipt: data.fiscalReceipt,
            statutoryAmountEur: limit ? cashDecimal(limit.eurUnits) : null,
            statutoryRule: limit?.id,
            statutoryRateDate: restriction.rateDate,
            statutoryQuotePerEuro: restriction.quotePerEuro,
            journalEntryId,
            journalNumber: journal.entryNumber,
            documentNumber:
              payment.kind === "standalone" ? null : payment.number,
            invoiceId: payment.kind === "invoice" ? payment.id : null,
            billId: payment.kind === "bill" ? payment.id : null,
            postedBy: userId,
            requestDigest: digest,
          })
          .returning();
        if (!voucher) {
          return tx.rollback();
        }
        await recordCashSettlement(
          tx,
          payment,
          data,
          journalEntryId,
          id,
          digest,
        );
        return success(
          await this.presentReceipt(tx, desk, voucher, false, locale),
        );
      });
    } catch (error) {
      logger.error("Could not record cash book entry", parseError(error));
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async openDesk(
    tx: LedgerTransaction,
    data: CashBookRecord,
    day: string,
    today: string,
    desk: typeof cashBookDesks.$inferSelect | undefined,
    userId: string,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashBookReceipt>> {
    const { t } = scopedTranslation.scopedT(locale);
    // Somebody else may have checked the count; then all three belong together.
    const accountant = data.accountant || null;
    const acceptedDay = data.acceptedOn?.toISOString().slice(0, 10) ?? null;
    const acceptanceReference = data.acceptanceReference || null;
    const given = [accountant, acceptedDay, acceptanceReference].filter(
      (value) => value !== null,
    );
    if (
      (given.length !== 0 && given.length !== 3) ||
      (acceptedDay !== null && acceptedDay > today)
    ) {
      return fail({
        message: t("errors.acceptance"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const digest = this.digest([
      "opening-v1",
      day,
      data.amount,
      data.accountCode,
      data.evidence,
      accountant,
      acceptedDay,
      acceptanceReference,
    ]);
    if (desk) {
      return desk.requestDigest === digest
        ? success(await this.presentReceipt(tx, desk, undefined, true, locale))
        : fail({
            message: t("errors.duplicate"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
    }

    if (!(await this.canWriteOn(tx, data.companyId, day))) {
      return fail({
        message: t("errors.period"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }

    const account = await this.findAccount(
      tx,
      data.companyId,
      data.accountCode,
    );
    if (!account || !this.isCashAccount(account)) {
      return fail({
        message: t("errors.account"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const [claimed] = await tx
      .select({ id: cashBookDesks.id })
      .from(cashBookDesks)
      .where(eq(cashBookDesks.accountId, account.id));
    if (claimed) {
      return fail({
        message: t("errors.accountInUse"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const [balance] = await tx
      .select({
        amount: sql<string>`coalesce(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end), 0)::text`,
        incompatible: sql<boolean>`coalesce(bool_or(
        ${journalEntries.companyId} <> ${data.companyId}::uuid or
        ${journalEntryLines.currency} <> ${data.currency} or
        ${journalEntries.date} >= ${day}::date or
        ${journalEntryLines.type} not in (${LineType.DEBIT}, ${LineType.CREDIT})
      ), false)`,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntryLines.journalEntryId, journalEntries.id),
      )
      .where(
        and(
          eq(journalEntryLines.accountId, account.id),
          inArray(journalEntries.status, ledgerEntryStatuses),
        ),
      );
    if (!balance || balance.incompatible) {
      return fail({
        message: t("errors.carryLater"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (cashUnits(balance.amount) !== cashUnits(data.amount)) {
      const money = (amount: string): string =>
        formatMoney(Number(amount), data.currency, locale);
      return fail({
        message: t("errors.carry", {
          books: money(balance.amount),
          counted: money(data.amount),
        }),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const [created] = await tx
      .insert(cashBookDesks)
      .values({
        companyId: data.companyId,
        code: data.code,
        currency: data.currency,
        accountId: account.id,
        accountCode: account.code,
        openedOn: day,
        openingAmount: data.amount,
        evidence: data.evidence,
        accountant,
        acceptedOn: acceptedDay,
        acceptanceReference,
        openedBy: userId,
        requestDigest: digest,
      })
      .returning();
    return created
      ? success(
          await this.presentReceipt(tx, created, undefined, false, locale),
        )
      : fail({
          message: t("errors.server"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
  }

  /** Called after locking the company and after checking for an existing receipt. */
  private static async canWriteOn(
    tx: LedgerTransaction,
    companyId: string,
    day: string,
  ): Promise<boolean> {
    const [closedYear] = await tx
      .select({ id: accountingYearClosings.id })
      .from(accountingYearClosings)
      .where(
        and(
          eq(accountingYearClosings.companyId, companyId),
          gte(accountingYearClosings.yearEnd, day),
        ),
      )
      .limit(1);
    if (closedYear) {
      return false;
    }

    const date = new Date(day);
    const [blocked] = await tx
      .select({ id: accountingPeriods.id })
      .from(accountingPeriods)
      .where(
        and(
          eq(accountingPeriods.companyId, companyId),
          ne(accountingPeriods.status, PeriodStatus.OPEN),
          lt(accountingPeriods.startDate, nextAccountingDay(date)),
          gte(accountingPeriods.endDate, accountingDay(date)),
        ),
      )
      .limit(1);
    return !blocked && Boolean(await findOpenPeriod(tx, companyId, date));
  }

  private static async findAccount(
    tx: LedgerTransaction,
    companyId: string,
    code: string,
  ): Promise<typeof accountNodes.$inferSelect | undefined> {
    const [account] = await tx
      .select()
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.companyId, companyId),
          eq(accountNodes.code, code),
          eq(accountNodes.isActive, true),
          eq(accountNodes.isPostable, true),
        ),
      )
      .for("share");
    return account;
  }

  private static isCashAccount(
    account: typeof accountNodes.$inferSelect | undefined,
  ): boolean {
    return (
      account?.subtype === AccountSubtype.CASH &&
      account.type === AccountType.ASSET
    );
  }

  private static digest(parts: string[] | Array<string | null>): string {
    return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
  }

  private static voucherNumber(
    desk: Pick<CashDeskView, "code" | "currency">,
    direction: typeof cashBookVouchers.$inferSelect.direction,
    sequence: number,
  ): string {
    return `${desk.code}/${desk.currency}/${direction === CashAction.IN ? "IN" : "OUT"}/${String(sequence).padStart(6, "0")}`;
  }

  /** How the books call the accounts and who recorded what. */
  private static async loadNames(
    reader: Pick<typeof db, "select">,
    companyId: string,
    desks: readonly (typeof cashBookDesks.$inferSelect)[],
    vouchers: readonly (typeof cashBookVouchers.$inferSelect)[],
    locale: CountryLanguage,
  ): Promise<CashNames> {
    const accountIds = [
      ...desks.map(({ accountId }) => accountId),
      ...vouchers.map(({ counterAccountId }) => counterAccountId),
    ];
    const accounts = accountIds.length
      ? await reader
          .select({
            id: accountNodes.id,
            code: accountNodes.code,
            name: accountNodes.name,
            country: companies.country,
          })
          .from(accountNodes)
          .innerJoin(companies, eq(companies.id, accountNodes.companyId))
          .where(
            and(
              eq(accountNodes.companyId, companyId),
              inArray(accountNodes.id, accountIds),
            ),
          )
      : [];
    return {
      accounts: new Map(
        accounts.map(({ id, code, name, country }) => [
          id,
          templateAccountLabel(country, code, name, locale),
        ]),
      ),
      people: await personNames(
        reader,
        vouchers.map(({ postedBy }) => postedBy),
      ),
    };
  }

  private static presentDesk(
    desk: typeof cashBookDesks.$inferSelect,
    balance: string,
    names: CashNames,
  ): CashDeskView {
    return {
      account: [desk.accountCode, names.accounts.get(desk.accountId)]
        .filter(Boolean)
        .join(" "),
      id: desk.id,
      code: desk.code,
      currency: desk.currency,
      accountCode: desk.accountCode,
      openedOn: desk.openedOn,
      openingAmount: desk.openingAmount,
      balance,
      evidence: desk.evidence,
      accountant: desk.accountant,
      acceptedOn: desk.acceptedOn,
      acceptanceReference: desk.acceptanceReference,
    };
  }

  private static presentVoucher(
    desk: typeof cashBookDesks.$inferSelect,
    voucher: typeof cashBookVouchers.$inferSelect,
    names: CashNames,
  ): CashVoucherView {
    return {
      id: voucher.id,
      number: this.voucherNumber(desk, voucher.direction, voucher.sequence),
      direction: voucher.direction,
      companyName: voucher.companyName,
      bookedOn: voucher.bookedOn,
      recordedAt: voucher.createdAt.toISOString(),
      amount: voucher.amount,
      balanceAfter: voucher.balanceAfter,
      reason: voucher.reason,
      counterparty: voucher.counterparty,
      counterAccount: [
        voucher.counterAccountCode,
        names.accounts.get(voucher.counterAccountId),
      ]
        .filter(Boolean)
        .join(" "),
      evidence: voucher.evidence,
      relationship: voucher.relationship,
      fiscalReceipt: voucher.fiscalReceipt,
      relationshipTotalEur: voucher.relationshipTotalEur,
      statutoryAmountEur: voucher.statutoryAmountEur,
      statutoryRule: voucher.statutoryRule,
      statutoryRateDate: voucher.statutoryRateDate,
      statutoryQuotePerEuro: voucher.statutoryQuotePerEuro,
      journalEntryId: voucher.journalEntryId,
      journalNumber: voucher.journalNumber,
      documentNumber: voucher.documentNumber,
      invoiceId: voucher.invoiceId,
      billId: voucher.billId,
      postedBy: names.people.get(voucher.postedBy) ?? null,
    };
  }

  private static async presentReceipt(
    tx: LedgerTransaction,
    desk: typeof cashBookDesks.$inferSelect,
    voucher: typeof cashBookVouchers.$inferSelect | undefined,
    replayed: boolean,
    locale: CountryLanguage,
  ): Promise<CashBookReceipt> {
    const names = await this.loadNames(
      tx,
      desk.companyId,
      [desk],
      voucher ? [voucher] : [],
      locale,
    );
    return {
      scopeCompanyId: desk.companyId,
      desk: this.presentDesk(
        desk,
        voucher?.balanceAfter ?? desk.openingAmount,
        names,
      ),
      voucher: voucher ? this.presentVoucher(desk, voucher, names) : undefined,
      replayed,
    };
  }
}
