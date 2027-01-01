/**
 * Anti-farming tables.
 * - free_pool_claims: which free pools a network has used up this period.
 *   One row per kind + pool + period:
 *   - account: per subnet (IPv4 /24, IPv6 /64) per month
 *   - account_asn: per hosting/VPN ASN ("asn:<n>") per day
 *   - guest: per subnet per day
 *   - newsletter: newsletter bonus per network (subnet, or "asn:<n>") per month
 *   - payer_allowance: signed-in credits reserved from the global monthly budget
 *   - account_revoked: admin revoked the account's free pool (farm cleanup);
 *     the account gets no free tiers until it buys credits
 *   - related: the pool whose allowance an account or guest shares this month
 *   - personal: the accounts it belongs together with; carried into the next
 *     month (personal-links.ts)
 *   - wave: an account of an automated signup wave, whatever pool it draws
 *     from (signup-waves/)
 * - anti_farming_events: blocked attempts (subnet budget hit, disposable
 *   email, per-subnet signup rate limit) and signals (an alias of another
 *   account's inbox, linked pools) for the admin report and alerts.
 */

import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const FreePoolClaimKindDB = [
  "account",
  "guest",
  "account_asn",
  "newsletter",
  "payer_allowance",
  "account_revoked",
  "related",
  "personal",
  "wave",
] as const;

/** Observed, not enforced (yet) */
export const shadowEventKinds = [
  "shadow_crawler",
  "shadow_cluster",
  "shadow_model",
  /** Until 2027-01: a random plus-tag on a big mail provider. */
  "shadow_random_alias",
  /** A sign-up on a throwaway inbox: allowed, its free credits are shared (person.ts) */
  "shadow_disposable_email",
  /** Until 2027-01: same name and browser from several networks in a day. */
  "shadow_signup_cluster",
  "related_pool_link",
  /** an account signed up on an alias of another account's inbox (gmail dots,
   * +tags): allowed, both share one free pool (related-pool.ts) */
  "duplicate_email",
  /** a crawler user agent (crawler.ts) joined a hosting pool; never alerts */
  "crawler_pool_link",
] as const;

/** Enforced limits: each one is a free pool or signup that was refused */
export const limitEventKinds = [
  "subnet_account_limit",
  "subnet_guest_limit",
  /** Until 2027-01: a throwaway address was refused. */
  "disposable_email",
  "subnet_signup_limit",
  /** hosting/VPN ASN used up its daily account pools */
  "asn_account_limit",
  /** shares an exact IP + UA with an account granted in the last 7 days */
  "ip_link_limit",
  /** the network already got its newsletter bonus this month */
  "newsletter_network_limit",
  /** a sign-up waits for its code: too many arrived without our app running */
  "signup_code_held",
] as const;

/** Bookkeeping rows that are neither a block nor a signal */
export const markerEventKinds = [
  /** a burst alert mail went out (alerts.ts rate limit) */
  "burst_alert",
  /** An automated signup wave now shares one free pool, one row per account;
   * subnet holds the wave (signup-waves/) */
  "signup_wave_pool",
  /** The one mail about a wave went out; subnet holds the wave */
  "signup_wave_alert",
  /** An admin undid a wave: it is not pooled or counted as automated again */
  "signup_wave_undone",
] as const;

/** Rows that never count as a blocked attempt */
export const nonBlockingEventKinds = [
  ...shadowEventKinds,
  ...markerEventKinds,
] as const;

export const AntiFarmingEventKindDB = [
  ...limitEventKinds,
  ...shadowEventKinds,
  ...markerEventKinds,
] as const;

export const freePoolClaims = pgTable(
  "free_pool_claims",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind", { enum: FreePoolClaimKindDB }).notNull(),
    /** IPv4 /24, IPv6 /64, "asn:<n>" for hosting/VPN networks, or for
     * kind related the shared pool: user:, lead:, asn:, inbox:, mx-*:, wave: */
    subnet: text("subnet").notNull(),
    /** "YYYY-MM" for accounts and newsletter, "YYYY-MM-DD" (UTC) for guests and account_asn */
    period: text("period").notNull(),
    /** user:<id> or lead:<id> */
    poolKey: text("pool_key").notNull(),
    /** false = the subnet budget was full: this pool gets no free credits this period */
    granted: boolean("granted").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_free_pool_claims_pool_period").on(
      table.kind,
      table.period,
      table.poolKey,
    ),
    index("idx_free_pool_claims_subnet").on(
      table.kind,
      table.subnet,
      table.period,
    ),
  ],
);

export const antiFarmingEvents = pgTable(
  "anti_farming_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind", { enum: AntiFarmingEventKindDB }).notNull(),
    subnet: text("subnet"),
    emailDomain: text("email_domain"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_anti_farming_events_created").on(table.createdAt),
    index("idx_anti_farming_events_kind").on(table.kind, table.createdAt),
  ],
);

export type FreePoolClaimKind = (typeof FreePoolClaimKindDB)[number];
export type AntiFarmingEventKind = (typeof AntiFarmingEventKindDB)[number];
