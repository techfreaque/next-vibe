/**
 * Media jobs ordered by a tool call in a stored chat. Studio generations have
 * their own table: a server of the previous release shows every row there in
 * the Studio history and gives its result away for free.
 *
 * The call itself waits in its parked resume task (./park). Whether a
 * result or a Stop ended it is decided there and nowhere here.
 */

import {
  doublePrecision,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import { users } from "next-vibe/identity/user/db";

import type { UsageAttribution } from "@/credits/db";

import { chatThreads } from "../../../chat/db";
import type { ApiProvider } from "../../../models/models";
import type { MediaJobRoute } from "../recover-job/retrieve";

export const MEDIA_JOB_KINDS = ["image", "video", "music", "sound"] as const;

/** What the provider's final answer became, before anybody was told. */
export interface MediaCallOutcome {
  status: "completed" | "failed";
  output: Record<string, WidgetData>;
  /** Written in the same transaction that settles the parked call. */
  deliveredAt?: string;
  /** The stored result, so that a Stop can delete it again. */
  file?: { fileId: string; threadId: string };
}

export interface MediaCallReservation {
  holdId: string;
  publicCapReservationId?: string | null;
}

export const mediaCallJobs = pgTable(
  "media_call_jobs",
  {
    /** Also the ledger id of the debit, so that it is written once. */
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    threadId: uuid("thread_id")
      .notNull()
      .references(() => chatThreads.id, { onDelete: "cascade" }),
    toolMessageId: uuid("tool_message_id").notNull(),
    /** Run that made the call: its claim is dead when its process is. */
    runId: text("run_id"),
    /** Task of a call that runs in the background. */
    backgroundTaskId: text("background_task_id"),
    kind: text("kind", { enum: MEDIA_JOB_KINDS }).notNull(),
    model: text("model")
      .$type<NonNullable<UsageAttribution["modelId"]>>()
      .notNull(),
    apiProvider: text("api_provider").$type<ApiProvider>().notNull(),
    providerModel: text("provider_model"),
    reservation: jsonb("reservation").$type<MediaCallReservation>(),
    /** Null while the provider in use cannot be asked again for its job. */
    providerJobId: text("provider_job_id"),
    credits: doublePrecision("credits").notNull(),
    locale: text("locale").$type<CountryLanguage>().notNull(),
    /** Last sign of the process that waits for the provider; null = nobody. */
    heartbeatAt: timestamp("heartbeat_at"),
    /** Set on handoff and renewed when a different worker claims the job. */
    handedOverAt: timestamp("handed_over_at"),
    outcome: jsonb("outcome").$type<MediaCallOutcome>(),
    /** Delivered, stopped or ended: nothing is left to do. */
    settledAt: timestamp("settled_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("media_call_jobs_thread_id_idx").on(table.threadId),
    index("media_call_jobs_background_task_id_idx").on(table.backgroundTaskId),
    index("media_call_jobs_settled_at_idx").on(table.settledAt),
  ],
);

export type MediaCallJobRow = typeof mediaCallJobs.$inferSelect;

interface PeerMediaReceipt {
  model: NonNullable<UsageAttribution["modelId"]>;
  credits: number;
  route: MediaJobRoute;
  reservation?: MediaCallReservation;
  locale: CountryLanguage;
  connectionId: string;
  signalId: string;
}

export const peerMediaJobs = pgTable(
  "peer_media_jobs",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    callId: text("call_id").notNull(),
    requester: text("requester").notNull(),
    kind: text("kind", { enum: MEDIA_JOB_KINDS }).notNull(),
    providerJobId: text("provider_job_id").notNull(),
    receipt: jsonb("receipt").$type<PeerMediaReceipt>().notNull(),
    /** The result is retained until the requesting call confirms its decision. */
    outcome: jsonb("outcome").$type<MediaCallOutcome>(),
    decision: text("decision", { enum: ["accepted", "stopped"] }),
    decidedAt: timestamp("decided_at"),
    heartbeatAt: timestamp("heartbeat_at"),
    claimedAt: timestamp("claimed_at"),
    nextPollAt: timestamp("next_poll_at").defaultNow().notNull(),
    settledAt: timestamp("settled_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("peer_media_jobs_account_call_idx").on(
      table.userId,
      table.requester,
      table.callId,
    ),
    index("peer_media_jobs_due_idx").on(table.settledAt, table.nextPollAt),
  ],
);

export type PeerMediaJobRow = typeof peerMediaJobs.$inferSelect;
