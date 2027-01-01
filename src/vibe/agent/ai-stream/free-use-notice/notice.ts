/**
 * What a person reads when free use stops for a reason other than their own
 * empty wallet. The chat card, the side bar, voice, media and the API message
 * all take their words from here, so they always name the same reason.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  clockParts,
  getLanguageAndCountryFromLocale,
  stableIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { AllowanceRefusal } from "next-vibe/core/route/response.schema";
import { dayInTimeZone } from "next-vibe/core/utils/time-zone";

import { scopedTranslation } from "./i18n";

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

/**
 * - `everyone`: more free visitors than the shared pool can serve.
 * - `bigModels`: traffic paused what costs more than the pool can still give.
 * - `share`: the daily share of this person is used.
 * - `device`: the fixed daily share of a device or network is used.
 * - `running`: the person's own answer in progress holds the credits.
 */
type FreeUseNoticeKind =
  | "everyone"
  | "bigModels"
  | "share"
  | "device"
  | "running";

export interface FreeUseNotice {
  kind: FreeUseNoticeKind;
  title: TranslatedKeyType;
  /** Why, and for a used daily share what it means for the own credits. */
  lines: TranslatedKeyType[];
  /** When it goes on; null when that depends on the running answer. */
  when: TranslatedKeyType | null;
  /** The wait is over. */
  open: boolean;
  /** Free use can return any moment: only the server knows, so sending stays on. */
  mayAskAgain: boolean;
  /** Less than an hour away: worth keeping the page open for. */
  shortWait: boolean;
}

const KIND_OF_SCOPE = {
  slot: "everyone",
  newcomers: "everyone",
  highDemand: "share",
  caller: "device",
  inFlight: "running",
} as const;

/**
 * New people get their first answer before those who come back. An empty day
 * stops everybody, a paced pause new people as well (gate/plan-rule.ts).
 */
function whoElseWaits(
  allowance: AllowanceRefusal,
): "reason.sameForAll" | "reason.sameForOthers" | "reason.sameForReturning" {
  if (allowance.scope === "pool") {
    return "reason.sameForAll";
  }
  return allowance.paced ? "reason.sameForOthers" : "reason.sameForReturning";
}

function freeUseNoticeKind(allowance: AllowanceRefusal): FreeUseNoticeKind {
  if (allowance.scope === "pool") {
    return allowance.remaining > 0 ? "bigModels" : "everyone";
  }
  return KIND_OF_SCOPE[allowance.scope];
}

function clock(date: Date, locale: CountryLanguage, timeZone: string): string {
  // English for the whole world reads 18:00; en-US and en-IN keep 6:00 PM.
  const { language, country } = getLanguageAndCountryFromLocale(locale);
  const own12Hours = language === "en" && country !== "GLOBAL";
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    timeZone,
    ...(own12Hours
      ? clockParts(locale)
      : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
  }).format(date);
}

/** "in 4 minutes", "today at 18:00", "tomorrow at 01:00". */
export function formatWait(
  date: Date,
  now: Date,
  locale: CountryLanguage,
  timeZone: string,
  /** Set where the reader's zone is unknown, as in an API message. */
  zoneLabel = "",
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const wait = date.getTime() - now.getTime();
  if (wait < MINUTE_MS) {
    return t("when.soon");
  }
  if (wait < HOUR_MS) {
    return new Intl.RelativeTimeFormat(stableIntlLocale(locale), {
      numeric: "always",
    }).format(Math.ceil(wait / MINUTE_MS), "minute");
  }
  const time = clock(date, locale, timeZone);
  const day = dayInTimeZone(date, timeZone);
  const tomorrow = dayInTimeZone(
    new Date(now.getTime() + 24 * HOUR_MS),
    timeZone,
  );
  const when =
    day === dayInTimeZone(now, timeZone)
      ? t("when.todayAt", { time })
      : day === tomorrow
        ? t("when.tomorrowAt", { time })
        : t("when.dateAt", {
            time,
            date: new Intl.DateTimeFormat(stableIntlLocale(locale), {
              timeZone,
              day: "numeric",
              month: "long",
            }).format(date),
          });
  return `${when}${zoneLabel}`;
}

