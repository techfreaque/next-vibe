/**
 * Lifecycle engine - enrollment, advancing due steps, backfill, exits.
 *
 * Safety properties (all enforced here, all covered by engine.test.ts):
 *  - Paused (default) => nothing is enrolled or sent. Backfill may enroll while paused
 *    (explicit admin action) but never sends.
 *  - A contact is enrolled at most once per journey (unique email+journey) and has at
 *    most one ACTIVE enrollment (partial unique index).
 *  - A step is sent at most once (lifecycle_sends is claimed BEFORE the mail leaves).
 *  - Consent + suppression are re-checked at SEND time, not just at enrollment.
 *  - Frequency cap spans lifecycle sends AND campaign sends.
 */

import "server-only";

import { randomUUID } from "node:crypto";
import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import {
  and,
  asc,
  count,
  eq,
  inArray,
  lte,
  notInArray,
  sql,
} from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  databaseFailureDiagnostics,
  leadEmailUniqueViolation,
} from "next-vibe/database/error-diagnostics";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { REFUSAL_DETAIL_LOG_KEY } from "next-vibe/logger/refusal-detail";
import type { EndpointLogger } from "next-vibe/logger/types";

import { growthJourneys } from "@/leads/growth/db";
import { loadAutomatedMailSuppression } from "@/messenger/system-mailbox/suppression/automated-mail";
import { isMicrosoftConsumerMail } from "@/user/public/signup/microsoft-mail";

import { sendPaymentFailedNotices } from "./billing-notices";
import type { LifecycleEnrollment, LifecycleSettings } from "./db";
import { lifecycleEnrollments, lifecycleSends, lifecycleSettings } from "./db";
import {
  type CheckLifecycleDomain,
  checkLifecycleDomain,
  DOMAIN_RECHECK_MS,
  lifecycleDeliveryStatus,
} from "./deliverability";
import type { ContactSnapshot, HeldReasonValue } from "./eligibility";
import {
  capReleaseAt,
  classifyContact,
  classifyUnpaidSignup,
  hasUnsubscribed,
  isGoalMet,
  isSuppressed,
  mayMentionPlans,
  staggerDueAt,
} from "./eligibility";
import {
  createLifecycleEmailRenderer,
  type renderLifecycleEmail,
} from "./emails";
import type { LifecycleExitReasonValue, LifecycleJourneyValue } from "./enum";
import {
  LifecycleEnrollmentStatus,
  LifecycleExitReason,
  LifecycleJourney,
  LifecycleJourneyDB,
  LifecycleSendStatus,
  LifecycleTemplate,
} from "./enum";
import { firstStepDelayHours, LIFECYCLE_JOURNEYS } from "./journeys";
import {
  listCandidateEmails,
  loadSnapshots,
  normalizeEmail,
} from "./snapshots";
import type { LifecycleTransport } from "./transport";
import { smtpLifecycleTransport } from "./transport";
import { loadMostUsedChatModelName } from "./usage-profile";

const HOUR_MS = 3_600_000;
const SETTINGS_KEY = "global";
const MAX_FAILS = 3;
const DAY_MS = 24 * HOUR_MS;
const CONTACT_PLANNING_BATCH_SIZE = 500;
// Admit a daily cohort, including accounts created since the previous pulse.
// This keeps activation from queuing day-one messages for older accounts.
const SIGNUP_ENROLL_WINDOW_MS = 2 * DAY_MS;

export type SettingsValues = Pick<
  LifecycleSettings,
  | "paused"
  | "minHoursBetweenEmails"
  | "maxSendsPerRun"
  | "requireUserMarketingConsent"
  | "autoEnrollWindowDays"
>;

export interface SettingsPatch {
  paused?: boolean;
  minHoursBetweenEmails?: number;
  maxSendsPerRun?: number;
  requireUserMarketingConsent?: boolean;
  autoEnrollWindowDays?: number;
}

export async function getSettings(): Promise<SettingsValues> {
  const [row] = await db
    .select()
    .from(lifecycleSettings)
    .where(eq(lifecycleSettings.key, SETTINGS_KEY))
    .limit(1);
  if (row) {
    return row;
  }
  // First touch: create the row PAUSED (column default).
  const [created] = await db
    .insert(lifecycleSettings)
    .values({ key: SETTINGS_KEY })
    .onConflictDoNothing()
    .returning();
  if (created) {
    return created;
  }
  const [again] = await db
    .select()
    .from(lifecycleSettings)
    .where(eq(lifecycleSettings.key, SETTINGS_KEY))
    .limit(1);
  return (
    again ?? {
      paused: true,
      minHoursBetweenEmails: 72,
      maxSendsPerRun: 25,
      requireUserMarketingConsent: true,
      autoEnrollWindowDays: 14,
    }
  );
}

export async function updateSettings(
  patch: SettingsPatch,
): Promise<SettingsValues> {
  await getSettings();
  await db
    .update(lifecycleSettings)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(lifecycleSettings.key, SETTINGS_KEY));
  return getSettings();
}

// ── Planning ────────────────────────────────────────────────────────────────

export interface PlannedEnrollment {
  snapshot: ContactSnapshot;
  journey: typeof LifecycleJourneyValue;
  triggerAt: Date;
}

export interface JourneyPlanCount {
  journey: typeof LifecycleJourneyValue;
  /** Would be enrolled in this mode (auto: within the window; backfill: all). */
  eligible: number;
  /** Would be enrolled by the scheduled run (first step due inside the auto-enroll window). */
  autoEligible: number;
  alreadyEnrolled: number;
}

export interface ContactPlan {
  toEnroll: PlannedEnrollment[];
  perJourney: JourneyPlanCount[];
  held: Record<HeldReasonValue, number>;
  /** auto mode: contacts whose trigger is older than the auto-enroll window. */
  outsideWindow: number;
}

