/**
 * Leads Database Schema
 * Drizzle ORM schema definitions for lead management system
 */

import { asc, relations, sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { z } from "zod";

import { CampaignType } from "@/messenger/accounts/enum";
import { CampaignTypeDB } from "@/messenger/accounts/enum";
import { MessageStatus as EmailStatus } from "@/messenger/messages/enum";
import { MessageStatusDB as EmailStatusDB } from "@/messenger/messages/enum";

import { CountriesArr, LanguagesArr } from "../../core/i18n/core/config";
import { createRelationalDb } from "../../database/relational";
import { users } from "../user/db";
import {
  DeviceTypeDB,
  EmailCampaignStage,
  EmailCampaignStageDB,
  EmailJourneyVariantDB,
  EmailProvider,
  EmailProviderDB,
  EngagementTypesDB,
  LeadSourceDB,
  LeadStatus,
  LeadStatusDB,
} from "./enum";

/**
 * NOTE: Using text() with enum constraint instead of pgEnum() because translation keys
 * exceed PostgreSQL's 63-byte enum label limit. Type safety is maintained through
 * Drizzle's enum constraint and Zod validation.
 */

/**
 * Leads Table
 * Stores potential customers and their information
 */
export const leads = pgTable(
  "leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").unique(),
    businessName: text("business_name").notNull(),
    contactName: text("contact_name"),
    phone: text("phone"),
    website: text("website"),

    // Location and language
    country: text("country", { enum: CountriesArr }).notNull(),
    language: text("language", { enum: LanguagesArr }).notNull(),

    // IP tracking for free tier credits
    ipAddress: text("ip_address"),

    // Visitor country (ISO 3166-1 alpha-2) resolved offline from the client IP
    // (leads/geo). "ZZ" = reserved/unknown range, null = not resolved yet.
    // `country` above is the chosen locale's region, not where the visitor is.
    geoCountry: text("geo_country"),

    // Primary language subtag of the browser's Accept-Language at creation
    // ("hi" from "hi-IN,hi;q=0.9"). Measures demand for languages we do not
    // serve yet; `language` above is the locale we actually rendered.
    acceptLanguage: text("accept_language"),

    // Normalized q-ordered top 3 BCP-47 tags from the browser's Accept-Language
    // at creation/first visit (e.g. "hi-IN,hi,en-US"). No other headers stored.
    acceptLanguages: text("accept_languages"),

    // Visitor pass (visitor-pass.ts): raising the version ends every pass
    // issued before, without changing the id.
    passVersion: integer("pass_version").notNull().default(1),
    // When a pass of this visitor first came back from a browser.
    passSeenAt: timestamp("pass_seen_at"),
    // Signing out gives the browser a new visitor. It continues this one: always
    // the first of the row, never a chain. Figures count the first one only.
    // No foreign key: every deleted lead would search the whole table for it.
    continuesLeadId: uuid("continues_lead_id"),

    // Device / browser identity (latest, from user agent parsing)
    userAgent: text("user_agent"),
    deviceType: text("device_type", { enum: DeviceTypeDB }),
    browser: text("browser"),
    os: text("os"),

    // Verified crawler / bot flag (excluded from user-facing/business counts
    // and default lead lists, kept for SEO / crawl analytics)
    isBot: boolean("is_bot").notNull().default(false),

    // Referral tracking (first-touch, immutable)
    referralCode: text("referral_code"),

    // Skill attribution - the skill that brought this lead to the platform (last-write-wins before signup)
    // Stored as plain text (UUID or built-in skill id), no FK since built-in skills have no DB row
    skillId: text("skill_id"),

    // Lead qualification
    status: text("status", { enum: LeadStatusDB })
      .notNull()
      .default(LeadStatus.NEW),
    source: text("source", { enum: LeadSourceDB }).notNull(),
    notes: text("notes"),

    // Uncensored-model consent for guests (copied to the user on signup/login).
    // null = never agreed (or withdrawn). Version = consent text version agreed to.
    uncensoredConsentAt: timestamp("uncensored_consent_at"),
    uncensoredConsentVersion: integer("uncensored_consent_version"),
    publicRulesAcceptedAt: timestamp("public_rules_accepted_at"),
    publicRulesVersion: integer("public_rules_version"),
    // Legacy column retained for rolling upgrades from the guest preview.
    uncensoredUnderageAt: timestamp("uncensored_underage_at"),

    convertedUserId: uuid("converted_user_id").references(() => users.id),
    convertedAt: timestamp("converted_at"),

    // Event timestamps for statistics tracking
    signedUpAt: timestamp("signed_up_at"),
    subscriptionConfirmedAt: timestamp("subscription_confirmed_at"),
    bouncedAt: timestamp("bounced_at"), // When lead email bounced
    invalidAt: timestamp("invalid_at"), // When lead was marked as invalid

    // Email campaign tracking
    currentCampaignStage: text("current_campaign_stage", {
      enum: EmailCampaignStageDB,
    }).default(EmailCampaignStage.NOT_STARTED),
    emailJourneyVariant: text("email_journey_variant", {
      enum: EmailJourneyVariantDB,
    }),
    campaignStartedAt: timestamp("campaign_started_at"),
    emailsSent: integer("emails_sent").notNull().default(0),
    lastEmailSentAt: timestamp("last_email_sent_at"),
    unsubscribedAt: timestamp("unsubscribed_at"),

    // Engagement metrics
    emailsOpened: integer("emails_opened").notNull().default(0),
    emailsClicked: integer("emails_clicked").notNull().default(0),
    lastEngagementAt: timestamp("last_engagement_at"),

    // Metadata
    metadata: jsonb("metadata")
      .$type<Record<string, string | number | boolean | null>>()
      .notNull()
      .default({}),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    // The guest pool searches both the normalized key and legacy exact IPs.
    index("idx_leads_guest_ip_key")
      .on(
        sql`(${table.metadata}->>'ipKey')`,
        sql`GREATEST(${table.createdAt}, ${table.updatedAt})`,
      )
      .where(sql`${table.email} IS NULL AND ${table.convertedUserId} IS NULL`),
    index("idx_leads_guest_ip_address")
      .on(
        sql`(${table.metadata}->>'ipAddress')`,
        sql`GREATEST(${table.createdAt}, ${table.updatedAt})`,
      )
      .where(sql`${table.email} IS NULL AND ${table.convertedUserId} IS NULL`),
    index("idx_leads_is_bot").on(table.isBot),
    index("idx_leads_converted_user")
      .on(table.convertedUserId, table.id)
      .where(sql`${table.convertedUserId} IS NOT NULL`),
    // Guest related-pool lookup filters recent unconverted non-bot leads by
    // created_at; without this partial index every guest pool check seq-scans
    // the entire leads table.
    index("idx_leads_active_guest_created_at")
      .on(table.createdAt)
      .where(sql`${table.isBot} = false AND ${table.convertedUserId} IS NULL`),
    // The visitor facts refresh walks all leads by age, in blocks: without this
    // index each block reads the whole table (720 MB).
    index("idx_leads_created_at").on(table.createdAt),
    // About one lead in 8,000 continues another one.
    index("idx_leads_continues")
      .on(table.continuesLeadId)
      .where(sql`${table.continuesLeadId} IS NOT NULL`),
    // The hourly country lookup. Empty as long as every address has a country.
    index("idx_leads_geo_missing")
      .on(table.createdAt)
      .where(
        sql`${table.geoCountry} IS NULL AND NULLIF(COALESCE(${table.ipAddress}, ${table.metadata}->>'ipAddress'), '') IS NOT NULL`,
      ),
    // Campaign scheduler and lifecycle suppression filter leads by
    // lower(btrim(email)); only ~6% of leads have an email, so a partial
    // functional index avoids full-table parallel seq scans of the entire leads table.
    // The planner ignores a partial index's own statistics: the row estimate comes
    // from leads_email_lower_stats (migration 20261226214600). Without it a batch
    // of 100 addresses still reads the whole table.
    index("idx_leads_email_lower")
      .on(sql`lower(btrim(${table.email}))`)
      .where(sql`${table.email} IS NOT NULL`),
    // Nightly IP-match linking partitions leads by (ip_address, created_at, id),
    // and credit/tracking lookups filter leads.ip_address directly. Without an
    // index leading on ip_address, PostgreSQL seq-scans and sorts hundreds of
    // thousands of rows (or falls back to an O(N^2) nested loop) on leads.
    index("idx_leads_ip_address_created_at_id")
      .on(table.ipAddress, table.createdAt, table.id)
      .where(sql`${table.ipAddress} IS NOT NULL`),
  ],
);

