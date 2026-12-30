import "server-only";

/**
 * Per-lead facts + segment filter SQL shared by every lead analytics report and
 * the lead list. One definition of "source", "bot", "signed up", "paid" etc.
 *
 * Cohort rule: a lead belongs to the period it was created in (leads.created_at).
 * Funnel steps count whenever they happened, so a cohort's numbers can still
 * grow after the period ends.
 */
import { type SQL, sql } from "drizzle-orm";
import { normalizeAcceptLanguageTag } from "next-vibe/identity/lead/accept-language";
import { utcSql } from "next-vibe/unified-ui/analytics/window-sql";

import {
  CHROME_131_CRAWLER_REFERRER_HOST,
  CHROME_131_CRAWLER_REFERRER_PATH,
  CHROME_131_CRAWLER_UA,
  MAC_CHROME_CRAWLER_UA_PATTERN,
} from "@/leads/growth/chrome-131-crawler";
import { PaymentStatus } from "@/payment/enum";

import {
  botFamilySql,
  ipPrefixSql,
  isBotFamilySql,
  leadBrowserSql,
  leadDeviceSql,
  leadIpSql,
  leadOsSql,
  leadUserAgentSql,
  notBotFamilySql,
  uaFingerprintSql,
  userAgentShapeSql,
} from "./bot-sql";
import {
  BotFamily,
  CHANNEL_FILTER_TO_TYPE,
  CHANNEL_TYPE_TO_FILTER,
  DEVICE_FILTER_TO_TYPE,
  DEVICE_TYPE_TO_FILTER,
  FunnelReach,
  isBotFamily,
  LeadChannelFilter,
  LeadDeviceFilter,
  LeadDimension,
  NONE_FILTER_VALUE,
  TrafficFilter,
} from "./enum";
import type { LeadDrillFilters, LeadSegmentFilters } from "./filters";
import { LEAD_SEGMENT_TEXT_KEYS, pickSegmentFilters } from "./filters";

type LeadDimensionValue = (typeof LeadDimension)[keyof typeof LeadDimension];

// The Nov 20 crawl paired this exact browser string with a Google origin
// referrer. Preserve older traffic and leads with observed account or chat activity.
const chrome131Crawler = (noLeadChat: SQL): SQL => sql`(
  ident.ua = ${CHROME_131_CRAWLER_UA}
  AND l.created_at >= timestamp '2026-11-20'
  AND l.metadata->>'anonymous' = 'true'
  AND l.metadata->>'referer' = ${CHROME_131_CRAWLER_REFERRER_PATH}
  AND j.first_referrer_host = ${CHROME_131_CRAWLER_REFERRER_HOST}
  AND l.email IS NULL
  AND l.converted_user_id IS NULL AND j.user_id IS NULL
  AND l.signed_up_at IS NULL AND j.signed_up_at IS NULL
  AND j.first_chat_at IS NULL AND ${noLeadChat}
)`;

// A page request from a browser that names no language. Browsers send
// Accept-Language with a page load, HTTP clients posing as one often do not.
// Counted as automation in two proven groups, and never for a lead with a
// chat, an account or a page event (prod 2026-12-13 to 12-26):
// - a Google referrer with any browser user agent. This replaces the referrer
//   path above as evidence, which guest leads stopped recording on 2026-12-03
//   (ae47797ba4). The crawl made 2,969 such arrivals, none of them active.
// - desktop Chrome with any or no referrer: 13 of 45,528 leads ran a page
//   event, against 4.5 % of desktop leads that name a language.
// Opera and ChromeOS stay out of the second group: some people there send no
// language.
const browserWithoutLanguage = (noLeadChat: SQL): SQL => sql`(
  l.accept_language IS NULL AND l.accept_languages IS NULL
  AND l.metadata->>'browserSession' = 'true'
  AND l.created_at >= timestamp '2026-12-03'
  AND ident.ua LIKE 'Mozilla/5.0 (%'
  AND (j.first_referrer_host = ${CHROME_131_CRAWLER_REFERRER_HOST}
    OR (ident.ua LIKE '%Chrome/%Safari/%' AND ident.ua !~ 'Mobile|Android|OPR/|Edg|CrOS'))
  AND l.last_engagement_at IS NULL
  AND l.email IS NULL
  AND l.converted_user_id IS NULL AND j.user_id IS NULL
  AND l.signed_up_at IS NULL AND j.signed_up_at IS NULL
  AND j.first_chat_at IS NULL AND ${noLeadChat}
)`;

