/**
 * What a person enters about a drive, when adding it and when correcting it,
 * and what the logbook says about readings that do not line up. Client-safe.
 */

import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { LogbookIssueDB, TripPurposeDB, TripPurposeOptions } from "../../enum";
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
  route: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.TEXT,
    label: "fields.route" as const,
    description: "trip.routeHelp" as const,
    schema: z.string().trim().min(2).max(300),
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
  odometerStart: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.INT,
    label: "fields.odometerStart" as const,
    schema: readingSchema,
  }),
  odometerEnd: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.INT,
    label: "fields.odometerEnd" as const,
    schema: readingSchema,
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
  saveAnyway: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "trip.saveAnyway" as const,
    description: "trip.saveAnywayHelp" as const,
    schema: z.boolean().optional(),
  }),
};

/** A drive named in a sentence about another one. */
const namedDriveSchema = z.object({
  id: z.uuid(),
  tripDate: z.string(),
  route: z.string(),
  /** The first reading of the car: `id` is the car, no drive. */
  isReading: z.boolean(),
});

export const logbookFindingSchema = z.object({
  kind: z.enum(LogbookIssueDB),
  /** The km nobody entered, that two drives claim, or where the days swap. */
  fromKm: z.number().int(),
  toKm: z.number().int(),
  trip: namedDriveSchema,
  /** The drive it does not line up with; it comes first on the odometer. */
  other: namedDriveSchema,
});

export type LogbookFindingView = z.output<typeof logbookFindingSchema>;