/**
 * The one exchange of an older bare id cookie for a visitor pass
 * (visitor-identity.ts). Kept only until the exchange window ends.
 */
export const visitorPassExchanges = pgTable("visitor_pass_exchanges", {
  leadId: uuid("lead_id")
    .primaryKey()
    .references(() => leads.id, { onDelete: "cascade" }),
  // Keyed hash of the network, never the address itself
  networkHash: text("network_hash").notNull(),
  browser: text("browser").notNull(),
  exchangedAt: timestamp("exchanged_at").defaultNow().notNull(),
});

/** Single row: when this instance stopped taking bare ids as identity. */
export const visitorPassStart = pgTable("visitor_pass_start", {
  id: integer("id").primaryKey().default(1),
  startedAt: timestamp("started_at").notNull(),
});

/**
 * Email Campaigns Table
 * Tracks individual email sends to leads
 */
export const emailCampaigns = pgTable(
  "email_campaigns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),

    // Campaign details
    campaignType: text("campaign_type", { enum: CampaignTypeDB })
      .notNull()
      .default(CampaignType.LEAD_CAMPAIGN),
    stage: text("stage", { enum: EmailCampaignStageDB }).notNull(),
    journeyVariant: text("journey_variant", {
      enum: EmailJourneyVariantDB,
    }).notNull(),
    subject: text("subject").notNull(),
    templateName: text("template_name").notNull(),

    // Scheduling
    scheduledAt: timestamp("scheduled_at").notNull(),
    sentAt: timestamp("sent_at"),

    // Status and tracking
    status: text("status", { enum: EmailStatusDB })
      .notNull()
      .default(EmailStatus.PENDING),
    emailProvider: text("email_provider", { enum: EmailProviderDB }).default(
      EmailProvider.SMTP,
    ),
    externalId: text("external_id"), // Provider's email ID
    smtpAccountId: uuid("smtp_account_id"), // SMTP account used for sending

    // Engagement tracking
    openedAt: timestamp("opened_at"),
    clickedAt: timestamp("clicked_at"),
    // Never written: read them with campaigns/emails/delivery-outcomes.
    unsubscribedAt: timestamp("unsubscribed_at"),
    bouncedAt: timestamp("bounced_at"),

    // Error handling
    error: text("error"),
    retryCount: integer("retry_count").notNull().default(0),

    // Metadata
    metadata: jsonb("metadata")
      .$type<Record<string, string | number | boolean>>()
      .notNull()
      .default({}),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("idx_email_campaigns_lead").on(table.leadId)],
);

