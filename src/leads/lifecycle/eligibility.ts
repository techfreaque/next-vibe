/**
 * Lifecycle eligibility - pure functions, no DB, no IO.
 *
 * Consent model (hard rules):
 *  - Registered users: verified address, active, not banned. Steps that help
 *    with an account or a running plan need nothing more. Steps marked
 *    `needsConsent` also need marketing consent or a confirmed newsletter opt-in
 *    unless the admin explicitly relaxes `requireUserMarketingConsent`.
 *  - Newsletter-only contacts: ONLY status SUBSCRIBED + confirmedAt set + marketing consent.
 *    Pending, unsubscribed, bounced and complained addresses are never mailed.
 *  - Any unsubscribe / bounce / complaint / invalid marker anywhere suppresses the contact.
 *  - A disputed payment, an issuer-alert refund or a refund that protects a card
 *    holder suppresses the account: that is no customer who left.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { LeadStatus } from "next-vibe/identity/lead/enum";

import { NewsletterSubscriptionStatus } from "@/newsletter/enum";

import type { LifecycleJourneyValue } from "./enum";
import { LifecycleJourney } from "./enum";
import {
  ACCOUNT_MAIL_QUIET_HOURS,
  LIFECYCLE_JOURNEYS,
  MAX_MAILS_PER_WEEK,
  REGULAR_CHAT_DAYS,
  REWRITE_START,
  SIGNUP_SERIES_DAYS,
  WHATS_NEW_AFTER_DAYS,
  WIN_BACK_AFTER_DAYS,
} from "./journeys";

/** The live plan that will not renew, or the last plan once none is live. */
export interface PlanFacts {
  subscriptionId: string;
  startedAt: Date;
  /** Null for a plan paid once: nobody cancelled it. */
  cancelledAt: Date | null;
  endsAt: Date;
  /** There is a place to stay: pay again, or take the cancellation back. */
  canStay: boolean;
}

/** What we sent this contact in the last seven days. */
export interface RecentMail {
  /** Journey mails and newsletters, newest first. */
  counted: readonly Date[];
  /** Latest receipt, sign-in code or support answer. */
  account: Date | null;
}

export interface ContactSnapshot {
  /** Lower-cased email. */
  email: string;
  userId: string | null;
  leadId: string | null;
  locale: CountryLanguage | null;
  signupLocale?: CountryLanguage | null;
  /** Account first name for the greeting (privateName), null for newsletter-only. */
  name: string | null;
  user: {
    emailVerified: boolean;
    isActive: boolean;
    isBanned: boolean;
    marketingConsent: boolean;
    createdAt: Date;
  } | null;
  hasChatted: boolean;
  lastChatAt: Date | null;
  /** Latest chat activity: newest thread or credit usage, whichever is later. */
  lastActivityAt: Date | null;
  /**
   * Set when the account's pool (paid balance + this month's free credits) is
   * below OUT_OF_CREDITS_THRESHOLD: time of the usage that drained it.
   */
  outOfCreditsAt: Date | null;
  /** Real money ever (payment, subscription, first paid). Admin grants don't count. */
  isPaid: boolean;
  segment: PaymentSegmentValue;
  /** Start of the live subscription (ACTIVE / TRIALING / PAST_DUE), else null. */
  activeSubSince: Date | null;
  /** A live plan waits for a payment: the billing notice owns this person. */
  paymentOverdue: boolean;
  /** Set when every live plan will end. */
  planEnding: PlanFacts | null;
  /** Set when there was a plan and none is live. */
  planEnded: PlanFacts | null;
  /** Different days with a new chat in the last 30 days. */
  chatDays: number;
  newsletter: {
    status: string;
    confirmedAt: Date | null;
    marketingConsent: boolean;
  } | null;
  leadStatus: string | null;
  recentMail: RecentMail;
  /** A payment was disputed, or refunded to protect a card holder. */
  paymentReversed: boolean;
}

/**
 * Who the user is to us right now. Decides which journeys they can get:
 *  - neverPaid: activation and value; asked for a plan only with consent.
 *  - activeSub: paying customer; feedback check-ins, or asked to stay.
 *  - lapsed: paid before (subscription ended, or packs only), no live plan.
 *  - granted: credits only from admin grants (testers, creators); no sales.
 */
