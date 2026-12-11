/**
 * Continuous Audit Controls and Financial Anomaly Detection Database Schema
 *
 * Stores deterministic, evidence-linked audit findings per company. The
 * SHA-256 fingerprint makes repeated scans idempotent: a finding is created
 * once and later scans never duplicate it or overwrite a reviewer's status.
 */

import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { companies } from "@/companies/db";

import {
  AUDIT_CONTROL_RULES,
  AUDIT_FINDING_ENTITY_TYPES,
  AUDIT_FINDING_SEVERITIES,
  AUDIT_FINDING_STATUSES,
  type AuditFindingEvidence,
} from "./enum";

export {
  AUDIT_CONTROL_RULES,
  AUDIT_FINDING_ENTITY_TYPES,
  AUDIT_FINDING_SEVERITIES,
  AUDIT_FINDING_STATUSES,
  type AuditControlRule,
  type AuditFindingEntityType,
  type AuditFindingEvidence,
  type AuditFindingSeverity,
  type AuditFindingStatus,
} from "./enum";

export const auditControlFindings = pgTable(
  "audit_control_findings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    ruleCode: text("rule_code", { enum: AUDIT_CONTROL_RULES }).notNull(),
    severity: text("severity", { enum: AUDIT_FINDING_SEVERITIES }).notNull(),
    status: text("status", { enum: AUDIT_FINDING_STATUSES })
      .notNull()
      .default("OPEN"),
    /** sha256(companyId | ruleCode | periodKey | entityId), hex. */
    fingerprint: text("fingerprint").notNull(),
    periodFrom: date("period_from").notNull(),
    periodTo: date("period_to").notNull(),
    entityType: text("entity_type", {
      enum: AUDIT_FINDING_ENTITY_TYPES,
    }).notNull(),
    entityId: text("entity_id"),
    /** Stable translation key, localized when the finding is read. */
    title: text("title").notNull(),
    /** Stable translation key, localized when the finding is read. */
    summary: text("summary").notNull(),
    evidence: jsonb("evidence").$type<AuditFindingEvidence>().notNull(),
    resolutionNote: text("resolution_note"),
    resolvedByUserId: uuid("resolved_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    resolvedAt: timestamp("resolved_at"),
    detectedAt: timestamp("detected_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_audit_control_findings_company_fingerprint").on(
      table.companyId,
      table.fingerprint,
    ),
    index("idx_audit_control_findings_company_status_severity").on(
      table.companyId,
      table.status,
      table.severity,
      table.detectedAt,
    ),
    index("idx_audit_control_findings_company_rule").on(
      table.companyId,
      table.ruleCode,
      table.detectedAt,
    ),
    check(
      "ck_audit_control_findings_period_order",
      sql`${table.periodTo} >= ${table.periodFrom}`,
    ),
    check(
      "ck_audit_control_findings_fingerprint_nonempty",
      sql`length(btrim(${table.fingerprint})) >= 16`,
    ),
    check(
      "ck_audit_control_findings_title_nonempty",
      sql`length(btrim(${table.title})) between 1 and 240`,
    ),
  ],
);

export const insertAuditControlFindingSchema =
  createInsertSchema(auditControlFindings);
export const selectAuditControlFindingSchema =
  createSelectSchema(auditControlFindings);

export type AuditControlFindingRow = z.infer<
  typeof selectAuditControlFindingSchema
>;
export type NewAuditControlFindingRow = z.infer<
  typeof insertAuditControlFindingSchema
>;