/**
 * Email Send Log
 * At-most-once delivery guard for campaign mail: one row per
 * (send scope, stage, normalized recipient email). A scope is a journey
 * variant for templates or a newsletter edition ID namespaced by its variant.
 *
 * The dispatcher claims the row (INSERT ... ON CONFLICT DO NOTHING) BEFORE it
 * hands a mail to SMTP. The unique index makes the claim atomic across
 * duplicate campaign rows (one address on several leads), locales, cron
 * reruns, deploys, re-fired run-once tasks, concurrent dispatchers and
 * repeated blasts: whoever loses the claim never sends.
 *
 * status PENDING = claimed and being sent, SENT = handed to SMTP,
 * FAILED = the send attempt failed before reaching SMTP; only a FAILED claim
 * may be re-claimed by a retry. A claim stuck in PENDING (crash mid-send)
 * stays blocked on purpose: never risk a second copy.
 */
export const emailSendLog = pgTable(
  "email_send_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    journeyVariant: text("journey_variant").notNull(),
    stage: text("stage", { enum: EmailCampaignStageDB }).notNull(),
    // lower(trim(address)): the dedupe key, never the display address
    email: text("email").notNull(),
    campaignId: uuid("campaign_id").references(() => emailCampaigns.id, {
      onDelete: "set null",
    }),
    leadId: uuid("lead_id").references(() => leads.id, {
      onDelete: "set null",
    }),
    // Locale the mail was rendered in (language-country)
    locale: text("locale"),
    status: text("status", { enum: EmailStatusDB })
      .notNull()
      .default(EmailStatus.PENDING),
    error: text("error"),
    claimedAt: timestamp("claimed_at").defaultNow().notNull(),
    sentAt: timestamp("sent_at"),
  },
  (table) => [
    uniqueIndex("uq_email_send_log_variant_stage_email").on(
      table.journeyVariant,
      table.stage,
      table.email,
    ),
    index("idx_email_send_log_campaign").on(table.campaignId),
    index("idx_email_send_log_lead").on(table.leadId),
  ],
);

