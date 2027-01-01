/**
 * The plan rule of the shared free pool: how much of the day's money is left
 * against how much of the day is left. Whoever is new gets an answer while
 * there is money; whoever comes back gets what new people leave over.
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
/** New people together get at most this share of the day in any 60 minutes. */
const NEW_PEOPLE_HOUR_SHARE = 0.1;
/** Held back for the evening, and given out evenly over the day's last quarter. */
const EVENING_SHARE = 0.15;
const EVENING_LENGTH = 0.25;
/**
 * How fast the daily limit of people who come back shrinks when the day is
 * behind its plan: 5 % behind leaves 70 %, 20 % behind leaves 21 %. It never
 * ends while there is money, so a small answer fits on a busy day as well.
 */
const ROOM_STEEPNESS = 7;
/** Below this share of a daily limit not even a small answer fits. */
export const MIN_ROOM = 0.01;
/** Midnight never divides by zero. */
const MIN_TIME_LEFT = 0.01;

export interface DayPlan {
  /** Credits nobody has spent or reserved. */
  left: number;
  /** What may be given out now: `left` without the part held for the evening. */
  open: number;
  /** Share of everybody's daily limit that people who come back may use, 0 to 1. */
  room: number;
  /** Credits new people may get in any 60 minutes. */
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

export function dayPlan(capAmount: number, spent: number, now: Date): DayPlan {
  const cap = Math.max(0, capAmount);
  const left = Math.max(0, cap - spent);
  const time = timeLeft(now);
  const held = cap * EVENING_SHARE * Math.min(1, time / EVENING_LENGTH);
  const plan = cap > 0 ? left / cap / Math.max(time, MIN_TIME_LEFT) : 0;
  return {
    left,
    open: Math.max(0, left - held),
    room: Math.min(1, plan ** ROOM_STEEPNESS),
    newPeopleHour: cap * NEW_PEOPLE_HOUR_SHARE,
  };
}

/** When the evening share has released `cost`, if nobody else spends until then. */
export function eveningOpensAt(
  capAmount: number,
  left: number,
  cost: number,
  now: Date,
): Date {
  const time = ((left - cost) / (capAmount * EVENING_SHARE)) * EVENING_LENGTH;
  const midnight = now.getTime() + timeLeft(now) * DAY_MS;
  return new Date(Math.max(now.getTime(), midnight - time * DAY_MS));
}

/**
 * When the day's money ends if the last hours go on like this, or null when it
 * lasts. The margins keep a day that is close to its plan from raising an alarm.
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
    left / capAmount / time >= 0.93 ||
    left >= recentPerHour * time * 24 * 0.95
  ) {
    return null;
  }
  return new Date(
    now.getTime() + (Math.max(0, left) / recentPerHour) * 3_600_000,
  );
}
