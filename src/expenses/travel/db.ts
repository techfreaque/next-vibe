/**
 * Travel orders and the vehicle logbook.
 *
 * Reuses the existing sources: the traveller is an hr_employees row, a
 * company car is a fixed_assets row (fleet_vehicles only adds the vehicle
 * facts the asset register does not hold) and the settlement is an ordinary
 * expense report (expense_reports), so approval, posting and payback run
 * through the Expenses app. Money is stored as integer cents.
 */

import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { fixedAssets } from "@/assets/db";
import { companies } from "@/companies/db";
import { expenseReports } from "@/expenses/db";
import { hrEmployees } from "@/hr/db";

import {
  TravelOrderStatus,
  TravelOrderStatusDB,
  TravelTransportDB,
  TripChangeKindDB,
  type TripField,
  TripPurposeDB,
  VehicleFuelDB,
} from "./enum";

export const travelOrders = pgTable(
  "travel_orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => hrEmployees.id, { onDelete: "restrict" }),
    /** TRV-YYYY-NNNN, per company. */
    orderNumber: text("order_number").notNull(),
    purpose: text("purpose").notNull(),
    destination: text("destination").notNull(),
    /** ISO 3166-1 alpha-2. Differs from the company country = foreign trip. */
    destinationCountry: text("destination_country").notNull(),
    departAt: timestamp("depart_at").notNull(),
    returnAt: timestamp("return_at").notNull(),
    transport: text("transport", { enum: TravelTransportDB }).notNull(),
    vehicleAssetId: uuid("vehicle_asset_id").references(() => fixedAssets.id, {
      onDelete: "restrict",
    }),
    distanceKm: integer("distance_km").notNull().default(0),
    breakfasts: integer("breakfasts").notNull().default(0),
    lunches: integer("lunches").notNull().default(0),
    dinners: integer("dinners").notNull().default(0),
    /** Full-day foreign rate from the official table, in cents (foreign trips). */
    foreignDailyRateCents: bigint("foreign_daily_rate_cents", {
      mode: "number",
    }),
    advanceCents: bigint("advance_cents", { mode: "number" })
      .notNull()
      .default(0),
    perDiemCents: bigint("per_diem_cents", { mode: "number" })
      .notNull()
      .default(0),
    mileageCents: bigint("mileage_cents", { mode: "number" })
      .notNull()
      .default(0),
    currency: text("currency").notNull(),
    /** Country rule set used for the last calculation. */
    profileId: text("profile_id").notNull(),
    status: text("status", { enum: TravelOrderStatusDB })
      .notNull()
      .default(TravelOrderStatus.REQUESTED),
    decidedByUserId: uuid("decided_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    decidedAt: timestamp("decided_at"),
    decisionNote: text("decision_note"),
    expenseReportId: uuid("expense_report_id").references(
      () => expenseReports.id,
      { onDelete: "set null" },
    ),
    settledAt: timestamp("settled_at"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    unique("travel_orders_company_number_unique").on(
      row.companyId,
      row.orderNumber,
    ),
    index("travel_orders_company_status_idx").on(row.companyId, row.status),
    index("travel_orders_employee_idx").on(row.companyId, row.employeeId),
    check("travel_orders_dates", sql`${row.returnAt} > ${row.departAt}`),
    check(
      "travel_orders_amounts",
      sql`${row.distanceKm} >= 0 and ${row.breakfasts} >= 0 and ${row.lunches} >= 0 and ${row.dinners} >= 0 and ${row.advanceCents} >= 0 and ${row.perDiemCents} >= 0 and ${row.mileageCents} >= 0`,
    ),
    check(
      "travel_orders_country",
      sql`${row.destinationCountry} ~ '^[A-Z]{2}$'`,
    ),
  ],
);

/** Vehicle facts for a company car that lives in the asset register. */
export const fleetVehicles = pgTable(
  "fleet_vehicles",
  {
    assetId: uuid("asset_id")
      .primaryKey()
      .references(() => fixedAssets.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    plate: text("plate").notNull(),
    fuel: text("fuel", { enum: VehicleFuelDB }).notNull(),
    powerKw: integer("power_kw").notNull(),
    engineCc: integer("engine_cc"),
    firstRegistration: date("first_registration", { mode: "string" }).notNull(),
    /** Yearly motor tax from the official band table, before age and fuel adjustments, in cents. */
    annualTaxBaseCents: bigint("annual_tax_base_cents", { mode: "number" }),
    businessUseFrom: date("business_use_from", { mode: "string" }).notNull(),
    businessUseTo: date("business_use_to", { mode: "string" }),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("fleet_vehicles_company_idx").on(row.companyId),
    check("fleet_vehicles_power", sql`${row.powerKw} > 0`),
    check(
      "fleet_vehicles_use",
      sql`${row.businessUseTo} is null or ${row.businessUseTo} >= ${row.businessUseFrom}`,
    ),
  ],
);

/** One logbook line: a drive with odometer readings and optional fuel. */
export const vehicleTrips = pgTable(
  "vehicle_trips",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    vehicleAssetId: uuid("vehicle_asset_id")
      .notNull()
      .references(() => fixedAssets.id, { onDelete: "restrict" }),
    driverEmployeeId: uuid("driver_employee_id").references(
      () => hrEmployees.id,
      { onDelete: "set null" },
    ),
    travelOrderId: uuid("travel_order_id").references(() => travelOrders.id, {
      onDelete: "set null",
    }),
    tripDate: date("trip_date", { mode: "string" }).notNull(),
    odometerStart: integer("odometer_start").notNull(),
    odometerEnd: integer("odometer_end").notNull(),
    purpose: text("purpose", { enum: TripPurposeDB }).notNull(),
    route: text("route").notNull(),
    /** Who was visited or what the drive was for. */
    occasion: text("occasion"),
    fuelLitresMilli: integer("fuel_litres_milli").notNull().default(0),
    fuelCostCents: bigint("fuel_cost_cents", { mode: "number" })
      .notNull()
      .default(0),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    /** A cancelled drive stays in the book and no longer counts. */
    cancelledAt: timestamp("cancelled_at"),
  },
  (row) => [
    index("vehicle_trips_vehicle_idx").on(
      row.vehicleAssetId,
      row.tripDate,
      row.odometerStart,
    ),
    index("vehicle_trips_company_idx").on(row.companyId, row.tripDate),
    check(
      "vehicle_trips_odometer",
      sql`${row.odometerStart} >= 0 and ${row.odometerEnd} >= ${row.odometerStart}`,
    ),
    check(
      "vehicle_trips_fuel",
      sql`${row.fuelLitresMilli} >= 0 and ${row.fuelCostCents} >= 0`,
    ),
  ],
);

/** One changed value of a drive, as it read before and after. */
export interface TripFieldChange {
  field: TripField;
  from: string | null;
  to: string | null;
}

/**
 * What was changed in the logbook, by whom and why. Rows are only ever added:
 * a tax office accepts a corrected drive when the first version stays visible.
 */
export const vehicleTripChanges = pgTable(
  "vehicle_trip_changes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tripId: uuid("trip_id")
      .notNull()
      .references(() => vehicleTrips.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: TripChangeKindDB }).notNull(),
    reason: text("reason").notNull(),
    changes: jsonb("changes").$type<TripFieldChange[]>().notNull().default([]),
    changedByUserId: uuid("changed_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    changedAt: timestamp("changed_at").defaultNow().notNull(),
  },
  (row) => [
    index("vehicle_trip_changes_trip_idx").on(row.tripId, row.changedAt),
  ],
);

export type TravelOrder = typeof travelOrders.$inferSelect;
export type FleetVehicle = typeof fleetVehicles.$inferSelect;
export type VehicleTrip = typeof vehicleTrips.$inferSelect;
