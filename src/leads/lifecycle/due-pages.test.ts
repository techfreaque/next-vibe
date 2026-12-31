/**
 * A run keeps reading due rows past the first page when the head of the
 * queue only gets deferred by the frequency cap (prod 2026-12-19: runs with
 * 99-100 deferred and 0-3 sent while 1,247 signup steps were overdue).
 * Requires the dev DB; the transport records, nothing is mailed.
 */
import { inArray } from "drizzle-orm";
import { chatThreads } from "next-vibe/agent/chat/db";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, describe, expect, it, vi } from "vitest";

import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";

import { lifecycleEnrollments, lifecycleSends } from "./db";
import { advanceDue, type SettingsValues } from "./engine";
import { scopedTranslation } from "./i18n";
import { LifecycleEnrollmentStatus, LifecycleJourney } from "./enum";
import { REWRITE_START } from "./journeys";
import type { LifecycleMail } from "./transport";

const logger = createEndpointLogger(false, defaultLocale);
const RUN = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const HOUR = 3_600_000;
/** Never before the rewritten journeys start. */
const NOW = new Date(Math.max(Date.now(), REWRITE_START.getTime() + 24 * 3_600_000));
const capped = Array.from(
  { length: 6 },
  (_, i) => `lc-pages-${RUN}-capped-${i}@example-test.invalid`,
);
const free = `lc-pages-${RUN}-free@example-test.invalid`;
const late = [0, 1].map((i) => `lc-pages-${RUN}-late-${i}@example-test.invalid`);
const held = `lc-pages-${RUN}-held@example-test.invalid`;
const signup = `lc-pages-${RUN}-signup@example-test.invalid`;
const pacedSignup = `lc-pages-${RUN}-paced@example-test.invalid`;
const hotmail = Array.from(
  { length: 7 },
  (_, i) => `lc-pages-${RUN}-${i}@hotmail.com`,
);
const everyone = [
  ...capped,
  free,
  ...late,
  held,
  signup,
  pacedSignup,
  ...hotmail,
];
const userIds: string[] = [];
/** Day 1 of the signup series is due, day 3 is not. */
const DAY_ONE = new Date(NOW.getTime() - 30 * HOUR);
const leadIds: string[] = [];

const settings: SettingsValues = {
  paused: false,
  minHoursBetweenEmails: 48,
  // One send per run: a page is 4 rows, the 6 capped rows fill page one.
  maxSendsPerRun: 1,
  requireUserMarketingConsent: true,
  autoEnrollWindowDays: 14,
};

afterAll(async () => {
  await db
    .delete(lifecycleSends)
    .where(inArray(lifecycleSends.email, everyone));
  await db
    .delete(lifecycleEnrollments)
    .where(inArray(lifecycleEnrollments.email, everyone));
  await db
    .delete(newsletterSubscriptions)
    .where(inArray(newsletterSubscriptions.email, [held]));
  if (leadIds.length) {
    await db.delete(leads).where(inArray(leads.id, leadIds));
  }
  if (userIds.length) {
    await db.delete(chatThreads).where(inArray(chatThreads.userId, userIds));
    await db.delete(users).where(inArray(users.id, userIds));
  }
});