function emptyHeld(): Record<HeldReasonValue, number> {
  return {
    suppressed: 0,
    paid: 0,
    noConsent: 0,
    unverified: 0,
    pendingNewsletter: 0,
    inactiveAccount: 0,
    nothingDue: 0,
    microsoftDeliveryHold: 0,
  };
}

interface ContactPlanOptions {
  mode: "auto" | "backfill";
  now: Date;
  settings: SettingsValues;
  onlyEmails?: readonly string[];
  signupOnly?: boolean;
  checkDomain?: CheckLifecycleDomain;
}

export async function planContacts(
  opts: ContactPlanOptions,
): Promise<ContactPlan> {
  return buildContactPlan(opts, false);
}

async function buildContactPlan(
  opts: ContactPlanOptions,
  enrollmentOnly: boolean,
): Promise<ContactPlan> {
  const signupWindowStart = new Date(
    opts.now.getTime() - SIGNUP_ENROLL_WINDOW_MS,
  );
  const emails = opts.onlyEmails
    ? [...new Set(opts.onlyEmails.map(normalizeEmail))]
    : await listCandidateEmails(
        opts.signupOnly ? signupWindowStart : undefined,
      );
  const existingRows =
    emails.length === 0 ? [] : await selectEnrollmentsByEmails(emails);
  const journeysByEmail = new Map<string, Set<string>>();
  const activeEmails = new Set<string>();
  for (const row of existingRows) {
    const set = journeysByEmail.get(row.email) ?? new Set<string>();
    set.add(row.journey);
    journeysByEmail.set(row.email, set);
    if (row.status === LifecycleEnrollmentStatus.ACTIVE) {
      activeEmails.add(row.email);
    }
  }

  // Scheduled enrollment needs only contacts that can receive a new row.
  // Reports still classify every contact so their eligibility counts are complete.
  const candidatesToLoad = enrollmentOnly
    ? emails.filter((address) => {
        const email = normalizeEmail(address);
        return (
          !activeEmails.has(email) &&
          (!opts.signupOnly ||
            !journeysByEmail.get(email)?.has(LifecycleJourney.UNPAID_SIGNUP))
        );
      })
    : emails;
  const snapshots = await loadSnapshots(candidatesToLoad);
  const blocked = await loadAutomatedMailSuppression(candidatesToLoad);

  const perJourney = new Map<typeof LifecycleJourneyValue, JourneyPlanCount>(
    LifecycleJourneyDB.map((journey) => [
      journey,
      { journey, eligible: 0, autoEligible: 0, alreadyEnrolled: 0 },
    ]),
  );
  const held = emptyHeld();
  const toEnroll: PlannedEnrollment[] = [];
  const candidates: Array<{
    item: PlannedEnrollment;
    insideWindow: boolean;
    counts: JourneyPlanCount;
  }> = [];
  const checkDomain = opts.checkDomain ?? checkLifecycleDomain;
  let outsideWindow = 0;
  const windowStart = new Date(
    opts.now.getTime() - opts.settings.autoEnrollWindowDays * 24 * HOUR_MS,
  );

  let classified = 0;
  for (const snapshot of snapshots.values()) {
    // Both scheduled runs and operator reports can classify a whole cohort.
    // Give the server a turn between batches, even when every contact is held.
    if (classified > 0 && classified % CONTACT_PLANNING_BATCH_SIZE === 0) {
      await yieldToEventLoop();
    }
    classified += 1;
    if (blocked.has(snapshot.email)) {
      held.suppressed += 1;
      continue;
    }
    const cls = opts.signupOnly
      ? classifyUnpaidSignup(snapshot)
      : classifyContact(snapshot, opts.settings, opts.now);
    if (cls.journey === null) {
      held[cls.held] += 1;
      continue;
    }
    if (opts.signupOnly && cls.triggerAt < signupWindowStart) {
      outsideWindow += 1;
      continue;
    }
    const counts = perJourney.get(cls.journey);
    if (!counts) {
      continue;
    }
    const seen = journeysByEmail.get(snapshot.email);
    // The signup series already sent first-chat help (day 1 prompts, day 3
    // spicy first message) to accounts that never chatted: FIRST_CHAT would repeat it.
    const firstChatCovered =
      cls.journey === LifecycleJourney.FIRST_CHAT &&
      seen?.has(LifecycleJourney.UNPAID_SIGNUP) === true;
    if (
      seen?.has(cls.journey) ||
      firstChatCovered ||
      activeEmails.has(snapshot.email)
    ) {
      counts.alreadyEnrolled += 1;
      continue;
    }
    // The window applies to when the first email falls due, so threshold
    // journeys (7 / 30 days quiet) are picked up when the contact crosses the line.
    const firstDueAt = new Date(
      cls.triggerAt.getTime() + firstStepDelayHours(cls.journey) * HOUR_MS,
    );
    const insideWindow = firstDueAt >= windowStart;
    if (opts.mode === "auto" && !insideWindow) {
      outsideWindow += 1;
      continue;
    }
    candidates.push({
      item: { snapshot, journey: cls.journey, triggerAt: cls.triggerAt },
      insideWindow,
      counts,
    });
  }
  // Bound simultaneous DNS and TCP checks across different domains.
  for (let offset = 0; offset < candidates.length; offset += 8) {
    const batch = candidates.slice(offset, offset + 8);
    const statuses = await Promise.all(
      batch.map(async ({ item }) =>
        lifecycleDeliveryStatus(
          await checkDomain(item.snapshot.email),
          item.snapshot.user?.emailVerified === true,
        ),
      ),
    );
    for (const [index, { item, insideWindow, counts }] of batch.entries()) {
      if (statuses[index] !== "reachable") {
        held.suppressed += 1;
        continue;
      }
      if (insideWindow) {
        counts.autoEligible += 1;
      }
      counts.eligible += 1;
      toEnroll.push(item);
    }
  }

  return {
    toEnroll,
    perJourney: [...perJourney.values()],
    held,
    outsideWindow,
  };
}