export const PaymentSegment = {
  NEVER_PAID: "neverPaid",
  ACTIVE_SUB: "activeSub",
  LAPSED: "lapsed",
  GRANTED: "granted",
} as const;
export type PaymentSegmentValue =
  (typeof PaymentSegment)[keyof typeof PaymentSegment];

export function paymentSegment(flags: {
  paid: boolean;
  activeSub: boolean;
  granted: boolean;
}): PaymentSegmentValue {
  if (flags.activeSub) {
    return PaymentSegment.ACTIVE_SUB;
  }
  if (flags.paid) {
    return PaymentSegment.LAPSED;
  }
  return flags.granted ? PaymentSegment.GRANTED : PaymentSegment.NEVER_PAID;
}

/** Agreed to get news and offers from us. */
export function hasMarketingConsent(snapshot: ContactSnapshot): boolean {
  return (
    hasConfirmedNewsletterOptIn(snapshot) ||
    snapshot.user?.marketingConsent === true
  );
}

/** May a service mail ask this user to buy a plan? */
export function mayOfferPlan(snapshot: ContactSnapshot): boolean {
  return (
    hasMarketingConsent(snapshot) &&
    (snapshot.segment === PaymentSegment.NEVER_PAID ||
      snapshot.segment === PaymentSegment.LAPSED)
  );
}

export interface EligibilitySettings {
  requireUserMarketingConsent: boolean;
}

export const HeldReason = {
  SUPPRESSED: "suppressed",
  NO_CONSENT: "noConsent",
  UNVERIFIED: "unverified",
  PENDING_NEWSLETTER: "pendingNewsletter",
  INACTIVE_ACCOUNT: "inactiveAccount",
  /** Lawful to mail, but nothing is due: active, has credits, or never chatted while paid. */
  NOTHING_DUE: "nothingDue",
} as const;

export type HeldReasonValue = (typeof HeldReason)[keyof typeof HeldReason];

export type Classification =
  | {
      journey: typeof LifecycleJourneyValue;
      /** Timestamp the journey is anchored on (signup / last chat / confirmation). */
      triggerAt: Date;
      held: null;
    }
  | { journey: null; held: HeldReasonValue };

/** True when an unsubscribe, bounce, complaint, invalid marker or reversed payment exists. */
export function isSuppressed(snapshot: ContactSnapshot): boolean {
  if (snapshot.paymentReversed) {
    return true;
  }
  const newsletterBlocked =
    snapshot.newsletter !== null &&
    (snapshot.newsletter.status === NewsletterSubscriptionStatus.UNSUBSCRIBED ||
      snapshot.newsletter.status === NewsletterSubscriptionStatus.BOUNCED ||
      snapshot.newsletter.status === NewsletterSubscriptionStatus.COMPLAINED);
  const leadBlocked =
    snapshot.leadStatus === LeadStatus.UNSUBSCRIBED ||
    snapshot.leadStatus === LeadStatus.BOUNCED ||
    snapshot.leadStatus === LeadStatus.INVALID;
  return newsletterBlocked || leadBlocked;
}

/**
 * Transactional billing notices (payment failed) ignore marketing opt-outs but
 * never go to an unverified, inactive, banned, bounced or complaining address.
 */
export function canSendBillingNotice(snapshot: ContactSnapshot): boolean {
  if (!snapshot.user) {
    return false;
  }
  const { emailVerified, isActive, isBanned } = snapshot.user;
  const hardBlocked =
    snapshot.leadStatus === LeadStatus.BOUNCED ||
    snapshot.leadStatus === LeadStatus.INVALID ||
    snapshot.newsletter?.status === NewsletterSubscriptionStatus.BOUNCED ||
    snapshot.newsletter?.status === NewsletterSubscriptionStatus.COMPLAINED;
  return emailVerified && isActive && !isBanned && !hardBlocked;
}

/** Explicit opt-out (vs. a bounce) - drives the exit reason. */
export function hasUnsubscribed(snapshot: ContactSnapshot): boolean {
  return (
    snapshot.newsletter?.status === NewsletterSubscriptionStatus.UNSUBSCRIBED ||
    snapshot.leadStatus === LeadStatus.UNSUBSCRIBED
  );
}

export function hasConfirmedNewsletterOptIn(
  snapshot: ContactSnapshot,
): snapshot is ContactSnapshot & {
  newsletter: { status: string; confirmedAt: Date; marketingConsent: boolean };
} {
  return (
    snapshot.newsletter !== null &&
    snapshot.newsletter.status === NewsletterSubscriptionStatus.SUBSCRIBED &&
    snapshot.newsletter.confirmedAt !== null &&
    snapshot.newsletter.marketingConsent
  );
}

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

