import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import type { ApprovedModels, InstallationModels } from "./rules";

/**
 * Which models people may use here and what runs when nobody chose one.
 * A missing row means nothing was decided: every model that runs is approved.
 */
export const installationModelSettings = pgTable(
  "installation_model_settings",
  {
    singleton: boolean("singleton").primaryKey().default(true),
    /** Null: all models. */
    approved: jsonb("approved").$type<ApprovedModels>(),
    defaults: jsonb("defaults")
      .$type<InstallationModels["defaults"]>()
      .notNull()
      .default({}),
    revision: uuid("revision").notNull().defaultRandom(),
  },
  (table) => [
    check("installation_model_settings_singleton", sql`${table.singleton}`),
  ],
);

/** An OpenAI-compatible server the installation runs or rents. */
export const ownModelServers = pgTable("own_model_servers", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  baseUrl: text("base_url").notNull(),
  /** AES-256-GCM (env-crypto). Null: the server asks for no key. */
  encryptedKey: text("encrypted_key"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * Models of those servers. The place is a fixed id of the chat catalog, so
 * saved chats and favorites keep pointing at the same model.
 */
export const ownModels = pgTable("own_models", {
  place: text("place").primaryKey(),
  serverId: uuid("server_id").references(() => ownModelServers.id, {
    onDelete: "set null",
  }),
  remoteId: text("remote_id").notNull(),
  name: text("name").notNull(),
  contextWindow: integer("context_window").notNull(),
  readsImages: boolean("reads_images").notNull().default(false),
  usesTools: boolean("uses_tools").notNull().default(false),
  /** USD per million tokens. */
  inputCost: doublePrecision("input_cost").notNull().default(0),
  outputCost: doublePrecision("output_cost").notNull().default(0),
  /** Set when the model or its server was removed. Its name stays readable. */
  removedAt: timestamp("removed_at", { withTimezone: true }),
});

/**
 * What the administrator knows about a provider: where it works on the data
 * and whether an agreement is signed. Entered facts, never a claim of ours.
 */
export const modelProviderFacts = pgTable("model_provider_facts", {
  /** The env key of a known provider, or the id of an own server. */
  provider: text("provider").primaryKey(),
  /** ISO 3166-1 alpha-2, null while nobody entered it. */
  country: text("country"),
  agreement: text("agreement", { enum: ["none", "requested", "signed"] }),
  agreementDate: text("agreement_date"),
  agreementUrl: text("agreement_url"),
  note: text("note"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