// Mac Chrome crawler cohort (since 2026-11-14, residential proxies, 80+
// countries, evidence in scratchpad/growth/india-2026-11-27.md): reduced
// Chrome 133/142/150/158 Mac UAs with no referrer and no account, chat or
// signup activity. Real users of these builds keep a referrer or act.
const macChromeCrawler = (
  noLeadChat: SQL,
  agentMatches: SQL = sql`ident.ua ~ ${MAC_CHROME_CRAWLER_UA_PATTERN}`,
): SQL => sql`(
  ${agentMatches}
  AND l.created_at >= timestamp '2026-11-14'
  AND j.first_referrer_host IS NULL
  AND coalesce(nullif(btrim(l.metadata->>'referer'), ''), '') = ''
  AND l.email IS NULL
  AND l.converted_user_id IS NULL AND j.user_id IS NULL
  AND l.signed_up_at IS NULL AND j.signed_up_at IS NULL
  AND j.first_chat_at IS NULL AND ${noLeadChat}
)`;

/** Fewest leads of one address and day that can be a burst. */
const BURST_MIN_IDENTITIES = 20;
/** Fewest direct arrivals within one minute that can be a distributed burst. */
const DISTRIBUTED_MIN_ARRIVALS = 100;
/** Fewest page visits on the first day that can be parallel arrivals. */
const PARALLEL_MIN_VISITS = 20;
/** Fewest direct arrivals of one browser string and day that can be judged. */
const UNATTENDED_MIN_ARRIVALS = 20;
/** Of this many such arrivals, at least one person acts. */
const UNATTENDED_ARRIVALS_PER_ACTION = 10;

// A burst of fresh browser identities from one address and exact browser
// string. A browser string, a hosting network or inactivity alone is
// insufficient. Browser events can be scripted and a scraper that runs our
// scripts returns its visitor pass, so only server-side activity vetoes this
// reporting classification.
function burstCandidates(alias: string): SQL {
  const lead = sql.raw(alias);
  return sql`${lead}.ip_address IS NOT NULL
    AND ${lead}.metadata->>'browserSession' = 'true'
    AND ${lead}.continues_lead_id IS NULL
    AND ${lead}.email IS NULL
    AND ${lead}.converted_user_id IS NULL AND ${lead}.signed_up_at IS NULL
    AND nullif(btrim(${lead}.metadata->>'referer'), '') IS NULL`;
}

/**
 * Membership in a small materialized list, looked up in a hash table. Postgres
 * expects one row from such a list and would compare every lead with every
 * entry: 317 million comparisons, 50 s for two months of leads. The CASE keeps
 * it from turning the lookup back into that join.
 */
function isListed(key: SQL, list: SQL): SQL {
  return sql`(CASE WHEN ${key} IN (${list}) THEN true ELSE false END)`;
}

// Check the full address and day for the candidate keys, even when the report
// selects only one lead. The index probe can stop at the qualifying count.
const browserIdentityBursts = sql`fresh_agents AS MATERIALIZED (
    SELECT id, ip_address, created_at, is_bot, last_engagement_at,
      date_trunc('day', created_at) AS day, ua
    FROM lead_agents WHERE burst_candidate
  ), candidate_addresses AS MATERIALIZED (
    SELECT DISTINCT ip_address, day FROM fresh_agents WHERE ua LIKE 'Mozilla/5.0 (%'
  ), busy_addresses AS MATERIALIZED (
    SELECT address.ip_address, address.day FROM candidate_addresses address
    WHERE EXISTS (
      SELECT 1 FROM leads peer WHERE peer.ip_address = address.ip_address
        AND peer.created_at >= address.day AND peer.created_at < address.day + interval '1 day'
      OFFSET ${BURST_MIN_IDENTITIES - 1}
    )
  ), browser_burst_keys AS MATERIALIZED (
    SELECT DISTINCT a.ip_address, a.day, a.ua
    FROM fresh_agents a
    WHERE a.ua LIKE 'Mozilla/5.0 (%' AND ${isListed(sql`(a.ip_address, a.day)`, sql`SELECT ip_address, day FROM busy_addresses`)}
  ), browser_bursts AS MATERIALIZED (
    SELECT k.ip_address, k.day, k.ua
    FROM browser_burst_keys k
    WHERE EXISTS (
      SELECT 1
      FROM (
        SELECT sum(n) AS identities, max(n) AS peak
        FROM (
          SELECT date_trunc('second', peer.created_at) AS second, count(*) AS n
          FROM leads peer
          WHERE peer.ip_address = k.ip_address
            AND peer.created_at >= k.day AND peer.created_at < k.day + interval '1 day'
            AND ${leadUserAgentSql("peer")} = k.ua
            AND ${burstCandidates("peer")}
          GROUP BY 1
        ) seconds
        GROUP BY date_trunc('minute', second)
      ) minutes
      HAVING (sum(identities) >= ${BURST_MIN_IDENTITIES} AND max(peak) >= 10)
        OR (sum(identities) >= 500 AND max(identities) >= 20 AND NOT EXISTS (
          SELECT 1 FROM leads peer
          WHERE peer.ip_address = k.ip_address
            AND peer.created_at >= k.day AND peer.created_at < k.day + interval '1 day'
            AND ${leadUserAgentSql("peer")} = k.ua
            AND (peer.last_engagement_at IS NOT NULL
              OR peer.email IS NOT NULL OR peer.converted_user_id IS NOT NULL
              OR peer.signed_up_at IS NOT NULL OR EXISTS (
                SELECT 1 FROM chat_threads ct WHERE ct.lead_id = peer.id
              ) OR EXISTS (
                SELECT 1 FROM growth_journeys j WHERE j.lead_id = peer.id
                  AND (j.user_id IS NOT NULL OR j.signed_up_at IS NOT NULL OR j.first_chat_at IS NOT NULL)
              ))
        ))
    )
  )`;

