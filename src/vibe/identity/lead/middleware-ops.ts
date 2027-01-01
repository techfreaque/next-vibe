import { and, desc, eq, isNull, ne, or, type SQL, sql } from "drizzle-orm";
import { union } from "drizzle-orm/pg-core";

import { coreEnv } from "../../core/env";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "../../core/i18n/core/language-utils";
import { parseError } from "../../core/utils/parse-error";
import { isPrivateAddress } from "../../core/utils/ssrf-guard";
import { sanitizeTelemetryUrl } from "../../core/utils/telemetry-url";
import { db } from "../../database";
import { getGuestLeadPool } from "../../database/client";
import { databaseFailureDiagnostics } from "../../database/error-diagnostics";
import { Environment } from "../../env/env-util";
import type { EndpointLogger } from "../../logger/types";
import { matchDeclaredCrawler } from "../middleware/lead-id/verified-crawler";
import {
  GuestLeadDatabaseDeadlineError,
  type LeadProvisionStep,
  withLeadDatabaseDeadline,
  withLeadLookupDeadline,
} from "./database-deadline";
import { leadLeadLinks, leads, userLeadLinks } from "./db";
import { LeadSource, LeadStatus } from "./enum";
import { GUEST_IP_POOL_WINDOW_HOURS, ipPoolKey } from "./ip-key";
import { mayLinkByIp } from "./ip-link-eligibility";
import { parseLeadUserAgent } from "./user-agent";

const pendingLeadLookups = new Map<
  string,
  { deadlineMs: number; result: Promise<boolean> }
>();

export interface ClientInfo {
  /** Browser documents without a cookie need a separate visitor record. */
  browserSession?: boolean;
  userAgent?: string;
  ipAddress?: string;
  referer?: string;
  /** Visitor country from the IP (ISO alpha-2), null when unresolved */
  geoCountry?: string | null;
  /** Primary Accept-Language subtag ("hi"), null when absent */
  acceptLanguage?: string | null;
  /** Normalized q-ordered top 3 Accept-Language tags ("hi-IN,hi,en-US"), null when absent */
  acceptLanguages?: string | null;
}

/**
 * Does `leadId` exist? `null` = the lookup itself failed (DB timeout/blip):
 * unknown, NOT missing — callers must not treat it as a dead identity.
 * Callers supplying a deadline receive the original database error on failure.
 */
export function validateLeadIdExists(
  leadId: string,
  deadlineMs: number,
): Promise<boolean>;
export function validateLeadIdExists(
  leadId: string,
  deadlineMs?: number,
): Promise<boolean | null>;
export async function validateLeadIdExists(
  leadId: string,
  deadlineMs?: number,
): Promise<boolean | null> {
  const lookup = async (
    connection: Pick<typeof db, "select">,
  ): Promise<boolean> => {
    const [lead] = await connection
      .select({ id: leads.id })
      .from(leads)
      .where(eq(leads.id, leadId))
      .limit(1);
    return !!lead;
  };
  if (deadlineMs !== undefined) {
    const pending = pendingLeadLookups.get(leadId);
    const now = performance.now();
    // Parallel requests from the same visitor can share the in-flight SELECT.
    // Each caller keeps its own deadline and a settled result is discarded.
    if (
      pending &&
      pending.deadlineMs > now &&
      pending.deadlineMs <= deadlineMs
    ) {
      try {
        return await pending.result;
      } catch (error) {
        if (
          !(error instanceof GuestLeadDatabaseDeadlineError) ||
          performance.now() >= deadlineMs
        ) {
          return Promise.reject(error);
        }
        return validateLeadIdExists(leadId, deadlineMs);
      }
    }
    const result = withLeadLookupDeadline(
      getGuestLeadPool(),
      deadlineMs,
      lookup,
    );
    const active = { deadlineMs, result };
    pendingLeadLookups.set(leadId, active);
    try {
      return await result;
    } finally {
      if (pendingLeadLookups.get(leadId) === active) {
        pendingLeadLookups.delete(leadId);
      }
    }
  }
  try {
    return await lookup(db);
  } catch {
    return null;
  }
}

/** Deferred: the credit schema stays off cold auth and socket imports. */
// oxlint-disable-next-line typescript/explicit-function-return-type -- the module's own type
const loadPersonRule = () => import("@/credits/anti-farming/person");

