/**
 * Response schema of one travel order, shared by the order endpoints.
 * Client-safe.
 */

import { z } from "zod";

import { TravelOrderStatusDB, TravelTransportDB } from "./enum";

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

export const perDiemDaySchema = z.object({
  day: z.string(),
  hours: z.number(),
  allowanceCents: z.number().int(),
  mealCutCents: z.number().int(),
  amountCents: z.number().int(),
});

export const EXAMPLE_ORDER_VIEW = {
  id: "00000000-0000-4000-8000-000000000003",
  orderNumber: "TRV-2026-0001",
  employeeId: "00000000-0000-4000-8000-000000000002",
  employeeName: "Jana Nováková",
  purpose: "Customer workshop",
  destination: "Vienna",
  destinationCountry: "AT",
  foreign: true,
  departAt: "2026-03-10T07:00:00.000Z",
  returnAt: "2026-03-10T19:30:00.000Z",
  transport: "enums.transport.privateCar" as const,
  distanceKm: 160,
  status: "enums.status.requested" as const,
  currency: "EUR",
  perDiemCents: 3420,
  mileageCents: 4320,
  advanceCents: 0,
  expenseReportId: null,
};
