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

import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_VEHICLE_ID,
  travelAllowedRoles,
  travelErrorTypes,
} from "../../shared/endpoint-basics";
import { driveRequestFields } from "../shared/drive-fields";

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
      onSuccess: async ({ responseData, logger }) => {
        const [{ refreshLogbook }, { markJustSaved }] = await Promise.all([
          import("../shared/refresh"),
          import("next-vibe/unified-ui/hooks/use-just-saved"),
        ]);
        markJustSaved(responseData.tripId);
        await refreshLogbook(logger, responseData.travelOrderIds);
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
      vehicleId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.vehicleId" as const,
        schema: z.uuid(),
      }),
      ...driveRequestFields,

      tripId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.trips" as const,
        schema: z.uuid(),
      }),
      tripKm: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.km" as const,
        schema: z.number().int(),
      }),
      /** The drive its km came from, which is shorter now. */
      other: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z
          .object({ tripDate: z.string(), km: z.number().int() })
          .nullable(),
      }),
      travelOrderIds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.array(z.uuid()),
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
        vehicleId: EXAMPLE_VEHICLE_ID,
        tripDate: new Date("2026-03-10"),
        route: "Bratislava - Vienna - Bratislava",
        occasion: "Customer visit",
        purpose: "enums.tripPurpose.business",
        odometerEnd: 41362,
      },
    },
    responses: {
      default: {
        tripId: "00000000-0000-4000-8000-000000000006",
        tripKm: 162,
        other: null,
        travelOrderIds: [],
      },
    },
  },
});

export type VehicleTripAddRequest = typeof POST.types.RequestOutput;
export type VehicleTripAddResponse = typeof POST.types.ResponseOutput;

export default { POST };