/**
 * Lead Engagements Table
 * Tracks individual engagement events for leads
 */
export const leadEngagements = pgTable(
  "lead_engagements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    campaignId: uuid("campaign_id").references(() => emailCampaigns.id, {
      onDelete: "set null",
    }),

    // Engagement details
    engagementType: text("engagement_type", {
      enum: EngagementTypesDB,
    }).notNull(),

    // Tracking information
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),

    // Metadata
    metadata: jsonb("metadata")
      .$type<Record<string, string | number | boolean>>()
      .notNull()
      .default({}),

    // Client-generated id of one tracked event. A write lost in transit is
    // sent again with the same id and must leave one row (null = untracked).
    clientRequestId: text("client_request_id"),

    // Timestamps
    timestamp: timestamp("timestamp").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_lead_engagements_lead").on(table.leadId),
    uniqueIndex("uq_lead_engagements_client_request")
      .on(table.leadId, table.clientRequestId)
      .where(sql`${table.clientRequestId} is not null`),
    index("idx_lead_engagements_campaign").on(table.campaignId),
  ],
);

/**
 * Relations
 */
export const leadsRelations = relations(leads, ({ one, many }) => ({
  convertedUser: one(users, {
    fields: [leads.convertedUserId],
    references: [users.id],
  }),
  emailCampaigns: many(emailCampaigns),
  engagements: many(leadEngagements),
  userLeadLinks: many(userLeadLinks),
}));

export const emailCampaignsRelations = relations(
  emailCampaigns,
  ({ one, many }) => ({
    lead: one(leads, {
      fields: [emailCampaigns.leadId],
      references: [leads.id],
    }),
    engagements: many(leadEngagements),
  }),
);

export const leadEngagementsRelations = relations(
  leadEngagements,
  ({ one }) => ({
    lead: one(leads, {
      fields: [leadEngagements.leadId],
      references: [leads.id],
    }),
    campaign: one(emailCampaigns, {
      fields: [leadEngagements.campaignId],
      references: [emailCampaigns.id],
    }),
  }),
);

/**
 * Lead-to-Lead Links Table
 * Tracks direct connections between leads (e.g., from track page, referrals)
 * Used for credit pool sharing before user signup
 */