async function selectEnrollmentsByEmails(
  emails: readonly string[],
): Promise<Array<{ email: string; journey: string; status: string }>> {
  const out: Array<{ email: string; journey: string; status: string }> = [];
  for (let i = 0; i < emails.length; i += 400) {
    const rows = await db
      .select({
        email: lifecycleEnrollments.email,
        journey: lifecycleEnrollments.journey,
        status: lifecycleEnrollments.status,
      })
      .from(lifecycleEnrollments)
      .where(inArray(lifecycleEnrollments.email, emails.slice(i, i + 400)));
    out.push(...rows);
  }
  return out;
}

// ── Enrollment ──────────────────────────────────────────────────────────────

/** Insert enrollments. Conflicts (already enrolled / already active) are skipped. */
export async function enrollPlanned(
  items: readonly PlannedEnrollment[],
  dueAtFor: (ctx: { item: PlannedEnrollment; index: number }) => Date,
  fromBackfill: boolean,
): Promise<Map<typeof LifecycleJourneyValue, number>> {
  const enrolled = new Map<typeof LifecycleJourneyValue, number>();
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const { email, userId, leadId } = item.snapshot;
    const nextDueAt = dueAtFor({ item, index: i });
    const inserted = await db.transaction(async (tx) => {
      // Planning includes network checks. Revalidate identities at the write
      // and lock them until it commits so a deletion cannot break the batch.
      if (userId) {
        const [account] = await tx
          .select({ id: users.id })
          .from(users)
          .where(
            and(eq(users.id, userId), eq(sql`lower(${users.email})`, email)),
          )
          .for("share");
        if (!account) {
          return [];
        }
      }
      if (leadId) {
        const [lead] = await tx
          .select({ id: leads.id })
          .from(leads)
          .where(eq(leads.id, leadId))
          .for("key share");
        if (!lead) {
          return [];
        }
      }
      return tx
        .insert(lifecycleEnrollments)
        .values({
          email,
          journey: item.journey,
          userId,
          leadId,
          locale:
            (item.journey === LifecycleJourney.UNPAID_SIGNUP
              ? item.snapshot.signupLocale
              : null) ??
            item.snapshot.locale ??
            defaultLocale,
          nextDueAt,
          firstDueAt: nextDueAt,
          fromBackfill,
        })
        .onConflictDoNothing()
        .returning({ id: lifecycleEnrollments.id });
    });
    enrolled.set(
      item.journey,
      (enrolled.get(item.journey) ?? 0) + inserted.length,
    );
  }
  return enrolled;
}

function sumCounts(counts: Map<typeof LifecycleJourneyValue, number>): number {
  let total = 0;
  for (const n of counts.values()) {
    total += n;
  }
  return total;
}

export async function enrollNew(opts: {
  now: Date;
  settings: SettingsValues;
  onlyEmails?: readonly string[];
  signupOnly?: boolean;
  checkDomain?: CheckLifecycleDomain;
}): Promise<number> {
  const plan = await buildContactPlan({ ...opts, mode: "auto" }, true);
  const enrolled = await enrollPlanned(
    plan.toEnroll,
    ({ item }) => {
      const due = new Date(
        item.triggerAt.getTime() + firstStepDelayHours(item.journey) * HOUR_MS,
      );
      return !opts.signupOnly && due < opts.now ? opts.now : due;
    },
    false,
  );
  return sumCounts(enrolled);
}

export interface BackfillResult {
  dryRun: boolean;
  perJourney: Array<JourneyPlanCount & { enrolled: number }>;
  held: Record<HeldReasonValue, number>;
}

export async function runBackfill(opts: {
  dryRun: boolean;
  spreadHours: number;
  now: Date;
  settings: SettingsValues;
  onlyEmails?: readonly string[];
  signupOnly?: boolean;
  checkDomain?: CheckLifecycleDomain;
}): Promise<BackfillResult> {
  const plan = await planContacts({ ...opts, mode: "backfill" });
  let enrolledPer = new Map<typeof LifecycleJourneyValue, number>();
  if (!opts.dryRun) {
    // Most recently active first, spread across the send window.
    const ordered = plan.toEnroll.toSorted(
      (a, b) => b.triggerAt.getTime() - a.triggerAt.getTime(),
    );
    enrolledPer = await enrollPlanned(
      ordered,
      ({ item, index }) =>
        new Date(
          Math.max(
            staggerDueAt(
              index,
              ordered.length,
              opts.now,
              opts.spreadHours,
            ).getTime(),
            item.triggerAt.getTime() + (opts.signupOnly ? DAY_MS : 0),
          ),
        ),
      true,
    );
  }
  return {
    dryRun: opts.dryRun,
    perJourney: plan.perJourney.map((p) => ({
      ...p,
      enrolled: enrolledPer.get(p.journey) ?? 0,
    })),
    held: plan.held,
  };
}

// ── Exits ───────────────────────────────────────────────────────────────────

export async function exitEnrollment(
  id: string,
  reason: typeof LifecycleExitReasonValue,
): Promise<void> {
  const now = new Date();
  await db
    .update(lifecycleEnrollments)
    .set({
      status: LifecycleEnrollmentStatus.EXITED,
      exitReason: reason,
      exitedAt: now,
      convertedAt: reason === LifecycleExitReason.GOAL_MET ? now : undefined,
      updatedAt: now,
    })
    .where(
      and(
        eq(lifecycleEnrollments.id, id),
        eq(lifecycleEnrollments.status, LifecycleEnrollmentStatus.ACTIVE),
      ),
    );
}