const burstJoin = sql`LEFT JOIN browser_bursts burst ON burst.ip_address = l.ip_address
  AND burst.day = date_trunc('day', l.created_at) AND burst.ua = ident.ua`;

function browserIdentityBurst(noLeadChat: SQL): SQL {
  return sql`(burst.ip_address IS NOT NULL AND ${burstCandidates("l")}
    AND j.user_id IS NULL AND j.signed_up_at IS NULL AND j.first_chat_at IS NULL
    AND j.first_referrer_host IS NULL AND ${noLeadChat})`;
}

/** Fresh leads with enough visits to look at one by one. */
const busyVisitors = sql`busy_visitors AS MATERIALIZED (
    SELECT v.lead_id FROM growth_visits v JOIN fresh_agents a ON a.id = v.lead_id
    GROUP BY v.lead_id HAVING count(*) >= ${PARALLEL_MIN_VISITS}
  )`;

// Distinct pages registered as new direct arrivals in overlapping seconds
// are stronger evidence than page volume alone. Count only the creation day
// so normal navigation on a later visit cannot reclassify the person.
function parallelDirectArrivals(noLeadChat: SQL): SQL {
  return sql`(CASE WHEN ${burstCandidates("l")}
    AND l.last_engagement_at IS NULL
    AND j.user_id IS NULL AND j.signed_up_at IS NULL AND j.first_chat_at IS NULL
    AND j.first_referrer_host IS NULL
    AND l.id IN (SELECT lead_id FROM busy_visitors)
    THEN EXISTS (
      SELECT 1 FROM growth_visits v
      WHERE v.lead_id = l.id AND v.visited_at >= l.created_at
        AND v.visited_at < date_trunc('day', l.created_at) + interval '1 day'
      HAVING count(*) >= ${PARALLEL_MIN_VISITS} AND count(DISTINCT v.landing_path) >= 8
        AND count(*) - count(DISTINCT date_trunc('second', v.visited_at)) >= 2
        AND bool_and(v.source IS NULL AND v.medium IS NULL AND v.campaign IS NULL
          AND v.referrer_host IS NULL AND v.ref_code IS NULL)
    ) AND ${noLeadChat}
    ELSE false END)`;
}

function directPublicArrival(alias: string): SQL {
  const journey = sql.raw(alias);
  return sql`
    ${journey}.first_landing_path ~ '^/[a-z]{2}-[A-Z]+/(models|story|skill|docs)(/|$)'
    AND ${untracedArrival(alias)}
    AND ${journey}.first_content IS NULL AND ${journey}.first_term IS NULL
    AND ${journey}.user_id IS NULL AND ${journey}.signed_up_at IS NULL
    AND ${journey}.first_chat_at IS NULL`;
}

const arrivalOffsets = sql`(VALUES (interval '0 seconds'), (interval '30 seconds')) offsets(shift)`;

