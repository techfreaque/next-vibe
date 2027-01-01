/**
 * The plan rule of the shared free pool: the share of the day's money that is
 * left against the share of the day that is left. What is left is spread anew
 * over the rest of the day at every question, so each hour keeps its part.
 * The clock is the plan: free visitors come evenly round it, and no forecast
 * from past weeks came closer (Nov 27 to Jan 1).
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** The most free use costs in a day, buyers included. More is the owner's decision. */
export const FREE_USE_CEILING = 18_000;
/** However much buyers use, people without a plan keep this share of their amount. */
const MIN_PEOPLE_SHARE = 0.5;

/** No free answer for this long on the visitor, IP, linked devices and accounts = new. */
export const NEW_PERSON_DAYS = 7;
/** Small calls before an answer (an embedding) cost less and use up nothing. */
export const ANSWER_MIN_CREDITS = 0.1;
/** New people get normal answers for at most this share of the day in any 60 minutes. */
const NEW_PEOPLE_HOUR_SHARE = 0.1;
/** A first answer that always fits: every content level has models below it. */
export const LIGHT_ANSWER_CREDITS = 0.5;
/**
 * On a day behind its plan everybody gets less instead of some nothing. People
 * who come back give way first, down to here. What is below belongs to new people.
 */
const RETURNING_UNTIL_PACE = 0.85;
/** First answers keep their full size down to the first pace and are light from the second. */
const FULL_FIRST_ANSWER_PACE = 0.9;
const LIGHT_FIRST_ANSWER_PACE = 0.7;
/** Below this share of a daily limit not even a small answer fits. */
export const MIN_ROOM = 0.01;
/** Midnight never divides by zero. */
const MIN_TIME_LEFT = 0.01;

export interface DayPlan {
  /** Credits nobody has spent or reserved. */
  left: number;
  /** Money left against time left: 1 = on plan, below = behind. */
  pace: number;
  /** Share of everybody's daily limit that people who come back may use, 0 to 1. */
  room: number;
  /** Credits new people may get in any 60 minutes before first answers are light. */
  newPeopleHour: number;
}

/**
 * What people without a plan may use today. Buyers' free credits count beside
 * it and take from it only what both together would spend past the ceiling.
 * An amount set above the ceiling is the owner's decision and replaces it.
 */
export function peopleBudget(capAmount: number, buyersSpend: number): number {
  return Math.max(
    capAmount * MIN_PEOPLE_SHARE,
    Math.min(capAmount, freeUseCeiling(capAmount) - buyersSpend),
  );
}

export function freeUseCeiling(capAmount: number): number {
  return Math.max(FREE_USE_CEILING, capAmount);
}

function timeLeft(now: Date): number {
  return 1 - (now.getTime() % DAY_MS) / DAY_MS;
}

/** Where `value` lies between two paces, 0 to 1. */
function between(value: number, none: number, all: number): number {
  return Math.min(1, Math.max(0, (value - none) / (all - none)));
}

export function dayPlan(capAmount: number, spent: number, now: Date): DayPlan {
  const cap = Math.max(0, capAmount);
  const left = Math.max(0, cap - spent);
  const pace =
    cap > 0 ? left / cap / Math.max(timeLeft(now), MIN_TIME_LEFT) : 0;
  return {
    left,
    pace,
    room: between(pace, RETURNING_UNTIL_PACE, 1),
    newPeopleHour: cap * NEW_PEOPLE_HOUR_SHARE,
  };
}

/**
 * What a first answer may cost now: up to the daily limit on plan, a light
 * answer on a day far behind or while a wave has used this hour's share.
 */
export function firstAnswerCredits(
  plan: DayPlan,
  dailyLimit: number,
  newPeopleHourSpend: number,
): number {
  const light = Math.min(LIGHT_ANSWER_CREDITS, dailyLimit);
  const byPace =
    light +
    (dailyLimit - light) *
      between(plan.pace, LIGHT_FIRST_ANSWER_PACE, FULL_FIRST_ANSWER_PACE);
  const hourLeft = plan.newPeopleHour - newPeopleHourSpend;
  return Math.min(plan.left, byPace, Math.max(light, hourLeft));
}

/**
 * When the day's money ends if the last hours go on like this, or null when it
 * lasts. The rule slows use down by itself, so only a day on which even light
 * first answers are too many can end early.
 */
export function runsOutAt({
  capAmount,
  spent,
  recentPerHour,
  now,
}: {
  capAmount: number;
  spent: number;
  recentPerHour: number;
  now: Date;
}): Date | null {
  const time = timeLeft(now);
  const left = capAmount - spent;
  if (
    1 - time < 3 / 24 ||
    time < 0.02 ||
    recentPerHour <= 0 ||
    left / capAmount / time >= LIGHT_FIRST_ANSWER_PACE ||
    left >= recentPerHour * time * 24 * 0.95
  ) {
    return null;
  }
  return new Date(
    now.getTime() + (Math.max(0, left) / recentPerHour) * 3_600_000,
  );
}
