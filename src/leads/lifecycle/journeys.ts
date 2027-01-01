/**
 * Lifecycle journeys as data. A journey belongs to one state of a person
 * (eligibility.ts decides which one they are in) and holds the mails of that
 * state. Leaving the state ends the journey.
 *
 *  - Day 0 is the signup mail (user/public/signup/email.tsx). Unverified
 *    addresses get nothing from here.
 *  - A step is due a fixed time after the state began, or before the plan
 *    ends. A step whose successor is already due is skipped, never sent late.
 *  - Steps that sell or bring news need marketing consent (`needsConsent`);
 *    the others help with an account or a running plan and still honor every
 *    opt-out and bounce.
 *  - Each journey runs once per contact, one journey at a time. Everything we
 *    send counts into one limit (see nextMailAllowedAt in eligibility.ts).
 */

import type { LifecycleJourneyValue, LifecycleTemplateValue } from "./enum";
import { LifecycleJourney, LifecycleTemplate } from "./enum";

/**
 * The rewritten journeys start here, after the December newsletter, no matter
 * when the code goes live. Before it only the mails that ran already go out,
 * and nobody gets one of them earlier. Remove it with everything that reads it
 * once the date has passed.
 */
export const REWRITE_START = new Date("2027-01-02T22:00:00Z");

/** These ran before the rewrite, with the same text. */
const RUNNING_BEFORE_REWRITE: readonly (typeof LifecycleTemplateValue)[] = [
  LifecycleTemplate.SIGNUP_FIRST,
  LifecycleTemplate.SIGNUP_SECOND,
  LifecycleTemplate.SIGNUP_LAST,
  LifecycleTemplate.OUT_OF_CREDITS,
  LifecycleTemplate.INVITE_SIGNUP,
  LifecycleTemplate.INVITE_REMINDER,
];

export function waitsForRewrite(
  { template }: Pick<JourneyStep, "template">,
  now: Date,
): boolean {
  return now < REWRITE_START && !RUNNING_BEFORE_REWRITE.includes(template);
}

const SIGNUP_ENTRY_BEFORE_REWRITE_MS = 48 * 3_600_000;

/** Until the rewrite only accounts of the last two days enter the signup series. */
export function entersAfterRewrite(
  journeyKey: typeof LifecycleJourneyValue,
  triggerAt: Date,
  now: Date,
): boolean {
  return (
    now < REWRITE_START &&
    journeyKey === LifecycleJourney.UNPAID_SIGNUP &&
    now.getTime() - triggerAt.getTime() > SIGNUP_ENTRY_BEFORE_REWRITE_MS
  );
}

export interface JourneyStep {
  /** What `afterHours` counts from. A step without its anchor is skipped. */
  from: "start" | "planEnd";
  /** Negative: before the anchor. */
  afterHours: number;
  template: typeof LifecycleTemplateValue;
  needsConsent: boolean;
}

export interface JourneyConfig {
  key: typeof LifecycleJourneyValue;
  /** Empty: retired. Its old rows stay readable, nobody enters it. */
  steps: readonly JourneyStep[];
  /** Retired journeys with the same purpose: whoever had one skips this. */
  replaces: readonly (typeof LifecycleJourneyValue)[];
}

/** Minutes between two runs of the lifecycle task. */
export const LIFECYCLE_RUN_MINUTES = 15;
/** Days without chat activity before the "what's new" mail. */
export const WHATS_NEW_AFTER_DAYS = 14;
/** Days without chat activity before the last mail to a free user. */
export const WIN_BACK_AFTER_DAYS = 30;
/** Age at which the signup series is over, sent or not. */
export const SIGNUP_SERIES_DAYS = 14;
/** Chatting on this many different days within 30 makes a free user a regular. */
export const REGULAR_CHAT_DAYS = 3;
/** The renewal was switched off this soon after buying: nothing went wrong yet. */
export const EARLY_CANCEL_HOURS = 24;
/** Mails from journeys and newsletters one person gets in any seven days. */
export const MAX_MAILS_PER_WEEK = 2;
/** Quiet time after an account mail (receipt, sign-in code). */
export const ACCOUNT_MAIL_QUIET_HOURS = 24;
/**
 * A pool is "out of credits" when paid balance + this month's free credits left
 * drop below this. Cheap models still run below it, but most do not.
 */
export const OUT_OF_CREDITS_THRESHOLD = 5;
/** At most this many new model names are listed in one email. */
export const NEW_MODELS_LISTED = 3;

const DAY = 24;

function step(
  afterHours: number,
  template: typeof LifecycleTemplateValue,
  options: Partial<Pick<JourneyStep, "from" | "needsConsent">> = {},
): JourneyStep {
  return {
    from: "start",
    needsConsent: false,
    afterHours,
    template,
    ...options,
  };
}

const CONSENT = { needsConsent: true } as const;

function journey(
  key: typeof LifecycleJourneyValue,
  steps: readonly JourneyStep[],
  replaces: JourneyConfig["replaces"] = [],
): JourneyConfig {
  return { key, steps, replaces };
}

export const LIFECYCLE_JOURNEYS: Record<
  typeof LifecycleJourneyValue,
  JourneyConfig