function journey(
  key: typeof LifecycleJourneyValue,
  triggerAt: Date,
): Classification {
  return { journey: key, triggerAt, held: null };
}

const NOTHING_DUE: Classification = {
  journey: null,
  held: HeldReason.NOTHING_DUE,
};

/** Which journey a lawful, verified account is due for. */
function classifyAccount(
  snapshot: ContactSnapshot,
  user: NonNullable<ContactSnapshot["user"]>,
  consent: boolean,
  now: Date,
): Classification {
  if (snapshot.segment === PaymentSegment.ACTIVE_SUB) {
    if (snapshot.paymentOverdue) {
      return NOTHING_DUE;
    }
    const ending = snapshot.planEnding;
    // Every mail of that journey says how to stay. Nobody enters it while
    // that would lead nowhere; the mails after the end still come.
    if (ending && !ending.canStay) {
      return NOTHING_DUE;
    }
    return ending
      ? journey(
          LifecycleJourney.PLAN_ENDING,
          ending.cancelledAt ?? ending.startedAt,
        )
      : journey(
          LifecycleJourney.CUSTOMER_CHECKIN,
          snapshot.activeSubSince ?? user.createdAt,
        );
  }
  // Counts from the end of the plan, also for people who still chat for free.
  if (snapshot.planEnded && consent) {
    return journey(LifecycleJourney.PLAN_ENDED, snapshot.planEnded.endsAt);
  }
  const lastActive =
    snapshot.lastActivityAt ?? snapshot.lastChatAt ?? user.createdAt;
  const quietMs = now.getTime() - lastActive.getTime();
  const rewriteRuns = now >= REWRITE_START;
  const inSignupSeries =
    !snapshot.isPaid &&
    user.emailVerified &&
    now.getTime() - user.createdAt.getTime() < SIGNUP_SERIES_DAYS * DAY_MS;
  // Drained: stays here until the monthly refill, so nobody hears about
  // models they cannot use.
  if (snapshot.outOfCreditsAt && (rewriteRuns || !inSignupSeries)) {
    return journey(LifecycleJourney.OUT_OF_CREDITS, snapshot.outOfCreditsAt);
  }
  if (
    rewriteRuns &&
    snapshot.segment === PaymentSegment.NEVER_PAID &&
    snapshot.chatDays >= REGULAR_CHAT_DAYS &&
    quietMs < WHATS_NEW_AFTER_DAYS * DAY_MS &&
    consent
  ) {
    return journey(LifecycleJourney.FREE_REGULAR, lastActive);
  }
  if (inSignupSeries) {
    return journey(LifecycleJourney.UNPAID_SIGNUP, user.createdAt);
  }
  if (!snapshot.hasChatted) {
    return NOTHING_DUE;
  }
  if (quietMs >= WIN_BACK_AFTER_DAYS * DAY_MS) {
    return journey(LifecycleJourney.WIN_BACK, lastActive);
  }
  if (quietMs >= WHATS_NEW_AFTER_DAYS * DAY_MS) {
    return journey(LifecycleJourney.WHATS_NEW, lastActive);
  }
  return NOTHING_DUE;
}

/**
 * Decide which journey (if any) a contact belongs to right now, or why they are
 * held back. States are mutually exclusive, checked in this order:
 *   no account + confirmed newsletter    -> NEWSLETTER_INVITE
 *   live plan, payment overdue           -> nothing (billing notice)
 *   live plan that will end              -> PLAN_ENDING (nothing if it cannot be kept)
 *   live plan                            -> CUSTOMER_CHECKIN
 *   plan ended (with consent)            -> PLAN_ENDED
 *   credits used up                      -> OUT_OF_CREDITS (until the refill)
 *   chats on several days (with consent) -> FREE_REGULAR
 *   new account                          -> UNPAID_SIGNUP
 *   chatted before, quiet                -> WHATS_NEW, later WIN_BACK
 * `triggerAt` is when the state began; the steps count from it.
 */
