/**
 * Time Off Request Cancel
 * POST: withdraw a request; approved days go back to the balance.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestUrlPathParamsField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { TimeOffRequestStatus } from "../../../../enum";
import { scopedTranslation } from "../../../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../../../shared/definition-shared";
import { timeOffMutationOptions } from "../../../shared/refresh";
import {
  timeOffRequestExample,
  timeOffRequestResponse,
} from "../../shared/fields";

const RequestCancelWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffRequestCancelWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hr", "time-off", "request", "[requestId]", "cancel"],
  aliases: ["hr-time-off-cancel"],
  title: "requestCancel.title" as const,
  titleShort: "requestCancel.titleShort" as const,
  description: "requestCancel.description" as const,
  category: "hr",
  subCategory: "HR: Time off",
  icon: "x-circle" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-time-off-request", scope: "company" },

  fields: customWidgetObject({
    render: RequestCancelWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      requestId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.requestId.label" as const,
        description: "fields.requestId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "employeeName",
      }),

      request: timeOffRequestResponse,
    },
  }),

  options: { mutationOptions: timeOffMutationOptions },
  errorTypes: hrErrorTypes,

  successTypes: {
    title: "requestCancel.success.title" as const,
    description: "requestCancel.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { requestId: HR_EXAMPLE_IDS.request } },
    responses: {
      default: {
        request: timeOffRequestExample(TimeOffRequestStatus.CANCELLED),
      },
    },
  },
});

export type TimeOffRequestCancelResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
