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

import {
  TripPurposeDB,
  VehicleFuelDB,
  VehicleOwnership,
  VehicleOwnershipDB,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_VEHICLE_ID,
  travelAllowedRoles,
  travelErrorTypes,
  VEHICLE_LOGBOOK_ALIAS,
} from "../../shared/endpoint-basics";
import { driveHistorySchema, logbookGapSchema } from "../shared/drive-fields";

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
      vehicleId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.vehicleId" as const,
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
        label: "fields.vehicleId",
        schema: z.array(
          z.object({
            id: z.uuid(),
            name: z.string(),
            plate: z.string(),
            ownership: z.enum(VehicleOwnershipDB),
            tripCount: z.number().int(),
            lastOdometer: z.number().int().nullable(),
            /** Gaps and drives its book still has to clear up. */
            open: z.number().int(),
          }),
        ),
      }),
      /** Who enters a drive usually drove: the form starts with them. */
      ownEmployee: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.object({ id: z.uuid(), name: z.string() }).nullable(),
      }),
      /** The chosen car with everything its form asks. */
      car: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vehicleId" as const,
        schema: z
          .object({
            id: z.uuid(),
            name: z.string(),
            plate: z.string(),
            ownership: z.enum(VehicleOwnershipDB),
            firstOdometer: z.number().int().nullable(),
            assetId: z.uuid().nullable(),
            assetName: z.string().nullable(),
            fuel: z.enum(VehicleFuelDB).nullable(),
            powerKw: z.number().int().nullable(),
            engineCc: z.number().int().nullable(),
            firstRegistration: z.string().nullable(),
            annualTaxBaseCents: z.number().int().nullable(),
            businessUseFrom: z.string().nullable(),
            businessUseTo: z.string().nullable(),
          })
          .nullable(),
      }),
      canManageCars: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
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
            /** False for a drive no car can have driven in this order. */
            fits: z.boolean(),
            enteredAt: z.string(),
            enteredByName: z.string().nullable(),
            /** What it said before, and why it changed. */
            history: driveHistorySchema,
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
      gaps: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "logbook.gaps" as const,
        schema: z.array(logbookGapSchema),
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
        vehicleId: EXAMPLE_VEHICLE_ID,
      },
    },
    responses: {
      default: {
        vehicles: [
          {
            id: EXAMPLE_VEHICLE_ID,
            name: "Škoda Octavia",
            plate: "BA-123AB",
            ownership: VehicleOwnership.LEASED,
            tripCount: 1,
            lastOdometer: 41362,
            open: 0,
          },
        ],
        ownEmployee: null,
        car: {
          id: EXAMPLE_VEHICLE_ID,
          name: "Škoda Octavia",
          plate: "BA-123AB",
          ownership: VehicleOwnership.LEASED,
          firstOdometer: 41200,
          assetId: null,
          assetName: null,
          fuel: null,
          powerKw: null,
          engineCc: null,
          firstRegistration: null,
          annualTaxBaseCents: null,
          businessUseFrom: null,
          businessUseTo: null,
        },
        canManageCars: true,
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
            fits: true,
            enteredAt: "2026-03-10T17:05:00.000Z",
            enteredByName: "Jana Nováková",
            history: [],
          },
        ],
        lastOdometer: 41362,
        businessKm: 162,
        privateKm: 0,
        businessShareBps: 10000,
        fuelCostCents: 0,
        consumptionPer100KmCenti: null,
        gaps: [],
      },
    },
  },
});

export type VehicleLogbookRequest = typeof GET.types.RequestOutput;
export type VehicleLogbookResponse = typeof GET.types.ResponseOutput;

export default { GET };
