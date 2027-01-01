/**
 * What a person enters about a trip, when asking for it and when changing it.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  TravelTransportDB,
  TravelTransportOptions,
  TripDistanceWayDB,
  TripDistanceWayOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { REQUIRED_MARK } from "../../shared/endpoint-basics";

const countrySchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{2}$/)
  .transform((value) => value.toUpperCase());

/** How far an own car went. It decides the money, so nothing is assumed. */
export const distanceFields = {
  distanceKm: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.INT,
    label: "fields.distanceKm" as const,
    schema: z.coerce.number().int().min(1).max(100_000).optional(),
  }),
  distanceWay: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.distanceWay" as const,
    options: TripDistanceWayOptions,
    schema: z.enum(TripDistanceWayDB).optional(),
  }),
};

export const tripRequestFields = {
  purpose: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.TEXT,
    label: "fields.purpose" as const,
    schema: z.string().trim().min(2).max(500),
  }),
  destination: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.TEXT,
    label: "fields.destination" as const,
    schema: z.string().trim().min(2).max(200),
  }),
  destinationCountry: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.COUNTRY_SELECT,
    label: "fields.destinationCountry" as const,
    description: "fields.destinationCountryHelp" as const,
    schema: countrySchema,
  }),
  departAt: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.DATETIME,
    label: "fields.departAt" as const,
    schema: dateSchema,
  }),
  returnAt: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.DATETIME,
    label: "fields.returnAt" as const,
    schema: dateSchema,
  }),
  transport: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    theme: REQUIRED_MARK,
    fieldType: FieldDataType.SELECT,
    label: "fields.transport" as const,
    options: TravelTransportOptions,
    schema: z.enum(TravelTransportDB),
  }),
  vehicleId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.UUID,
    label: "fields.vehicleId" as const,
    schema: z.uuid().optional(),
  }),
  ...distanceFields,
  breakfasts: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.INT,
    label: "fields.breakfasts" as const,
    description: "fields.mealsHelp" as const,
    schema: z.coerce.number().int().min(0).max(366).default(0),
  }),
  lunches: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.INT,
    label: "fields.lunches" as const,
    schema: z.coerce.number().int().min(0).max(366).default(0),
  }),
  dinners: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.INT,
    label: "fields.dinners" as const,
    schema: z.coerce.number().int().min(0).max(366).default(0),
  }),
  foreignDailyRate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.foreignDailyRate" as const,
    description: "fields.foreignDailyRateHelp" as const,
    schema: z.coerce.number().min(0).max(10_000).optional(),
  }),
  advance: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.advance" as const,
    schema: z.coerce.number().min(0).max(1_000_000).default(0),
  }),
};