/** Immediately exit every active journey of a contact (unsubscribe hook). */
export async function exitAllForEmail(
  email: string,
  reason: typeof LifecycleExitReasonValue,
): Promise<number> {
  const now = new Date();
  const rows = await db
    .update(lifecycleEnrollments)
    .set({
      status: LifecycleEnrollmentStatus.EXITED,
      exitReason: reason,
      exitedAt: now,
      updatedAt: now,
    })
    .where(
      and(
        eq(lifecycleEnrollments.email, normalizeEmail(email)),
        eq(lifecycleEnrollments.status, LifecycleEnrollmentStatus.ACTIVE),
      ),
    )
    .returning({ id: lifecycleEnrollments.id });
  return rows.length;
}

// ── Advancing ───────────────────────────────────────────────────────────────

export interface AdvanceResult {
  sent: number;
  exited: number;
  deferred: number;
  failed: number;
}

/** Pages of due rows one run reads at most (each maxSendsPerRun * 4 rows). */
const MAX_DUE_PAGES = 10;

/** Microsoft consumer mailboxes get at most this share of one run's sends.
 * Their mail leaves at 5 a minute (smtp-client/send-pace.ts), and a
 * backlog of them must not take the whole budget from everyone else. */
const MICROSOFT_SENDS_PER_RUN = 5;

/** A due step waiting this long means the queue is not keeping up. Runs
 * start every 15 minutes, so a healthy queue never gets close. */
const OVERDUE_ALERT_MS = 2 * HOUR_MS;

export async function advanceDue(opts: {
  now: Date;
  settings: SettingsValues;
  transport: LifecycleTransport;
  logger: EndpointLogger;
  onlyEmails?: readonly string[];
  signupOnly?: boolean;
  checkDomain?: CheckLifecycleDomain;
  renderEmail?: typeof renderLifecycleEmail;
}): Promise<AdvanceResult> {
  const result: AdvanceResult = { sent: 0, exited: 0, deferred: 0, failed: 0 };
  if (opts.settings.paused) {
    return result;
  }

  const renderEmail = opts.renderEmail ?? createLifecycleEmailRenderer();
  const onlyEmails = opts.onlyEmails?.map(normalizeEmail);
  // One email per contact per run, even if the cap were 0.
  const handledEmails = new Set<string>();
  const capReached = (): boolean =>
    result.sent + result.failed >= opts.settings.maxSendsPerRun;
  const firstDue = sql`coalesce(${lifecycleEnrollments.firstDueAt}, ${lifecycleEnrollments.nextDueAt})`;
  // Rows that only get deferred (frequency cap) or exited leave the due set
  // without using the send budget. With one page of maxSendsPerRun * 4 rows,
  // a backlog of such rows at the head of the queue used whole runs (prod
  // 2026-12-19: runs with 99-100 deferred and 0-3 sent while 1,247 signup
  // steps were overdue). Keep reading pages until the budget is used or
  // nothing is due.
  const seenIds: string[] = [];
  let microsoftSent = 0;
  for (let page = 0; page < MAX_DUE_PAGES && !capReached(); page += 1) {
    const due = await db
      .select()
      .from(lifecycleEnrollments)
      .where(
        and(
          seenIds.length
            ? notInArray(lifecycleEnrollments.id, seenIds)
            : undefined,
          eq(lifecycleEnrollments.status, LifecycleEnrollmentStatus.ACTIVE),
          lte(lifecycleEnrollments.nextDueAt, opts.now),
          opts.signupOnly
            ? eq(lifecycleEnrollments.journey, LifecycleJourney.UNPAID_SIGNUP)
            : undefined,
          onlyEmails
            ? inArray(lifecycleEnrollments.email, onlyEmails)
            : undefined,
        ),
      )
      // Among runnable steps, keep the original place across deferrals and
      // share the budget across all journeys. A full signup queue used to
      // take every slot before any other journey could be considered.
      .orderBy(
        asc(firstDue),
        asc(lifecycleEnrollments.nextDueAt),
        asc(lifecycleEnrollments.id),
      )
      .limit(opts.settings.maxSendsPerRun * 4);
    if (due.length === 0) {
      break;
    }
    seenIds.push(...due.map((enrollment) => enrollment.id));
    const addresses = due.map((enrollment) => enrollment.email);
    const [snapshots, blocked] = await Promise.all([
      loadSnapshots(addresses),
      loadAutomatedMailSuppression(addresses),
    ]);
    for (const enrollment of due) {
      if (capReached()) {
        break;
      }
      const address = normalizeEmail(enrollment.email);
      if (handledEmails.has(address)) {
        continue;
      }
      handledEmails.add(address);
      const snapshot = snapshots.get(address);
      if (!snapshot) {
        await exitEnrollment(enrollment.id, LifecycleExitReason.INELIGIBLE);
        result.exited += 1;
        continue;
      }
      const microsoft = isMicrosoftConsumerMail(address);
      if (microsoft && microsoftSent >= MICROSOFT_SENDS_PER_RUN) {
        // Stays due for the next run; the rest of the budget goes to others.
        continue;
      }
      const outcome = await processEnrollment(
        enrollment,
        snapshot,
        blocked.has(address),
        opts,
        renderEmail,
      );
      result[outcome] += 1;
      if (microsoft && outcome === "sent") {
        microsoftSent += 1;
      }
    }
  }
  // Steps still waiting long after they fell due mean the send budget does
  // not keep up with intake. Nothing reported this before: on 2026-12-19
  // 1,247 signup steps waited up to 5.5 h with every run "completed".
  const signupSeries =
    sql<boolean>`${lifecycleEnrollments.journey} = ${LifecycleJourney.UNPAID_SIGNUP}`.as(
      "signup_series",
    );
  const overdueGroups = await db
    .select({
      signupOnly: signupSeries,
      waiting: count(),
      // Waiting time counts from when the step was scheduled. next_due_at
      // moves on every hold (unreachable domain, failed send), so measuring
      // from it hid a held backlog.
      oldest: sql<Date | null>`min(${firstDue})`,
    })
    .from(lifecycleEnrollments)
    .where(
      and(
        eq(lifecycleEnrollments.status, LifecycleEnrollmentStatus.ACTIVE),
        lte(firstDue, new Date(opts.now.getTime() - OVERDUE_ALERT_MS)),
        opts.signupOnly
          ? eq(lifecycleEnrollments.journey, LifecycleJourney.UNPAID_SIGNUP)
          : undefined,
        onlyEmails
          ? inArray(lifecycleEnrollments.email, onlyEmails)
          : undefined,
      ),
    )
    .groupBy(signupSeries);
  for (const overdue of overdueGroups) {
    if (!overdue.oldest) {
      continue;
    }
    opts.logger.error(
      "[Lifecycle] Due steps are waiting past the alert window",
      {
        alertAfterMinutes: OVERDUE_ALERT_MS / 60_000,
        signupOnly: overdue.signupOnly,
        // Counts change every run; at the top level each run's values made
        // a new error group (prod 2026-12-19: 646 vs 629 waiting split one
        // backlog into two rows). The send cap is a setting raised while a
        // backlog drains, exactly when this fires (prod 2026-12-19: cap 25
        // -> 80 opened kqLzuZ3_DTVVbaBG next to tBayO-LQdfRSfS0F).
        // Per-occurrence detail stays out of the fingerprint, the row keeps
        // the latest values.
        [REFUSAL_DETAIL_LOG_KEY]: {
          maxSendsPerRun: opts.settings.maxSendsPerRun,
          waiting: overdue.waiting,
          oldestWaitMinutes: Math.round(
            (opts.now.getTime() - new Date(overdue.oldest).getTime()) / 60_000,
          ),
          ...result,
        },
      },
    );
  }
  return result;
}

