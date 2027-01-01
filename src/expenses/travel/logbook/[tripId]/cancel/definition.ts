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

const VehicleTripCancelWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VehicleTripCancelWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "logbook", "[tripId]", "cancel"],
  aliases: ["vehicle-trip-cancel"],
  allowedRoles: travelAllowedRoles,
  title: "driveCancel.title" as const,
  titleShort: "driveCancel.titleShort" as const,
  description: "driveCancel.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "x-circle" as const,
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
    render: VehicleTripCancelWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      tripId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "drive.titleShort" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      changeReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "driveCancel.reason" as const,
        description: "driveCancel.reasonHelp" as const,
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
    title: "driveCancel.success" as const,
    description: "driveCancel.description" as const,
  },
  examples: {
    urlPathParams: { default: { tripId: EXAMPLE_DRIVE_ID } },
    requests: { default: { changeReason: "Entered twice" } },
    responses: {
      default: { changedTripId: EXAMPLE_DRIVE_ID, travelOrderIds: [] },
    },
  },
});

export type VehicleTripCancelRequest = typeof POST.types.RequestOutput;
export type VehicleTripCancelResponse = typeof POST.types.ResponseOutput;
export type VehicleTripCancelUrlParams = typeof POST.types.UrlVariablesOutput;

export default { POST };
