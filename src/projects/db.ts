/**
 * Projects database schema
 * Projects for a customer, tasks on a kanban, and timesheet hours logged by
 * employees. Billable hours turn into invoice lines; each entry remembers the
 * invoice that billed it so nothing is billed twice.
 */

import { relations } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  date,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";
import { hrEmployees } from "@/hr/db";

import {
  ProjectBillingMode,
  ProjectBillingModeDB,
  ProjectStatus,
  ProjectStatusDB,
  ProjectTaskStatus,
  ProjectTaskStatusDB,
} from "./enum";

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    code: text("code"),
    /** Soft ref to contact_partners: the customer. */
    partnerId: uuid("partner_id"),
    managerEmployeeId: uuid("manager_employee_id").references(
      () => hrEmployees.id,
      { onDelete: "set null" },
    ),
    status: text("status", { enum: ProjectStatusDB })
      .notNull()
      .default(ProjectStatus.ACTIVE),
    billingMode: text("billing_mode", { enum: ProjectBillingModeDB })
      .notNull()
      .default(ProjectBillingMode.TIME_AND_MATERIALS),
    /** Default sale rate per hour for time and materials. */
    hourlyRate: numeric("hourly_rate", { precision: 12, scale: 4 }),
    currency: text("currency", { enum: CurrenciesArr })
      .notNull()
      .default("EUR"),
    /** Fixed price amount (billing mode FIXED_PRICE). */
    fixedPrice: numeric("fixed_price", { precision: 14, scale: 4 }),
    budgetHours: numeric("budget_hours", { precision: 10, scale: 2 }),
    /** Soft ref to accounting_dimensions (type PROJECT) for project P&L. */
    dimensionId: uuid("dimension_id"),
    startDate: date("start_date", { mode: "string" }),
    endDate: date("end_date", { mode: "string" }),
    description: text("description"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("projects_company_idx").on(row.companyId, row.status),
    index("projects_partner_idx").on(row.companyId, row.partnerId),
    unique("projects_company_code_unique").on(row.companyId, row.code),
  ],
);

export const projectTasks = pgTable(
  "project_tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id").references((): AnyPgColumn => projectTasks.id, {
      onDelete: "cascade",
    }),
    title: text("title").notNull(),
    description: text("description"),
    status: text("status", { enum: ProjectTaskStatusDB })
      .notNull()
      .default(ProjectTaskStatus.TODO),
    /** 0 normal, 1 high, 2 urgent. */
    priority: integer("priority").notNull().default(0),
    assigneeEmployeeId: uuid("assignee_employee_id").references(
      () => hrEmployees.id,
      { onDelete: "set null" },
    ),
    deadline: date("deadline", { mode: "string" }),
    plannedHours: numeric("planned_hours", { precision: 8, scale: 2 }),
    sortOrder: integer("sort_order").notNull().default(0),
    completedAt: timestamp("completed_at"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("project_tasks_project_idx").on(row.projectId, row.status),
    index("project_tasks_assignee_idx").on(
      row.companyId,
      row.assigneeEmployeeId,
    ),
  ],
);

export const timesheetEntries = pgTable(
  "timesheet_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => hrEmployees.id, { onDelete: "restrict" }),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "restrict" }),
    taskId: uuid("task_id").references(() => projectTasks.id, {
      onDelete: "set null",
    }),
    entryDate: date("entry_date", { mode: "string" }).notNull(),
    hours: numeric("hours", { precision: 6, scale: 2 }).notNull(),
    description: text("description").notNull(),
    billable: boolean("billable").notNull().default(true),
    /** Sale rate snapshot when billed (project rate unless overridden). */
    hourlyRate: numeric("hourly_rate", { precision: 12, scale: 4 }),
    /** Soft ref to payment_invoices once billed. */
    invoiceId: uuid("invoice_id"),
    /** Soft ref to payment_invoice_lines once billed. */
    invoiceLineId: uuid("invoice_line_id"),
    invoicedAt: timestamp("invoiced_at"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("timesheet_entries_project_idx").on(
      row.companyId,
      row.projectId,
      row.entryDate,
    ),
    index("timesheet_entries_employee_idx").on(
      row.companyId,
      row.employeeId,
      row.entryDate,
    ),
    index("timesheet_entries_invoice_idx").on(row.invoiceId),
  ],
);

export const projectsRelations = relations(projects, ({ many }) => ({
  tasks: many(projectTasks),
  timesheets: many(timesheetEntries),
}));

export const projectTasksRelations = relations(projectTasks, ({ one }) => ({
  project: one(projects, {
    fields: [projectTasks.projectId],
    references: [projects.id],
  }),
}));

export const timesheetEntriesRelations = relations(
  timesheetEntries,
  ({ one }) => ({
    project: one(projects, {
      fields: [timesheetEntries.projectId],
      references: [projects.id],
    }),
  }),
);

export type Project = typeof projects.$inferSelect;
export type ProjectTask = typeof projectTasks.$inferSelect;
export type TimesheetEntry = typeof timesheetEntries.$inferSelect;
