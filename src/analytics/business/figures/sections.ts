/** The four domain reports behind the figures, each kept for one minute. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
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

const KEPT_MS = 60_000;

function keptForOneMinute<TData>(
  load: (
    win: AnalyticsWindow,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ) => Promise<ResponseType<TData>>,
): typeof load {
  const kept = new Map<
    string,
    { until: number; answer: Promise<ResponseType<TData>> }
  >();
  return async (win, logger, locale) => {
    const now = Date.now();
    for (const [key, { until }] of kept) {
      if (until < now) {
        kept.delete(key);
      }
    }
    const key = [
      locale,
      win.from.getTime(),
      win.to.getTime(),
      win.bucket,
      win.previousFrom?.getTime(),
    ].join("|");
    const known = kept.get(key);
    if (known) {
      return await known.answer;
    }
    // Callers that arrive while it loads share one load.
    const entry = {
      until: Number.POSITIVE_INFINITY,
      answer: load(win, logger, locale),
    };
    kept.set(key, entry);
    const answer = await entry.answer.finally(() => kept.delete(key));
    if (answer.success) {
      kept.set(key, { ...entry, until: Date.now() + KEPT_MS });
    }
    return answer;
  };
}

const LOAD = {
  acquisition: keptForOneMinute(getAcquisitionOverview),
  referral: keptForOneMinute((win, logger) => getReferralOverview(win, logger)),
  money: keptForOneMinute(getMoneyOverview),
  ops: keptForOneMinute(getOpsOverview),
};

/** One after the other: each report alone can fill the long-running pool. */
export async function loadSections(
  wanted: ReadonlySet<BusinessSection>,
  win: AnalyticsWindow,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<Partial<BusinessSections>> {
  const read = async <TData>(
    name: BusinessSection,
    load: (
      win: AnalyticsWindow,
      logger: EndpointLogger,
      locale: CountryLanguage,
    ) => Promise<ResponseType<TData>>,
  ): Promise<TData | undefined> => {
    if (!wanted.has(name)) {
      return undefined;
    }
    const answer = await load(win, logger, locale);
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