/** What a used daily share means for the person's own credits. */
function ownCredits(
  balance: number | undefined,
  opensAt: Date,
  now: Date,
  locale: CountryLanguage,
): TranslatedKeyType {
  const { t } = scopedTranslation.scopedT(locale);
  // The month turns together with the day: what is left does not carry over,
  // the full monthly amount comes instead.
  if (opensAt.getUTCMonth() !== now.getUTCMonth()) {
    return t("credits.renewed");
  }
  if (balance === undefined || !Number.isFinite(balance)) {
    return t("credits.keepUnknown");
  }
  return balance <= 0
    ? t("credits.none")
    : t("credits.keep", {
        balance: new Intl.NumberFormat(stableIntlLocale(locale), {
          // Whole credits read faster; never more than there are.
          maximumFractionDigits: balance < 1 ? 2 : 0,
          roundingMode: "floor",
        }).format(balance),
      });
}

export function describeFreeUse({
  allowance,
  locale,
  timeZone,
  now,
  inChat = false,
  balance,
  zoneLabel,
}: {
  allowance: AllowanceRefusal;
  locale: CountryLanguage;
  timeZone: string;
  now: Date;
  /** "Free chat" in the chat; elsewhere the pause covers pictures and voice too. */
  inChat?: boolean;
  /** The person's free credits; left out while unknown. */
  balance?: number;
  zoneLabel?: string;
}): FreeUseNotice {
  const { t } = scopedTranslation.scopedT(locale);
  const kind = freeUseNoticeKind(allowance);
  const opensAt = new Date(allowance.resetsAt);
  const wait = opensAt.getTime() - now.getTime();
  if (kind === "running") {
    return {
      kind,
      title: t("title.running"),
      lines: [t("reason.runningWhy")],
      when: null,
      open: false,
      mayAskAgain: true,
      shortWait: false,
    };
  }
  const aboutPerson = kind === "share" || kind === "device";
  if (wait <= 0) {
    return {
      kind,
      title: t(aboutPerson ? "title.openShare" : "title.open"),
      lines: aboutPerson ? [] : [t("reason.wasPaused")],
      when: null,
      open: true,
      mayAskAgain: true,
      shortWait: false,
    };
  }
  const knowsTime =
    kind === "device" || allowance.scope === "pool" || allowance.paced === true;
  const lines: TranslatedKeyType[] = [];
  if (kind === "everyone") {
    lines.push(
      t(allowance.scope === "pool" ? "reason.day" : "reason.now"),
      t(whoElseWaits(allowance)),
    );
  } else if (kind === "bigModels") {
    lines.push(t(inChat ? "reason.modelsChat" : "reason.modelsAny"));
  } else {
    lines.push(
      t(kind === "share" ? "reason.shareWhy" : "reason.deviceWhy"),
      ownCredits(balance, opensAt, now, locale),
    );
  }
  return {
    kind,
    title: aboutPerson
      ? t(allowance.remaining > 0 ? "title.shareSmall" : "title.share")
      : t(allowance.scope === "slot" ? "title.now" : "title.today"),
    lines,
    // Free use returns as soon as the rush allows. Only a paced pause and an
    // empty day know their time; for the others it is the latest one.
    when: t(knowsTime ? "when.again" : "when.latest", {
      when: formatWait(opensAt, now, locale, timeZone, zoneLabel),
    }),
    open: false,
    mayAskAgain: !knowsTime,
    shortWait: wait < HOUR_MS,
  };
}

/** The same words as one text, for the API, tools and voice. */
export function freeUseMessage(
  allowance: AllowanceRefusal,
  locale: CountryLanguage,
  now: Date = new Date(),
): TranslatedKeyType {
  const { t } = scopedTranslation.scopedT(locale);
  const { title, lines, when } = describeFreeUse({
    allowance,
    locale,
    now,
    timeZone: "UTC",
    zoneLabel: " UTC",
  });
  return t("message", {
    title,
    text: [...lines, when].filter((line) => line !== null).join(" "),
  });
}
