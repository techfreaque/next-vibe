/**
 * Time Off Request Approve
 * POST: approve a submitted request (the manager or OWNER/ADMIN, never the requester).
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
import {
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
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

const RequestApproveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffRequestApproveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hr", "time-off", "request", "[requestId]", "approve"],
  aliases: ["hr-time-off-approve"],
  title: "requestApprove.title" as const,
  titleShort: "requestApprove.titleShort" as const,
  description: "requestApprove.description" as const,
  category: "hr",
  subCategory: "HR: Time off",
  icon: "check" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-time-off-request", scope: "company" },

  fields: customWidgetObject({
    render: RequestApproveWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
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

      decisionNote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.decisionNote.label" as const,
        description: "fields.decisionNote.description" as const,
        placeholder: "fields.decisionNote.placeholder" as const,
        columns: 12,
        schema: z.string().trim().max(1000).optional(),
      }),

      request: timeOffRequestResponse,
    },
  }),

  options: { mutationOptions: timeOffMutationOptions },
  errorTypes: hrErrorTypes,

  successTypes: {
    title: "requestApprove.success.title" as const,
    description: "requestApprove.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { requestId: HR_EXAMPLE_IDS.request } },
    requests: { default: { decisionNote: "Enjoy the break" } },
    responses: {
      default: {
        request: timeOffRequestExample(TimeOffRequestStatus.APPROVED),
      },
    },
  },
});

export type TimeOffRequestApproveRequestOutput =
  typeof POST.types.RequestOutput;
export type TimeOffRequestApproveResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
