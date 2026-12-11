/**
 * Company-defined custom fields: definitions per company and record type,
 * and one generic value row per record (company + record type + record id)
 * holding every field's value by key. Labels and choices are the company's
 * own words, stored as typed.
 */

import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { CustomColumnValues } from "next-vibe/core/definition/custom-columns";
import { users } from "next-vibe/identity/user/db";

import { companies } from "../db";
import { CustomFieldEntityDB, CustomFieldTypeDB } from "./enum";

export const customFieldDefinitions = pgTable(
  "custom_field_definitions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    entity: text("entity", { enum: CustomFieldEntityDB }).notNull(),
    /** Stable key derived from the first label; values are stored under it. */
    key: text("key").notNull(),
    label: text("label").notNull(),
    fieldType: text("field_type", { enum: CustomFieldTypeDB }).notNull(),
    options: jsonb("options").$type<string[]>().notNull().default([]),
    required: boolean("required").notNull().default(false),
    showInList: boolean("show_in_list").notNull().default(true),
    position: integer("position").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_custom_field_definitions_key").on(
      table.companyId,
      table.entity,
      table.key,
    ),
    index("idx_custom_field_definitions_company_entity").on(
      table.companyId,
      table.entity,
      table.position,
    ),
  ],
);

export const customFieldValues = pgTable(
  "custom_field_values",
  {
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    entity: text("entity", { enum: CustomFieldEntityDB }).notNull(),
    recordId: uuid("record_id").notNull(),
    values: jsonb("values").$type<CustomColumnValues>().notNull().default({}),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "custom_field_values_pk",
      columns: [table.companyId, table.entity, table.recordId],
    }),
  ],
);

export type CustomFieldDefinitionRow =
  typeof customFieldDefinitions.$inferSelect;
export type NewCustomFieldDefinition =
  typeof customFieldDefinitions.$inferInsert;
export type CustomFieldValuesRow = typeof customFieldValues.$inferSelect;