// 2026-12-28: hundreds of direct catalog/editorial arrivals in one minute,
// from distinct addresses and dozens of browser strings, with no evidence of
// a returning browser or a first action. Sample overlapping minute buckets
// so the clock's minute boundary cannot split a short wave. Read the full
// indexed time range even if the caller is viewing only one lead.
const distributedArrivalBursts = sql`
  direct_public_minutes AS MATERIALIZED (
    SELECT DISTINCT date_trunc('minute', l.created_at + offsets.shift) - offsets.shift AS start_at
    FROM fresh_agents l CROSS JOIN ${arrivalOffsets}
    JOIN growth_journeys j ON j.lead_id = l.id
    WHERE ${directPublicArrival("j")}
      AND l.last_engagement_at IS NULL AND NOT l.is_bot
  ), distributed_arrival_bursts AS MATERIALIZED (
    SELECT minute.start_at
    FROM direct_public_minutes minute
    WHERE EXISTS (
      SELECT 1 FROM leads peer
      WHERE peer.created_at >= minute.start_at
        AND peer.created_at < minute.start_at + interval '1 minute'
        AND peer.is_bot = false AND peer.converted_user_id IS NULL
      OFFSET ${DISTRIBUTED_MIN_ARRIVALS - 1}
    ) AND EXISTS (
      SELECT 1
      FROM leads peer JOIN growth_journeys journey ON journey.lead_id = peer.id
      WHERE peer.created_at >= minute.start_at
        AND peer.created_at < minute.start_at + interval '1 minute'
        AND NOT peer.is_bot AND peer.last_engagement_at IS NULL
        AND ${burstCandidates("peer")} AND ${directPublicArrival("journey")}
        AND NOT EXISTS (SELECT 1 FROM chat_threads ct WHERE ct.lead_id = peer.id)
      HAVING count(*) >= ${DISTRIBUTED_MIN_ARRIVALS}
        AND count(DISTINCT peer.ip_address) * 10 >= count(*) * 9
        AND count(DISTINCT ${leadUserAgentSql("peer")}) >= 8
        AND count(DISTINCT journey.first_landing_path) >= 16
    )
  )`;

function distributedDirectArrivals(noLeadChat: SQL): SQL {
  return sql`(CASE WHEN ${burstCandidates("l")} AND ${directPublicArrival("j")}
    AND l.last_engagement_at IS NULL AND ${noLeadChat}
    THEN EXISTS (
      SELECT 1 FROM distributed_arrival_bursts burst
      WHERE l.created_at >= burst.start_at
        AND l.created_at < burst.start_at + interval '1 minute'
    ) ELSE false END)`;
}

function untracedArrival(alias: string): SQL {
  const journey = sql.raw(alias);
  return sql`${journey}.first_referrer_host IS NULL AND ${journey}.first_source IS NULL
    AND ${journey}.first_medium IS NULL AND ${journey}.first_campaign IS NULL
    AND ${journey}.first_ref_code IS NULL AND ${journey}.first_link_id IS NULL`;
}

// Scrapers rent addresses by the thousand and open one page from each, so no
// address stands out. Their browser strings do: people with one browser string
// act (chat, account, page event) in 30 % or more of direct arrivals, the
// scraped ones in under 10 %, with little between (prod 2026-12-13 to 12-30:
// 26 of 1,288 pairs of string and day). A silent direct arrival with a string
// that nobody uses that day is automation. The whole day is read even when
// the caller looks at one lead.
const unattendedAgents = sql`unattended_agents AS MATERIALIZED (
    SELECT days.day, arrivals.ua
    FROM (SELECT DISTINCT day FROM fresh_agents WHERE last_engagement_at IS NULL) days
    -- OFFSET 0 keeps this a read by day over the index of guests: joined freely, it scans every lead.
    CROSS JOIN LATERAL (
      SELECT ${leadUserAgentSql("peer")} AS ua,
        (peer.last_engagement_at IS NOT NULL OR peer.email IS NOT NULL
          OR peer.signed_up_at IS NOT NULL OR journey.user_id IS NOT NULL
          OR journey.signed_up_at IS NOT NULL OR journey.first_chat_at IS NOT NULL
          OR EXISTS (SELECT 1 FROM chat_threads ct WHERE ct.lead_id = peer.id)) AS acted
      FROM leads peer LEFT JOIN growth_journeys journey ON journey.lead_id = peer.id
      WHERE peer.created_at >= days.day AND peer.created_at < days.day + interval '1 day'
        AND peer.is_bot = false AND peer.converted_user_id IS NULL
        AND peer.continues_lead_id IS NULL AND ${untracedArrival("journey")}
      OFFSET 0
    ) arrivals
    GROUP BY days.day, arrivals.ua
    HAVING count(*) >= ${UNATTENDED_MIN_ARRIVALS}
      AND count(*) FILTER (WHERE arrivals.acted) * ${UNATTENDED_ARRIVALS_PER_ACTION} < count(*)
  )`;

