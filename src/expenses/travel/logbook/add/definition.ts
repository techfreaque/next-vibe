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

import { LogbookIssueDB, TripPurposeDB, TripPurposeOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  travelAllowedRoles,
  travelErrorTypes,
} from "../../shared/endpoint-basics";

const VehicleTripAddWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VehicleTripAddWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "logbook", "add"],
  aliases: ["vehicle-trip-add"],
  allowedRoles: travelAllowedRoles,
  title: "trip.title" as const,
  titleShort: "trip.titleShort" as const,
  description: "trip.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "plus" as const,
  tags: ["tags.fleet" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ requestData, logger }) => {
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        const { default: logbook } = await import("../list/definition");
        await apiClient.refetchEndpointVariants(logbook.GET, logger);
        if (requestData.travelOrderId) {
          const { refreshTravelOrders } =
            await import("../../orders/shared/refresh");
          await refreshTravelOrders(logger, requestData.travelOrderId);
        }
      },
    },
  },
  fields: customWidgetObject({
    render: VehicleTripAddWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      vehicleAssetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.vehicleAssetId" as const,
        schema: z.uuid(),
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
      tripDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.tripDate" as const,
        schema: accountingDateSchema,
      }),
      route: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.route" as const,
        schema: z.string().trim().min(2).max(300),
      }),
      purpose: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.tripPurpose" as const,
        options: TripPurposeOptions,
        schema: z.enum(TripPurposeDB),
      }),
      odometerStart: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.odometerStart" as const,
        schema: z.coerce.number().int().min(0).max(5_000_000),
      }),
      odometerEnd: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.odometerEnd" as const,
        schema: z.coerce.number().int().min(0).max(5_000_000),
      }),
      fuelLitres: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.fuelLitres" as const,
        schema: z.coerce.number().min(0).max(5_000).optional(),
      }),
      fuelCost: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.fuelCost" as const,
        schema: z.coerce.number().min(0).max(100_000).optional(),
      }),

      tripId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.trips" as const,
        schema: z.uuid(),
      }),
      km: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.km" as const,
        schema: z.number().int(),
      }),
      finding: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.findings" as const,
        schema: z
          .object({
            kind: z.enum(LogbookIssueDB),
            fromKm: z.number().int(),
            toKm: z.number().int(),
          })
          .nullable(),
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "trip.success" as const,
    description: "trip.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        vehicleAssetId: EXAMPLE_ASSET_ID,
        tripDate: new Date("2026-03-10"),
        route: "Bratislava - Vienna - Bratislava",
        purpose: "enums.tripPurpose.business",
        odometerStart: 41200,
        odometerEnd: 41362,
      },
    },
    responses: {
      default: {
        tripId: "00000000-0000-4000-8000-000000000006",
        km: 162,
        finding: null,
      },
    },
  },
});

export type VehicleTripAddRequest = typeof POST.types.RequestOutput;
export type VehicleTripAddResponse = typeof POST.types.ResponseOutput;

export default { POST };
