/** The four domain reports behind the figures, each kept for one minute. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { sharedRead } from "next-vibe/dataflow/dashboard/shared-read";
import {
  getOpsOverview,
  type OpsOverview,
} from "next-vibe/logger/error-monitor/overview";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { AnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

import {
  type AcquisitionOverview,
  getAcquisitionOverview,
} from "@/leads/analytics/overview";
import {
  getMoneyOverview,
  type MoneyOverview,
} from "@/payment/analytics/overview";
import {
  getReferralOverview,
  type ReferralOverview,
} from "@/referral/analytics/overview";

export interface BusinessSections {
  acquisition: AcquisitionOverview;
  referral: ReferralOverview;
  money: MoneyOverview;
  ops: OpsOverview;
}
export type BusinessSection = keyof BusinessSections;

interface SectionRequest {
  win: AnalyticsWindow;
  logger: EndpointLogger;
  locale: CountryLanguage;
}

const requestKey = ({ win, locale }: SectionRequest): string =>
  [
    locale,
    win.from.getTime(),
    win.to.getTime(),
    win.bucket,
    win.previousFrom?.getTime(),
  ].join("|");

const LOAD = {
  acquisition: sharedRead(requestKey, ({ win, logger, locale }) =>
    getAcquisitionOverview(win, logger, locale),
  ),
  referral: sharedRead(requestKey, ({ win, logger }) =>
    getReferralOverview(win, logger),
  ),
  money: sharedRead(requestKey, ({ win, logger, locale }) =>
    getMoneyOverview(win, logger, locale),
  ),
  ops: sharedRead(requestKey, ({ win, logger, locale }) =>
    getOpsOverview(win, logger, locale),
  ),
};

/** One after the other: each report alone uses the share of a dashboard. */
export async function loadSections(
  wanted: ReadonlySet<BusinessSection>,
  win: AnalyticsWindow,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<Partial<BusinessSections>> {
  const read = async <TData>(
    name: BusinessSection,
    load: (request: SectionRequest) => Promise<ResponseType<TData>>,
  ): Promise<TData | undefined> => {
    if (!wanted.has(name)) {
      return undefined;
    }
    const answer = await load({ win, logger, locale });
    if (!answer.success) {
      logger.error(`Business figures: the ${name} report failed`, {
        message: answer.message,
      });
      return undefined;
    }
    return answer.data;
  };
  return {
    acquisition: await read("acquisition", LOAD.acquisition),
    referral: await read("referral", LOAD.referral),
    money: await read("money", LOAD.money),
    ops: await read("ops", LOAD.ops),
  };
}