interface LeadOutcome {
  id: string;
  created: boolean;
  /** Link the lead to same-IP guests (a new, non-bot lead). */
  linkIp: boolean;
}

export async function createAnonymousLead(
  clientInfo: ClientInfo,
  locale: CountryLanguage,
  logger: EndpointLogger,
  deadlineMs?: number,
): Promise<string> {
  const findReusable = async (
    connection: Pick<typeof db, "select">,
  ): Promise<LeadOutcome | undefined> => {
    const id = await findReusableGuest(connection, clientInfo, logger);
    // A reused lead was linked when it was created.
    return id ? { id, created: false, linkIp: false } : undefined;
  };
  const provision = async (
    connection: typeof db,
    setStep?: (step: LeadProvisionStep) => void,
  ): Promise<LeadOutcome> => {
    const created = await provisionAnonymousLead(
      connection,
      clientInfo,
      locale,
      logger,
      setStep,
    );
    // A bot lead never joins a guest pool, so linking it would only add edges.
    return { id: created.id, created: true, linkIp: !created.isBot };
  };
  const lead =
    deadlineMs === undefined
      ? ((clientInfo.browserSession ? undefined : await findReusable(db)) ??
        (await provision(db)))
      : await withLeadDatabaseDeadline(
          getGuestLeadPool(),
          deadlineMs,
          provision,
          clientInfo.browserSession ? undefined : findReusable,
        );
  // Same-IP guest linking runs after the lead row is committed, never inside
  // the request's 1.5 s guest deadline: a slow link (prod 2026-12-19 16:27 and
  // 16:30, INSERT lead_lead_links stalled ~1.4 s during S1 host CPU steal)
  // cancelled the whole provision and the visitor rendered without a lead.
  // Now a slow DB moment costs a late link; the free-credit pool waits for it
  // (ensureGuestIpLinks before the first lead wallet is created).
  if (lead.linkIp && clientInfo.ipAddress) {
    const link = linkWithRetry(lead.id, clientInfo.ipAddress, logger);
    if (deadlineMs === undefined) {
      await link;
    } else {
      trackPendingIpLink(lead.id, link);
    }
  }
  if (lead.created) {
    void loadPersonRule()
      .then(({ noteNewGuest }) =>
        noteNewGuest(
          lead.id,
          clientInfo.ipAddress,
          clientInfo.userAgent,
          logger,
        ),
      )
      .catch((error) => {
        logger.warn("Failed to load the free pool's person rule", {
          error: parseError(error).message,
        });
      });
  }
  return lead.id;
}

async function findReusableGuest(
  connection: Pick<typeof db, "select">,
  clientInfo: ClientInfo,
  logger: EndpointLogger,
): Promise<string | undefined> {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

  const conditions = [
    eq(leads.isBot, false),
    eq(leads.status, LeadStatus.WEBSITE_USER),
    eq(leads.source, LeadSource.WEBSITE),
    isNull(leads.email),
    // Match the guest IP index predicate and leave account-linked leads alone.
    isNull(leads.convertedUserId),
    sql`${leads.createdAt} > ${fiveMinutesAgo}`,
    sql`${leads.metadata}->>'browserSession' IS DISTINCT FROM 'true'`,
  ];

  if (clientInfo.ipAddress) {
    conditions.push(
      sql`${leads.metadata}->>'ipAddress' = ${clientInfo.ipAddress}`,
      sql`GREATEST(${leads.createdAt}, ${leads.updatedAt}) > ${fiveMinutesAgo}`,
    );
  }

  if (clientInfo.userAgent) {
    conditions.push(
      sql`${leads.metadata}->>'userAgent' = ${clientInfo.userAgent}`,
    );
  }

  const [existingLead] = await connection
    .select({ id: leads.id })
    .from(leads)
    .where(and(...conditions))
    .limit(1);

  if (existingLead) {
    logger.debug("Found existing anonymous lead", { leadId: existingLead.id });
  }
  return existingLead?.id;
}

