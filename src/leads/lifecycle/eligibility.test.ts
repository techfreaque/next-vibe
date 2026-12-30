/**
 * Lifecycle eligibility - pure rules (no DB).
 */

import { LeadStatus } from "next-vibe/identity/lead/enum";
import { describe, expect, it } from "vitest";

import { NewsletterSubscriptionStatus } from "@/newsletter/enum";

import type {
  Classification,
  ContactSnapshot,
  PlanFacts,
  RecentMail,
} from "./eligibility";
import {
  canSendBillingNotice,
  classifyContact,
  HeldReason,
  isGoalMet,
  isSuppressed,
  mayGetStep,
  mayOfferPlan,
  nextMailAllowedAt,
  PaymentSegment,
  paymentSegment,
  staggerDueAt,
} from "./eligibility";
import { LifecycleJourney } from "./enum";

const NOW = new Date("2027-11-07T12:00:00Z");
const DAY = 24 * 3_600_000;
const daysAgo = (d: number): Date => new Date(NOW.getTime() - d * DAY);
const strict = { requireUserMarketingConsent: true };
const relaxed = { requireUserMarketingConsent: false };

function snapshot(patch: Partial<ContactSnapshot>): ContactSnapshot {
  return {
    email: "a@example-test.invalid",
    userId: null,
    leadId: null,
    locale: null,
    user: null,
    name: null,
    hasChatted: false,
    lastChatAt: null,
    lastActivityAt: null,
    outOfCreditsAt: null,
    isPaid: false,
    segment: PaymentSegment.NEVER_PAID,
    activeSubSince: null,
    newsletter: null,
    leadStatus: null,
    paymentOverdue: false,
    planEnding: null,
    planEnded: null,
    chatDays: 0,
    recentMail: { counted: [], account: null },
    paymentReversed: false,
    ...patch,
  };
}

const goodUser: NonNullable<ContactSnapshot["user"]> = {
  emailVerified: true,
  isActive: true,
  isBanned: false,
  marketingConsent: true,
  createdAt: new Date("2027-11-01T00:00:00Z"),
};

const noConsent = { ...goodUser, marketingConsent: false };
/** Signup series long over. */
const oldUser = { ...goodUser, createdAt: daysAgo(90) };

const plan = (patch: Partial<PlanFacts> = {}): PlanFacts => ({
  subscriptionId: "s",
  startedAt: daysAgo(20),
  cancelledAt: daysAgo(2),
  endsAt: daysAgo(-10),
  canStay: true,
  ...patch,
});

/** Classify an account; the defaults are a user who agreed to marketing. */
function account(
  patch: Partial<ContactSnapshot>,
  settings = strict,
): Classification {
  return classifyContact(
    snapshot({ userId: "u", user: oldUser, ...patch }),
    settings,
    NOW,
  );
}

const customer = {
  isPaid: true,
  hasChatted: true,
  segment: PaymentSegment.ACTIVE_SUB,
  activeSubSince: daysAgo(20),
} as const;

const formerCustomer = {
  isPaid: true,
  hasChatted: true,
  segment: PaymentSegment.LAPSED,
  planEnded: plan({ endsAt: daysAgo(20) }),
} as const;

const confirmed = {
  status: NewsletterSubscriptionStatus.SUBSCRIBED,
  confirmedAt: new Date("2027-11-02T00:00:00Z"),
  marketingConsent: true,
};