/**
 * Signup steps are due at fixed ages of the account (createdAt plus the
 * delays so far). From step `from`, skip every step whose relevance has
 * ended: the next step's due time has come, or for the last step its own
 * delay has passed once more. Returns where to continue, or null when the
 * current step still fits. Pure, unit tested.
 */
export function staleSignupSteps(
  steps: readonly { delayHours: number }[],
  from: number,
  createdAtMs: number,
  nowMs: number,
): { nextStep: number; nextDueAtMs: number } | null {
  const dueAt = (index: number): number =>
    createdAtMs +
    steps
      .slice(0, index + 1)
      .reduce((hours, item) => hours + item.delayHours, 0) *
      HOUR_MS;
  const relevantUntil = (index: number): number =>
    index + 1 < steps.length
      ? dueAt(index + 1)
      : dueAt(index) + (steps[index]?.delayHours ?? 0) * HOUR_MS;
  let next = from;
  while (next < steps.length && nowMs >= relevantUntil(next)) {
    next += 1;
  }
  if (next === from) {
    return null;
  }
  return {
    nextStep: next,
    nextDueAtMs: next < steps.length ? dueAt(next) : nowMs,
  };
}

async function signupExitReason(
  enrollment: LifecycleEnrollment,
): Promise<typeof LifecycleExitReasonValue | null> {
  const [snapshots, blocked] = await Promise.all([
    loadSnapshots([enrollment.email]),
    loadAutomatedMailSuppression([enrollment.email]),
  ]);
  const snapshot = snapshots.get(normalizeEmail(enrollment.email));
  if (!snapshot || snapshot.userId !== enrollment.userId) {
    return LifecycleExitReason.INELIGIBLE;
  }
  if (hasUnsubscribed(snapshot)) {
    return LifecycleExitReason.UNSUBSCRIBED;
  }
  const classification = classifyUnpaidSignup(snapshot);
  if (
    classification.held === "suppressed" ||
    blocked.has(normalizeEmail(enrollment.email))
  ) {
    return LifecycleExitReason.SUPPRESSED;
  }
  if (snapshot.isPaid) {
    return LifecycleExitReason.GOAL_MET;
  }
  return classification.journey === enrollment.journey
    ? null
    : LifecycleExitReason.INELIGIBLE;
}

