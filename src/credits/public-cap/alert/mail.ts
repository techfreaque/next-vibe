import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";

import { renderInternalMail } from "@/messenger/internal-mail";

import { SLOT_RELEASE_STEPS } from "../constants";
import { scopedTranslation as allowanceTranslation } from "../i18n";
import { SLOT_REOPEN_SPREAD_MS } from "../pacing";
import { scopedTranslation } from "./mail/i18n";

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

interface AllowanceSnapshot {
  spend: number;
  amount: number;
  start: Date;
  now: Date;
}

export interface HourlyAllowanceEvent {
  utc_hour: number;
  refusals: number;
  step_waits: number;
  reopen_waits: number;
  recorded_crossing: boolean;
  delayed_leads?: number;
}

export const WAIT_FOLLOW_UP_HOURS = 24;

export interface WaitFollowUp {
  start: Date;
  visitors: number;
  no_message: number;
}

function formatMail(locale: CountryLanguage): {
  number: Intl.NumberFormat;
  percent: Intl.NumberFormat;
  clock: Intl.DateTimeFormat;
  date: Intl.DateTimeFormat;
  usd: Intl.NumberFormat;
  timeZone: string;
} {
  const intl = toIntlLocale(locale);
  const timeZone = getDefaultTimezone(locale);
  const number = new Intl.NumberFormat(intl, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(intl, {
    style: "percent",
    maximumFractionDigits: 2,
  });
  const clock = new Intl.DateTimeFormat(intl, { timeStyle: "short", timeZone });
  const date = new Intl.DateTimeFormat(intl, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  });
  const usd = new Intl.NumberFormat(intl, {
    style: "currency",
    currency: "USD",
  });
  return { number, percent, clock, date, usd, timeZone };
}

function getProjection({
  spend,
  amount,
  start,
  now,
}: AllowanceSnapshot): Date | undefined {
  const elapsedMs = now.getTime() - start.getTime();
  if (spend <= 0 || elapsedMs <= 0 || spend >= amount) {
    return undefined;
  }
  const timeToCap = (elapsedMs * amount) / spend;
  return timeToCap < DAY_MS ? new Date(start.getTime() + timeToCap) : undefined;
}

export function buildHourlyFreeTierMail(
  snapshot: AllowanceSnapshot & { exhausted?: boolean },
  latest: HourlyAllowanceEvent,
  hours: readonly HourlyAllowanceEvent[],
  locale: CountryLanguage,
  allowanceUrl?: string,
  followUp?: WaitFollowUp,
): ReturnType<typeof renderInternalMail> & { subject: string } {
  const { amount, spend, start, now } = snapshot;
  const { clock, date, timeZone } = formatMail(locale);
  const intl = toIntlLocale(locale);
  const number = new Intl.NumberFormat(intl, { maximumFractionDigits: 0 });
  const percent = new Intl.NumberFormat(intl, {
    style: "percent",
    maximumFractionDigits: 0,
  });
  const { t } = scopedTranslation.scopedT(locale);
  const delayedAttempts = (event: HourlyAllowanceEvent): number =>
    event.refusals + event.step_waits + event.reopen_waits;
  const eventTime = (hour: number): Date =>
    new Date(start.getTime() + hour * HOUR_MS);
  const full = latest.recorded_crossing || latest.refusals > 0;
  const fact = t(
    full ? "hourClosed" : latest.step_waits > 0 ? "briefWait" : "resumed",
  );
  const fraction = spend / amount;
  const used = percent.format(fraction);
  const projection = snapshot.exhausted ? undefined : getProjection(snapshot);
  const onPace = t("onPace", { percent: used, time: clock.format(now) });
  const result = projection
    ? t("projection", { time: clock.format(projection) })
    : !snapshot.exhausted && spend < amount
      ? onPace
      : t("closed", { time: clock.format(new Date(start.getTime() + DAY_MS)) });
  const maxWaitMs =
    latest.refusals > 0
      ? HOUR_MS + SLOT_REOPEN_SPREAD_MS
      : Math.max(
          latest.step_waits > 0
            ? HOUR_MS / Math.max(1, Math.floor(SLOT_RELEASE_STEPS))
            : 0,
          latest.reopen_waits > 0 ? SLOT_REOPEN_SPREAD_MS : 0,
        );
  const duration = new Intl.NumberFormat(intl, {
    style: "unit",
    unit: "minute",
    unitDisplay: "short",
    maximumFractionDigits: 1,
  });
  const chartHour = new Intl.DateTimeFormat(intl, {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone,
  });
  const peak = hours.reduce(
    (max, hour) => (delayedAttempts(hour) > delayedAttempts(max) ? hour : max),
    latest,
  );
  const chartSummary = t("peak", {
    time: clock.format(eventTime(peak.utc_hour)),
    count: number.format(delayedAttempts(peak)),
  });
  const byHour = new Map(hours.map((hour) => [hour.utc_hour, hour]));
  const previous = byHour.get(latest.utc_hour - 1);
  const review = Boolean(projection || snapshot.exhausted || spend >= amount);
  const link = allowanceUrl ? new URL(allowanceUrl) : undefined;
  if (review) {
    link?.searchParams.set("edit", "1");
  }
  const action =
    snapshot.exhausted || spend >= amount
      ? "review"
      : review
        ? "reviewPace"
        : "monitor";
  const bars = Array.from(Array<number>(DAY_MS / HOUR_MS).keys(), (hour) => {
    const event = byHour.get(hour);
    const value = event ? delayedAttempts(event) : 0;
    const at = eventTime(hour);
    return {
      value,
      label: hour % 6 === 0 ? chartHour.format(at) : "",
      description: `${clock.format(at)} · ${number.format(value)}`,
    };
  });
  return {
    subject: `[unbottled] ${fact} · ${used}`,
    ...renderInternalMail({
      locale,
      headline: `${fact}. ${result}`,
      progress: {
        fraction,
        label: `${t("quotaUsed")} · ${number.format(spend)} / ${number.format(amount)}`,
      },
      figures: [
        {
          label: t("delayed"),
          value: number.format(delayedAttempts(latest)),
          comparison:
            latest.utc_hour > 0
              ? t("previousHour", {
                  count: number.format(
                    previous ? delayedAttempts(previous) : 0,
                  ),
                })
              : undefined,
        },
        {
          label: t("visitors"),
          value: latest.delayed_leads
            ? number.format(latest.delayed_leads)
            : t("notMeasured"),
        },
        ...(maxWaitMs > 0
          ? [
              {
                label: t("waitOffered"),
                value: t("waitMax", {
                  duration: duration.format(maxWaitMs / 60_000),
                }),
              },
            ]
          : []),
        {
          label: t("abandoned", { hours: number.format(WAIT_FOLLOW_UP_HOURS) }),
          value: followUp
            ? `${number.format(followUp.no_message)} / ${number.format(followUp.visitors)}`
            : t("notMeasured"),
          comparison: followUp
            ? `${date.format(followUp.start)} · ${clock.format(followUp.start)}`
            : undefined,
        },
      ],
      chart: { title: t("delayedByHour"), summary: chartSummary, bars },
      action: { title: t("action"), text: t(action) },
      buttons: link
        ? [
            {
              label: review
                ? allowanceTranslation.scopedT(locale).t("post.titleShort")
                : t("allowance"),
              href: link.href,
            },
          ]
        : [],
      details: [{ label: t("zone"), value: timeZone }],
    }),
  };
}