export const leadLeadLinks = pgTable(
  "lead_lead_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId1: uuid("lead_id_1")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    leadId2: uuid("lead_id_2")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    linkReason: text("link_reason")
      .$type<"track_page" | "referral" | "manual" | "test" | "ip_match">()
      .notNull(),
    linkedAt: timestamp("linked_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    unique("uq_lead_lead_link").on(table.leadId1, table.leadId2),
    index("idx_lead_lead_links_lead1").on(table.leadId1),
    // Covering reverse-direction index (strictly subsumes single-column
    // lead_id_2) so guest pool reverse walks stay Index Only Scans without
    // random heap fetches on dense shared-IP clusters.
    index("idx_lead_lead_links_lead2_lead1").on(table.leadId2, table.leadId1),
    // Account pools follow strong links. A partial index avoids reading IP
    // edges for every account lead in either direction.
    index("idx_lead_lead_links_strong_lead1")
      .on(table.leadId1, table.leadId2)
      .where(sql`${table.linkReason} <> 'ip_match'`),
    index("idx_lead_lead_links_strong_lead2")
      .on(table.leadId2, table.leadId1)
      .where(sql`${table.linkReason} <> 'ip_match'`),
  ],
);

/**
 * User Lead Links Table
 * Tracks user-to-lead relationships
 */
export const userLeadLinks = pgTable(
  "user_lead_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    linkReason: text("link_reason")
      .$type<"signup" | "login" | "merge" | "manual">()
      .notNull(),
    linkedAt: timestamp("linked_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    unique("uq_user_lead_link").on(table.userId, table.leadId),
    index("idx_user_lead_links_user").on(table.userId),
    index("idx_user_lead_links_lead").on(table.leadId),
  ],
);

/**
 * Order for "the lead of this account" when it has several: the one it was
 * linked to first. Without an order Postgres may answer with another lead each
 * time a link row is written.
 */
export const accountLeadOrder = [
  asc(userLeadLinks.linkedAt),
  asc(userLeadLinks.leadId),
];

export const guestPools = pgTable(
  "guest_pools",
  {
    poolId: uuid("pool_id").primaryKey(),
    size: integer("size").notNull(),
    dirtySince: timestamp("dirty_since", { withTimezone: true }),
  },
  (table) => [
    index("idx_guest_pools_dirty")
      .on(table.dirtySince)
      .where(sql`${table.dirtySince} IS NOT NULL`),
  ],
);

export const guestPoolMembers = pgTable(
  "guest_pool_members",
  {
    leadId: uuid("lead_id")
      .primaryKey()
      .references(() => leads.id, { onDelete: "cascade" }),
    poolId: uuid("pool_id")
      .notNull()
      .references(() => guestPools.poolId),
  },
  (table) => [
    index("idx_guest_pool_members_pool").on(table.poolId, table.leadId),
  ],
);

// The maintenance generation coordinates workers publishing and draining changes.
export const guestPoolMaintenance = pgTable("guest_pool_maintenance", {
  id: boolean("id").primaryKey(),
  generation: uuid("generation").notNull().defaultRandom(),
  backfillComplete: boolean("backfill_complete").notNull().default(false),
});

