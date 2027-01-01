/**
 * What a person enters about a drive, when adding it and when correcting it,
 * and what the logbook says about it. Client-safe.
 */

import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import {
  TripChangeKindDB,
  TripFields,
  TripPurposeDB,
  TripPurposeOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { REQUIRED_MARK } from "../../shared/endpoint-basics";

export const readingSchema = z.coerce.number().int().min(0).max(5_000_000);

export const driveRequestFields = {
  tripDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.DATE,
    label: "fields.tripDate" as const,
    schema: accountingDateSchema,
  }),
  /** A private drive needs none. */
  route: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.route" as const,
    description: "trip.routeHelp" as const,
    schema: z.string().trim().max(300).optional(),
  }),
  occasion: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.occasion" as const,
    description: "trip.occasionHelp" as const,
    schema: z.string().trim().max(300).optional(),
  }),
  purpose: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.SELECT,
    label: "fields.tripPurpose" as const,
    options: TripPurposeOptions,
    schema: z.enum(TripPurposeDB),
  }),
  /** Left out, the drive starts where the one before ended. */
  odometerStart: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.INT,
    label: "fields.odometerStart" as const,
    description: "entry.startHelp" as const,
    schema: readingSchema.optional(),
  }),
  odometerEnd: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.INT,
    label: "fields.odometerEnd" as const,
    schema: readingSchema.optional(),
  }),
  /** For a drive entered late, whose end nobody read off. */
  km: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.INT,
    label: "entry.km" as const,
    schema: z.coerce.number().int().min(1).max(100_000).optional(),
  }),
  /** The drive its km were counted in so far. */
  insideTripId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.UUID,
    label: "entry.where" as const,
    schema: z.uuid().optional(),
  }),
  driverEmployeeId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.driverEmployeeId" as const,
    schema: z.uuid().optional(),
    listEndpoint: async () =>
      (await import("@/hr/employee/list/definition")).default.GET,
    labelField: "name",
  }),
  travelOrderId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.UUID,
    label: "fields.travelOrderId" as const,
    schema: z.uuid().optional(),
  }),
  fuelLitres: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.fuelLitres" as const,
    schema: z.coerce.number().min(0).max(1500).optional(),
  }),
  fuelCost: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.fuelCost" as const,
    schema: z.coerce.number().min(0).max(100_000).optional(),
  }),
};

/** Km between two drives that no drive explains. */
export const logbookGapSchema = z.object({
  fromKm: z.number().int(),
  toKm: z.number().int(),
  before: z.object({ id: z.uuid(), tripDate: z.string() }).nullable(),
  after: z.object({ id: z.uuid(), tripDate: z.string() }).nullable(),
});

export type LogbookGap = z.output<typeof logbookGapSchema>;

export const driveHistorySchema = z.array(
  z.object({
    id: z.uuid(),
    kind: z.enum(TripChangeKindDB),
    reason: z.string(),
    byName: z.string().nullable(),
    at: z.string(),
    changes: z.array(
      z.object({
        field: z.enum(TripFields),
        from: z.string().nullable(),
        to: z.string().nullable(),
      }),
    ),
  }),
);
