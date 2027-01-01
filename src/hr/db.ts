/**
 * HR database schema
 * Employees are records of their own: a company can employ people who never
 * log in. An employee may link to a user (company member) for self-service.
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
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import {
  EmploymentType,
  EmploymentTypeDB,
  TimeOffRequestStatus,
  TimeOffRequestStatusDB,
  TimeOffUnit,
  TimeOffUnitDB,
  WorkWeekdayDB,
} from "./enum";

export const hrDepartments = pgTable(
  "hr_departments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    code: text("code"),
    parentId: uuid("parent_id").references(
      (): AnyPgColumn => hrDepartments.id,
      {
        onDelete: "set null",
      },
    ),
    /** Soft ref to hr_employees: the department head. */
    managerEmployeeId: uuid("manager_employee_id"),
    /** Soft ref to accounting_dimensions (type DEPARTMENT) for cost reporting. */
    dimensionId: uuid("dimension_id"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("hr_departments_company_idx").on(row.companyId),
    unique("hr_departments_company_code_unique").on(row.companyId, row.code),
  ],
);

export const hrEmployees = pgTable(
  "hr_employees",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** Login of this employee, when they have one. */
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    employeeNumber: text("employee_number"),
    jobTitle: text("job_title"),
    workEmail: text("work_email"),
    workPhone: text("work_phone"),
    departmentId: uuid("department_id").references(() => hrDepartments.id, {
      onDelete: "set null",
    }),
    managerId: uuid("manager_id").references(
      (): AnyPgColumn => hrEmployees.id,
      {
        onDelete: "set null",
      },
    ),
    employmentType: text("employment_type", { enum: EmploymentTypeDB })
      .notNull()
      .default(EmploymentType.FULL_TIME),
    weeklyHours: numeric("weekly_hours", { precision: 6, scale: 2 }),
    startDate: date("start_date", { mode: "string" }),
    endDate: date("end_date", { mode: "string" }),
    /** Work country (ISO 3166-1 alpha-2), for public holidays and payroll export. */
    country: text("country"),
    /** Null uses the usual Monday to Friday week. An empty array uses dated shifts only. */
    workWeek: text("work_week", { enum: WorkWeekdayDB }).array(),
    extraWorkDays: date("extra_work_days").array().default([]).notNull(),
    daysOff: date("days_off").array().default([]).notNull(),
    /** Bank account for expense reimbursements. */
    iban: text("iban"),
    /** Cost per hour used to value timesheets (company currency). */
    hourlyCost: numeric("hourly_cost", { precision: 12, scale: 4 }),
    notes: text("notes"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("hr_employees_company_idx").on(row.companyId, row.isActive),
    index("hr_employees_department_idx").on(row.departmentId),
    index("hr_employees_user_idx").on(row.userId),
    unique("hr_employees_company_number_unique").on(
      row.companyId,
      row.employeeNumber,
    ),
    unique("hr_employees_company_user_unique").on(row.companyId, row.userId),
  ],
);

export const hrTimeOffTypes = pgTable(
  "hr_time_off_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    code: text("code").notNull(),
    unit: text("unit", { enum: TimeOffUnitDB })
      .notNull()
      .default(TimeOffUnit.DAYS),
    isPaid: boolean("is_paid").notNull().default(true),
    requiresApproval: boolean("requires_approval").notNull().default(true),
    /** false = unlimited (e.g. sick leave): no allocation needed. */
    requiresAllocation: boolean("requires_allocation").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    unique("hr_time_off_types_company_code_unique").on(row.companyId, row.code),
  ],
);

export const hrTimeOffAllocations = pgTable(
  "hr_time_off_allocations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => hrEmployees.id, { onDelete: "cascade" }),
    typeId: uuid("type_id")
      .notNull()
      .references(() => hrTimeOffTypes.id, { onDelete: "restrict" }),
    /** Calendar year the allocation is valid for. */
    year: integer("year").notNull(),
    /** Days or hours, in the type's unit. */
    amount: numeric("amount", { precision: 8, scale: 2 }).notNull(),
    /** Days carried over: the year they come from, also on the entry that takes them out of it. */
    carriedFromYear: integer("carried_from_year"),
    note: text("note"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("hr_time_off_allocations_employee_idx").on(
      row.companyId,
      row.employeeId,
      row.year,
    ),
  ],
);

export const hrTimeOffRequests = pgTable(
  "hr_time_off_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => hrEmployees.id, { onDelete: "cascade" }),
    typeId: uuid("type_id")
      .notNull()
      .references(() => hrTimeOffTypes.id, { onDelete: "restrict" }),
    startDate: date("start_date", { mode: "string" }).notNull(),
    endDate: date("end_date", { mode: "string" }).notNull(),
    /** Days or hours taken, in the type's unit (working days only). */
    amount: numeric("amount", { precision: 8, scale: 2 }).notNull(),
    status: text("status", { enum: TimeOffRequestStatusDB })
      .notNull()
      .default(TimeOffRequestStatus.DRAFT),
    reason: text("reason"),
    approverUserId: uuid("approver_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    decidedAt: timestamp("decided_at"),
    decisionNote: text("decision_note"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("hr_time_off_requests_employee_idx").on(
      row.companyId,
      row.employeeId,
      row.startDate,
    ),
    index("hr_time_off_requests_status_idx").on(row.companyId, row.status),
  ],
);

export const hrDepartmentsRelations = relations(hrDepartments, ({ many }) => ({
  employees: many(hrEmployees),
}));

export const hrEmployeesRelations = relations(hrEmployees, ({ one }) => ({
  department: one(hrDepartments, {
    fields: [hrEmployees.departmentId],
    references: [hrDepartments.id],
  }),
}));

export type HrEmployee = typeof hrEmployees.$inferSelect;
export type HrDepartment = typeof hrDepartments.$inferSelect;
export type HrTimeOffType = typeof hrTimeOffTypes.$inferSelect;
export type HrTimeOffRequest = typeof hrTimeOffRequests.$inferSelect;