> = {
  // New account, never paid. Goal: a plan.
  [LifecycleJourney.UNPAID_SIGNUP]: journey(
    LifecycleJourney.UNPAID_SIGNUP,
    [
      step(DAY, LifecycleTemplate.SIGNUP_FIRST),
      step(3 * DAY, LifecycleTemplate.SIGNUP_SECOND),
      step(10 * DAY, LifecycleTemplate.SIGNUP_LAST),
    ],
    [LifecycleJourney.FIRST_CHAT],
  ),
  // Free credits of the month used up. Goal: a plan.
  [LifecycleJourney.OUT_OF_CREDITS]: journey(LifecycleJourney.OUT_OF_CREDITS, [
    step(2, LifecycleTemplate.OUT_OF_CREDITS),
  ]),
  // Uses the free chat again and again, never paid. Goal: a plan.
  [LifecycleJourney.FREE_REGULAR]: journey(LifecycleJourney.FREE_REGULAR, [
    step(DAY, LifecycleTemplate.FREE_REGULAR, CONSENT),
  ]),
  // Chatted before, then quiet. Goal: the next chat.
  [LifecycleJourney.WHATS_NEW]: journey(LifecycleJourney.WHATS_NEW, [
    step(WHATS_NEW_AFTER_DAYS * DAY, LifecycleTemplate.WHATS_NEW, CONSENT),
  ]),
  [LifecycleJourney.WIN_BACK]: journey(LifecycleJourney.WIN_BACK, [
    step(WIN_BACK_AFTER_DAYS * DAY, LifecycleTemplate.WIN_BACK, CONSENT),
  ]),
  // Paying customer. Goal: an answer, before they think about leaving.
  [LifecycleJourney.CUSTOMER_CHECKIN]: journey(
    LifecycleJourney.CUSTOMER_CHECKIN,
    [
      step(7 * DAY, LifecycleTemplate.CUSTOMER_FIRST_WEEK),
      step(37 * DAY, LifecycleTemplate.CUSTOMER_BUILD_NEXT),
    ],
  ),
  // The plan runs but will end: cancelled, or paid once. Goal: they keep it.
  [LifecycleJourney.PLAN_ENDING]: journey(LifecycleJourney.PLAN_ENDING, [
    step(DAY, LifecycleTemplate.PLAN_CANCELLED),
    step(-3 * DAY, LifecycleTemplate.PLAN_ENDS_SOON, {
      ...CONSENT,
      from: "planEnd",
    }),
  ]),
  // The plan has ended, whether or not they still use the free chat. Goal: a
  // plan again. After the second mail we stay silent.
  [LifecycleJourney.PLAN_ENDED]: journey(
    LifecycleJourney.PLAN_ENDED,
    [
      step(14 * DAY, LifecycleTemplate.PLAN_ENDED_NEWS, CONSENT),
      step(45 * DAY, LifecycleTemplate.PLAN_ENDED_LAST, CONSENT),
    ],
    [LifecycleJourney.LAPSED_WINBACK],
  ),
  // Confirmed newsletter reader without an account. Goal: signup.
  [LifecycleJourney.NEWSLETTER_INVITE]: journey(
    LifecycleJourney.NEWSLETTER_INVITE,
    [
      step(2 * DAY, LifecycleTemplate.INVITE_SIGNUP, CONSENT),
      step(9 * DAY, LifecycleTemplate.INVITE_REMINDER, CONSENT),
    ],
  ),
  [LifecycleJourney.FIRST_CHAT]: journey(LifecycleJourney.FIRST_CHAT, []),
  [LifecycleJourney.LAPSED_WINBACK]: journey(
    LifecycleJourney.LAPSED_WINBACK,
    [],
  ),
};

const HOUR_MS = 3_600_000;

/** When the state began, and when the plan ends if there is one. */
export interface JourneyAnchors {
  start: Date | null;
  planEnd: Date | null;
}

/**
 * When step `index` is due, null when its anchor is missing. After a mail that
 * went out late the next one keeps its distance.
 */
export function stepDueAt(
  steps: readonly JourneyStep[],
  index: number,
  anchors: JourneyAnchors,
  lastSentAt: Date | null = null,
): Date | null {
  const current = steps[index];
  const anchor =
    current && (current.from === "planEnd" ? anchors.planEnd : anchors.start);
  if (!current || !anchor) {
    return null;
  }
  const due = anchor.getTime() + current.afterHours * HOUR_MS;
  const previous = steps[index - 1];
  const distance =
    lastSentAt && previous && previous.from === current.from
      ? lastSentAt.getTime() +
        (current.afterHours - previous.afterHours) * HOUR_MS
      : due;
  return new Date(Math.max(due, distance));
}

/**
 * The step that fits now, counted from step `from`: steps without an anchor
 * and steps whose successor is already due are passed over.
 */
export function currentStepIndex(
  steps: readonly JourneyStep[],
  from: number,
  anchors: JourneyAnchors,
  now: Date,
): number {
  let index = from;
  while (index < steps.length) {
    const nextDue = stepDueAt(steps, index + 1, anchors);
    if (
      stepDueAt(steps, index, anchors) !== null &&
      (nextDue === null || nextDue > now)
    ) {
      break;
    }
    index += 1;
  }
  return index;
}
