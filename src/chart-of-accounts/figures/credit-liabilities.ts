import "server-only";

import { success } from "next-vibe/core/route/response.schema";
import {
  coveredDays,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import { UserRole } from "next-vibe/identity/roles/enum";

import { scopedTranslation } from "@/finance/credit-liabilities/i18n";
import { CreditLiabilityRepository } from "@/finance/credit-liabilities/repository";

import { accountingDay, nextAccountingDay } from "../shared/journal-validation";
import { type FigureReader, reportDays } from "./shared";

export const creditLiabilityReader: FigureReader = {
  figures: ["creditLiabilities"],
  read: async ({ companyId, user, locale, logger, asked, now }) => {
    // The underlying report is restricted to platform administrators.
    if (!user.roles.includes(UserRole.ADMIN)) {
      return success({});
    }
    const asOf = accountingDay(asked ? reportDays(asked, now).to : now);
    const report = await CreditLiabilityRepository.get(
      { companyId },
      user.id,
      locale,
      logger,
      asOf,
    );
    if (!report.success) {
      return report;
    }
    const { t } = scopedTranslation.scopedT(locale);
    const { balances, asOfDate } = report.data;
    const rows = balances.slice(0, 1000).map((balance) => ({
      key: `${balance.accountId}:${balance.currency}`,
      cells: {
        account: `${balance.accountCode} ${balance.accountName}`,
        currencyCode: balance.currency,
        amount: balance.amount,
        currency: balance.currency,
      },
      link: {
        tool: "coa-ledger",
        urlPathParams: { accountId: balance.accountId },
        data: { dateFrom: balance.firstEntryDate, dateTo: asOfDate },
      },
    }));
    return success({
      creditLiabilities: {
        kind: "records",
        columns: [
          textColumn("account", t("account")),
          textColumn("currencyCode", t("currency")),
          {
            ...numberColumn("amount", t("amount")),
            currencyColumn: "currency",
          },
        ],
        rows,
        filteredTotal: balances.length,
        nextCursor: null,
        range: coveredDays({ from: asOf, to: nextAccountingDay(asOf) }),
        note: rows.length === 0 ? t("empty") : undefined,
      },
    });
  },
};