const unattendedJoin = sql`LEFT JOIN unattended_agents unattended
  ON unattended.day = date_trunc('day', l.created_at) AND unattended.ua = ident.ua`;

function unattendedArrival(noLeadChat: SQL): SQL {
  return sql`(unattended.ua IS NOT NULL AND ${burstCandidates("l")}
    AND l.last_engagement_at IS NULL AND ${untracedArrival("j")}
    AND j.user_id IS NULL AND j.signed_up_at IS NULL AND j.first_chat_at IS NULL
    AND ${noLeadChat})`;
}

/**
 * True when segment filters explicitly request bot/crawler traffic.
 * Reports that hide flagged `leads.is_bot` rows by default honor this opt-in.
 */
export function requestsBotTraffic(filters: LeadSegmentFilters): boolean {
  if (filters.traffic === TrafficFilter.BOTS) {
    return true;
  }
  if (filters.botFamily && isBotFamily(filters.botFamily)) {
    return true;
  }
  return filters.device === LeadDeviceFilter.BOT;
}

/**
 * Leaves out rows flagged `leads.is_bot` (condition on `f`) unless the filters
 * ask for them. Such a lead is never a human or an unknown one, so a report on
 * those needs no look at the leads table.
 */
export function hideFlaggedBots(filters: LeadSegmentFilters): SQL[] {
  return requestsBotTraffic(filters) ||
    filters.traffic === TrafficFilter.HUMANS ||
    filters.traffic === TrafficFilter.UNKNOWN ||
    filters.traffic === TrafficFilter.NOT_BOTS
    ? []
    : [
        sql`f.id NOT IN (SELECT flagged.id FROM leads flagged WHERE flagged.is_bot)`,
      ];
}

/** One reporting traffic class per original lead. Filters refer to the `l` alias. */
export function leadTrafficSql(leadCondition: SQL): SQL {
  // Every regex over the user agent runs once per distinct agent, never per
  // lead: a 60-day cohort holds ~168k leads but ~2.7k distinct agents, and
  // the Mac Chrome crawler shape alone cost 3.7 s per 168k leads (prod
  // 2026-12-08 MXlfqH / LkeSII: funnel and abuse reports cancelled by the
  // 30 s statement timeout; a synthetic cohort with prod's agent mix took
  // 10.9 s per lead and 2.9 s per agent). The per-lead activity evidence and
  // the persisted bot flag are applied below.
  const agentCtes = sql`WITH lead_agents AS MATERIALIZED (
      SELECT l.id, ${leadUserAgentSql()} AS ua, l.ip_address, l.created_at,
        l.is_bot, l.last_engagement_at, (${burstCandidates("l")}) AS burst_candidate
      FROM leads l
      WHERE (${leadCondition}) AND l.continues_lead_id IS NULL
    ), distinct_agents AS MATERIALIZED (
      SELECT DISTINCT ua FROM lead_agents WHERE ua IS NOT NULL
    ), agent_shapes AS MATERIALIZED (
      SELECT ua, ${userAgentShapeSql(sql`distinct_agents.ua`)} AS shape FROM distinct_agents
    ), shape_families AS MATERIALIZED (
      SELECT shape, ${botFamilySql(sql`shapes.shape`, sql`false`)} AS family
      FROM (SELECT DISTINCT shape FROM agent_shapes) shapes
    ), agent_families AS MATERIALIZED (
      SELECT ua, family, ua ~ ${MAC_CHROME_CRAWLER_UA_PATTERN} AS mac_chrome_agent
      FROM agent_shapes INNER JOIN shape_families USING (shape)
    ), chatted_leads AS MATERIALIZED (
      SELECT chat.lead_id, min(chat.created_at) AS first_at
      FROM lead_agents agents JOIN chat_threads chat ON chat.lead_id = agents.id
      GROUP BY chat.lead_id
    ), ${browserIdentityBursts}, ${busyVisitors}, ${distributedArrivalBursts}, ${unattendedAgents}`;
  const noLeadChat = sql`chatted_leads.lead_id IS NULL`;
  const automation = sql`(${chrome131Crawler(noLeadChat)} OR ${browserWithoutLanguage(noLeadChat)} OR ${macChromeCrawler(
    noLeadChat,
    sql`agent_families.mac_chrome_agent IS TRUE`,
  )} OR ${browserIdentityBurst(noLeadChat)} OR ${parallelDirectArrivals(noLeadChat)}
    OR ${distributedDirectArrivals(noLeadChat)} OR ${unattendedArrival(noLeadChat)})`;
  const family = sql`(CASE
        WHEN l.is_bot AND agent_families.family IS NULL THEN ${BotFamily.OTHER_BOT}
        WHEN agent_families.family <> ${BotFamily.HUMAN} THEN agent_families.family
        WHEN ${automation} THEN ${BotFamily.AUTOMATION}
        WHEN l.is_bot THEN ${BotFamily.OTHER_BOT}
        ELSE coalesce(agent_families.family, ${BotFamily.NO_UA})
      END)`;

  return sql`
    ${agentCtes}
    SELECT l.id, l.created_at, ident.ua, ${family} AS bot_family,
      chatted_leads.first_at AS first_lead_thread_at
    FROM lead_agents ident JOIN leads l ON l.id = ident.id
    LEFT JOIN agent_families ON agent_families.ua = ident.ua
    LEFT JOIN chatted_leads ON chatted_leads.lead_id = l.id
    ${burstJoin}
    ${unattendedJoin}
    LEFT JOIN growth_journeys j ON j.lead_id = l.id
  `;
}