export async function provisionAnonymousLead(
  connection: Pick<typeof db, "insert">,
  clientInfo: ClientInfo,
  locale: CountryLanguage,
  logger: EndpointLogger,
  setStep?: (step: LeadProvisionStep) => void,
): Promise<{ id: string; isBot: boolean }> {
  const { language, country } = getLanguageAndCountryFromLocale(locale);
  // Typed identity columns (lead analytics, list, detail) plus the metadata
  // copy the duplicate check above and older readers use.
  const parsed = clientInfo.userAgent
    ? parseLeadUserAgent(clientInfo.userAgent)
    : null;
  // A self-declared crawler (same named-token list that serves crawlers pages
  // without a lead) is a bot lead: no free credits (claimGuestPool) and never
  // a bridge in a guest pool walk (credits/pool-members.ts). Before this, no
  // lead was ever flagged, so 19k HeadlessChrome leads behind one IP chained
  // a 21k-lead guest pool whose walk hit the 15 s statement timeout
  // (prod 2026-12-08 "Failed to get lead pool", credits 500 for that IP).
  const isBot = matchDeclaredCrawler(clientInfo.userAgent) !== null;

  setStep?.("insert-guest");
  const [newLead] = await connection
    .insert(leads)
    .values({
      email: null,
      businessName: "",
      contactName: null,
      phone: null,
      website: null,
      country,
      language,
      geoCountry: clientInfo.geoCountry ?? null,
      acceptLanguage: clientInfo.acceptLanguage ?? null,
      acceptLanguages: clientInfo.acceptLanguages ?? null,
      ipAddress: clientInfo.ipAddress ?? null,
      userAgent: clientInfo.userAgent ?? null,
      deviceType: parsed?.deviceType ?? null,
      isBot,
      browser: parsed?.browser ?? null,
      os: parsed?.os ?? null,
      source: LeadSource.WEBSITE,
      status: LeadStatus.WEBSITE_USER,
      notes: null,
      metadata: {
        anonymous: true,
        ...(clientInfo.browserSession ? { browserSession: true } : {}),
        createdFromTracking: true,
        userAgent: clientInfo.userAgent ?? null,
        ipAddress: clientInfo.ipAddress ?? null,
        ipKey: ipPoolKey(clientInfo.ipAddress),
        referer: sanitizeTelemetryUrl(clientInfo.referer, true),
        timestamp: new Date().toISOString(),
      },
    })
    .returning({ id: leads.id });

  logger.debug(`Created anonymous lead ${newLead.id}`);

  // Credit wallet is created lazily on first balance check — no eager init needed here.
  // Same-IP linking runs after the commit (createAnonymousLead).
  return { id: newLead.id, isBot };
}

/**
 * Production sees real visitors only through the edge proxy (X-Forwarded-For
 * = the client). A loopback/private address there is the server talking to
 * itself (deploy warmup, health probes over the docker bridge / WireGuard),
 * never a guest: pooling those leads glues unrelated server traffic into one
 * ever-growing pool. Dev/test/preview keep linking (local runs are all
 * 127.0.0.1 and the anti-farming tests use private ranges).
 */
export function isServerSideIp(
  ipAddress: string,
  production: boolean = coreEnv.NODE_ENV === Environment.PRODUCTION &&
    !coreEnv.IS_PREVIEW_MODE,
): boolean {
  return production && isPrivateAddress(ipAddress);
}

/**
 * Bound per-lead ip_match edge fan-out so shared/CGNAT IPs form a sparse
 * 2-connected pool instead of a dense 20-regular graph whose recursive pool
 * walks scan orders of magnitude more buffers. Linking to 2 existing guest
 * peers still keeps the component connected if one peer converts to an account.
 */
const GUEST_IP_LINK_FANOUT_LIMIT = 2;

/**
 * Guests behind one IP share ONE guest pool: a new lead links (ip_match) to
 * up to GUEST_IP_LINK_FANOUT_LIMIT guest leads seen from the same IP key
 * (IPv4 /32, IPv6 /64) with the same browser within the last
 * GUEST_IP_POOL_WINDOW_HOURS, incognito included. Under the free pool's older
 * rule any browser counts.
 * Leads that belong to an account are never IP-linked: accounts only join
 * devices through strong signals (login, same lead cookie).
 * Never linked: server-side IPs (see isServerSideIp) and leads flagged
 * `metadata.ipLinkExempt` (the HA health probe's lead, set by an admin: a
 * request header or user agent would let anyone opt out of guest pooling), and
 * visitors whose old id was refused (see ip-link-eligibility.ts).
 */
