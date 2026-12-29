import { sql } from "drizzle-orm";
import {
  check,
  doublePrecision,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { CREATE_KINDS } from "next-vibe/agent/media/media-studio/create-kinds";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";

import type { StudioSettings } from "./settings";

export const studioGenerations = pgTable(
  "studio_generations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: CREATE_KINDS }).notNull(),
    model: text("model").notNull(),
    title: text("title").notNull(),
    /** Last heartbeat from the process holding this generation. */
    heartbeatAt: timestamp("heartbeat_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    status: text("status", {
      enum: ["queued", "running", "saving", "completed", "failed"],
    }).notNull(),
    url: text("url"),
    transcript: text("transcript"),
    credits: doublePrecision("credits"),
    /** Provider request/job/generation ID for matching provider dashboard charges. */
    providerJobId: text("provider_job_id"),
    /** Last recovery poll for a Studio job that still has no terminal receipt. */
    recoveryCheckedAt: timestamp("recovery_checked_at"),
    /** Request settings (model options, prompt) so a result can be run again. */
    settings: jsonb("settings").$type<StudioSettings>(),
    /**
     * x-request-id of the browser call that started this run. A phone that
     * lost the POST's response (iOS tab in the background) asks for its row
     * by this id instead of reporting a failed generation.
     */
    clientRequestId: text("client_request_id"),
    /**
     * Audit of an admin recovery (recover-media-job): a provider job that
     * finished after we gave up, retrieved later and delivered free.
     */
    recoveredAt: timestamp("recovered_at"),
    recoveredBy: uuid("recovered_by").references(() => users.id, {
      onDelete: "set null",
    }),
  },
  (table) => [
    check(
      "studio_generations_single_owner",
      sql`num_nonnulls(${table.userId}, ${table.leadId}) = 1`,
    ),
    index("studio_generations_user_created_idx").on(
      table.userId,
      table.createdAt,
    ),
    index("studio_generations_lead_created_idx").on(
      table.leadId,
      table.createdAt,
    ),
    index("studio_generations_provider_job_id_idx")
      .on(table.providerJobId)
      .where(sql`${table.providerJobId} IS NOT NULL`),
    index("studio_generations_client_request_id_idx")
      .on(table.clientRequestId)
      .where(sql`${table.clientRequestId} IS NOT NULL`),
  ],
);