/** One row per original lead with every derived dimension and funnel stamp. */
export function leadFactsSql(
  leadCondition: SQL = sql`TRUE`,
  { lockReferences = false }: { lockReferences?: boolean } = {},
): SQL {
  const accountId = sql`coalesce(j.user_id, l.converted_user_id)`;
  // The writer must hold both foreign-key targets through the upsert.
  const account = lockReferences
    ? sql`LEFT JOIN LATERAL (
        SELECT id, created_at, email_verified FROM users
        WHERE id = ${accountId} FOR KEY SHARE
      ) u ON true`
    : sql`LEFT JOIN users u ON u.id = ${accountId}`;
  return sql`
    WITH traffic AS MATERIALIZED (${leadTrafficSql(leadCondition)}),
    cohort_accounts AS MATERIALIZED (
      SELECT DISTINCT coalesce(j.user_id, l.converted_user_id) AS user_id
      FROM traffic JOIN leads l ON l.id = traffic.id
      LEFT JOIN growth_journeys j ON j.lead_id = l.id
      WHERE coalesce(j.user_id, l.converted_user_id) IS NOT NULL
    )
    SELECT l.id, l.created_at, l.geo_country AS country,
      l.country AS locale_country, l.accept_language AS browser_language,
      l.accept_languages AS browser_languages,
      l.email, l.business_name, l.is_bot,
      ${leadDeviceSql(sql`l.device_type`, sql`traffic.ua`, sql`traffic.bot_family`)} AS device,
      ${leadBrowserSql(sql`l.browser`, sql`traffic.ua`)} AS browser,
      ${leadOsSql(sql`l.os`, sql`traffic.ua`)} AS os,
      ident.ip, traffic.ua, traffic.bot_family,
      ${ipPrefixSql(sql`ident.ip`)} AS ip_prefix,
      ${uaFingerprintSql(sql`traffic.ua`)} AS ua_fp,
      j.first_channel_type AS channel_type, j.first_channel AS channel,
      j.first_source AS source, j.first_medium AS medium,
      j.first_campaign AS campaign, j.first_referrer_host AS referrer_host,
      j.first_landing_path AS landing_path,
      coalesce(j.first_ref_code, l.referral_code) AS ref_code,
      u.id AS user_id,
      -- Account creation is the signup. growth_journeys.signed_up_at is
      -- stamped when an account first attaches to a journey, which for an
      -- existing account (login on a new device) is long after its signup.
      u.created_at AS signed_up_at,
      coalesce(u.email_verified, false) AS email_verified,
      coalesce(j.first_chat_at, traffic.first_lead_thread_at, user_chat.first_at) AS first_chat_at,
      coalesce(j.first_chat_at, traffic.first_lead_thread_at) AS lead_first_chat_at,
      coalesce(j.first_paid_at, pay.first_at) AS first_paid_at
    FROM traffic JOIN leads l ON l.id = traffic.id
    CROSS JOIN LATERAL (SELECT ${leadIpSql("l")} AS ip) ident
    LEFT JOIN growth_journeys j ON j.lead_id = l.id
    ${account}
    LEFT JOIN (
      SELECT chat.user_id, min(chat.created_at) AS first_at
      FROM cohort_accounts cohort JOIN chat_threads chat ON chat.user_id = cohort.user_id
      GROUP BY chat.user_id
    ) user_chat ON user_chat.user_id = u.id
    LEFT JOIN (
      SELECT payment.user_id, min(payment.created_at) AS first_at
      FROM cohort_accounts cohort
      JOIN payment_transactions payment ON payment.user_id = cohort.user_id
      WHERE payment.status = ${PaymentStatus.SUCCEEDED} AND payment.amount > 0
      GROUP BY payment.user_id
    ) pay ON pay.user_id = u.id
    ${lockReferences ? sql`FOR KEY SHARE OF l` : sql.empty()}
  `;
}

