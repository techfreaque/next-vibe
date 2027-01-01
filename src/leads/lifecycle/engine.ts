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
  countDistinct,
  eq,
  inArray,
  lte,
  notExists,
  notInArray,
  or,
  sql,
} from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  isCreditSalesOn,
  isModuleOn,
} from "next-vibe/core/installation-modules/store.server";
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

import { loadAutomatedMailSuppression } from "@/messenger/system-mailbox/suppression/automated-mail";
import { paymentTransactions } from "@/payment/db";
import { PaymentStatus } from "@/payment/enum";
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
  classifyContact,
  hasUnsubscribed,
  isGoalMet,
  isSuppressed,
  mayGetStep,
  mayOfferPlan,
  nextMailAllowedAt,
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
} from "./enum";
import {
  currentStepIndex,
  entersAfterRewrite,
  type JourneyAnchors,
  LIFECYCLE_JOURNEYS,
  REWRITE_START,
  stepDueAt,
  waitsForRewrite,
} from "./journeys";
import { loadPlanCopyFacts } from "./plan-copy-facts";
import {
  enrollmentPart,
  listCandidateEmails,
  loadSnapshots,
  normalizeEmail,
} from "./snapshots";
import type { LifecycleTransport } from "./transport";
import { smtpLifecycleTransport } from "./transport";

const HOUR_MS = 3_600_000;
const SETTINGS_KEY = "global";
const MAX_FAILS = 3;
const CONTACT_PLANNING_BATCH_SIZE = 500;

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
  /** When the mail that fits now falls due. */
  firstDueAt: Date;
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
    noConsent: 0,
    unverified: 0,
    pendingNewsletter: 0,
    inactiveAccount: 0,
    nothingDue: 0,
  };
}

interface ContactPlanOptions {
  mode: "auto" | "backfill";
  now: Date;
  settings: SettingsValues;
  onlyEmails?: readonly string[];
  /** Backfill: enroll into this journey only. */
  onlyJourney?: typeof LifecycleJourneyValue;
  checkDomain?: CheckLifecycleDomain;
}

