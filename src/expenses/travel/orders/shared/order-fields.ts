/**
 * What the travel order endpoints return about an order. Client-safe.
 */

import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  TravelOrderStatus,
  TravelOrderStatusDB,
  TravelOrderStatusOptions,
  TravelTransport,
  TravelTransportDB,
  TravelTransportOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_EMPLOYEE_ID,
  EXAMPLE_ORDER_ID,
} from "../../shared/endpoint-basics";

export const travelOrderViewSchema = z.object({
  id: z.uuid(),
  orderNumber: z.string(),
  employeeId: z.uuid(),
  employeeName: z.string(),
  purpose: z.string(),
  destination: z.string(),
  destinationCountry: z.string(),
  foreign: z.boolean(),
  departAt: z.string(),
  returnAt: z.string(),
  transport: z.enum(TravelTransportDB),
  distanceKm: z.number().int(),
  status: z.enum(TravelOrderStatusDB),
  currency: z.string(),
  perDiemCents: z.number().int(),
  mileageCents: z.number().int(),
  advanceCents: z.number().int(),
  expenseReportId: z.uuid().nullable(),
});
export type TravelOrderView = z.infer<typeof travelOrderViewSchema>;

/** A list or record row: the order, its total and the caller's next step. */
export interface TravelOrderRow extends TravelOrderView {
  vehicleId: string | null;
  total: number;
  canDecide: boolean;
  canSettle: boolean;
}

export const perDiemDaySchema = z.object({
  day: z.string(),
  hours: z.number(),
  allowanceCents: z.number().int(),
  mealCutCents: z.number().int(),
  amountCents: z.number().int(),
});

/** What the traveller gets back and every part it is made of. */
export const tripPaybackSchema = z.object({
  days: z.array(perDiemDaySchema),
  perDiemCents: z.number().int(),
  distanceKm: z.number().int(),
  mileageCents: z.number().int(),
  receipts: z.array(
    z.object({
      id: z.uuid(),
      description: z.string(),
      expenseDate: z.string(),
      amountCents: z.number().int(),
      companyPaid: z.boolean(),
    }),
  ),
  receiptFiles: z.number().int(),
  totalCents: z.number().int(),
  advanceCents: z.number().int(),
  dueCents: z.number().int(),
});

/** The row as response fields, for the list and the trip page. */
export const travelOrderRowFields = {
  id: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.uuid(),
  }),
  orderNumber: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.orderNumber" as const,
    schema: z.string(),
  }),
  employeeId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.uuid(),
  }),
  employeeName: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.employeeId" as const,
    schema: z.string(),
  }),
  purpose: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.purpose" as const,
    schema: z.string(),
  }),
  destination: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.destination" as const,
    schema: z.string(),
  }),
  destinationCountry: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.destinationCountry" as const,
    hidden: true,
    schema: z.string(),
  }),
  foreign: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.boolean(),
  }),
  departAt: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    fieldType: FieldDataType.DATE,
    label: "fields.departAt" as const,
    schema: z.string(),
  }),
  returnAt: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    fieldType: FieldDataType.DATE,
    label: "fields.returnAt" as const,
    schema: z.string(),
  }),
  transport: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    text: "fields.transport" as const,
    options: TravelTransportOptions,
    hidden: true,
    schema: z.enum(TravelTransportDB),
  }),
  vehicleId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.uuid().nullable(),
  }),
  distanceKm: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.distanceKm" as const,
    hidden: true,
    schema: z.number().int(),
  }),
  status: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    text: "fields.status" as const,
    options: TravelOrderStatusOptions,
    schema: z.enum(TravelOrderStatusDB),
  }),
  currency: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.currency" as const,
    hidden: true,
    schema: z.string(),
  }),
  perDiemCents: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.perDiem" as const,
    hidden: true,
    schema: z.number().int(),
  }),
  mileageCents: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.mileage" as const,
    hidden: true,
    schema: z.number().int(),
  }),
  advanceCents: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.advance" as const,
    hidden: true,
    schema: z.number().int(),
  }),
  total: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "payback.column" as const,
    schema: z.number(),
  }),
  expenseReportId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.uuid().nullable(),
  }),
  canDecide: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.boolean(),
  }),
  canSettle: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.boolean(),
  }),
};

export const EXAMPLE_ORDER_VIEW: TravelOrderView = {
  id: EXAMPLE_ORDER_ID,
  orderNumber: "TRV-2026-0001",
  employeeId: EXAMPLE_EMPLOYEE_ID,
  employeeName: "Jana Nováková",
  purpose: "Customer workshop",
  destination: "Vienna",
  destinationCountry: "AT",
  foreign: true,
  departAt: "2026-03-10T07:00:00.000Z",
  returnAt: "2026-03-10T19:30:00.000Z",
  transport: TravelTransport.PRIVATE_CAR,
  distanceKm: 160,
  status: TravelOrderStatus.REQUESTED,
  currency: "EUR",
  perDiemCents: 3420,
  mileageCents: 4320,
  advanceCents: 0,
  expenseReportId: null,
};

export const EXAMPLE_ORDER_ROW: TravelOrderRow = {
  ...EXAMPLE_ORDER_VIEW,
  vehicleId: null,
  total: 77.4,
  canDecide: true,
  canSettle: false,
};