/** Exact match, or IS NULL for the "(none)" value. */
function matches(column: SQL, value: string): SQL {
  return value === NONE_FILTER_VALUE
    ? sql`${column} IS NULL`
    : sql`${column} = ${value}`;
}

const TEXT_COLUMNS = {
  channel: sql`f.channel`,
  source: sql`f.source`,
  medium: sql`f.medium`,
  campaign: sql`f.campaign`,
  referrerHost: sql`f.referrer_host`,
  landingPath: sql`f.landing_path`,
  refCode: sql`f.ref_code`,
  country: sql`f.country`,
  localeCountry: sql`f.locale_country`,
  browser: sql`f.browser`,
  os: sql`f.os`,
  browserLanguage: sql`f.browser_language`,
  ipPrefix: sql`f.ip_prefix`,
  uaFingerprint: sql`f.ua_fp`,
} as const;

/** Conditions on the `f` (lead facts) alias. */
export function segmentConditions(filters: LeadSegmentFilters): SQL[] {
  const picked = pickSegmentFilters(filters);
  const conditions: SQL[] = [];
  if (picked.traffic === TrafficFilter.HUMANS) {
    conditions.push(sql`f.bot_family = ${BotFamily.HUMAN}`);
  } else if (picked.traffic === TrafficFilter.BOTS) {
    conditions.push(isBotFamilySql(sql`f.bot_family`));
  } else if (picked.traffic === TrafficFilter.UNKNOWN) {
    conditions.push(sql`f.bot_family = ${BotFamily.NO_UA}`);
  } else if (picked.traffic === TrafficFilter.NOT_BOTS) {
    conditions.push(notBotFamilySql(sql`f.bot_family`));
  }
  if (picked.botFamily) {
    conditions.push(sql`f.bot_family = ${picked.botFamily}`);
  }
  if (picked.channelType && picked.channelType !== LeadChannelFilter.ALL) {
    const type = CHANNEL_FILTER_TO_TYPE[picked.channelType];
    conditions.push(
      type === null
        ? sql`f.channel_type IS NULL`
        : sql`f.channel_type = ${type}`,
    );
  }
  if (picked.device) {
    conditions.push(sql`f.device = ${DEVICE_FILTER_TO_TYPE[picked.device]}`);
  }
  for (const key of LEAD_SEGMENT_TEXT_KEYS) {
    const value = picked[key];
    if (!value) {
      continue;
    }
    if (key === "browserLanguage") {
      if (value === NONE_FILTER_VALUE) {
        conditions.push(sql`f.browser_language IS NULL`);
      } else if (/[-_]/.test(value)) {
        const normalized = normalizeAcceptLanguageTag(value);
        if (normalized) {
          conditions.push(
            sql`${normalized.toLowerCase()} = ANY(string_to_array(lower(f.browser_languages), ','))`,
          );
        } else {
          conditions.push(sql`f.browser_language = ${value.toLowerCase()}`);
        }
      } else {
        conditions.push(sql`f.browser_language = ${value.toLowerCase()}`);
      }
      continue;
    }
    conditions.push(
      matches(
        TEXT_COLUMNS[key],
        key === "country" || key === "localeCountry"
          ? value === NONE_FILTER_VALUE
            ? value
            : value.toUpperCase()
          : value,
      ),
    );
  }
  return conditions;
}

/** Timestamp column of a funnel step on the `f` alias (null = no timestamp). */
function reachColumn(reached: LeadDrillFilters["reached"]): SQL | null {
  switch (reached) {
    case FunnelReach.SIGNED_UP:
      return sql`f.signed_up_at`;
    case FunnelReach.FIRST_CHAT:
      return sql`f.first_chat_at`;
    case FunnelReach.PAID:
      return sql`f.first_paid_at`;
    default:
      return null;
  }
}

/**
 * "Reached at least this funnel step", optionally with the step inside
 * [from, to] (YYYY-MM-DD inclusive). VISITED + window = visited in the window.
 */