async function linkLeadsByIp(
  newLeadId: string,
  ipAddress: string,
  logger: EndpointLogger,
): Promise<boolean> {
  const startedAt = performance.now();
  const ipKey = ipPoolKey(ipAddress);
  if (!ipKey || isServerSideIp(ipAddress)) {
    return true;
  }
  const since = new Date(
    Date.now() - GUEST_IP_POOL_WINDOW_HOURS * 60 * 60 * 1000,
  );
  const { addressAloneLinksGuests } = await loadPersonRule();
  const anyBrowser = await addressAloneLinksGuests();

  // Select and insert in one statement. Each IP column is searched in its
  // own branch, newest first, with the LIMIT inside: that matches the
  // (ip, GREATEST(created_at, updated_at)) partial indexes, so PostgreSQL
  // walks the index backwards and stops at the second match. One
  // `ipKey = $1 OR ipAddress = $2 ... LIMIT 2` query let the planner pick a
  // sequential scan expecting ~1,700 matches; for a new visitor's IP (no
  // match) that read all of `leads` (55k pages, 380-410 ms cold, prod
  // 2026-12-19 XA_y / aA_F). Never ORDER BY leads.id + LIMIT directly on
  // `leads` either: that walks leads_pkey across the table (prod 2026-12-14
  // 1LQpmEUpIGpaeRSs). The matched ids are sorted ascending afterwards so
  // concurrent same-IP inserts acquire FOR KEY SHARE FK locks in
  // deterministic order (40P01, AW4yqEN2r7eZZSfg).
  const seenAt = sql<Date>`GREATEST(${leads.createdAt}, ${leads.updatedAt})`;
  const peerWhere = (ipMatch: SQL): SQL | undefined =>
    and(
      ne(leads.id, newLeadId),
      eq(leads.isBot, false),
      isNull(leads.email),
      isNull(leads.convertedUserId),
      ipMatch,
      anyBrowser
        ? undefined
        : sql`coalesce(${leads.userAgent}, ${leads.metadata}->>'userAgent') = (
            SELECT coalesce(own.user_agent, own.metadata->>'userAgent')
            FROM ${leads} own WHERE own.id = ${newLeadId}::uuid
          )`,
      sql`${seenAt} >= ${since}`,
      mayLinkByIp(sql`${leads.metadata}`),
      sql`NOT EXISTS (SELECT 1 FROM ${userLeadLinks} ull WHERE ull.lead_id = ${leads.id})`,
    );
  const peers = union(
    db
      .select({ id: leads.id, seenAt: seenAt.as("seen_at") })
      .from(leads)
      .where(peerWhere(sql`${leads.metadata}->>'ipKey' = ${ipKey}`))
      .orderBy(desc(seenAt))
      .limit(GUEST_IP_LINK_FANOUT_LIMIT),
    // Legacy leads (before 2026-11-24) carry only the exact ipAddress.
    db
      .select({ id: leads.id, seenAt: seenAt.as("seen_at") })
      .from(leads)
      .where(peerWhere(sql`${leads.metadata}->>'ipAddress' = ${ipAddress}`))
      .orderBy(desc(seenAt))
      .limit(GUEST_IP_LINK_FANOUT_LIMIT),
  ).as("guest_peers");
  const matched = db
    .select({ id: peers.id })
    .from(peers)
    .orderBy(desc(peers.seenAt))
    .limit(GUEST_IP_LINK_FANOUT_LIMIT)
    .as("matched_guest_leads");

  const eligible = db
    .select({
      id: sql<string>`gen_random_uuid()`,
      leadId1: sql<string>`${newLeadId}::uuid`,
      leadId2: matched.id,
      linkReason: sql<"ip_match">`'ip_match'`,
      linkedAt: sql<Date>`now()`,
      createdAt: sql<Date>`now()`,
    })
    .from(matched)
    .where(
      sql`EXISTS (SELECT 1 FROM ${leads} own WHERE own.id = ${newLeadId}::uuid AND ${mayLinkByIp(sql`own.metadata`)})`,
    )
    .orderBy(matched.id);

  try {
    const result = await db
      .insert(leadLeadLinks)
      .select(eligible.getSQL())
      .onConflictDoNothing();
    if (result.rowCount !== null && result.rowCount > 0) {
      logger.debug("Linked new lead to same-IP guest leads", {
        newLeadId,
        linkedCount: result.rowCount,
      });
    }
    return true;
  } catch (error) {
    const normalized = error instanceof Error ? error : parseError(error);
    logger.warn("Same-IP lead link attempt failed", {
      ...databaseFailureDiagnostics(normalized),
      stage: "insert-select-links",
      refusalDetail: {
        addressFamily: ipAddress.includes(":") ? "ipv6" : "ipv4",
      },
      elapsedMs: Math.round(performance.now() - startedAt),
    });
    return false;
  }
}