describe("lifecycle due pages", () => {
  it("sends the first sendable step behind a page of capped ones", async () => {
    const queued = [...capped, free];
    for (const [index, email] of queued.entries()) {
      const [user] = await db
        .insert(users)
        .values({
          email,
          password: "x",
          privateName: "Test",
          publicName: "Test",
          locale: defaultLocale,
          emailVerified: true,
          marketingConsent: true,
          createdAt: DAY_ONE,
        })
        .returning({ id: users.id });
      userIds.push(user.id);
      if (email !== free) {
        const [lead] = await db
          .insert(leads)
          .values({
            email,
            businessName: "",
            status: LeadStatus.WEBSITE_USER,
            source: LeadSource.WEBSITE,
            country: "DE",
            language: "de",
            convertedUserId: user.id,
            lastEmailSentAt: new Date(NOW.getTime() - HOUR),
          })
          .returning({ id: leads.id });
        leadIds.push(lead.id);
      }
      await db.insert(lifecycleEnrollments).values({
        email,
        journey: LifecycleJourney.UNPAID_SIGNUP,
        userId: user.id,
        locale: defaultLocale,
        // Capped rows are the oldest due; the free one is due last.
        nextDueAt: new Date(NOW.getTime() - (queued.length - index) * HOUR),
      });
    }

    // The mail logins take nothing now: every step stays due.
    const refused = vi.fn();
    expect(
      await advanceDue({
        now: NOW,
        settings,
        transport: { room: () => Promise.resolve(0), send: refused },
        logger,
        onlyEmails: queued,
      }),
    ).toEqual({ sent: 0, exited: 0, deferred: 0, failed: 0 });
    expect(refused).not.toHaveBeenCalled();

    const sent: LifecycleMail[] = [];
    const result = await advanceDue({
      now: NOW,
      settings,
      logger,
      onlyEmails: everyone,
      checkDomain: async () => "reachable",
      transport: {
        send: async (mail) => {
          sent.push(mail);
          return success({ messageId: mail.messageId ?? "mock" });
        },
      },
    });

    expect(result.deferred).toBe(capped.length);
    expect(result.sent).toBe(1);
    expect(sent.map((mail) => mail.to)).toEqual([free]);
  }, 60_000);

  it("reports steps still waiting past the alert window after the budget is used", async () => {
    for (const email of late) {
      const [user] = await db
        .insert(users)
        .values({
          email,
          password: "x",
          privateName: "Test",
          publicName: "Test",
          locale: defaultLocale,
          emailVerified: true,
          marketingConsent: true,
          createdAt: DAY_ONE,
        })
        .returning({ id: users.id });
      userIds.push(user.id);
      await db.insert(lifecycleEnrollments).values({
        email,
        journey: LifecycleJourney.UNPAID_SIGNUP,
        userId: user.id,
        locale: defaultLocale,
        nextDueAt: new Date(NOW.getTime() - 3 * HOUR),
      });
    }
    const error = vi.spyOn(logger, "error");
    try {
      const result = await advanceDue({
        now: NOW,
        settings,
        logger,
        onlyEmails: late,
        checkDomain: async () => "reachable",
        transport: {
          send: async (mail) => success({ messageId: mail.messageId ?? "m" }),
        },
      });
      expect(result.sent).toBe(1);
      expect(error).toHaveBeenCalledWith(
        "[Lifecycle] Due steps are waiting past the alert window",
        expect.objectContaining({
          signupOnly: true,
          refusalDetail: expect.objectContaining({
            maxSendsPerRun: 1,
            waiting: 1,
            oldestWaitMinutes: 180,
          }),
        }),
      );
      // The cap changes while a backlog drains; at the top level it split
      // one backlog into two groups (prod kqLzuZ3_DTVVbaBG / tBayO).
      expect(error.mock.calls[0]?.[1]).not.toHaveProperty("maxSendsPerRun");
    } finally {
      error.mockRestore();
    }
  }, 60_000);

  it("sends nothing and reports no backlog with a limit of 0", async () => {
    const error = vi.spyOn(logger, "error");
    try {
      const result = await advanceDue({
        now: NOW,
        settings: { ...settings, maxSendsPerRun: 0 },
        logger,
        onlyEmails: everyone,
        checkDomain: async () => "reachable",
        transport: {
          send: async (mail) => success({ messageId: mail.messageId ?? "m" }),
        },
      });
      expect(result).toEqual({ sent: 0, exited: 0, deferred: 0, failed: 0 });
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  }, 60_000);

  it("still counts a step held by an unreachable domain as overdue", async () => {
    const [user] = await db
      .insert(users)
      .values({
        email: held,
        password: "x",
        privateName: "Test",
        publicName: "Test",
        locale: defaultLocale,
        emailVerified: false,
        marketingConsent: true,
        createdAt: DAY_ONE,
      })
      .returning({ id: users.id });
    userIds.push(user.id);
    const lastChat = new Date(NOW.getTime() - 15 * 24 * HOUR);
    await db.insert(chatThreads).values({
      userId: user.id,
      title: "t",
      rootFolderId: DefaultFolderId.PRIVATE,
      createdAt: lastChat,
      updatedAt: lastChat,
    });
    // The newsletter opt-in makes the contact eligible while the unverified
    // account still uses the domain reachability check.
    await db.insert(newsletterSubscriptions).values({
      email: held,
      status: NewsletterSubscriptionStatus.SUBSCRIBED,
      confirmedAt: NOW,
      marketingConsent: true,
    });
    const scheduled = new Date(NOW.getTime() - 3 * HOUR);
    // Held once already: the earlier hold moved next_due_at, not first_due_at.
    await db.insert(lifecycleEnrollments).values({
      email: held,
      journey: LifecycleJourney.WHATS_NEW,
      userId: user.id,
      locale: defaultLocale,
      nextDueAt: new Date(NOW.getTime() - 10 * 60_000),
      firstDueAt: scheduled,
    });
    const error = vi.spyOn(logger, "error");
    try {
      const result = await advanceDue({
        now: NOW,
        settings,
        logger,
        onlyEmails: [held],
        checkDomain: async () => "unreachable",
        transport: {
          send: async (mail) => success({ messageId: mail.messageId ?? "m" }),
        },
      });
      expect(result.deferred).toBe(1);
      const [row] = await db
        .select({
          nextDueAt: lifecycleEnrollments.nextDueAt,
          firstDueAt: lifecycleEnrollments.firstDueAt,
        })
        .from(lifecycleEnrollments)
        .where(inArray(lifecycleEnrollments.email, [held]));
      expect(row.nextDueAt.getTime()).toBeGreaterThan(NOW.getTime());
      expect(row.firstDueAt?.getTime()).toBe(scheduled.getTime());
      expect(error).toHaveBeenCalledWith(
        "[Lifecycle] Due steps are waiting past the alert window",
        expect.objectContaining({
          refusalDetail: expect.objectContaining({
            waiting: 1,
            oldestWaitMinutes: 180,
          }),
        }),
      );
    } finally {
      error.mockRestore();
    }
  }, 60_000);

  it("sends day 3, not day 1, to an account whose day 1 waited until day 3 was due", async () => {
    const createdAt = new Date(NOW.getTime() - 73 * HOUR);
    const [user] = await db
      .insert(users)
      .values({
        email: signup,
        password: "x",
        privateName: "Test",
        publicName: "Test",
        locale: defaultLocale,
        emailVerified: true,
        marketingConsent: true,
        createdAt,
      })
      .returning({ id: users.id });
    userIds.push(user.id);
    await db.insert(lifecycleEnrollments).values({
      email: signup,
      journey: LifecycleJourney.UNPAID_SIGNUP,
      userId: user.id,
      locale: defaultLocale,
      nextDueAt: new Date(createdAt.getTime() + 24 * HOUR),
    });
    const result = await advanceDue({
      now: NOW,
      settings: { ...settings, maxSendsPerRun: 5 },
      logger,
      onlyEmails: [signup],
      checkDomain: async () => "reachable",
      transport: {
        send: async (mail) => success({ messageId: mail.messageId ?? "s" }),
      },
    });
    expect(result.sent).toBe(1);
    const rows = await db
      .select({ step: lifecycleSends.step })
      .from(lifecycleSends)
      .where(inArray(lifecycleSends.email, [signup]));
    expect(rows).toEqual([{ step: 1 }]);
  }, 60_000);

  it("keeps a signup step due when the send pace holds it back", async () => {
    const createdAt = new Date(NOW.getTime() - 25 * HOUR);
    const [user] = await db
      .insert(users)
      .values({
        email: pacedSignup,
        password: "x",
        privateName: "Test",
        publicName: "Test",
        locale: defaultLocale,
        emailVerified: true,
        marketingConsent: true,
        createdAt,
      })
      .returning({ id: users.id });
    userIds.push(user.id);
    await db.insert(lifecycleEnrollments).values({
      email: pacedSignup,
      journey: LifecycleJourney.UNPAID_SIGNUP,
      userId: user.id,
      locale: defaultLocale,
      nextDueAt: new Date(createdAt.getTime() + 24 * HOUR),
    });
    const result = await advanceDue({
      now: NOW,
      settings: { ...settings, maxSendsPerRun: 5 },
      logger,
      onlyEmails: [pacedSignup],
      checkDomain: async () => "reachable",
      transport: {
        send: async () =>
          fail({
            message: scopedTranslation
              .scopedT(defaultLocale)
              .t("errors.server.description"),
            errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
          }),
      },
    });
    expect(result).toMatchObject({ sent: 0, failed: 0, deferred: 1 });
    const [enrollment] = await db
      .select({
        status: lifecycleEnrollments.status,
        nextStep: lifecycleEnrollments.nextStep,
        failCount: lifecycleEnrollments.failCount,
      })
      .from(lifecycleEnrollments)
      .where(inArray(lifecycleEnrollments.email, [pacedSignup]));
    expect(enrollment).toMatchObject({ nextStep: 0, failCount: 0 });
    expect(enrollment?.status).toBe(LifecycleEnrollmentStatus.ACTIVE);
    expect(
      await db
        .select({ id: lifecycleSends.id })
        .from(lifecycleSends)
        .where(inArray(lifecycleSends.email, [pacedSignup])),
    ).toEqual([]);
  }, 60_000);

  it("gives Microsoft consumer mailboxes at most 5 sends of one run", async () => {
    for (const email of hotmail) {
      const [user] = await db
        .insert(users)
        .values({
          email,
          password: "x",
          privateName: "Test",
          publicName: "Test",
          locale: defaultLocale,
          emailVerified: true,
          marketingConsent: true,
          createdAt: DAY_ONE,
        })
        .returning({ id: users.id });
      userIds.push(user.id);
      await db.insert(lifecycleEnrollments).values({
        email,
        journey: LifecycleJourney.UNPAID_SIGNUP,
        userId: user.id,
        locale: defaultLocale,
        nextDueAt: new Date(NOW.getTime() - HOUR),
      });
    }
    const result = await advanceDue({
      now: NOW,
      settings: { ...settings, maxSendsPerRun: 25 },
      logger,
      onlyEmails: hotmail,
      checkDomain: async () => "reachable",
      transport: {
        send: async (mail) => success({ messageId: mail.messageId ?? "h" }),
      },
    });
    expect(result.sent).toBe(5);
  }, 60_000);
});