describe("classifyContact: one state per person", () => {
  it("new account that never paid gets the signup series, with or without consent", () => {
    for (const user of [goodUser, noConsent]) {
      expect(account({ user })).toEqual({
        journey: LifecycleJourney.UNPAID_SIGNUP,
        triggerAt: goodUser.createdAt,
        held: null,
      });
    }
    // Microsoft mailboxes are no special case.
    expect(
      account({ user: goodUser, email: "someone@outlook.com" }).journey,
    ).toBe(LifecycleJourney.UNPAID_SIGNUP);
  });

  it("the signup series is over after two weeks, sent or not", () => {
    const at = (days: number): Classification =>
      account({ user: { ...goodUser, createdAt: daysAgo(days) } });
    expect(at(13.9).journey).toBe(LifecycleJourney.UNPAID_SIGNUP);
    expect(at(14)).toEqual({ journey: null, held: HeldReason.NOTHING_DUE });
  });

  it("active chatter with credits: nothing due", () => {
    expect(account({ hasChatted: true, lastActivityAt: daysAgo(1) })).toEqual({
      journey: null,
      held: HeldReason.NOTHING_DUE,
    });
  });

  it("used-up free credits win over every other free state and need no consent", () => {
    const drainedAt = daysAgo(16);
    for (const user of [oldUser, goodUser, noConsent]) {
      expect(
        account({
          user,
          hasChatted: true,
          chatDays: 5,
          lastActivityAt: drainedAt,
          outOfCreditsAt: drainedAt,
        }),
      ).toEqual({
        journey: LifecycleJourney.OUT_OF_CREDITS,
        triggerAt: drainedAt,
        held: null,
      });
    }
  });

  it("free users who come back on several days are asked, with consent only", () => {
    const regular = {
      hasChatted: true,
      chatDays: 3,
      lastActivityAt: daysAgo(1),
    };
    expect(account(regular)).toEqual({
      journey: LifecycleJourney.FREE_REGULAR,
      triggerAt: daysAgo(1),
      held: null,
    });
    expect(account({ ...regular, chatDays: 2 }).journey).toBeNull();
    // Without consent they stay in the signup series or hear nothing.
    expect(account({ ...regular, user: noConsent }).journey).toBe(
      LifecycleJourney.UNPAID_SIGNUP,
    );
    expect(
      account({ ...regular, user: { ...oldUser, marketingConsent: false } })
        .journey,
    ).toBeNull();
    // Testers and creators are never asked for money.
    expect(
      account({ ...regular, segment: PaymentSegment.GRANTED }).journey,
    ).toBeNull();
  });

  it("quiet for 14 days: what's new, for 30: win-back, both with consent only", () => {
    const quiet = (
      days: number,
      user = oldUser,
      settings = strict,
    ): Classification =>
      account({ user, hasChatted: true, lastActivityAt: daysAgo(days) }, settings);
    expect(quiet(13.9).journey).toBeNull();
    expect(quiet(14)).toEqual({
      journey: LifecycleJourney.WHATS_NEW,
      triggerAt: daysAgo(14),
      held: null,
    });
    expect(quiet(30).journey).toBe(LifecycleJourney.WIN_BACK);
    const silent = { ...oldUser, marketingConsent: false };
    for (const days of [15, 31]) {
      expect(quiet(days, silent)).toEqual({
        journey: null,
        held: HeldReason.NO_CONSENT,
      });
    }
    expect(quiet(15, silent, relaxed).journey).toBe(LifecycleJourney.WHATS_NEW);
    // A confirmed newsletter opt-in counts as consent.
    expect(
      account({
        user: silent,
        newsletter: confirmed,
        hasChatted: true,
        lastActivityAt: daysAgo(15),
      }).journey,
    ).toBe(LifecycleJourney.WHATS_NEW);
  });

  it("paying customers get check-ins only, however quiet or empty they are", () => {
    for (const days of [1, 20, 60]) {
      for (const outOfCreditsAt of [null, daysAgo(days)]) {
        expect(
          account({
            ...customer,
            user: noConsent,
            lastActivityAt: daysAgo(days),
            outOfCreditsAt,
          }),
        ).toEqual({
          journey: LifecycleJourney.CUSTOMER_CHECKIN,
          triggerAt: customer.activeSubSince,
          held: null,
        });
      }
    }
  });

  it("a plan set to end is its own state, counted from the cancellation", () => {
    const ending = plan();
    expect(
      account({ ...customer, user: noConsent, planEnding: ending }),
    ).toEqual({
      journey: LifecycleJourney.PLAN_ENDING,
      triggerAt: ending.cancelledAt,
      held: null,
    });
  });

  it("no mail about staying while there is no way to stay", () => {
    expect(
      account({ ...customer, planEnding: plan({ canStay: false }) }),
    ).toEqual({ journey: null, held: HeldReason.NOTHING_DUE });
  });

  it("an overdue payment belongs to the billing notice alone", () => {
    for (const planEnding of [null, plan()]) {
      expect(
        account({ ...customer, paymentOverdue: true, planEnding }),
      ).toEqual({ journey: null, held: HeldReason.NOTHING_DUE });
    }
  });

  it("an ended plan counts from its end, also for people who still chat or ran dry", () => {
    for (const patch of [
      { lastActivityAt: daysAgo(1), chatDays: 9 },
      { lastActivityAt: daysAgo(60) },
      { lastActivityAt: daysAgo(1), outOfCreditsAt: daysAgo(1) },
    ]) {
      expect(account({ ...formerCustomer, ...patch })).toEqual({
        journey: LifecycleJourney.PLAN_ENDED,
        triggerAt: daysAgo(20),
        held: null,
      });
    }
  });

  it("without consent nobody is asked to come back", () => {
    expect(
      account({
        ...formerCustomer,
        user: { ...oldUser, marketingConsent: false },
        lastActivityAt: daysAgo(20),
      }),
    ).toEqual({ journey: null, held: HeldReason.NO_CONSENT });
  });

  it("disputed or protectively refunded payments silence the account for good", () => {
    for (const settings of [strict, relaxed]) {
      for (const state of [customer, formerCustomer, {}]) {
        expect(
          account(
            { ...state, paymentReversed: true, outOfCreditsAt: daysAgo(1) },
            settings,
          ),
        ).toEqual({ journey: null, held: HeldReason.SUPPRESSED });
      }
    }
  });

  it("an opt-out or bounce holds in every state", () => {
    for (const leadStatus of [
      LeadStatus.UNSUBSCRIBED,
      LeadStatus.BOUNCED,
      LeadStatus.INVALID,
    ]) {
      for (const state of [
        customer,
        { ...customer, planEnding: plan() },
        formerCustomer,
        { outOfCreditsAt: daysAgo(1) },
        { user: goodUser },
      ]) {
        expect(account({ ...state, leadStatus }, relaxed)).toEqual({
          journey: null,
          held: HeldReason.SUPPRESSED,
        });
      }
    }
  });

  it("offers go only to consenting users without a plan, never to granted accounts", () => {
    const agreed = snapshot({ userId: "u", user: goodUser });
    expect(mayOfferPlan(agreed)).toBe(true);
    expect(mayOfferPlan({ ...agreed, segment: PaymentSegment.LAPSED })).toBe(
      true,
    );
    for (const segment of [PaymentSegment.GRANTED, PaymentSegment.ACTIVE_SUB]) {
      expect(mayOfferPlan({ ...agreed, segment })).toBe(false);
    }
    expect(mayOfferPlan({ ...agreed, user: noConsent })).toBe(false);
  });

  it("a step that needs consent is lawful only with it", () => {
    const silent = snapshot({ userId: "u", user: noConsent });
    expect(mayGetStep({ needsConsent: false }, silent, strict)).toBe(true);
    expect(mayGetStep({ needsConsent: true }, silent, strict)).toBe(false);
    expect(
      mayGetStep(
        { needsConsent: true },
        { ...silent, newsletter: confirmed },
        strict,
      ),
    ).toBe(true);
  });

  it("paymentSegment: live plan wins, real money beats grants", () => {
    expect(paymentSegment({ paid: true, activeSub: true, granted: true })).toBe(
      PaymentSegment.ACTIVE_SUB,
    );
    expect(
      paymentSegment({ paid: true, activeSub: false, granted: true }),
    ).toBe(PaymentSegment.LAPSED);
    expect(
      paymentSegment({ paid: false, activeSub: false, granted: true }),
    ).toBe(PaymentSegment.GRANTED);
    expect(
      paymentSegment({ paid: false, activeSub: false, granted: false }),
    ).toBe(PaymentSegment.NEVER_PAID);
  });

  it("billing notices: verified, active, not bounced; marketing opt-out does not matter", () => {
    const base = snapshot({ userId: "u", user: goodUser });
    expect(canSendBillingNotice(base)).toBe(true);
    expect(
      canSendBillingNotice({ ...base, leadStatus: LeadStatus.UNSUBSCRIBED }),
    ).toBe(true);
    expect(
      canSendBillingNotice({ ...base, leadStatus: LeadStatus.BOUNCED }),
    ).toBe(false);
    expect(
      canSendBillingNotice({
        ...base,
        user: { ...goodUser, emailVerified: false },
      }),
    ).toBe(false);
  });

  it("confirmed newsletter subscriber without account -> NEWSLETTER_INVITE", () => {
    const c = classifyContact(snapshot({ newsletter: confirmed }), strict, NOW);
    expect(c.journey).toBe(LifecycleJourney.NEWSLETTER_INVITE);
  });

  it("PENDING (unconfirmed) newsletter address is never mailed", () => {
    const pending = {
      status: NewsletterSubscriptionStatus.PENDING,
      confirmedAt: null,
      marketingConsent: true,
    };
    expect(
      classifyContact(snapshot({ newsletter: pending }), strict, NOW),
    ).toEqual({
      journey: null,
      held: HeldReason.PENDING_NEWSLETTER,
    });
    // SUBSCRIBED without confirmation is not enough either
    const unconfirmed = { ...confirmed, confirmedAt: null };
    expect(
      classifyContact(snapshot({ newsletter: unconfirmed }), strict, NOW)
        .journey,
    ).toBeNull();
  });

  it("newsletter row without marketing consent is never mailed", () => {
    const c = classifyContact(
      snapshot({ newsletter: { ...confirmed, marketingConsent: false } }),
      strict,
      NOW,
    );
    expect(c.journey).toBeNull();
  });

  it("unsubscribed / bounced / complained newsletter rows are suppressed", () => {
    for (const status of [
      NewsletterSubscriptionStatus.UNSUBSCRIBED,
      NewsletterSubscriptionStatus.BOUNCED,
      NewsletterSubscriptionStatus.COMPLAINED,
    ]) {
      const c = classifyContact(
        snapshot({
          userId: "u",
          user: goodUser,
          newsletter: { ...confirmed, status },
        }),
        relaxed,
        NOW,
      );
      expect(c).toEqual({ journey: null, held: HeldReason.SUPPRESSED });
    }
  });

  it("unsubscribed / bounced / invalid leads are suppressed", () => {
    for (const leadStatus of [
      LeadStatus.UNSUBSCRIBED,
      LeadStatus.BOUNCED,
      LeadStatus.INVALID,
    ]) {
      expect(
        isSuppressed(snapshot({ userId: "u", user: goodUser, leadStatus })),
      ).toBe(true);
    }
  });

  it("unverified, banned and inactive users are held", () => {
    expect(
      classifyContact(
        snapshot({ userId: "u", user: { ...goodUser, emailVerified: false } }),
        strict,
        NOW,
      ),
    ).toEqual({ journey: null, held: HeldReason.UNVERIFIED });
    expect(
      classifyContact(
        snapshot({ userId: "u", user: { ...goodUser, isBanned: true } }),
        strict,
        NOW,
      ).held,
    ).toBe(HeldReason.INACTIVE_ACCOUNT);
    expect(
      classifyContact(
        snapshot({ userId: "u", user: { ...goodUser, isActive: false } }),
        strict,
        NOW,
      ).held,
    ).toBe(HeldReason.INACTIVE_ACCOUNT);
  });
});