async function processEnrollment(
  stored: LifecycleEnrollment,
  snapshot: ContactSnapshot,
  blocked: boolean,
  opts: {
    now: Date;
    settings: SettingsValues;
    transport: LifecycleTransport;
    logger: EndpointLogger;
    checkDomain?: CheckLifecycleDomain;
  },
  renderEmail: typeof renderLifecycleEmail,
): Promise<keyof AdvanceResult> {
  let enrollment = stored;
  const journey = LIFECYCLE_JOURNEYS[enrollment.journey];
  const signup = journey.key === LifecycleJourney.UNPAID_SIGNUP;

  // 1. Suppression always wins.
  if (blocked || isSuppressed(snapshot)) {
    await exitEnrollment(
      enrollment.id,
      hasUnsubscribed(snapshot)
        ? LifecycleExitReason.UNSUBSCRIBED
        : LifecycleExitReason.SUPPRESSED,
    );
    return "exited";
  }
  // 2. Goal reached => quiet exit.
  if (isGoalMet(enrollment.journey, snapshot, enrollment.enrolledAt)) {
    await exitEnrollment(enrollment.id, LifecycleExitReason.GOAL_MET);
    return "exited";
  }
  // 2b. A step overdue by more than the auto-enroll window was held back by a
  // pause or an outage. Its copy ("a week without a chat") no longer fits:
  // exit instead of releasing a backlog of stale mails when sending resumes.
  if (
    !signup &&
    opts.now.getTime() - enrollment.nextDueAt.getTime() >
      opts.settings.autoEnrollWindowDays * 24 * HOUR_MS
  ) {
    await exitEnrollment(enrollment.id, LifecycleExitReason.INELIGIBLE);
    return "exited";
  }
  // 3. Still lawful + still the right journey?
  const cls = signup
    ? classifyUnpaidSignup(snapshot)
    : classifyContact(snapshot, opts.settings, opts.now);
  if (cls.journey !== enrollment.journey) {
    await exitEnrollment(enrollment.id, LifecycleExitReason.INELIGIBLE);
    return "exited";
  }
  // 3b. A signup step is stale once the next step's own due time has come
  // (day 1 on day 3, or day 1 and day 3 within hours after a backlog); the
  // last step is stale once its own delay has passed again. Skip to the step
  // that fits the account's age now (prod 2026-12-19: 1,247 signup steps
  // overdue, oldest 5.5 h; sending them in order would have mailed many
  // users twice in one day).
  if (signup && snapshot.user) {
    const skipped = staleSignupSteps(
      journey.steps,
      enrollment.nextStep,
      snapshot.user.createdAt.getTime(),
      opts.now.getTime(),
    );
    if (skipped) {
      opts.logger.info(OperationalOutcome.LIFECYCLE_STALE_STEPS_SKIPPED, {
        journey: enrollment.journey,
        fromStep: enrollment.nextStep,
        toStep: skipped.nextStep,
        overdueMinutes: Math.round(
          (opts.now.getTime() - enrollment.nextDueAt.getTime()) / 60_000,
        ),
      });
      const finished = skipped.nextStep >= journey.steps.length;
      const nextDueAt = new Date(skipped.nextDueAtMs);
      await db
        .update(lifecycleEnrollments)
        .set({
          nextStep: skipped.nextStep,
          nextDueAt,
          firstDueAt: nextDueAt,
          status: finished
            ? LifecycleEnrollmentStatus.COMPLETED
            : LifecycleEnrollmentStatus.ACTIVE,
          updatedAt: opts.now,
        })
        .where(
          and(
            eq(lifecycleEnrollments.id, enrollment.id),
            eq(lifecycleEnrollments.status, LifecycleEnrollmentStatus.ACTIVE),
          ),
        );
      if (finished) {
        return "exited";
      }
      enrollment = { ...enrollment, nextStep: skipped.nextStep, nextDueAt };
    }
  }
  const step = journey.steps[enrollment.nextStep];
  if (!step) {
    await db
      .update(lifecycleEnrollments)
      .set({
        status: LifecycleEnrollmentStatus.COMPLETED,
        updatedAt: opts.now,
      })
      .where(eq(lifecycleEnrollments.id, enrollment.id));
    return "exited";
  }
  // 4. Frequency cap.
  const release = capReleaseAt(
    snapshot.lastEmailAt,
    opts.settings.minHoursBetweenEmails,
  );
  if (release && release.getTime() > opts.now.getTime()) {
    await db
      .update(lifecycleEnrollments)
      // The cap reschedules the step by policy: its waiting starts over.
      .set({ nextDueAt: release, firstDueAt: release, updatedAt: opts.now })
      .where(eq(lifecycleEnrollments.id, enrollment.id));
    return "deferred";
  }
  const domainStatus = lifecycleDeliveryStatus(
    await (opts.checkDomain ?? checkLifecycleDomain)(enrollment.email),
    snapshot.user?.emailVerified === true,
  );
  if (domainStatus === "disposable") {
    await exitEnrollment(enrollment.id, LifecycleExitReason.SUPPRESSED);
    return "exited";
  }
  if (domainStatus === "unreachable") {
    // A hold, not a reschedule: firstDueAt stays, so the overdue alert keeps
    // counting the wait.
    await db
      .update(lifecycleEnrollments)
      .set({
        nextDueAt: new Date(opts.now.getTime() + DOMAIN_RECHECK_MS),
        updatedAt: opts.now,
      })
      .where(
        and(
          eq(lifecycleEnrollments.id, enrollment.id),
          eq(lifecycleEnrollments.status, LifecycleEnrollmentStatus.ACTIVE),
        ),
      );
    return "deferred";
  }
  // 5. Claim the (enrollment, step) slot BEFORE sending - never send a step twice.
  const id = randomUUID();
  const messageId = `<lifecycle-${id}@${new URL(coreEnv.NEXT_PUBLIC_APP_URL).hostname}>`;
  const claimed = await db
    .insert(lifecycleSends)
    .values({
      id,
      messageId,
      enrollmentId: enrollment.id,
      email: enrollment.email,
      step: enrollment.nextStep,
      status: LifecycleSendStatus.PENDING,
    })
    .onConflictDoNothing()
    .returning({ id: lifecycleSends.id });
  if (claimed.length === 0) {
    opts.logger.warn("lifecycle.send.claim.conflict", {
      enrollmentId: enrollment.id,
      step: enrollment.nextStep,
    });
    return "deferred";
  }
  const sendId = claimed[0].id;

  let deliveryStarted = false;
  try {
    // Translate at send time in the contact's CURRENT locale (a user may have
    // switched language since enrollment); enrollment locale is the fallback.
    const locale = signup
      ? enrollment.locale
      : (snapshot.locale ?? enrollment.locale);
    const rendered = await renderEmail({
      template: step.template,
      locale,
      email: enrollment.email,
      leadId: snapshot.leadId,
      userId: snapshot.userId,
      name: snapshot.name,
      baseUrl: coreEnv.NEXT_PUBLIC_APP_URL,
      lastActiveAt: snapshot.lastActivityAt,
      marketingOk: mayMentionPlans(snapshot),
      hasUsedChat: snapshot.hasChatted || snapshot.lastActivityAt !== null,
      outOfCredits: snapshot.outOfCreditsAt !== null,
      mostUsedModel:
        step.template === LifecycleTemplate.LAPSED_WINBACK && snapshot.userId
          ? await loadMostUsedChatModelName(snapshot.userId)
          : null,
      now: opts.now,
    });
    // A report for an earlier step can arrive while rendering this one.
    const reason = signup
      ? await signupExitReason(enrollment)
      : (await loadAutomatedMailSuppression([enrollment.email])).has(
            normalizeEmail(enrollment.email),
          )
        ? LifecycleExitReason.SUPPRESSED
        : null;
    if (reason) {
      await exitEnrollment(enrollment.id, reason);
      await db.delete(lifecycleSends).where(eq(lifecycleSends.id, sendId));
      return "exited";
    }
    deliveryStarted = true;
    const sent = await opts.transport.send(
      {
        to: enrollment.email,
        subject: rendered.subject,
        html: rendered.html,
        text: rendered.text,
        locale,
        newsletterOnly: snapshot.user === null,
        signup,
        messageId,
        leadId: snapshot.leadId,
        unsubscribeUrl: rendered.unsubscribeUrl,
        senderName: rendered.senderName,
      },
      opts.logger,
    );
    if (!sent.success) {
      if (
        sent.errorType.errorKey ===
        ErrorResponseTypes.TOO_MANY_REQUESTS.errorKey
      ) {
        // The send layer held it back for the destination's pace
        // (smtp-client/send-pace.ts): nothing left, so release the claim
        // and keep the step due for the next run. Never a failure, never
        // an exit (a signup failure would otherwise end the series).
        await db.delete(lifecycleSends).where(eq(lifecycleSends.id, sendId));
        return "deferred";
      }
      return await failSend(enrollment, sendId, sent.message, opts, signup);
    }
    const nextStep = enrollment.nextStep + 1;
    const finished = nextStep >= journey.steps.length;
    const scheduleAnchor =
      signup && snapshot.user
        ? snapshot.user.createdAt.getTime() +
          journey.steps
            .slice(0, nextStep)
            .reduce((hours, item) => hours + item.delayHours, 0) *
            HOUR_MS
        : opts.now.getTime();
    const nextDue = finished
      ? opts.now
      : new Date(scheduleAnchor + journey.steps[nextStep].delayHours * HOUR_MS);
    await db.transaction(async (tx) => {
      await tx
        .update(lifecycleSends)
        .set({
          status: LifecycleSendStatus.SENT,
          messageId: sent.data.messageId,
          sentAt: opts.now,
        })
        .where(eq(lifecycleSends.id, sendId));
      await tx
        .update(lifecycleEnrollments)
        .set({
          nextStep,
          lastSentAt: opts.now,
          failCount: 0,
          status: finished
            ? LifecycleEnrollmentStatus.COMPLETED
            : LifecycleEnrollmentStatus.ACTIVE,
          nextDueAt: nextDue,
          firstDueAt: nextDue,
          updatedAt: opts.now,
        })
        .where(
          and(
            eq(lifecycleEnrollments.id, enrollment.id),
            eq(lifecycleEnrollments.status, LifecycleEnrollmentStatus.ACTIVE),
          ),
        );
    });
    if (snapshot.leadId) {
      // The email is already out and recorded: a failure stamping the lead
      // must not run failSend (that deleted the SENT row and counted a fail
      // for a delivered email; prod 2026-11-17 leads_email_unique conflicts
      // on this plain update = duplicate-email rows the unique index missed).
      const leadId = snapshot.leadId;
      await db
        .update(leads)
        .set({ lastEmailSentAt: opts.now })
        .where(eq(leads.id, leadId))
        .catch((error: Error) => {
          opts.logger.error("lifecycle.send.leadStampFailed", {
            enrollmentId: enrollment.id,
            leadId,
            sendId,
            ...(leadEmailUniqueViolation(error) ??
              databaseFailureDiagnostics(error)),
            providerMailSent: true,
            deliveryRecorded: true,
            leadStampPersisted: false,
            retryDelivery: false,
          });
        });
    }
    opts.logger.info("lifecycle.send.recorded", {
      enrollmentId: enrollment.id,
      step: enrollment.nextStep,
      sendId,
    });
    return "sent";
  } catch (error) {
    return await failSend(
      enrollment,
      sendId,
      parseError(error).message,
      opts,
      signup && deliveryStarted,
    );
  }
}

