import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { TripPurposeDB } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  travelAllowedRoles,
  travelErrorTypes,
  VEHICLE_LOGBOOK_ALIAS,
} from "../../shared/endpoint-basics";
import { logbookFindingSchema } from "../shared/drive-fields";

const VehicleLogbookWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VehicleLogbookWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["expenses", "travel", "logbook", "list"],
  aliases: [VEHICLE_LOGBOOK_ALIAS],
  allowedRoles: travelAllowedRoles,
  title: "logbook.title" as const,
  titleShort: "logbook.titleShort" as const,
  description: "logbook.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "navigation" as const,
  tags: ["tags.fleet" as const],
  ui: { kind: "collection", scope: "company" },
  fields: customWidgetObject({
    render: VehicleLogbookWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        includeInCacheKey: true,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      vehicleAssetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.vehicleAssetId" as const,
        schema: z.uuid().optional(),
        includeInCacheKey: true,
      }),
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.from" as const,
        schema: accountingDateSchema.optional(),
        includeInCacheKey: true,
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.to" as const,
        schema: accountingDateSchema.optional(),
        includeInCacheKey: true,
      }),

      vehicles: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vehicleAssetId",
        schema: z.array(
          z.object({
            id: z.uuid(),
            name: z.string(),
            plate: z.string(),
            tripCount: z.number().int(),
            lastOdometer: z.number().int().nullable(),
          }),
        ),
      }),
      /** Who enters a drive usually drove: the form starts with them. */
      ownEmployee: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.object({ id: z.uuid(), name: z.string() }).nullable(),
      }),
      vehicleName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vehicleName" as const,
        schema: z.string(),
      }),
      plate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.plate" as const,
        schema: z.string().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      trips: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.trips" as const,
        schema: z.array(
          z.object({
            id: z.uuid(),
            tripDate: z.string(),
            driverName: z.string().nullable(),
            route: z.string(),
            occasion: z.string().nullable(),
            purpose: z.enum(TripPurposeDB),
            odometerStart: z.number().int(),
            odometerEnd: z.number().int(),
            km: z.number().int(),
            fuelLitresMilli: z.number().int(),
            fuelCostCents: z.number().int(),
            /** Stays in the book and no longer counts. */
            cancelled: z.boolean(),
            /** Changed after it was entered; its page says what and why. */
            corrected: z.boolean(),
          }),
        ),
      }),
      lastOdometer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.odometer" as const,
        schema: z.number().int().nullable(),
      }),
      businessKm: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.businessKm" as const,
        schema: z.number().int(),
      }),
      privateKm: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.privateKm" as const,
        schema: z.number().int(),
      }),
      businessShareBps: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.businessShare" as const,
        schema: z.number().int(),
      }),
      fuelCostCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fuelCost" as const,
        schema: z.number().int(),
      }),
      consumptionPer100KmCenti: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.consumption" as const,
        schema: z.number().int().nullable(),
      }),
      findings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.findings" as const,
        schema: z.array(logbookFindingSchema),
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "logbook.success" as const,
    description: "logbook.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        vehicleAssetId: EXAMPLE_ASSET_ID,
      },
    },
    responses: {
      default: {
        vehicles: [
          {
            id: EXAMPLE_ASSET_ID,
            name: "Škoda Octavia",
            plate: "BA-123AB",
            tripCount: 1,
            lastOdometer: 41362,
          },
        ],
        ownEmployee: null,
        vehicleName: "Škoda Octavia",
        plate: "BA-123AB",
        currency: "EUR",
        trips: [
          {
            id: "00000000-0000-4000-8000-000000000006",
            tripDate: "2026-03-10",
            driverName: "Jana Nováková",
            route: "Bratislava - Vienna - Bratislava",
            occasion: "Customer visit",
            purpose: "enums.tripPurpose.business",
            odometerStart: 41200,
            odometerEnd: 41362,
            km: 162,
            fuelLitresMilli: 0,
            fuelCostCents: 0,
            cancelled: false,
            corrected: false,
          },
        ],
        lastOdometer: 41362,
        businessKm: 162,
        privateKm: 0,
        businessShareBps: 10000,
        fuelCostCents: 0,
        consumptionPer100KmCenti: null,
        findings: [],
      },
    },
  },
});

export type VehicleLogbookRequest = typeof GET.types.RequestOutput;
export type VehicleLogbookResponse = typeof GET.types.ResponseOutput;

export default { GET };
