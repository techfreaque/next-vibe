import "server-only";

import { and, asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { AttachmentUploadRepository } from "@/documents/attachment/upload/repository";
import { AttachmentRecordType } from "@/documents/enum";
import { cashBookDesks } from "@/finance/cash-book/db";

import { everydayCosts } from "../../account/everyday-costs/everyday-costs";
import { accountNodes, journalEntries } from "../../db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  LineType,
} from "../../enum";
import { postJournalEntry } from "../../shared/auto-post";
import { accountingCalendarDay } from "../../shared/calendar-date";
import {
  findOpenPeriod,
  type LedgerTransaction,
  ledgerTransaction,
} from "../../shared/ledger-write";
import { labelTemplateAccounts } from "../../templates/labels";
import { withdrawForCorrection } from "../correction/correction";
import { lockJournalWriteCompany } from "../create/authorization";
import type {
  ExpenseRecordRequestOutput,
  ExpenseRecordResponseOutput,
} from "./definition";
import { isPaidFrom, splitGross } from "./expense-lines";
import { scopedTranslation } from "./i18n";

type Booked = Omit<ExpenseRecordResponseOutput, "receiptProblem">;

function refuse(
  message: Parameters<typeof fail>[0]["message"],
): ReturnType<typeof fail> {
  return fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
}

export class ExpenseRecordRepository {
  static async record(
    data: ExpenseRecordRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpenseRecordResponseOutput>> {
    try {
      const access = await CompanyAuthRepository.requireMember(
        user.id,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const booked = await ledgerTransaction((tx) =>
        ExpenseRecordRepository.book(tx, data, user.id, logger, locale),
      );
      if (!booked.success) {
        return booked;
      }
      logger.info("Expense recorded", {
        entryId: booked.data.entryId,
        corrects: data.correctsEntryId,
        userId: user.id,
      });
      return success({
        ...booked.data,
        receiptProblem: await ExpenseRecordRepository.storeReceipt(
          data,
          booked.data.entryId,
          user.id,
          logger,
          locale,
        ),
      });
    } catch (error) {
      logger.error("Error recording expense", parseError(error));
      return fail({
        message: scopedTranslation.scopedT(locale).t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async book(
    tx: LedgerTransaction,
    data: ExpenseRecordRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Booked>> {
    const { t } = scopedTranslation.scopedT(locale);
    const { companyId, purpose, amount, correctsEntryId } = data;
    const company = await lockJournalWriteCompany(tx, companyId, userId);
    if (!company) {
      return fail({
        message: t("errors.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const date = data.date ?? accountingCalendarDay(new Date());
    if (!(await findOpenPeriod(tx, companyId, date))) {
      return refuse(t("errors.period"));
    }

    const accounts = labelTemplateAccounts(
      company,
      await tx
        .select({
          id: accountNodes.id,
          code: accountNodes.code,
          name: accountNodes.name,
          type: accountNodes.type,
          subtype: accountNodes.subtype,
        })
        .from(accountNodes)
        .where(
          and(
            eq(accountNodes.companyId, companyId),
            eq(accountNodes.isActive, true),
            eq(accountNodes.isPostable, true),
          ),
        )
        .orderBy(asc(accountNodes.code)),
      locale,
    );
    const words = everydayCosts(accounts, locale);
    const costId =
      data.accountId ?? words.accountFor(purpose) ?? words.generalAccount;
    const cost = accounts.find(({ id }) => id === costId);
    if (cost?.type !== AccountType.EXPENSE) {
      return refuse(t("errors.account"));
    }
    const paidFrom = accounts.find(({ id, subtype }) =>
      data.paidFromAccountId
        ? id === data.paidFromAccountId
        : subtype === AccountSubtype.CASH,
    );
    if (!paidFrom || !isPaidFrom(paidFrom.subtype)) {
      return refuse(t("errors.paidFrom"));
    }
    const [desk] = await tx
      .select({ code: cashBookDesks.code })
      .from(cashBookDesks)
      .where(eq(cashBookDesks.accountId, paidFrom.id));
    if (desk) {
      return refuse(t("errors.cashBook", { desk: desk.code }));
    }

    const { net, tax } = splitGross(amount, data.taxRate ?? 0);
    if (
      tax > 0 &&
      !accounts.some(({ subtype }) => subtype === AccountSubtype.VAT_RECEIVABLE)
    ) {
      return refuse(t("errors.noTaxAccount"));
    }

    let correctedNumber: string | null = null;
    if (correctsEntryId) {
      const withdrawn = await withdrawForCorrection(tx, {
        entryId: correctsEntryId,
        companyId,
        userId,
        locale,
      });
      if (!withdrawn.success) {
        return withdrawn;
      }
      correctedNumber = withdrawn.data.correctedNumber;
    }

    const currency = (company.currency ?? "EUR").toUpperCase();
    const entryId = await postJournalEntry(
      {
        companyId,
        date,
        description: purpose,
        sourceType: JournalSourceType.MANUAL,
        sourceId: correctsEntryId,
        postedByUserId: userId,
        logger,
        lines: [
          {
            accountNodeId: cost.id,
            subtype: cost.subtype,
            type: LineType.DEBIT,
            amount: net,
            currency,
          },
          ...(tax > 0
            ? [
                {
                  subtype: AccountSubtype.VAT_RECEIVABLE,
                  type: LineType.DEBIT,
                  amount: tax,
                  currency,
                },
              ]
            : []),
          {
            accountNodeId: paidFrom.id,
            subtype: paidFrom.subtype,
            type: LineType.CREDIT,
            amount,
            currency,
          },
        ],
      },
      tx,
    );
    const [entry] = entryId
      ? await tx
          .select({ entryNumber: journalEntries.entryNumber })
          .from(journalEntries)
          .where(eq(journalEntries.id, entryId))
      : [];
    if (!entryId || !entry) {
      return refuse(t("errors.amount"));
    }
    return success({
      entryId,
      entryNumber: entry.entryNumber,
      costAccount: cost.name,
      paidFrom: paidFrom.name,
      bookedAmount: amount,
      currency,
      correctedNumber,
    });
  }

  /** Returns why the receipt is missing. The booking itself stands. */
  private static async storeReceipt(
    data: ExpenseRecordRequestOutput,
    entryId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<string | null> {
    if (!data.receiptBase64 || !data.receiptName) {
      return null;
    }
    const stored = await AttachmentUploadRepository.upload(
      userId,
      {
        companyId: data.companyId,
        recordType: AttachmentRecordType.JOURNAL_ENTRY,
        recordId: entryId,
        filename: data.receiptName,
        mimeType: data.receiptType || "application/octet-stream",
        contentBase64: data.receiptBase64,
      },
      logger,
      locale,
    );
    return stored.success ? null : stored.message;
  }
}