describe("isGoalMet", () => {
  const enrolledAt = daysAgo(1);
  const base = snapshot({ userId: "u", user: goodUser, hasChatted: true });
  const met = (
    journey: Parameters<typeof isGoalMet>[0],
    patch: Partial<ContactSnapshot> = {},
  ): boolean => isGoalMet(journey, { ...base, ...patch }, enrolledAt);

  it("mails that ask for a plan stop once there is one", () => {
    for (const journey of [
      LifecycleJourney.UNPAID_SIGNUP,
      LifecycleJourney.OUT_OF_CREDITS,
      LifecycleJourney.FREE_REGULAR,
      LifecycleJourney.PLAN_ENDED,
    ]) {
      expect(met(journey)).toBe(false);
      expect(met(journey, customer)).toBe(true);
    }
  });

  it("a cancelled plan is saved when it renews again", () => {
    const { PLAN_ENDING } = LifecycleJourney;
    expect(met(PLAN_ENDING, { ...customer, planEnding: plan() })).toBe(false);
    expect(met(PLAN_ENDING, customer)).toBe(true);
    expect(met(PLAN_ENDING, formerCustomer)).toBe(false);
  });

  it("quiet users are back when they chat after enrolling", () => {
    for (const journey of [
      LifecycleJourney.WHATS_NEW,
      LifecycleJourney.WIN_BACK,
    ]) {
      expect(met(journey, { lastActivityAt: daysAgo(10) })).toBe(false);
      expect(met(journey, { lastActivityAt: daysAgo(0.1) })).toBe(true);
    }
  });

  it("the newsletter invite ends on signup", () => {
    const { NEWSLETTER_INVITE } = LifecycleJourney;
    expect(met(NEWSLETTER_INVITE, { user: null })).toBe(false);
    expect(met(NEWSLETTER_INVITE)).toBe(true);
  });
});

