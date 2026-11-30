import "server-only";

import { and, gt, inArray, isNull, type SQL, sql } from "drizzle-orm";
import {
  chatFolders,
  chatMessages,
  chatThreads,
  threadReports,
  threadShareLinks,
} from "next-vibe/agent/chat/db";
import { findGuestLeadComponent } from "next-vibe/agent/chat/storage/guest-media-cleanup/account-links";
import { enqueueStoragePurge } from "next-vibe/agent/chat/storage/storage-purge/enqueue";
import { studioGenerations } from "next-vibe/agent/media-studio/db";
import { coreEnv } from "next-vibe/core/env";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import {
  emailCampaigns,
  emailSendLog,
  leadEngagements,
  leadLeadLinks,
  leads,
} from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { frameExchangeTokens } from "next-vibe/platforms/vibe-frame/db";

import { companyLeads } from "@/companies/db";
import { creditPacks, creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { growthJourneys, growthVisits } from "@/leads/growth/db";
import { lifecycleEnrollments } from "@/leads/lifecycle/db";
import { emails } from "@/messenger/messages/db";
import { newsletterSubscriptions } from "@/newsletter/db";
import { pendingSignups, signupEvents } from "@/user/public/signup/db";

import {
  LEAD_RETENTION_BATCH_PAUSE_MS,
  LEAD_RETENTION_CLEANUP_TASK_ID,
  LEAD_RETENTION_DELETE_CHUNK,
  LEAD_RETENTION_MAX_COMPONENT,
  LEAD_RETENTION_SCAN_PAGE,
} from "./constants";
import type {
  LeadRetentionCleanupPostRequestOutput,
  LeadRetentionCleanupPostResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import {
  classifyComponent,
  componentKey,
  groupLeadComponents,
  type LeadComponent,
  leadRetentionCutoff,
  type LeadRetentionFacts,
  type LeadRetentionSkipReason,
  LeadRetentionVerdict,
  planDeleteBatches,
} from "./selection";

type CleanupDb = Pick<typeof db, "select" | "execute">;

/** Ledger rows that never carry paid value (free tier and its spend). */
const FREE_TRANSACTION_TYPES = [
  CreditTransactionType.FREE_GRANT,
  CreditTransactionType.FREE_RESET,
  CreditTransactionType.USAGE,
  CreditTransactionType.EXPIRY,
  CreditTransactionType.OTHER_DEVICES,
];

/** Root folders whose content other people can see. */
const PUBLISHED_ROOTS = [DefaultFolderId.PUBLIC, DefaultFolderId.SHARED];

/** Dependent rows removed by the lead delete (cascades), for the run log. */
const DEPENDENT_TABLES = [
  "pending_signups",
  "frame_exchange_tokens",
  "credit_wallets",
  "credit_packs",
  "credit_transactions",
  "chat_threads",
  "chat_messages",
  "chat_folders",
  "studio_generations",
  "growth_visits",
  "growth_journeys",
  "lead_engagements",
  "lead_lead_links",
  "signup_events",
] as const;

type DependentTable = (typeof DEPENDENT_TABLES)[number];
type DependentCounts = Record<DependentTable, number>;

/**
 * Session-like rows of a visitor. Leads have no rows in `sessions` (that
 * table is user-only); a guest's server-side session state is its pending
 * signup (email + password hash) and vibe-frame exchange tokens.
 */
const SESSION_TABLES: ReadonlySet<DependentTable> = new Set([
  "pending_signups",
  "frame_exchange_tokens",
]);

function emptyCounts(): DependentCounts {
  return {
    pending_signups: 0,
    frame_exchange_tokens: 0,
    credit_wallets: 0,
    credit_packs: 0,
    credit_transactions: 0,
    chat_threads: 0,
    chat_messages: 0,
    chat_folders: 0,
    studio_generations: 0,
    growth_visits: 0,
    growth_journeys: 0,
    lead_engagements: 0,
    lead_lead_links: 0,
    signup_events: 0,
  };
}

function uuidList(ids: readonly string[]): SQL {
  return sql.join(
    ids.map((id) => sql`${id}::uuid`),
    sql`, `,
  );
}

function textList(values: readonly string[]): SQL {
  return sql.join(
    values.map((value) => sql`${value}`),
    sql`, `,
  );
}

const SKIP_FIELD: Record<
  LeadRetentionSkipReason,
  keyof Pick<
    LeadRetentionCleanupPostResponseOutput,
    | "skippedAccountLinked"
    | "skippedNotGuest"
    | "skippedNewsletter"
    | "skippedPaidCredits"
    | "skippedCrm"
    | "skippedPublished"
    | "skippedRecentActivity"
    | "skippedComponentTooLarge"
    | "skippedChanged"
  >
> = {
  accountLinked: "skippedAccountLinked",
  notGuest: "skippedNotGuest",
  newsletter: "skippedNewsletter",
  paidCredits: "skippedPaidCredits",
  crm: "skippedCrm",
  published: "skippedPublished",
  recentActivity: "skippedRecentActivity",
  componentTooLarge: "skippedComponentTooLarge",
  changed: "skippedChanged",
};

export class LeadRetentionCleanupRepository {
  static async cleanup(
    data: LeadRetentionCleanupPostRequestOutput,
    platform: Platform,
    cronTaskId: string | undefined,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LeadRetentionCleanupPostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (
      !data.dryRun &&
      (platform !== Platform.CRON ||
        cronTaskId !== LEAD_RETENTION_CLEANUP_TASK_ID ||
        coreEnv.NODE_ENV !== Environment.PRODUCTION ||
        coreEnv.IS_PREVIEW_MODE)
    ) {
      return fail({
        message: t("errors.scheduledOnly"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      const result = await LeadRetentionCleanupRepository.scan(
        data,
        abortSignal,
        logger,
      );
      return success(result);
    } catch (error) {
      const parsed = parseError(error);
      logger.error("[LeadRetentionCleanup] Cleanup failed", parsed);
      return fail({
        message: t("errors.failed", { error: parsed.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async scan(
    data: LeadRetentionCleanupPostRequestOutput,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
  ): Promise<LeadRetentionCleanupPostResponseOutput> {
    const start = new Date();
    const cutoff = leadRetentionCutoff(start);
    const result: LeadRetentionCleanupPostResponseOutput = {
      cutoff: cutoff.toISOString(),
      leadsScanned: 0,
      eligibleLeads: 0,
      leadsDeleted: 0,
      sessionsDeleted: 0,
      relatedRowsDeleted: 0,
      skippedAccountLinked: 0,
      skippedNotGuest: 0,
      skippedNewsletter: 0,
      skippedPaidCredits: 0,
      skippedCrm: 0,
      skippedPublished: 0,
      skippedRecentActivity: 0,
      skippedComponentTooLarge: 0,
      skippedChanged: 0,
      deferred: 0,
      failed: 0,
      scanComplete: false,
      executionTimeMs: 0,
    };
    const deletedByTable = emptyCounts();
    // Members of multi-lead components already decided this run. Singletons
    // appear exactly once in the id-ordered scan and need no tracking.
    const decided = new Set<string>();
    let attempted = 0;
    let lastId: string | null = null;
    let budgetReached = false;

    while (!budgetReached) {
      if (abortSignal?.aborted) {
        break;
      }
      const page = await LeadRetentionCleanupRepository.findCandidates(
        cutoff,
        lastId,
      );
      if (page.length === 0) {
        result.scanComplete = true;
        break;
      }
      lastId = page[page.length - 1] ?? null;
      const candidates = page.filter((id) => !decided.has(id));
      if (candidates.length === 0) {
        continue;
      }

      const byRoot = groupLeadComponents(
        await findGuestLeadComponent(db, candidates),
      );
      const components = new Map<string, LeadComponent>();
      for (const component of byRoot.values()) {
        components.set(componentKey(component.members), component);
      }
      const facts = await LeadRetentionCleanupRepository.loadFacts(db, [
        ...new Set([...components.values()].flatMap((c) => c.members)),
      ]);

      const deletable: LeadComponent[] = [];
      for (const component of components.values()) {
        if (component.members.length > 1) {
          for (const member of component.members) {
            decided.add(member);
          }
        }
        const verdict = classifyComponent(
          component,
          facts,
          cutoff,
          LEAD_RETENTION_MAX_COMPONENT,
        );
        const size = component.members.length;
        result.leadsScanned += size;
        if (verdict !== LeadRetentionVerdict.DELETE) {
          result[SKIP_FIELD[verdict]] += size;
          continue;
        }
        result.eligibleLeads += size;
        if (data.dryRun) {
          continue;
        }
        if (attempted >= data.batchSize || abortSignal?.aborted) {
          result.deferred += size;
          budgetReached = true;
          continue;
        }
        attempted += size;
        deletable.push(component);
      }

      for (const batch of planDeleteBatches(
        deletable,
        LEAD_RETENTION_DELETE_CHUNK,
      )) {
        const batchLeads = batch.flatMap((component) => component.members);
        if (abortSignal?.aborted) {
          result.deferred += batchLeads.length;
          continue;
        }
        try {
          const outcome = await LeadRetentionCleanupRepository.deleteBatch(
            batch,
            cutoff,
          );
          result.leadsDeleted += outcome.deletedIds.length;
          result.skippedChanged += outcome.changed;
          for (const table of DEPENDENT_TABLES) {
            const count = outcome.counts[table];
            deletedByTable[table] += count;
            if (SESSION_TABLES.has(table)) {
              result.sessionsDeleted += count;
            } else {
              result.relatedRowsDeleted += count;
            }
          }
          if (outcome.deletedIds.length > 0) {
            logger.debug("[LeadRetentionCleanup] Deleted leads", {
              leadIds: outcome.deletedIds.join(","),
            });
          }
        } catch (error) {
          result.failed += batchLeads.length;
          logger.error("[LeadRetentionCleanup] Delete batch failed", {
            leads: batchLeads.length,
            firstLeadId: batchLeads[0] ?? null,
            error: parseError(error).message,
          });
        }
        await Bun.sleep(LEAD_RETENTION_BATCH_PAUSE_MS);
      }
    }

    result.executionTimeMs = Date.now() - start.getTime();
    logger.info(
      "[LeadRetentionCleanup] Finished",
      { dryRun: data.dryRun, ...result },
      { deletedByTable },
    );
    return result;
  }

  /**
   * Cheap pre-filter on the lead row alone: plain website guests whose own
   * timestamps are all older than the cutoff. loadFacts decides for real.
   */
  private static async findCandidates(
    cutoff: Date,
    afterId: string | null,
  ): Promise<string[]> {
    const rows = await db
      .select({ id: leads.id })
      .from(leads)
      .where(
        and(
          afterId ? gt(leads.id, afterId) : undefined,
          sql`${leads.source} = ${LeadSource.WEBSITE}`,
          inArray(leads.status, [LeadStatus.WEBSITE_USER, LeadStatus.NEW]),
          isNull(leads.email),
          isNull(leads.notes),
          isNull(leads.convertedUserId),
          isNull(leads.convertedAt),
          isNull(leads.signedUpAt),
          sql`GREATEST(${leads.createdAt}, ${leads.updatedAt}, ${leads.lastEngagementAt}, ${leads.lastEmailSentAt}, ${leads.uncensoredConsentAt}) < ${cutoff.toISOString()}::timestamp`,
        ),
      )
      .orderBy(leads.id)
      .limit(LEAD_RETENTION_SCAN_PAGE);
    return rows.map((row) => row.id.toLowerCase());
  }

  /** Retention facts for the given leads; see LeadRetentionFacts. */
  private static async loadFacts(
    database: CleanupDb,
    leadIds: readonly string[],
  ): Promise<Map<string, LeadRetentionFacts>> {
    const facts = new Map<string, LeadRetentionFacts>();
    if (leadIds.length === 0) {
      return facts;
    }
    const result = await database.execute<{
      lead_id: string;
      guest_record: boolean;
      newsletter: boolean;
      paid_credits: boolean;
      crm: boolean;
      published: boolean;
      last_activity_ms: number | string | null;
    }>(sql`
      SELECT l.id AS lead_id,
        (l.source = ${LeadSource.WEBSITE}
          AND l.status IN (${textList([LeadStatus.WEBSITE_USER, LeadStatus.NEW])})
          AND l.email IS NULL AND l.notes IS NULL) AS guest_record,
        EXISTS (SELECT 1 FROM ${newsletterSubscriptions} n WHERE n.lead_id = l.id) AS newsletter,
        EXISTS (
          SELECT 1 FROM ${creditWallets} w WHERE w.lead_id = l.id AND (
            w.balance > 0
            OR EXISTS (SELECT 1 FROM ${creditPacks} p WHERE p.wallet_id = w.id)
            OR EXISTS (SELECT 1 FROM ${creditTransactions} t WHERE t.wallet_id = w.id
              AND (t.journal_entry_id IS NOT NULL
                OR t.type NOT IN (${textList(FREE_TRANSACTION_TYPES)})))
          )
        ) AS paid_credits,
        (
          EXISTS (SELECT 1 FROM ${companyLeads} c WHERE c.lead_id = l.id)
          OR EXISTS (SELECT 1 FROM ${emailCampaigns} e WHERE e.lead_id = l.id)
          OR EXISTS (SELECT 1 FROM ${emails} m WHERE m.lead_id = l.id)
          OR EXISTS (SELECT 1 FROM ${lifecycleEnrollments} le WHERE le.lead_id = l.id)
          OR EXISTS (SELECT 1 FROM ${emailSendLog} s WHERE s.lead_id = l.id)
        ) AS crm,
        (
          EXISTS (SELECT 1 FROM ${chatThreads} t WHERE t.lead_id = l.id
            AND t.root_folder_id IN (${textList(PUBLISHED_ROOTS)}))
          OR EXISTS (SELECT 1 FROM ${chatFolders} f WHERE f.lead_id = l.id
            AND f.root_folder_id IN (${textList(PUBLISHED_ROOTS)}))
          OR EXISTS (SELECT 1 FROM ${threadShareLinks} sl
            JOIN ${chatThreads} t ON t.id = sl.thread_id WHERE t.lead_id = l.id)
        ) AS published,
        (extract(epoch FROM GREATEST(
          l.created_at, l.updated_at, l.last_engagement_at, l.last_email_sent_at,
          l.uncensored_consent_at,
          (SELECT max(v.visited_at) FROM ${growthVisits} v WHERE v.lead_id = l.id),
          (SELECT max(GREATEST(g.last_touch_at, g.updated_at)) FROM ${growthJourneys} g WHERE g.lead_id = l.id),
          (SELECT max(e.timestamp) FROM ${leadEngagements} e WHERE e.lead_id = l.id),
          (SELECT max(w.updated_at) FROM ${creditWallets} w WHERE w.lead_id = l.id),
          (SELECT max(t.created_at) FROM ${creditTransactions} t
            JOIN ${creditWallets} w ON w.id = t.wallet_id WHERE w.lead_id = l.id),
          (SELECT max(t.updated_at) FROM ${chatThreads} t WHERE t.lead_id = l.id),
          (SELECT max(m.updated_at) FROM ${chatMessages} m
            JOIN ${chatThreads} t ON t.id = m.thread_id WHERE t.lead_id = l.id),
          (SELECT max(f.updated_at) FROM ${chatFolders} f WHERE f.lead_id = l.id),
          (SELECT max(sg.created_at) FROM ${studioGenerations} sg WHERE sg.lead_id = l.id),
          (SELECT max(GREATEST(ll.created_at, ll.linked_at)) FROM ${leadLeadLinks} ll
            WHERE ll.lead_id_1 = l.id OR ll.lead_id_2 = l.id),
          (SELECT max(ps.sent_at) FROM ${pendingSignups} ps WHERE ps.lead_id = l.id),
          (SELECT max(se.occurred_at) FROM ${signupEvents} se WHERE se.lead_id = l.id),
          (SELECT max(GREATEST(ft.created_at, ft.used_at)) FROM ${frameExchangeTokens} ft WHERE ft.lead_id = l.id),
          (SELECT max(tr.created_at) FROM ${threadReports} tr WHERE tr.reporter_lead_id = l.id)
        )) * 1000)::float8 AS last_activity_ms
      FROM ${leads} l
      WHERE l.id IN (${uuidList(leadIds)})
    `);
    for (const row of result.rows) {
      const leadId = row.lead_id.toLowerCase();
      const activity =
        row.last_activity_ms === null ? null : Number(row.last_activity_ms);
      facts.set(leadId, {
        leadId,
        guestRecord: row.guest_record,
        newsletter: row.newsletter,
        paidCredits: row.paid_credits,
        crm: row.crm,
        published: row.published,
        lastActivityMs: activity,
      });
    }
    return facts;
  }

  /**
   * Deletes one batch of components in a single transaction. Locks the lead
   * rows first (FK inserts and conversions lock them too), then re-reads the
   * components and facts so a lead that converted, got linked or became
   * active during the scan stays. Storage purge is enqueued in the same
   * transaction so files are never orphaned by a committed delete.
   */
  private static async deleteBatch(
    batch: readonly LeadComponent[],
    cutoff: Date,
  ): Promise<{
    deletedIds: string[];
    changed: number;
    counts: DependentCounts;
  }> {
    const allMembers = batch.flatMap((component) => component.members);
    return db.transaction(async (tx) => {
      const locked = new Set(
        (
          await tx
            .select({ id: leads.id })
            .from(leads)
            .where(inArray(leads.id, allMembers))
            .orderBy(leads.id)
            .for("update", { skipLocked: true })
        ).map((row) => row.id.toLowerCase()),
      );
      const current = groupLeadComponents(
        await findGuestLeadComponent(tx, [...locked]),
      );
      const facts = await LeadRetentionCleanupRepository.loadFacts(tx, [
        ...locked,
      ]);

      const confirmed: string[] = [];
      let changed = 0;
      for (const planned of batch) {
        const key = componentKey(planned.members);
        const now = current.get(planned.members[0] ?? "");
        const stillSame =
          now !== undefined &&
          planned.members.every(
            (member) =>
              locked.has(member) &&
              componentKey(current.get(member)?.members ?? []) === key,
          );
        const recheck =
          stillSame && now
            ? classifyComponent(
                now,
                facts,
                cutoff,
                LEAD_RETENTION_MAX_COMPONENT,
              )
            : LeadRetentionVerdict.CHANGED;
        if (recheck !== LeadRetentionVerdict.DELETE) {
          changed += planned.members.length;
          continue;
        }
        confirmed.push(...planned.members);
      }
      if (confirmed.length === 0) {
        return { deletedIds: [], changed, counts: emptyCounts() };
      }

      const counts = await LeadRetentionCleanupRepository.countDependents(
        tx,
        confirmed,
      );
      // guest-media-cleanup treats unknown lead ids as accounts and never
      // touches their files, so the purge queue takes them over.
      await enqueueStoragePurge(tx, {
        reason: "leadRetention",
        userId: null,
        leadIds: confirmed,
        threadIds: [],
      });
      // Every FK to leads is ON DELETE CASCADE or SET NULL (checked against
      // the drizzle snapshot); the set-null tables (newsletter, lifecycle,
      // send log) are excluded by the facts, so this is the only write.
      const deleted = await tx
        .delete(leads)
        .where(inArray(leads.id, confirmed))
        .returning({ id: leads.id });
      return {
        deletedIds: deleted.map((row) => row.id.toLowerCase()),
        changed,
        counts,
      };
    });
  }

  private static async countDependents(
    database: CleanupDb,
    leadIds: readonly string[],
  ): Promise<DependentCounts> {
    const ids = uuidList(leadIds);
    const result = await database.execute<
      Record<DependentTable, number | string>
    >(sql`
      SELECT
        (SELECT count(*) FROM ${pendingSignups} WHERE lead_id IN (${ids})) AS pending_signups,
        (SELECT count(*) FROM ${frameExchangeTokens} WHERE lead_id IN (${ids})) AS frame_exchange_tokens,
        (SELECT count(*) FROM ${creditWallets} WHERE lead_id IN (${ids})) AS credit_wallets,
        (SELECT count(*) FROM ${creditPacks} p JOIN ${creditWallets} w ON w.id = p.wallet_id
          WHERE w.lead_id IN (${ids})) AS credit_packs,
        (SELECT count(*) FROM ${creditTransactions} t JOIN ${creditWallets} w ON w.id = t.wallet_id
          WHERE w.lead_id IN (${ids})) AS credit_transactions,
        (SELECT count(*) FROM ${chatThreads} WHERE lead_id IN (${ids})) AS chat_threads,
        (SELECT count(*) FROM ${chatMessages} m JOIN ${chatThreads} t ON t.id = m.thread_id
          WHERE t.lead_id IN (${ids})) AS chat_messages,
        (SELECT count(*) FROM ${chatFolders} WHERE lead_id IN (${ids})) AS chat_folders,
        (SELECT count(*) FROM ${studioGenerations} WHERE lead_id IN (${ids})) AS studio_generations,
        (SELECT count(*) FROM ${growthVisits} WHERE lead_id IN (${ids})) AS growth_visits,
        (SELECT count(*) FROM ${growthJourneys} WHERE lead_id IN (${ids})) AS growth_journeys,
        (SELECT count(*) FROM ${leadEngagements} WHERE lead_id IN (${ids})) AS lead_engagements,
        (SELECT count(*) FROM ${leadLeadLinks}
          WHERE lead_id_1 IN (${ids}) OR lead_id_2 IN (${ids})) AS lead_lead_links,
        (SELECT count(*) FROM ${signupEvents} WHERE lead_id IN (${ids})) AS signup_events
    `);
    const row = result.rows[0];
    const counts = emptyCounts();
    if (!row) {
      return counts;
    }
    for (const table of DEPENDENT_TABLES) {
      counts[table] = Number(row[table]);
    }
    return counts;
  }
}
