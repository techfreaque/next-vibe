/**
 * CRM database schema
 * Each company runs its own pipeline: opportunities move through its stages,
 * activities plan the next step, and a won opportunity becomes a quote.
 * Separate from the platform's own marketing leads (src/leads).
 */

import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import {
  CrmActivityKindDB,
  OpportunityStatus,
  OpportunityStatusDB,
} from "./enum";

export const crmStages = pgTable(
  "crm_stages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** User-defined name; default stages store a translation key instead (nameKey). */
    name: text("name"),
    /** Translation key of a default stage, rendered in the viewer's locale. */
    nameKey: text("name_key"),
    sequence: integer("sequence").notNull().default(0),
    /** Default probability (0-100) for opportunities entering the stage. */
    probability: integer("probability").notNull().default(10),
    isWonStage: boolean("is_won_stage").notNull().default(false),
    /** Folded in the kanban (e.g. long-term stages). */
    isFolded: boolean("is_folded").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [index("crm_stages_company_idx").on(row.companyId, row.sequence)],
);

export const crmOpportunities = pgTable(
  "crm_opportunities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    /** Soft ref to contact_partners, once the prospect is a contact. */
    partnerId: uuid("partner_id"),
    /** Prospect details before a contact exists. */
    contactName: text("contact_name"),
    companyName: text("company_name"),
    email: text("email"),
    phone: text("phone"),
    stageId: uuid("stage_id")
      .notNull()
      .references(() => crmStages.id, { onDelete: "restrict" }),
    ownerUserId: uuid("owner_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    status: text("status", { enum: OpportunityStatusDB })
      .notNull()
      .default(OpportunityStatus.OPEN),
    expectedRevenue: numeric("expected_revenue", { precision: 14, scale: 2 }),
    currency: text("currency", { enum: CurrenciesArr })
      .notNull()
      .default("EUR"),
    probability: integer("probability").notNull().default(10),
    expectedCloseDate: date("expected_close_date", { mode: "string" }),
    source: text("source"),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    description: text("description"),
    lostReason: text("lost_reason"),
    wonAt: timestamp("won_at"),
    lostAt: timestamp("lost_at"),
    /** Soft ref to payment_estimates: the quote created from this opportunity. */
    estimateId: uuid("estimate_id"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("crm_opportunities_company_idx").on(
      row.companyId,
      row.status,
      row.stageId,
    ),
    index("crm_opportunities_owner_idx").on(row.companyId, row.ownerUserId),
    index("crm_opportunities_partner_idx").on(row.companyId, row.partnerId),
  ],
);

export const crmActivities = pgTable(
  "crm_activities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    opportunityId: uuid("opportunity_id")
      .notNull()
      .references(() => crmOpportunities.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: CrmActivityKindDB }).notNull(),
    summary: text("summary").notNull(),
    note: text("note"),
    dueDate: date("due_date", { mode: "string" }),
    assignedUserId: uuid("assigned_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    doneAt: timestamp("done_at"),
    doneByUserId: uuid("done_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("crm_activities_opportunity_idx").on(row.opportunityId),
    index("crm_activities_due_idx").on(
      row.companyId,
      row.assignedUserId,
      row.dueDate,
    ),
  ],
);

export const crmOpportunitiesRelations = relations(
  crmOpportunities,
  ({ one, many }) => ({
    stage: one(crmStages, {
      fields: [crmOpportunities.stageId],
      references: [crmStages.id],
    }),
    activities: many(crmActivities),
  }),
);

export const crmActivitiesRelations = relations(crmActivities, ({ one }) => ({
  opportunity: one(crmOpportunities, {
    fields: [crmActivities.opportunityId],
    references: [crmOpportunities.id],
  }),
}));

export type CrmStage = typeof crmStages.$inferSelect;
export type CrmOpportunity = typeof crmOpportunities.$inferSelect;
export type CrmActivity = typeof crmActivities.$inferSelect;
