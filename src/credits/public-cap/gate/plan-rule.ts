import "server-only";

import { and, eq, gte, inArray, lte, or, sql } from "drizzle-orm";
import { users } from "next-vibe/identity/user/db";

import {
  isAutomatedPool,
  readRelatedFreePoolKeys,
} from "../../anti-farming/related-pool";
import {
  PUBLIC_CAP_OTHER_REFUSAL_KINDS,
  PUBLIC_CAP_WAIT_KINDS,
} from "../constants";
import { publicCapEvents } from "../db";
import { GUARANTEED_EVENT_KINDS } from "../event-kinds";
import { nextTierLimit, tierDailyLimits } from "../pacing";
import {
  ANSWER_MIN_CREDITS,
  type DayPlan,
  dayPlan,
  firstAnswerCredits,
  NEW_PERSON_DAYS,
} from "../plan";
import {
  freeCreditsUsed,
  type GateDecision,
  type GateRefusal,
  type GateSituation,
  type GateTx,
  resolveTier,
  roundCredits,
  walletRefusal,
} from "./situation";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/**
 * May a new answer start? Buyers always pass. Everybody else has a daily limit.
 * Whoever is new, or signed up after a pause, gets an answer while the day has
 * money, a smaller one on a busy day. Whoever comes back gets what fits the
 * part of the daily limit the day has room for.
 */
export async function decideByPlan(s: GateSituation): Promise<GateDecision> {
  const { now, budget, row, expectedCost } = s;
  const limits = tierDailyLimits(row.pacing);
  const plan = dayPlan(budget, s.spendToday, now);
  const tier = await resolveTier(s);
  const limit = limits[tier];
  const event = {
    ...s.event,
    evidence: {
      ...s.event.evidence,
      tier,
      pace: roundCredits(plan.pace),
      planRoom: roundCredits(plan.room),
      effectiveDailyRemaining: roundCredits(plan.left),
    },
  };
  if (s.buyer) {
    const held = walletRefusal(s, event, Math.max(0, s.walletLeft ?? 0));
    return held ? { refused: held } : {};
  }

  const used = await freeCreditsUsed(s, s.startOfToday);
  const ownLeft = Math.max(0, limit - used);
  const affordable = Math.max(
    0,
    Math.min(ownLeft, plan.left, s.walletLeft ?? Infinity),
  );
  const tierLimit = {
    limit,
    next: nextTierLimit(tier, limits)?.limit ?? null,
    tier,
  };
  if (expectedCost > ownLeft) {
    return {
      refused: {
        scope: "highDemand",
        left: affordable,
        tierLimit,
        event: {
          ...event,
          kind: "tier-limit",
          subCapSpend: used,
          subCap: limit,
        },
      },
    };
  }
  const held = walletRefusal(s, event, affordable);
  if (held) {
    return { refused: held };
  }

  if (await isNewPerson(s, used)) {
    const first = await firstAnswer(s, plan, limit);
    return expectedCost <= first.size
      ? { guaranteed: "new-person" }
      : {
          refused: firstAnswerRefusal(
            s,
            plan,
            event,
            first,
            Math.min(affordable, first.size),
          ),
        };
  }
  const share = limit * plan.room;
  let left = Math.max(0, Math.min(share - used, affordable));
  if (expectedCost <= left) {
    return {};
  }
  if (await hasSignupAnswer(s)) {
    const { size } = await firstAnswer(s, plan, limit);
    if (expectedCost <= size) {
      return { guaranteed: "signup-answer" };
    }
    left = Math.max(left, Math.min(affordable, size));
  }
  return {
    refused: {
      // Nobody can know when the day has room again: 00:00 UTC at the latest.
      scope: "slot",
      left,
      event: {
        ...event,
        kind: "plan-room",
        subCapSpend: used,
        subCap: roundCredits(share),
      },
    },
  };
}

async function isNewPerson(
  s: GateSituation,
  usedToday: number,
): Promise<boolean> {
  return (
    !isAutomatedPool(s.freeHistory?.relatedFreePool?.anchor) &&
    usedToday < ANSWER_MIN_CREDITS &&
    (await freeCreditsUsed(
      s,
      new Date(s.now.getTime() - NEW_PERSON_DAYS * DAY_MS),
    )) < ANSWER_MIN_CREDITS
  );
}