/** Wait before the second link attempt (deadlock or a slow DB moment). */
const IP_LINK_RETRY_DELAY_MS = 2_000;

/** Link after the lead row is committed; one retry, then an error row. */
async function linkWithRetry(
  leadId: string,
  ipAddress: string,
  logger: EndpointLogger,
): Promise<void> {
  if (await linkLeadsByIp(leadId, ipAddress, logger)) {
    return;
  }
  await new Promise<void>((resolve) => {
    setTimeout(resolve, IP_LINK_RETRY_DELAY_MS);
  });
  if (await linkLeadsByIp(leadId, ipAddress, logger)) {
    logger.info("Same-IP lead link succeeded on retry", { leadId });
    return;
  }
  // ensureGuestIpLinks retries once more before the lead's first wallet.
  logger.error("Failed to link leads by IP", {
    leadId,
    attempts: 2,
    nextAttempt: "first credit wallet",
  });
}

/** In-flight post-commit links on this process, by lead id. */
const pendingIpLinks = new Map<string, Promise<void>>();

/** linkWithRetry never rejects: every failure is logged inside it. */
function trackPendingIpLink(leadId: string, link: Promise<void>): void {
  const tracked = link.finally(() => {
    if (pendingIpLinks.get(leadId) === tracked) {
      pendingIpLinks.delete(leadId);
    }
  });
  pendingIpLinks.set(leadId, tracked);
}

/**
 * The guest free-credit pool is computed from lead_lead_links, so a new
 * guest's first wallet must see its same-IP links, or a fresh incognito
 * window would start a fresh guest allowance. Call before creating a lead's
 * first credit wallet: waits for this process's in-flight link, and when the
 * lead has no ip_match link yet (the link ran on another node and failed, or
 * found no peers then) runs the idempotent link once more.
 */
export async function ensureGuestIpLinks(
  leadId: string,
  logger: EndpointLogger,
): Promise<void> {
  const pending = pendingIpLinks.get(leadId);
  if (pending) {
    await pending;
    return;
  }
  const [lead] = await db
    .select({
      ipAddress: sql<string | null>`${leads.metadata}->>'ipAddress'`,
      isBot: leads.isBot,
      email: leads.email,
      convertedUserId: leads.convertedUserId,
    })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  if (
    !lead?.ipAddress ||
    lead.isBot ||
    lead.email !== null ||
    lead.convertedUserId !== null
  ) {
    return;
  }
  // Its own query: as a correlated EXISTS in the select list, drizzle renders
  // ${leads.id} unqualified ("id"), which binds to lead_lead_links.id inside
  // the subquery, so the check never matched and every call linked again.
  const [linked] = await db
    .select({ id: leadLeadLinks.id })
    .from(leadLeadLinks)
    .where(
      and(
        eq(leadLeadLinks.linkReason, "ip_match"),
        or(
          eq(leadLeadLinks.leadId1, leadId),
          eq(leadLeadLinks.leadId2, leadId),
        ),
      ),
    )
    .limit(1);
  if (linked) {
    return;
  }
  if (!(await linkLeadsByIp(leadId, lead.ipAddress, logger))) {
    logger.error("Failed to link leads by IP", {
      leadId,
      attempts: 1,
      nextAttempt: "none: wallet created from the unlinked pool",
    });
  }
}

/** Tests: wait for a lead's post-commit same-IP link on this process. */
export async function awaitPendingIpLink(leadId: string): Promise<void> {
  await pendingIpLinks.get(leadId);
}
