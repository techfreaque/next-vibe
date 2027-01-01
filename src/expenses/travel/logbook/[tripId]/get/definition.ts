import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { TripChangeKindDB, TripFields, TripPurposeDB } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_DRIVE_ID,
  travelAllowedRoles,
  travelErrorTypes,
} from "../../../shared/endpoint-basics";
import { logbookFindingSchema } from "../../shared/drive-fields";

const VehicleTripGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VehicleTripGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["expenses", "travel", "logbook", "[tripId]", "get"],
  aliases: ["vehicle-trip-get"],
  allowedRoles: travelAllowedRoles,
  title: "drive.title" as const,
  titleShort: "drive.titleShort" as const,
  description: "drive.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "navigation" as const,
  tags: ["tags.fleet" as const],
  ui: { kind: "record", recordOf: "vehicle-trip", scope: "company" },
  fields: customWidgetObject({
    render: VehicleTripGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      tripId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "drive.titleShort" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      vehicleAssetId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      vehicleName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vehicleName" as const,
        schema: z.string(),
      }),
      tripDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.tripDate" as const,
        schema: z.string(),
      }),
      route: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.route" as const,
        schema: z.string(),
      }),
      occasion: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.occasion" as const,
        schema: z.string().nullable(),
      }),
      purpose: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.tripPurpose" as const,
        schema: z.enum(TripPurposeDB),
      }),
      odometerStart: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.odometerStart" as const,
        schema: z.number().int(),
      }),
      odometerEnd: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.odometerEnd" as const,
        schema: z.number().int(),
      }),
      driverEmployeeId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      driverName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.driverEmployeeId" as const,
        schema: z.string().nullable(),
      }),
      travelOrder: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.travelOrderId" as const,
        schema: z
          .object({
            id: z.uuid(),
            orderNumber: z.string(),
            destination: z.string(),
          })
          .nullable(),
      }),
      fuelLitres: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fuelLitres" as const,
        schema: z.number(),
      }),
      fuelCost: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fuelCost" as const,
        schema: z.number(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      cancelled: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "logbook.cancelled" as const,
        schema: z.boolean(),
      }),
      canChange: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      findings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.findings" as const,
        schema: z.array(logbookFindingSchema),
      }),
      enteredByName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "drive.enteredBy" as const,
        schema: z.string().nullable(),
      }),
      enteredAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "drive.enteredOn" as const,
        schema: z.string(),
      }),
      history: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "drive.history" as const,
        schema: z.array(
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
        ),
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "drive.success" as const,
    description: "drive.description" as const,
  },
  examples: {
    urlPathParams: { default: { tripId: EXAMPLE_DRIVE_ID } },
    responses: {
      default: {
        id: EXAMPLE_DRIVE_ID,
        companyId: EXAMPLE_COMPANY_ID,
        vehicleAssetId: EXAMPLE_ASSET_ID,
        vehicleName: "Škoda Octavia (BA-123AB)",
        tripDate: "2026-03-10",
        route: "Bratislava - Vienna - Bratislava",
        occasion: "Customer visit",
        purpose: "enums.tripPurpose.business",
        odometerStart: 41200,
        odometerEnd: 41362,
        driverEmployeeId: null,
        driverName: "Jana Nováková",
        travelOrder: null,
        fuelLitres: 0,
        fuelCost: 0,
        currency: "EUR",
        cancelled: false,
        canChange: true,
        findings: [],
        enteredByName: "Jana Nováková",
        enteredAt: "2026-03-10T17:05:00.000Z",
        history: [],
      },
    },
  },
});

export type VehicleTripGetUrlParams = typeof GET.types.UrlVariablesOutput;
export type VehicleTripGetResponse = typeof GET.types.ResponseOutput;

export default { GET };