interface FirstAnswer {
  /** What it may cost. */
  size: number;
  newPeopleHourSpend: number;
}

async function firstAnswer(
  { tx, now }: GateSituation,
  plan: DayPlan,
  dailyLimit: number,
): Promise<FirstAnswer> {
  const recent = await newPeopleAnswers(tx, now);
  const newPeopleHourSpend = recent.reduce((sum, { cost }) => sum + cost, 0);
  return {
    size: firstAnswerCredits(plan, dailyLimit, newPeopleHourSpend),
    newPeopleHourSpend,
  };
}

/** The model is too dear for a first answer now; the pause card offers one that fits `left`. */
function firstAnswerRefusal(
  { expectedCost }: GateSituation,
  plan: DayPlan,
  event: GateSituation["event"],
  { size, newPeopleHourSpend }: FirstAnswer,
  left: number,
): GateRefusal {
  const dayEmpty = expectedCost > plan.left;
  return {
    scope: "pool",
    left,
    event: {
      ...event,
      evidence: {
        ...event.evidence,
        newPeopleHourSpend: roundCredits(newPeopleHourSpend),
      },
      ...(dayEmpty
        ? { kind: left > 0 ? "single-request" : "global-cap" }
        : { kind: "plan-light", subCapSpend: 0, subCap: roundCredits(size) }),
    },
  };
}

/** Guaranteed answers of the last 60 minutes, oldest first. */
export async function newPeopleAnswers(
  tx: Pick<GateTx, "select">,
  now: Date,
): Promise<{ at: Date; cost: number }[]> {
  return await tx
    .select({ at: publicCapEvents.createdAt, cost: publicCapEvents.cost })
    .from(publicCapEvents)
    .where(
      and(
        inArray(publicCapEvents.kind, [...GUARANTEED_EVENT_KINDS]),
        gte(publicCapEvents.createdAt, new Date(now.getTime() - HOUR_MS)),
      ),
    )
    .orderBy(publicCapEvents.createdAt);
}

/**
 * The pause card offers an account, so whoever was stopped and signed up gets
 * one answer. Once per person: no linked account, and no such answer on these
 * devices or this IP for NEW_PERSON_DAYS.
 */
async function hasSignupAnswer(s: GateSituation): Promise<boolean> {
  const { tx, now, actor, freeHistory, leadId, ipHash } = s;
  if (!actor?.userId || isAutomatedPool(freeHistory?.relatedFreePool?.anchor)) {
    return false;
  }
  const [account] = await tx
    .select({ createdAt: users.createdAt })
    .from(users)
    .where(
      and(
        eq(users.id, actor.userId),
        gte(users.createdAt, new Date(now.getTime() - DAY_MS)),
      ),
    )
    .limit(1);
  if (!account) {
    return false;
  }
  const leadIds = [
    ...new Set([...(freeHistory?.leadIds ?? []), ...(leadId ? [leadId] : [])]),
  ];
  const person = or(
    inArray(publicCapEvents.leadId, leadIds),
    ipHash ? eq(publicCapEvents.ipHash, ipHash) : undefined,
  );
  const signedUpAt = account.createdAt.getTime();
  const [found] = await tx
    .select({
      stopped: sql<boolean>`coalesce(bool_or(${and(
        inArray(publicCapEvents.kind, [
          ...PUBLIC_CAP_WAIT_KINDS,
          ...PUBLIC_CAP_OTHER_REFUSAL_KINDS,
        ]),
        inArray(publicCapEvents.leadId, leadIds),
        gte(publicCapEvents.createdAt, new Date(signedUpAt - DAY_MS)),
        lte(publicCapEvents.createdAt, account.createdAt),
      )}), false)`,
      given: sql<boolean>`coalesce(bool_or(${eq(publicCapEvents.kind, "signup-answer")}), false)`,
    })
    .from(publicCapEvents)
    .where(
      and(
        person,
        gte(
          publicCapEvents.createdAt,
          new Date(now.getTime() - NEW_PERSON_DAYS * DAY_MS),
        ),
      ),
    );
  if (!found?.stopped || found.given) {
    return false;
  }
  const linked = freeHistory?.relatedFreePool
    ? await readRelatedFreePoolKeys(freeHistory.relatedFreePool, tx)
    : [];
  return !linked.some((key) => key.startsWith("USER_POOL:"));
}