/** What the steps of a contact's journey count from. */
function anchorsOf(snapshot: ContactSnapshot, triggerAt: Date): JourneyAnchors {
  const plan = snapshot.planEnding;
  return {
    // A plan paid once was never cancelled: its first mail has no anchor.
    start: plan && !plan.cancelledAt ? null : triggerAt,
    planEnd: plan?.endsAt ?? null,
  };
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
  const emails = opts.onlyEmails
    ? [...new Set(opts.onlyEmails.map(normalizeEmail))]
    : await listCandidateEmails();
  const existingRows =
    emails.length === 0 ? [] : await selectEnrollmentsByEmails(emails);
  const journeysByEmail = new Map<string, Set<string>>();
  const activeEmails = new Set<string>();
  for (const row of existingRows) {
    // Whoever changed the address of their account keeps their history.
    for (const address of [row.email, row.accountEmail]) {
      if (address === null) {
        continue;
      }
      const set = journeysByEmail.get(address) ?? new Set<string>();
      set.add(row.journey);
      journeysByEmail.set(address, set);
      if (row.status === LifecycleEnrollmentStatus.ACTIVE) {
        activeEmails.add(address);
      }
    }
  }

  // Scheduled enrollment needs only contacts that can receive a new row.
  // Reports still classify every contact so their eligibility counts are complete.
  const candidatesToLoad = enrollmentOnly
    ? emails.filter((address) => !activeEmails.has(normalizeEmail(address)))
    : emails;
  const snapshots = await loadSnapshots(candidatesToLoad, opts.now);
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
    const cls = classifyContact(snapshot, opts.settings, opts.now);
    if (cls.journey === null) {
      held[cls.held] += 1;
      continue;
    }
    if (opts.onlyJourney && cls.journey !== opts.onlyJourney) {
      continue;
    }
    const counts = perJourney.get(cls.journey);
    if (!counts) {
      continue;
    }
    const seen = journeysByEmail.get(snapshot.email);
    const { steps, replaces } = LIFECYCLE_JOURNEYS[cls.journey];
    if (
      [cls.journey, ...replaces].some((key) => seen?.has(key)) ||
      activeEmails.has(snapshot.email)
    ) {
      counts.alreadyEnrolled += 1;
      continue;
    }
    const anchors = anchorsOf(snapshot, cls.triggerAt);
    const first = currentStepIndex(steps, 0, anchors, opts.now);
    const firstDueAt = stepDueAt(steps, first, anchors);
    if (
      !firstDueAt ||
      waitsForRewrite(steps[first], opts.now) ||
      entersAfterRewrite(cls.journey, cls.triggerAt, opts.now)
    ) {
      held.nothingDue += 1;
      continue;
    }
    // The window applies to when the mail falls due, so threshold journeys
    // (quiet for weeks) are picked up when the contact crosses the line.
    const insideWindow = firstDueAt >= windowStart;
    if (opts.mode === "auto" && !insideWindow) {
      outsideWindow += 1;
      continue;
    }
    candidates.push({
      item: { snapshot, journey: cls.journey, firstDueAt },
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

interface ExistingEnrollment {
  email: string;
  /** The address the account has today. */
  accountEmail: string | null;
  journey: string;
  status: string;
}

async function selectEnrollmentsByEmails(
  emails: readonly string[],
): Promise<ExistingEnrollment[]> {
  const out: ExistingEnrollment[] = [];
  const accountEmail = sql<string | null>`lower(${users.email})`;
  for (let i = 0; i < emails.length; i += 400) {
    const batch = emails.slice(i, i + 400);
    const rows = await db
      .select({
        email: lifecycleEnrollments.email,
        accountEmail,
        journey: lifecycleEnrollments.journey,
        status: lifecycleEnrollments.status,
      })
      .from(lifecycleEnrollments)
      .leftJoin(users, eq(users.id, lifecycleEnrollments.userId))
      .where(
        or(
          inArray(lifecycleEnrollments.email, batch),
          inArray(accountEmail, batch),
        ),
      );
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
  checkDomain?: CheckLifecycleDomain;
}): Promise<number> {
  const plan = await buildContactPlan(
    {
      ...opts,
      onlyEmails:
        opts.onlyEmails ??
        enrollmentPart(await listCandidateEmails(), opts.now),
      mode: "auto",
    },
    true,
  );
  const enrolled = await enrollPlanned(
    plan.toEnroll,
    ({ item }) => (item.firstDueAt < opts.now ? opts.now : item.firstDueAt),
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
  onlyJourney?: typeof LifecycleJourneyValue;
  checkDomain?: CheckLifecycleDomain;
}): Promise<BackfillResult> {
  const plan = await planContacts({ ...opts, mode: "backfill" });
  let enrolledPer = new Map<typeof LifecycleJourneyValue, number>();
  if (!opts.dryRun) {
    // Most recently active first, spread across the send window.
    const ordered = plan.toEnroll.toSorted(
      (a, b) => b.firstDueAt.getTime() - a.firstDueAt.getTime(),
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
            item.firstDueAt.getTime(),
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

/**
 * The person moved to another state. Without a sent mail the row says nothing
 * and would only keep them out if they come back to this state, so it goes.
 */
async function leaveState(enrollment: LifecycleEnrollment): Promise<void> {
  if (enrollment.lastSentAt) {
    await exitEnrollment(enrollment.id, LifecycleExitReason.INELIGIBLE);
    return;
  }
  await db.delete(lifecycleEnrollments).where(
    and(
      eq(lifecycleEnrollments.id, enrollment.id),
      eq(lifecycleEnrollments.status, LifecycleEnrollmentStatus.ACTIVE),
      // Never while a send is under way: its claim hangs on this row.
      notExists(
        db
          .select({ id: lifecycleSends.id })
          .from(lifecycleSends)
          .where(eq(lifecycleSends.enrollmentId, enrollment.id)),
      ),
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
  checkDomain?: CheckLifecycleDomain;
  renderEmail?: typeof renderLifecycleEmail;
}): Promise<AdvanceResult> {
  const result: AdvanceResult = { sent: 0, exited: 0, deferred: 0, failed: 0 };
  // 0 is a chosen stop like "paused", so waiting steps are no alert.
  if (opts.settings.paused || opts.settings.maxSendsPerRun === 0) {
    return result;
  }

  const renderEmail = opts.renderEmail ?? createLifecycleEmailRenderer();
  const onlyEmails = opts.onlyEmails?.map(normalizeEmail);
  // One email per contact per run, even if the frequency cap were 0.
  const handledEmails = new Set<string>();
  const budget = Math.min(
    opts.settings.maxSendsPerRun,
    (await opts.transport.room?.()) ?? Number.POSITIVE_INFINITY,
  );
  const capReached = (): boolean => result.sent + result.failed >= budget;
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
      loadSnapshots(addresses, opts.now),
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

type Verdict =
  | { go: true; anchors: JourneyAnchors }
  | { go: false; reason: typeof LifecycleExitReasonValue };

/** May this enrollment go on? Asked before a step and again right before SMTP. */
function verdictFor(
  enrollment: LifecycleEnrollment,
  snapshot: ContactSnapshot,
  blocked: boolean,
  opts: { settings: SettingsValues; now: Date },
): Verdict {
  if (blocked || isSuppressed(snapshot)) {
    return {
      go: false,
      reason: hasUnsubscribed(snapshot)
        ? LifecycleExitReason.UNSUBSCRIBED
        : LifecycleExitReason.SUPPRESSED,
    };
  }
  if (isGoalMet(enrollment.journey, snapshot, enrollment.enrolledAt)) {
    return { go: false, reason: LifecycleExitReason.GOAL_MET };
  }
  const cls = classifyContact(snapshot, opts.settings, opts.now);
  return cls.journey === enrollment.journey &&
    snapshot.userId === enrollment.userId
    ? { go: true, anchors: anchorsOf(snapshot, cls.triggerAt) }
    : { go: false, reason: LifecycleExitReason.INELIGIBLE };
}

/** A report, an opt-out or a purchase can arrive while a mail is rendered. */
async function freshVerdict(
  enrollment: LifecycleEnrollment,
  opts: { settings: SettingsValues; now: Date },
): Promise<Verdict> {
  const [snapshots, blocked] = await Promise.all([
    loadSnapshots([enrollment.email], opts.now),
    loadAutomatedMailSuppression([enrollment.email]),
  ]);
  const email = normalizeEmail(enrollment.email);
  const snapshot = snapshots.get(email);
  return snapshot
    ? verdictFor(enrollment, snapshot, blocked.has(email), opts)
    : { go: false, reason: LifecycleExitReason.INELIGIBLE };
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

  const verdict = verdictFor(enrollment, snapshot, blocked, opts);
  if (!verdict.go) {
    if (verdict.reason === LifecycleExitReason.INELIGIBLE) {
      await leaveState(enrollment);
    } else {
      await exitEnrollment(enrollment.id, verdict.reason);
    }
    return "exited";
  }
  // A step overdue by more than the auto-enroll window was held back by a
  // pause or an outage. Its copy ("a week without a chat") no longer fits:
  // exit instead of releasing a backlog of stale mails when sending resumes.
  if (
    opts.now.getTime() - enrollment.nextDueAt.getTime() >
    opts.settings.autoEnrollWindowDays * 24 * HOUR_MS
  ) {
    await exitEnrollment(enrollment.id, LifecycleExitReason.INELIGIBLE);
    return "exited";
  }
  // Steps whose successor is already due, or that miss their anchor, are
  // passed over: nobody gets the mail of day 1 on day 3.
  const { anchors } = verdict;
  const index = currentStepIndex(
    journey.steps,
    enrollment.nextStep,
    anchors,
    opts.now,
  );
  const step = journey.steps[index];
  if (!step || !mayGetStep(step, snapshot, opts.settings)) {
    await db
      .update(lifecycleEnrollments)
      .set({
        status: LifecycleEnrollmentStatus.COMPLETED,
        updatedAt: opts.now,
      })
      .where(eq(lifecycleEnrollments.id, enrollment.id));
    return "exited";
  }
  if (index !== enrollment.nextStep) {
    const due =
      stepDueAt(journey.steps, index, anchors, enrollment.lastSentAt) ??
      opts.now;
    opts.logger.info(OperationalOutcome.LIFECYCLE_STALE_STEPS_SKIPPED, {
      journey: enrollment.journey,
      fromStep: enrollment.nextStep,
      toStep: index,
      overdueMinutes: Math.round(
        (opts.now.getTime() - enrollment.nextDueAt.getTime()) / 60_000,
      ),
    });
    await db
      .update(lifecycleEnrollments)
      .set({
        nextStep: index,
        nextDueAt: due,
        firstDueAt: due,
        updatedAt: opts.now,
      })
      .where(
        and(
          eq(lifecycleEnrollments.id, enrollment.id),
          eq(lifecycleEnrollments.status, LifecycleEnrollmentStatus.ACTIVE),
        ),
      );
    if (due > opts.now) {
      return "deferred";
    }
    enrollment = { ...enrollment, nextStep: index, nextDueAt: due };
  }
  const release = waitsForRewrite(step, opts.now)
    ? REWRITE_START
    : nextMailAllowedAt(
        snapshot.recentMail,
        opts.settings.minHoursBetweenEmails,
      );
  if (release && release.getTime() > opts.now.getTime()) {
    await db
      .update(lifecycleEnrollments)
      // Rescheduled by policy, not by a backlog: its waiting starts over.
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
  // Claim the (enrollment, step) slot BEFORE sending - never send a step twice.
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
      mayOfferPlan: mayOfferPlan(snapshot) && opts.now >= REWRITE_START,
      hasUsedChat: snapshot.hasChatted || snapshot.lastActivityAt !== null,
      plan: await loadPlanCopyFacts(snapshot, locale, opts.logger),
      now: opts.now,
    });
    const lastLook = await freshVerdict(enrollment, opts);
    if (!lastLook.go) {
      await exitEnrollment(enrollment.id, lastLook.reason);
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
    const nextStepDue = stepDueAt(journey.steps, nextStep, anchors, opts.now);
    const finished = nextStepDue === null;
    const nextDue = nextStepDue ?? opts.now;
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
  // These mails sell plans and credits, which nobody buys here.
  if (settings.paused || opts.dryRun || !(await isCreditSalesOn())) {
    return empty;
  }
  // Every journey mail carries an unsubscribe link. A billing notice has none.
  const hasJourneys = await isModuleOn("newsletter");
  const enrolled = hasJourneys
    ? await enrollNew({
        now,
        settings,
        onlyEmails: opts.onlyEmails,
        checkDomain: opts.checkDomain,
      })
    : 0;
  const transport = opts.transport ?? smtpLifecycleTransport;
  const renderEmail = createLifecycleEmailRenderer();
  const advanced = hasJourneys
    ? await advanceDue({
        now,
        settings,
        transport,
        logger: opts.logger,
        renderEmail,
        onlyEmails: opts.onlyEmails,
        checkDomain: opts.checkDomain,
      })
    : { sent: 0, exited: 0, deferred: 0, failed: 0 };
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
  /** People who paid within seven days after a mail of this journey. */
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
      // Reached before the first mail, a goal is none of ours.
      mailed: count(lifecycleEnrollments.lastSentAt),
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
    .select({
      journey: lifecycleEnrollments.journey,
      n: countDistinct(lifecycleEnrollments.userId),
    })
    .from(lifecycleSends)
    .innerJoin(
      lifecycleEnrollments,
      eq(lifecycleSends.enrollmentId, lifecycleEnrollments.id),
    )
    .innerJoin(
      paymentTransactions,
      eq(paymentTransactions.userId, lifecycleEnrollments.userId),
    )
    .where(
      and(
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
        sql`${paymentTransactions.createdAt} between ${lifecycleSends.sentAt} and ${lifecycleSends.sentAt} + interval '7 days'`,
      ),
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
        o.converted += r.mailed;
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