/** Release the claim so the step can be retried later; give up after MAX_FAILS. */
async function failSend(
  enrollment: LifecycleEnrollment,
  sendId: string,
  message: string,
  opts: { now: Date; logger: EndpointLogger },
  retainClaim: boolean,
): Promise<"failed"> {
  opts.logger.error("lifecycle.send.failed", {
    enrollmentId: enrollment.id,
    sendId,
    message,
    retainClaim,
  });
  // Once handed to SMTP, a timeout or bookkeeping failure may mean it was
  // accepted. Keep the durable claim and stop the sequence in that case.
  if (retainClaim) {
    await exitEnrollment(enrollment.id, LifecycleExitReason.SEND_FAILED);
    return "failed";
  }
  const failCount = enrollment.failCount + 1;
  if (failCount >= MAX_FAILS) {
    await exitEnrollment(enrollment.id, LifecycleExitReason.SEND_FAILED);
  } else {
    await db
      .update(lifecycleEnrollments)
      .set({
        failCount,
        nextDueAt: new Date(opts.now.getTime() + HOUR_MS),
        updatedAt: opts.now,
      })
      .where(eq(lifecycleEnrollments.id, enrollment.id));
  }
  await db.delete(lifecycleSends).where(eq(lifecycleSends.id, sendId));
  return "failed";
}