export function reachCondition(
  reached: LeadDrillFilters["reached"],
  from?: string,
  to?: string,
): SQL | null {
  const range = (column: SQL): SQL[] => [
    ...(from ? [sql`${column} >= ${utcSql(dayStart(from))}`] : []),
    ...(to ? [sql`${column} < ${utcSql(dayEnd(to))}`] : []),
  ];
  switch (reached) {
    case FunnelReach.VISITED:
      return sql`EXISTS (SELECT 1 FROM growth_visits v WHERE v.lead_id = f.id AND ${andAll(range(sql`v.visited_at`))})`;
    case FunnelReach.EMAIL_CONFIRMED:
      return sql`f.email_verified`;
    case FunnelReach.SIGNED_UP:
    case FunnelReach.FIRST_CHAT:
    case FunnelReach.PAID: {
      const column = reachColumn(reached);
      return column
        ? andAll([sql`${column} IS NOT NULL`, ...range(column)])
        : null;
    }
    default:
      return null;
  }
}

export function andAll(conditions: readonly SQL[]): SQL {
  return conditions.length > 0
    ? sql.join(
        conditions.map((condition) => sql`(${condition})`),
        sql` AND `,
      )
    : sql`TRUE`;
}

const DAY_MS = 86_400_000;

function dayStart(day: string): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

function dayEnd(day: string): Date {
  return new Date(dayStart(day).getTime() + DAY_MS);
}

/** `leads.created_at` window condition from YYYY-MM-DD (to = inclusive day). */
export function createdRangeCondition(
  from: string | undefined,
  to: string | undefined,
): SQL | null {
  const conditions: SQL[] = [];
  if (from) {
    conditions.push(sql`l.created_at >= ${utcSql(dayStart(from))}`);
  }
  if (to) {
    conditions.push(sql`l.created_at < ${utcSql(dayEnd(to))}`);
  }
  return conditions.length > 0 ? andAll(conditions) : null;
}

/**
 * Lead ids matching drill-down filters (for `leads.id IN (...)`), or null when
 * no drill filter is active.
 */
export function matchingLeadIdsSql(filters: LeadDrillFilters): SQL | null {
  const created = createdRangeCondition(filters.createdFrom, filters.createdTo);
  const conditions = [
    ...segmentConditions(filters),
    reachCondition(filters.reached, filters.reachedFrom, filters.reachedTo),
  ].filter((condition): condition is SQL => condition !== null);
  if (!created && conditions.length === 0) {
    return null;
  }
  return sql`SELECT f.id FROM (${leadFactsSql(created ?? sql`TRUE`)}) f WHERE ${andAll(conditions)}`;
}

/** Channel type as a LeadChannelFilter value (breakdown keys = filter values). */
const channelFilterKeySql = sql`(CASE ${sql.join(
  Object.entries(CHANNEL_TYPE_TO_FILTER).map(
    ([type, filter]) => sql`WHEN f.channel_type = ${type} THEN ${filter}`,
  ),
  sql` `,
)} ELSE ${LeadChannelFilter.UNATTRIBUTED} END)`;

/** Device as a LeadDeviceFilter value. */
const deviceFilterKeySql = sql`(CASE ${sql.join(
  Object.entries(DEVICE_TYPE_TO_FILTER).map(
    ([type, filter]) => sql`WHEN f.device = ${type} THEN ${filter}`,
  ),
  sql` `,
)} ELSE ${LeadDeviceFilter.UNKNOWN} END)`;

/** Column of the lead facts row a breakdown dimension groups by. */
export function dimensionColumn(dimension: LeadDimensionValue): SQL {
  switch (dimension) {
    case LeadDimension.CHANNEL_TYPE:
      return channelFilterKeySql;
    case LeadDimension.CHANNEL:
      return sql`f.channel`;
    case LeadDimension.SOURCE:
      return sql`f.source`;
    case LeadDimension.MEDIUM:
      return sql`f.medium`;
    case LeadDimension.CAMPAIGN:
      return sql`f.campaign`;
    case LeadDimension.REFERRER_HOST:
      return sql`f.referrer_host`;
    case LeadDimension.LANDING_PATH:
      return sql`f.landing_path`;
    case LeadDimension.REF_CODE:
      return sql`f.ref_code`;
    case LeadDimension.COUNTRY:
      return sql`f.country`;
    case LeadDimension.LOCALE_COUNTRY:
      return sql`f.locale_country`;
    case LeadDimension.DEVICE:
      return deviceFilterKeySql;
    case LeadDimension.BROWSER:
      return sql`f.browser`;
    case LeadDimension.OS:
      return sql`f.os`;
    case LeadDimension.BROWSER_LANGUAGE:
      return sql`f.browser_language`;
    case LeadDimension.BOT_FAMILY:
      return sql`f.bot_family`;
    default:
      return channelFilterKeySql;
  }
}
