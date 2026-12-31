import "server-only";

import { and, eq, gte, lt, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";

import { formatCreditAmount } from "@/products/credit-money";

import { creditHolds, creditTransactions } from "../db";
import { CreditTransactionType } from "../enum";
import { toLedgerCredits } from "../precision";
import { USER_LIMITS_PATH } from "./constants";
import { creditLimits } from "./db";
import {
  LimitMode,
  LimitSource,
  type LimitSourceValue,
  LimitWindow,
  LimitWindowDB,
  type LimitWindowKey,
} from "./enum";
import { scopedTranslation } from "./i18n";
import {
  type LimitSettings,
  readLimitMode,
  readLimitSettings,
} from "./settings";
import { formatReset, limitPeriod } from "./windows";

type Reader = Pick<typeof db, "select">;

export interface LimitState {
  window: LimitWindowKey;
  source: typeof LimitSourceValue;
  /** The limit that applies. Null = no limit. */
  amount: number | null;
  defaultAmount: number | null;
  used: number;
  startsAt: Date;
  resetsAt: Date;
}

/**
 * True when an account spends from its limits instead of a wallet: nobody
 * buys credits on this installation, so balances and the free tier mean
 * nothing there.
 */
export async function spendsFromLimits(
  userId: string | undefined,
  reader: Reader = db,
): Promise<boolean> {
  return (
    userId !== undefined && (await readLimitMode(reader)) === LimitMode.ASK
  );
}

function spentSince(from: Date): ReturnType<typeof sql<string>> {
  return sql<string>`coalesce(-sum(${creditTransactions.amount}) filter (where ${gte(creditTransactions.createdAt, from)}), 0)`;
}

type LimitAmount = Omit<LimitState, "used">;

/** Each period on its own: the person's value, else the installation's. */
async function readAmounts(
  userId: string,
  now: Date,
  settings: LimitSettings,
  reader: Reader,
): Promise<LimitAmount[]> {
  if (settings.locked) {
    return [];
  }
  const rows = await reader
    .select()
    .from(creditLimits)
    .where(eq(creditLimits.userId, userId));
  const { day: perDay, week: perWeek, month: perMonth } = settings.defaults;
  const defaults = {
    [LimitWindow.DAY]: perDay,
    [LimitWindow.WEEK]: perWeek,
    [LimitWindow.MONTH]: perMonth,
  };
  return LimitWindowDB.map((window) => {
    const own = rows.find((row) => row.window === window);
    const defaultAmount = defaults[window];
    const source =
      own === undefined
        ? LimitSource.DEFAULT
        : own.amount === null
          ? LimitSource.NONE
          : LimitSource.OWN;
    return {
      window,
      source,
      amount: own ? own.amount : defaultAmount,
      defaultAmount,
      ...limitPeriod(window, now, settings.timeZone),
    };
  });
}

/** What the account spent in each period. */
async function withUsage<T extends LimitAmount>(
  userId: string,
  limits: readonly T[],
  reader: Reader,
): Promise<(T & Pick<LimitState, "used">)[]> {
  if (limits.length === 0) {
    return [];
  }
  const [spent] = await reader
    .select(
      Object.fromEntries(
        limits.map(({ window, startsAt }) => [window, spentSince(startsAt)]),
      ),
    )
    .from(creditTransactions)
    .where(
      and(
        eq(creditTransactions.spendingUserId, userId),
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        lt(creditTransactions.amount, 0),
        gte(
          creditTransactions.createdAt,
          // A week can start in the month before.
          new Date(
            Math.min(...limits.map(({ startsAt }) => startsAt.getTime())),
          ),
        ),
      ),
    );
  return limits.map((limit) => ({
    ...limit,
    used: toLedgerCredits(Number(spent?.[limit.window] ?? 0)),
  }));
}

/** Every period with its limit, if it has one, and what was spent in it. */
export async function readLimits(
  userId: string,
  now: Date,
  settings: LimitSettings,
  reader: Reader = db,
): Promise<LimitState[]> {
  const limits = await readAmounts(userId, now, settings, reader);
  return withUsage(userId, limits, reader);
}

const hasAmount = <T extends LimitAmount>(
  limit: T,
): limit is T & { amount: number } => limit.amount !== null;

/** Credits that answers still running have set aside for one account. */
async function heldCredits(
  userId: string,
  now: Date,
  reader: Reader,
): Promise<number> {
  const [held] = await reader
    .select({ total: sql<string>`coalesce(sum(${creditHolds.amount}), 0)` })
    .from(creditHolds)
    .where(
      and(
        eq(creditHolds.spendingUserId, userId),
        gte(creditHolds.expiresAt, now),
      ),
    );
  return Number(held?.total ?? 0);
}

/**
 * The one check of the day, week and month limits, asked before work that
 * costs credits starts. Under the account's spend lock it also holds for
 * calls that arrive at the same moment. `needed` is the least the work costs.
 */
export async function limitRefusal(
  userId: string | undefined,
  needed: number,
  locale: CountryLanguage,
  now: Date = new Date(),
  reader: Reader = db,
): Promise<ErrorResponseType | null> {
  if (!userId || needed <= 0) {
    return null;
  }
  const settings = await readLimitSettings(reader);
  if (settings.locked) {
    return null;
  }
  const limits = await readAmounts(userId, now, settings, reader);
  const limited = await withUsage(userId, limits.filter(hasAmount), reader);
  if (limited.length === 0) {
    return null;
  }
  const held = await heldCredits(userId, now, reader);
  const [first] = limited
    .filter(
      ({ amount, used }) => toLedgerCredits(used + held + needed) > amount,
    )
    // With several used up, the one that resets last is the one to wait for.
    // On the same moment the longer period is the one that matters.
    .toReversed()
    .toSorted((a, b) => b.resetsAt.getTime() - a.resetsAt.getTime());
  if (!first) {
    return null;
  }
  const { t } = scopedTranslation.scopedT(locale);
  const left = Math.max(0, toLedgerCredits(first.amount - first.used - held));
  const params = {
    limit: formatCreditAmount(first.amount, locale),
    needed: formatCreditAmount(needed, locale),
    left: formatCreditAmount(left, locale),
    resetsAt: formatReset(first.resetsAt, settings.timeZone, locale),
  };
  const reached = left <= 0;
  const reason =
    first.window === LimitWindow.DAY
      ? t(reached ? "refused.day.reached" : "refused.day.tooLittle", params)
      : first.window === LimitWindow.WEEK
        ? t(reached ? "refused.week.reached" : "refused.week.tooLittle", params)
        : t(
            reached ? "refused.month.reached" : "refused.month.tooLittle",
            params,
          );
  const next =
    settings.mode === LimitMode.ASK
      ? t("refused.ask", {
          url: publicLink(USER_LIMITS_PATH, {
            origin: coreEnv.NEXT_PUBLIC_APP_URL,
          }),
        })
      : t("refused.contact");
  return fail({
    message: t("refused.message", { reason, next }),
    errorType: ErrorResponseTypes.SPEND_LIMIT_REACHED,
    expected: true,
  });
}

/**
 * What an account sees as its balance when limits take the place of a wallet:
 * the rest of the limit that is closest to its end. Null without a limit.
 */
export async function limitBalance(
  userId: string,
): Promise<{ left: number; amount: number } | null> {
  const settings = await readLimitSettings();
  const limits = await readAmounts(userId, new Date(), settings, db);
  const limited = await withUsage(userId, limits.filter(hasAmount), db);
  const [tightest] = limited
    .map(({ amount, used }) => ({
      amount,
      left: Math.max(0, toLedgerCredits(amount - used)),
    }))
    .toSorted((a, b) => a.left - b.left);
  return tightest ?? null;
}