export function classifyContact(
  snapshot: ContactSnapshot,
  settings: EligibilitySettings,
  now: Date,
): Classification {
  if (isSuppressed(snapshot)) {
    return { journey: null, held: HeldReason.SUPPRESSED };
  }

  if (snapshot.user) {
    if (!snapshot.user.isActive || snapshot.user.isBanned) {
      return { journey: null, held: HeldReason.INACTIVE_ACCOUNT };
    }
    if (
      !snapshot.user.emailVerified &&
      !hasConfirmedNewsletterOptIn(snapshot)
    ) {
      return { journey: null, held: HeldReason.UNVERIFIED };
    }
    const consent = mayGetStep({ needsConsent: true }, snapshot, settings);
    const due = classifyAccount(snapshot, snapshot.user, consent, now);
    return due.journey !== null &&
      !consent &&
      LIFECYCLE_JOURNEYS[due.journey].steps.every((step) => step.needsConsent)
      ? { journey: null, held: HeldReason.NO_CONSENT }
      : due;
  }

  if (hasConfirmedNewsletterOptIn(snapshot)) {
    return journey(
      LifecycleJourney.NEWSLETTER_INVITE,
      snapshot.newsletter.confirmedAt,
    );
  }
  return { journey: null, held: HeldReason.PENDING_NEWSLETTER };
}

/** Is this step lawful for the contact? */
export function mayGetStep(
  step: { needsConsent: boolean },
  snapshot: ContactSnapshot,
  settings: EligibilitySettings,
): boolean {
  return (
    !step.needsConsent ||
    !settings.requireUserMarketingConsent ||
    hasMarketingConsent(snapshot)
  );
}

/** Has the journey goal been reached? (exit quietly) */
export function isGoalMet(
  key: typeof LifecycleJourneyValue,
  snapshot: ContactSnapshot,
  enrolledAt: Date,
): boolean {
  const cameBack =
    snapshot.lastActivityAt !== null &&
    snapshot.lastActivityAt.getTime() > enrolledAt.getTime();
  const hasPlan = snapshot.segment === PaymentSegment.ACTIVE_SUB;
  const goalByJourney: Record<typeof LifecycleJourneyValue, boolean> = {
    [LifecycleJourney.UNPAID_SIGNUP]: snapshot.isPaid,
    [LifecycleJourney.OUT_OF_CREDITS]: hasPlan,
    [LifecycleJourney.FREE_REGULAR]: hasPlan,
    [LifecycleJourney.WHATS_NEW]: cameBack,
    [LifecycleJourney.WIN_BACK]: cameBack,
    // Runs its course while they pay.
    [LifecycleJourney.CUSTOMER_CHECKIN]: false,
    [LifecycleJourney.PLAN_ENDING]: hasPlan && snapshot.planEnding === null,
    [LifecycleJourney.PLAN_ENDED]: hasPlan,
    [LifecycleJourney.NEWSLETTER_INVITE]: snapshot.user !== null,
    [LifecycleJourney.FIRST_CHAT]: false,
    [LifecycleJourney.LAPSED_WINBACK]: false,
  };
  return goalByJourney[key];
}

/**
 * The one limit on how often we write: earliest moment the next journey mail
 * may go out. Keeps the minimum distance to the last journey mail or
 * newsletter, at most MAX_MAILS_PER_WEEK of them in seven days, and one quiet
 * day after an account mail. Null: right away.
 */
export function nextMailAllowedAt(
  recentMail: RecentMail,
  minHoursBetweenEmails: number,
): Date | null {
  const counted = recentMail.counted.toSorted(
    (a, b) => b.getTime() - a.getTime(),
  );
  const latest = counted[0];
  const oldestInQuota = counted[MAX_MAILS_PER_WEEK - 1];
  const bounds = [
    latest && latest.getTime() + minHoursBetweenEmails * HOUR_MS,
    oldestInQuota && oldestInQuota.getTime() + 7 * DAY_MS,
    recentMail.account &&
      recentMail.account.getTime() + ACCOUNT_MAIL_QUIET_HOURS * HOUR_MS,
  ].filter((bound) => typeof bound === "number");
  return bounds.length ? new Date(Math.max(...bounds)) : null;
}

/**
 * Backfill send window: spread `total` contacts evenly over `spreadHours`
 * starting at `start`. Position `index` (0-based).
 */
export function staggerDueAt(
  index: number,
  total: number,
  start: Date,
  spreadHours: number,
): Date {
  if (total <= 1 || spreadHours <= 0) {
    return start;
  }
  const offset = Math.floor((index / total) * spreadHours * HOUR_MS);
  return new Date(start.getTime() + offset);
}
