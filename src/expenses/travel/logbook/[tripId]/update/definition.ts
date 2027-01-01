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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  EXAMPLE_DRIVE_ID,
  travelAllowedRoles,
  travelErrorTypes,
} from "../../../shared/endpoint-basics";
import { driveRequestFields } from "../../shared/drive-fields";

const VehicleTripUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VehicleTripUpdateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "logbook", "[tripId]", "update"],
  aliases: ["vehicle-trip-update"],
  allowedRoles: travelAllowedRoles,
  title: "driveUpdate.title" as const,
  titleShort: "driveUpdate.titleShort" as const,
  description: "driveUpdate.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "pencil" as const,
  tags: ["tags.fleet" as const],
  ui: { kind: "action", recordOf: "vehicle-trip", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ responseData, logger }) => {
        const { refreshLogbook } = await import("../../shared/refresh");
        await refreshLogbook(logger, {
          tripId: responseData.changedTripId,
          travelOrderIds: responseData.travelOrderIds,
        });
      },
    },
  },
  fields: customWidgetObject({
    render: VehicleTripUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      tripId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "drive.titleShort" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      ...driveRequestFields,
      changeReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "driveUpdate.reason" as const,
        description: "driveUpdate.reasonHelp" as const,
        theme: { style: "asterisk" },
        schema: z.string().trim().min(2).max(300),
      }),

      changedTripId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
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
    title: "driveUpdate.success" as const,
    description: "driveUpdate.description" as const,
  },
  examples: {
    urlPathParams: { default: { tripId: EXAMPLE_DRIVE_ID } },
    requests: {
      default: {
        tripDate: new Date("2026-03-10"),
        route: "Bratislava - Vienna - Bratislava",
        purpose: "enums.tripPurpose.business",
        odometerStart: 41200,
        odometerEnd: 41362,
        changeReason: "Typing error in the end reading",
      },
    },
    responses: {
      default: { changedTripId: EXAMPLE_DRIVE_ID, travelOrderIds: [] },
    },
  },
});

export type VehicleTripUpdateRequest = typeof POST.types.RequestOutput;
export type VehicleTripUpdateResponse = typeof POST.types.ResponseOutput;
export type VehicleTripUpdateUrlParams = typeof POST.types.UrlVariablesOutput;

export default { POST };