// ── Run (scheduled task body) ───────────────────────────────────────────────

export interface RunResult {
  paused: boolean;
  enrolled: number;
  sent: number;
  exited: number;
  deferred: number;
  failed: number;
}

export async function runLifecycle(opts: {
  dryRun: boolean;
  logger: EndpointLogger;
  transport?: LifecycleTransport;
  now?: Date;
  settings?: SettingsValues;
  onlyEmails?: readonly string[];
  signupOnly?: boolean;
  checkDomain?: CheckLifecycleDomain;
}): Promise<RunResult> {
  const settings = opts.settings ?? (await getSettings());
  const now = opts.now ?? new Date();
  const empty: RunResult = {
    paused: settings.paused,
    enrolled: 0,
    sent: 0,
    exited: 0,
    deferred: 0,
    failed: 0,
  };
  if (settings.paused || opts.dryRun) {
    return empty;
  }
  const enrollmentOptions = {
    now,
    settings,
    onlyEmails: opts.onlyEmails,
    checkDomain: opts.checkDomain,
  };
  // Give the signup series first claim on new signups. Both enrollment
  // passes populate one due queue, which gets a single send budget.
  const signupEnrolled = await enrollNew({
    ...enrollmentOptions,
    signupOnly: true,
  });
  const enrolled = opts.signupOnly
    ? signupEnrolled
    : signupEnrolled + (await enrollNew(enrollmentOptions));
  const transport = opts.transport ?? smtpLifecycleTransport;
  const renderEmail = createLifecycleEmailRenderer();
  const advanced = await advanceDue({
    now,
    settings,
    transport,
    logger: opts.logger,
    renderEmail,
    onlyEmails: opts.onlyEmails,
    signupOnly: opts.signupOnly,
    checkDomain: opts.checkDomain,
  });
  if (opts.signupOnly) {
    return { ...empty, enrolled, ...advanced };
  }
  // Transactional: outside the journey cap and one-journey-at-a-time rule.
  const billing = await sendPaymentFailedNotices({
    now,
    transport,
    logger: opts.logger,
    renderEmail,
    onlyEmails: opts.onlyEmails,
  });
  return {
    ...empty,
    enrolled,
    ...advanced,
    sent: advanced.sent + billing.sent,
    failed: advanced.failed + billing.failed,
  };
}

// ── Overview ────────────────────────────────────────────────────────────────

export interface JourneyOverview {
  journey: typeof LifecycleJourneyValue;
  steps: number;
  enrolled: number;
  active: number;
  completed: number;
  exited: number;
  converted: number;
  unsubscribed: number;
  sent: number;
  sent24h: number;
  /** Enrolled users whose first paid step (growth_journeys) came after enrollment. */
  attributedPaid: number;
}

export async function getOverview(now: Date): Promise<{
  settings: SettingsValues;
  journeys: JourneyOverview[];
}> {
  const settings = await getSettings();
  const since24h = new Date(now.getTime() - 24 * HOUR_MS);

  const statusRows = await db
    .select({
      journey: lifecycleEnrollments.journey,
      status: lifecycleEnrollments.status,
      exitReason: lifecycleEnrollments.exitReason,
      n: count(),
    })
    .from(lifecycleEnrollments)
    .groupBy(
      lifecycleEnrollments.journey,
      lifecycleEnrollments.status,
      lifecycleEnrollments.exitReason,
    );

  const sendRows = await db
    .select({
      journey: lifecycleEnrollments.journey,
      sent: count(),
      sent24h: sql<number>`count(*) filter (where ${lifecycleSends.sentAt} >= ${since24h})::int`,
    })
    .from(lifecycleSends)
    .innerJoin(
      lifecycleEnrollments,
      eq(lifecycleSends.enrollmentId, lifecycleEnrollments.id),
    )
    .where(eq(lifecycleSends.status, LifecycleSendStatus.SENT))
    .groupBy(lifecycleEnrollments.journey);

  const paidRows = await db
    .select({ journey: lifecycleEnrollments.journey, n: count() })
    .from(lifecycleEnrollments)
    .innerJoin(
      growthJourneys,
      eq(growthJourneys.userId, lifecycleEnrollments.userId),
    )
    .where(
      sql`${growthJourneys.firstPaidAt} >= ${lifecycleEnrollments.enrolledAt}`,
    )
    .groupBy(lifecycleEnrollments.journey);

  const journeys: JourneyOverview[] = LifecycleJourneyDB.map((journey) => {
    const o: JourneyOverview = {
      journey,
      steps: LIFECYCLE_JOURNEYS[journey].steps.length,
      enrolled: 0,
      active: 0,
      completed: 0,
      exited: 0,
      converted: 0,
      unsubscribed: 0,
      sent: 0,
      sent24h: 0,
      attributedPaid: 0,
    };
    for (const r of statusRows) {
      if (r.journey !== journey) {
        continue;
      }
      const n = r.n;
      o.enrolled += n;
      if (r.status === LifecycleEnrollmentStatus.ACTIVE) {
        o.active += n;
      } else if (r.status === LifecycleEnrollmentStatus.COMPLETED) {
        o.completed += n;
      } else {
        o.exited += n;
      }
      if (r.exitReason === LifecycleExitReason.GOAL_MET) {
        o.converted += n;
      }
      if (r.exitReason === LifecycleExitReason.UNSUBSCRIBED) {
        o.unsubscribed += n;
      }
    }
    const s = sendRows.find((x) => x.journey === journey);
    o.sent = s?.sent ?? 0;
    o.sent24h = s?.sent24h ?? 0;
    o.attributedPaid = paidRows.find((x) => x.journey === journey)?.n ?? 0;
    return o;
  });
  return { settings, journeys };
}
