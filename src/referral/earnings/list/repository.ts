import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import {
  collectionSummaryPeriod,
  openCollectionSummary,
} from "next-vibe/dataflow/dashboard/collection-summary";
import {
  context,
  moneyColumns,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ReferralT } from "../../i18n";
import { ReferralRepository } from "../../repository";
import { REFERRAL_EARNINGS_LIST_ALIAS } from "./constants";
import { earningCurrency } from "./currency";
import {
  type EarningsListGetRequestOutput,
  type EarningsListGetResponseOutput,
  GET,
} from "./definition";

type EarningTotal = EarningsListGetResponseOutput["totals"][number];

/** Credits are stored under several names; they show as one dollar line. */
function shownTotals(totals: readonly EarningTotal[]): EarningTotal[] {
  const shown = new Map<string, EarningTotal>();
  for (const total of totals) {
    const currency = earningCurrency(total.currency);
    const key = `${total.status}:${currency}`;
    const sum = shown.get(key);
    shown.set(key, {
      ...total,
      currency,
      count: total.count + (sum?.count ?? 0),
      amountCents: total.amountCents + (sum?.amountCents ?? 0),
    });
  }
  return [...shown.values()];
}

export const EarningsListRepository = {
  async listEarnings(
    data: EarningsListGetRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: ReferralT,
    locale: CountryLanguage,
  ): Promise<ResponseType<EarningsListGetResponseOutput>> {
    if (user.isPublic || !user.id) {
      return fail({
        message: t("errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const isAdmin = user.roles.includes(UserPermissionRole.ADMIN);
    const earnerUserId =
      isAdmin && !data.personal ? (data.targetUserId ?? null) : user.id;
    const range = collectionSummaryPeriod(data);
    return openCollectionSummary({
      read: () =>
        ReferralRepository.getReferralEarnings(
          earnerUserId,
          data.limit ?? 50,
          data.offset ?? 0,
          logger,
          t,
          range,
        ),
      responseSchema: GET.responseSchema,
      request: data,
      alias: REFERRAL_EARNINGS_LIST_ALIAS,
      title: t("earnings.list.get.titleShort"),
      actor: { user, locale },
      companyId: () => null,
      canShare: isAdmin,
      sourceParams: {
        ...(data.targetUserId ? { targetUserId: data.targetUserId } : {}),
        ...(data.personal ? { personal: true } : {}),
      },
      logger,
      result: ({ totals }) => {
        const rows = shownTotals(totals);
        return {
          kind: "records",
          columns: [
            textColumn("status", t("earnings.list.get.widget.col.status")),
            numberColumn("count", t("earnings.list.get.titleShort")),
            ...moneyColumns("amount", t("earnings.list.get.widget.col.amount")),
          ],
          rows: rows.map(({ status, currency, count, amountCents }) => ({
            key: `${status}:${currency}`,
            cells: {
              status: t(status),
              count,
              amount: amountCents / 100,
              currency,
            },
          })),
          filteredTotal: rows.length,
          nextCursor: null,
          supportsPeriod: true,
          ...context({ range }),
        };
      },
    });
  },
};