describe("nextMailAllowedAt: one limit for everything we send", () => {
  const free = (recent: Partial<RecentMail>): number | null => {
    const at = nextMailAllowedAt({ counted: [], account: null, ...recent }, 48);
    return at && (at.getTime() - NOW.getTime()) / DAY;
  };

  it("nothing sent: right away", () => {
    expect(free({})).toBeNull();
  });

  it("two days after a journey mail or newsletter", () => {
    expect(free({ counted: [daysAgo(0)] })).toBe(2);
  });

  it("at most two in seven days, whatever their order", () => {
    expect(free({ counted: [daysAgo(6), daysAgo(3)] })).toBe(1);
    expect(free({ counted: [daysAgo(3), daysAgo(5)] })).toBe(2);
    expect(free({ counted: [daysAgo(6), daysAgo(4), daysAgo(3)] })).toBe(3);
  });

  it("one quiet day after an account mail", () => {
    expect(free({ account: daysAgo(0) })).toBe(1);
    expect(free({ account: daysAgo(0), counted: [daysAgo(0)] })).toBe(2);
  });
});

describe("staggerDueAt", () => {
  it("spreads evenly across the window and never beyond it", () => {
    const total = 10;
    const dues = Array.from({ length: total }, (_, i) =>
      staggerDueAt(i, total, NOW, 72).getTime(),
    );
    expect(dues[0]).toBe(NOW.getTime());
    expect(Math.max(...dues)).toBeLessThan(NOW.getTime() + 72 * 3_600_000);
    expect(dues).toEqual(dues.toSorted((a, b) => a - b));
    expect(new Set(dues).size).toBe(total);
  });

  it("single contact starts immediately", () => {
    expect(staggerDueAt(0, 1, NOW, 72)).toEqual(NOW);
  });
});