export const guestPoolChanges = pgTable(
  "guest_pool_changes",
  {
    id: bigint("id", { mode: "bigint" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    leadId: uuid("lead_id").notNull(),
    // Lead deletion cascades membership away before the worker can look it up.
    deletedFromPoolId: uuid("deleted_from_pool_id"),
  },
  (table) => [
    index("idx_guest_pool_changes_lead").on(table.leadId),
    index("idx_guest_pool_changes_deleted_pool")
      .on(table.deletedFromPoolId)
      .where(sql`${table.deletedFromPoolId} IS NOT NULL`),
  ],
);

/**
 * Relations
 */
export const leadLeadLinksRelations = relations(leadLeadLinks, ({ one }) => ({
  lead1: one(leads, {
    fields: [leadLeadLinks.leadId1],
    references: [leads.id],
  }),
  lead2: one(leads, {
    fields: [leadLeadLinks.leadId2],
    references: [leads.id],
  }),
}));

export const userLeadLinksRelations = relations(userLeadLinks, ({ one }) => ({
  user: one(users, {
    fields: [userLeadLinks.userId],
    references: [users.id],
  }),
  lead: one(leads, {
    fields: [userLeadLinks.leadId],
    references: [leads.id],
  }),
}));

/**
 * Email Journey Variants Table
 * Stores admin-registered journey variant metadata.
 * Source code stays in /journeys/*.email.tsx - this table controls activation,
 * weights, and display metadata without requiring a full deploy for config changes.
 */
export const emailJourneyVariants = pgTable(
  "email_journey_variants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    variantKey: text("variant_key").notNull().unique(),
    displayName: text("display_name").notNull(),
    description: text("description"),
    weight: integer("weight").notNull().default(33),
    active: boolean("active").notNull().default(true),
    campaignType: text("campaign_type", { enum: CampaignTypeDB }),
    sourceFilePath: text("source_file_path"),
    senderName: text("sender_name"),
    companyName: text("company_name"),
    companyEmail: text("company_email"),
    checkErrors: jsonb("check_errors").$type<string[]>().notNull().default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_email_journey_variants_variant_key").on(table.variantKey),
    index("idx_email_journey_variants_active").on(table.active),
  ],
);

/**
 * Zod Schemas
 */
export const selectLeadSchema = createSelectSchema(leads);
export const insertLeadSchema = createInsertSchema(leads);
export const selectEmailCampaignSchema = createSelectSchema(emailCampaigns);
export const insertEmailCampaignSchema = createInsertSchema(emailCampaigns);
export const selectLeadEngagementSchema = createSelectSchema(leadEngagements);
export const insertLeadEngagementSchema = createInsertSchema(leadEngagements);
export const selectLeadLeadLinkSchema = createSelectSchema(leadLeadLinks);
export const insertLeadLeadLinkSchema = createInsertSchema(leadLeadLinks);
export const selectUserLeadLinkSchema = createSelectSchema(userLeadLinks);
export const insertUserLeadLinkSchema = createInsertSchema(userLeadLinks);
export const selectEmailJourneyVariantSchema =
  createSelectSchema(emailJourneyVariants);
export const insertEmailJourneyVariantSchema =
  createInsertSchema(emailJourneyVariants);

/**
 * Types
 */
export type Lead = z.infer<typeof selectLeadSchema>;
export type NewLead = z.infer<typeof insertLeadSchema>;
export type EmailCampaign = z.infer<typeof selectEmailCampaignSchema>;
export type NewEmailCampaign = z.infer<typeof insertEmailCampaignSchema>;
export type LeadEngagement = z.infer<typeof selectLeadEngagementSchema>;
export type NewLeadEngagement = z.infer<typeof insertLeadEngagementSchema>;
export type LeadLeadLink = z.infer<typeof selectLeadLeadLinkSchema>;
export type NewLeadLeadLink = z.infer<typeof insertLeadLeadLinkSchema>;
export type UserLeadLink = z.infer<typeof selectUserLeadLinkSchema>;
export type NewUserLeadLink = z.infer<typeof insertUserLeadLinkSchema>;
export type EmailJourneyVariantRecord = z.infer<
  typeof selectEmailJourneyVariantSchema
>;
export type NewEmailJourneyVariantRecord = z.infer<
  typeof insertEmailJourneyVariantSchema
>;

/**
 * Lead relational client — the only client carrying the lead schema, so the one
 * that serves `db.query.userLeadLinks` / relational lead queries. The default
 * `db` from `next-vibe/database` has no schema and cannot. Use `leadDb.query.*`
 * for relational reads; keep using `db.select()` elsewhere.
 */
export const leadDb = createRelationalDb({
  leads,
  emailCampaigns,
  leadEngagements,
  leadLeadLinks,
  userLeadLinks,
  leadsRelations,
  emailCampaignsRelations,
  leadEngagementsRelations,
  leadLeadLinksRelations,
  userLeadLinksRelations,
});
